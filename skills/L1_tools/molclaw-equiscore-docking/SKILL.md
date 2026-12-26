---
name: molclaw-equiscore-docking
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw__convert_complex_cif_to_pdb`, `mcp__molclaw__convert_pdb_to_pdbqt_dock`, `mcp__molclaw__convert_smiles_to_format`. End-to-end docking-score ranking using EquiScore for candidate molecules against a target protein."
license: MIT license
metadata:
    skill-author: PJLab
---

# 1. EquiScore Docking Ranking Skill

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

**Step 1.** Retrieve target protein structure (skip if user already provides PDB).
- Use skill `molclaw-protein-structure-retrieve`.

**Step 2.** Optional chain extraction (only if specific chains are required).

```python
response = await client.session.call_tool(
    "extract_pdb_chains",
    arguments={"pdb_file_path": pdb_path, "chain_ids": chain_ids}
)
result = client.parse_result(response)
pdb_path = result["out_file"]
```

**Step 3.** Fix receptor structure with PDBFixer.

```python
response = await client.session.call_tool(
    "fix_pdb",
    arguments={"pdb_file_path": pdb_path, "add_atoms": "hydrogen"}
)
result = client.parse_result(response)
fixed_pdb_path = result["fix_pdb_file_path"]
```

## 2. EquiScore-based Ranking Flow

**Step 4.** Drug-likeness filtering.
- Keep molecules satisfying: `QED >= 0.2` and `lipinski_rule_of_5_violations <= 2`.
- Always compute from returned `result["metrics"]`; do not use manually copied values.
- Assert `len(metrics) == len(candidate_smiles_list)` before filtering.

```python
response = await client.session.call_tool(
    "calc_mol_drug_chemistry_descriptors",
    arguments={"smiles_list": candidate_smiles_list, "group": "drug_chemistry"}
)
result = client.parse_result(response)

metrics = result["metrics"]

filtered_smiles = [
    m["smiles"] for m in metrics
    if m["qed"] >= 0.2 and m["lipinski_rule_of_5_violations"] <= 2
]
```

**Step 5.** Build EquiScore docking input.

Important:
- EquiScore needs a docking-result SDF (ligand poses relative to receptor).
- Raw SDF converted directly from SMILES is not sufficient for `equiscore_pocket`.

Two valid modes:
- Mode A: user already provides `docking_result_sdf_path` -> use directly.

- Mode B: only SMILES provided -> first generate docking poses through `molclaw-quickvina-docking` (GPU primary, CPU fallback), download the resulting `docking_file` or `output_file` from its producing service, then perform a **pose-preserving** PDBQT-to-SDF conversion and set `docking_result_sdf_path` to that converted docked file before continuing to step 6.

The deployed `convert_smiles_to_format` tool accepts SMILES strings or `.smi` files; it does **not** convert an existing docked PDBQT pose. Using it here would regenerate ligand coordinates and lose the receptor-relative pose. Perform the file conversion with a pose-preserving converter such as Open Babel where available, then upload the resulting SDF with `molclaw-file-transfer`. If no such conversion path is available, require an already docked SDF instead of substituting a raw SMILES-derived SDF.

**Step 6.** Run EquiScore pocket extraction first.
- Transfer the repaired PDB and docking-result SDF to DrugSDA-Model. Use their Model-side paths (`model_receptor`, `model_docking_sdf`) with `equiscore_pocket`.
- Before first call, verify tool argument names from schema (`list_tools` + `inputSchema`) if uncertain.

```python
response = await model_client.session.call_tool(
    "equiscore_pocket",
    arguments={
        "docking_result": model_docking_sdf,
        "receptor_pdb": model_receptor,
        "pocket_cutoff": None,
        "dry_run": False
    }
)
pocket_res = model_client.parse_result(response)
pocket_dir = pocket_res["pocket_dir"]
```

If `split_sdf_count == 0` or `pocket_item_count == 0`, fix docking input first and rerun this step.

**Step 7.** Run EquiScore screening.
- Use `molclaw-equiscore-tool` -> `equiscore_screen`.

```python
response = await model_client.session.call_tool(
    "equiscore_screen",
    arguments={
        "pocket_dir": pocket_dir,
        "ngpu": 1,
        "batch_size": 128,
        "num_workers": 8,
        "multi_pose": False,
        "pose_num": 1,
        "debug": False,
        "dry_run": False
    }
)
screen_res = model_client.parse_result(response)
predictions_path = screen_res["predictions_path"]
score_field = screen_res.get("score_field")
```

**Step 8.** Rank and return.
- Prefer direct CSV read from `predictions_path`.
- If direct read fails, use `molclaw-file-transfer` (`download_file_from_server`) to fetch CSV and parse locally.
- Preserve `ligand_to_smiles_map`; do not assume CSV always has a `smiles` column.
