---
name: molclaw-fpocket-toolkit-base
description: Detect binding pockets with detect_pockets_fpocket and return parsed pocket descriptors and run artifacts.
license: MIT license
metadata:
    skill-author: PJLab
---

# detect_pockets_fpocket Pocket Detection

## Invocation

- Local files are not directly accessible by the server. Please upload them to the server using `molclaw-file-transfer` before execution. 
- For PDB file inputs, it is recommended to preprocess them using `molclaw-pdbfixer` before execution.
- Please refer to skill `molclaw-scp-server` to complete tool invocation.

## Usage

### 1. Pocket Detection

**Tool** `detect_pockets_fpocket`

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
        "pdb_file": "/path/to/input.pdb",
        "top_n": 0,
        "min_druggability": None,

    }
)
result = client.parse_result(response)
pockets = result.get("pockets")

```

#### Example parameter sets

```python
# 1) Main mode: analyze full structure and return all pockets (README example)
{
    "pdb_file": "/path/to/input.pdb",
    "top_n": 0,
    "min_druggability": None,

}

# 2) Variant mode: return top 3 pockets above a druggability threshold
{
    "pdb_file": "/path/to/input.pdb",
    "top_n": 3,
    "min_druggability": 0.5,

}
```

## Related service tools

- `mcp__molclaw__run_dpocket` — Batch-extract pocket descriptors (dpocket).

- `mcp__molclaw__run_tpocket` — Evaluate pocket scoring functions (tpocket).

- `mcp__molclaw__mdpocket_detect_pockets` — Detect transient and persistent binding pockets over MD trajectories (mdpocket).

- `mcp__molclaw__mdpocket_characterize_pocket` — Characterize a selected pocket over MD trajectories (mdpocket).
