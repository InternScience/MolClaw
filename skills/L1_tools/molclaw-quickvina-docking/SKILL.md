---
name: molclaw-quickvina-docking
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__dock_molecule`. Perform molecular docking using QuickVina between target protein structure and small molecules."
license: MIT license
metadata:
    skill-author: PJLab
---

# QuickVina2 Molecular Docking

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

Use a receptor and ligand in PDBQT format on DrugSDA-Tool. For a PDB receptor, call `convert_pdb_to_pdbqt_dock(pdb_file_path=...)` and take `output_file`. For a SMILES ligand, call `convert_smiles_to_format(inputs=[smiles], target_format="pdbqt")` and take the successful entry's `output_file` in `convert_results`. Use the known pocket center and size in Å, or the `center_x/y/z` and `size_x/y/z` fields from `detect_pockets_fpocket`.

```python
response = await client.session.call_tool(
    "dock_molecule",
    arguments={
        "receptor_file": receptor_pdbqt,
        "ligand_file": ligand_pdbqt,
        "center": [pocket[f"center_{axis}"] for axis in "xyz"],
        "size": [pocket[f"size_{axis}"] for axis in "xyz"],
    },
)
result = client.parse_result(response)
if result["status"] == "success":
    affinity = result["best_affinity"]  # kcal/mol
    pose_file = result["output_file"]
```
