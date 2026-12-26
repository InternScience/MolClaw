---
name: molclaw-quickvina-docking
description: "Use when calling MolClaw QuickVina docking tools. Prefer the GPU-accelerated `mcp__molclaw__molecule_docking_quickvina_fullprocess`; if it is unavailable or fails, fall back to the CPU `mcp__molclaw__dock_molecule_qvina2 / mcp__molclaw__dock_molecule_vina / mcp__molclaw__dock_molecule_qvina_w_qvina2` (default QuickVina 2.1), `mcp__molclaw__dock_molecule_qvina2 / mcp__molclaw__dock_molecule_vina / mcp__molclaw__dock_molecule_qvina_w_vina` (AutoDock Vina), or `mcp__molclaw__dock_molecule_qvina2 / mcp__molclaw__dock_molecule_vina / mcp__molclaw__dock_molecule_qvina_w_qvina_w` (QuickVina-W blind docking) tool."
license: MIT license
metadata:
    skill-author: PJLab
---

# QuickVina Molecular Docking

## Tool priority

Use the currently deployed MCP tool list as the source of truth, then follow this order:

1. **GPU primary:** `mcp__molclaw__molecule_docking_quickvina_fullprocess`
2. **CPU fallback:** `mcp__molclaw__dock_molecule_qvina2 / mcp__molclaw__dock_molecule_vina / mcp__molclaw__dock_molecule_qvina_w_qvina2` (default QuickVina 2.1), `mcp__molclaw__dock_molecule_qvina2 / mcp__molclaw__dock_molecule_vina / mcp__molclaw__dock_molecule_qvina_w_vina` (AutoDock Vina), or `mcp__molclaw__dock_molecule_qvina2 / mcp__molclaw__dock_molecule_vina / mcp__molclaw__dock_molecule_qvina_w_qvina_w` (QuickVina-W blind docking)
3. If both Vina-family routes fail after the retry policy below, use another deployed docking method such as KarmaDock and clearly label the method change.

Do not skip the GPU route merely because the older CPU route is familiar. Fall back to CPU when the GPU tool is absent, returns an MCP error or `status != "success"`, produces no usable pose, returns a non-negative/invalid affinity, or rejects the ligand or box because of a backend limit. Record the GPU failure and the CPU retry in `run_log.md`.

For local inputs, follow `molclaw-file-transfer`. Paths are service-local: upload the receptor to DrugSDA-Model for the GPU call and to DrugSDA-Tool for the CPU call. If fallback becomes necessary, transfer or upload a copy to the CPU service; do not reuse a Model-side path as though Tool could read it.

## Shared preparation and safeguards

- Start from a repaired receptor PDB and a validated ligand SMILES.
- Use a known pocket center or the `center_x/y/z` fields from pocket detection.
- Clamp every requested box dimension to at least 25.0 Å.
- The GPU backend accepts at most 47.625 Å per box axis, 129 movable ligand atoms, and 47 ligand torsions. Use the CPU fallback when these limits are exceeded.
- Treat a non-negative affinity, missing/empty pose, or malformed result as docking failure rather than a valid score.

## GPU primary path

The GPU tool accepts a receptor PDB and ligand SMILES directly, so do not pre-convert them to PDBQT for this path.

```python
response = await client.session.call_tool(
    "molecule_docking_quickvina_fullprocess",
    arguments={
        "pdb_file_path": model_side_receptor_pdb,
        "smiles": ligand_smiles,
        "pocket_center_x": float(center[0]),
        "pocket_center_y": float(center[1]),
        "pocket_center_z": float(center[2]),
        "pocket_size_x": min(47.625, max(25.0, float(size[0]))),
        "pocket_size_y": min(47.625, max(25.0, float(size[1]))),
        "pocket_size_z": min(47.625, max(25.0, float(size[2]))),
    },
)
gpu_result = client.parse_result(response)
if gpu_result["status"] == "success":
    affinity = gpu_result["docking_affinity_value"]  # kcal/mol
    pose_file = gpu_result["docking_file"]            # Model-side PDBQT
```

Also retain `request_id`, `output_dir`, and `diagnostics` when returned. A `status="error"` result caused by GPU scheduling/configuration (for example a missing GPU environment variable) is a tool failure and must trigger CPU fallback; it is not evidence that the molecule cannot dock.

## CPU fallback path

Prepare inputs on DrugSDA-Tool only after the GPU route fails or is unavailable:

1. Convert the receptor with `convert_pdb_to_pdbqt_dock(pdb_file_path=...)` and take `output_file`.
2. Convert the SMILES with `convert_smiles_to_format(inputs=[smiles], target_format="pdbqt")` and take the successful entry's `output_file` from `convert_results`.
3. Call `dock_molecule_qvina2` directly (do **not** pass `engine`). Use `dock_molecule_vina` only when AutoDock Vina is specifically required or when QuickVina2 itself is the suspected failure point, and use `dock_molecule_qvina_w` for blind/wide-box docking.

```python
response = await client.session.call_tool(
    "dock_molecule_qvina2",
    arguments={
        "receptor_file": receptor_pdbqt,
        "ligand_file": ligand_pdbqt,
        "center": [float(v) for v in center],
        "size": [max(25.0, float(v)) for v in size],

    },
)
cpu_result = client.parse_result(response)
if cpu_result["status"] == "success":
    affinity = cpu_result["best_affinity"]  # kcal/mol
    pose_file = cpu_result["output_file"]   # Tool-side PDBQT
```

## Retry and normalized result contract

If the first GPU attempt fails for any reason, including a scientifically invalid result, retry the same pocket once on CPU. If that CPU attempt still has no pose or a non-negative score, continue the CPU route with box dimensions of 30 Å, 40 Å, and finally 47.625 Å as needed. Do not repeatedly call a GPU route that has already failed in the same run. After the CPU Vina-family attempts are exhausted, switch to a deployed alternative such as KarmaDock.

Normalize either successful route for downstream workflows:

```python
normalized = {
    "status": "success",
    "method": "quickvina_gpu" if used_gpu else "quickvina_cpu",
    "affinity_kcal_mol": affinity,
    "pose_file": pose_file,
    "service": "molclaw",
}
```

Download the pose from the service that produced it before passing it to a different service. Preserve the method label in rankings and reports so GPU/CPU fallback is auditable.
