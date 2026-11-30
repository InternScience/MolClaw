---
name: molclaw-quickvina-docking
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__dock_molecule`. Perform molecular docking using QuickVina between target protein structure and small molecules."
license: MIT license
metadata:
    skill-author: PJLab
---

# QuickVina2 Molecular Docking

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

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
