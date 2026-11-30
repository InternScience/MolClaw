---
name: molclaw-fpocket
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__detect_pockets_fpocket`. Use fpocket to detect binding pockets and output their detailed properties for the input protein. This offers a more concise approach to pocket identification."
license: MIT license
metadata:
    skill-author: PJLab
---

# Pocket Detection

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

### `detect_pockets_fpocket`

Detect protein pockets with fpocket and compute docking box parameters. The input is copied to an isolated temporary directory, so no `_out` directory is left next to the input file; with keep_output=True the full results are copied to workspace/fpocket.

**Arguments**

- `pdb_file` — Input PDB/CIF path.
- `top_n` — Return only the top-N scored pockets (0 = all).
- `min_score` — Minimum fpocket Score filter.
- `min_druggability` — Minimum Druggability Score filter.
- `calc_box` — Compute docking box center/size from pocket atoms.
- `parse_vert` — Parse alpha-sphere pqr files.
- `keep_output` — Retain fpocket's raw output directory.
- `output_dir` — Destination when keep_output; relative paths go under the workspace.
- `fpocket_args` — Extra fpocket CLI args (e.g. ["-m","3.0","-i","10"]).
- `timeout` — Subprocess timeout seconds, default MOLCLAW_FPOCKET_TIMEOUT=600.
- `overwrite` — Allow overwriting a non-empty output_dir.

**Returns**

Unified envelope; each pocket includes score, druggability_score, volume, center_x/y/z, size_x/y/z, residues, etc.; output_files lists raw outputs.

**Example call**

```python
response = await client.session.call_tool(
    "detect_pockets_fpocket",
    arguments={
        "pdb_file": pdb_file,
        "top_n": top_n
    }
)
result = client.parse_result(response)
pred_pockets = result["pockets"]
```

Here is an example of a pocket from *pred_pockets*:

```tex
{
  "score": 0.377,
  "druggability_score": 0.058,
  "nb_alpha_spheres": 64,
  "total_sasa": 180.518,
  "polar_sasa": 91.153,
  "apolar_sasa": 89.364,
  "volume": 4.067,
  "mean_local_hyd_density": 14.167,
  "mean_alpha_sphere_radius": 3.909,
  "mean_asph_solvent_access": 0.598,
  "apolar_asph_proportion": 0.375,
  "hydrophobicity_score": 4.8,
  "polarity_score": 10.0,
  "charge_score": 1.0,
  "prop_polar_atoms": 40.816,
  "alpha_sphere_density": 7.167,
  "cent_mass_asph_max_dist": 22.004,
  "flexibility": 0.0,
  "pocket_id": 1,
  "center_x": 2.1842,
  "center_y": -59.6956,
  "center_z": -4.6317,
  "size_x": 20.0535,
  "size_y": 30.6513,
  "size_z": 22.1714,
  "n_pocket_atoms": 49,
  "chains": [
    "A"
  ],
  "n_residues": 15,
  "residues": [
    "ALA177:A",
    "ARG173:A",
    "ASN139:A",
    "ASN183:A",
    "GLN176:A",
    "GLN179:A",
    "GLU187:A",
    "ILE37:A",
    "LEU172:A",
    "LYS182:A",
    "PRO34:A",
    "PRO38:A",
    "SER41:A",
    "THR186:A",
    "TYR169:A"
  ]
}
```



After detecting the pockets, please comprehensively evaluate their various properties to **select the optimal binding site** for small-molecule ligands.



**Note**: The input protein structure file should be repaired before running fpocket.
