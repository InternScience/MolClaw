---
name: molclaw-pulchura-rebuild
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-model__pulchura_rebuild`. Rebuilds incomplete protein PDB structures with PULCHRA for downstream docking and simulation preparation."
license: MIT license
metadata:
    skill-author: PJLab
---

# PULCHRA Protein Structure Rebuild

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

## Usage

### 1. Protein PDB Rebuild with PULCHRA
The description of tool *pulchura_rebuild*.

```text
Rebuilds incomplete protein PDB structures with PULCHRA for structure preparation workflows.
Args:
    input_pdbs (str | List[str]): One input PDB path or a list of input PDB paths.
    mode (str): Rebuild mode in {'full','backbone','sidechain','hydrogen'}, default 'full'.
    optimize_hbond (bool): Enable hydrogen-bond optimization, default False.
    detect_cis_pro (bool): Enable cis-proline detection, default False.
    verbose (bool): Print verbose PULCHRA logs, default False.
    preserve_coords (bool): Preserve original coordinates, default False.
    dry_run (bool): Validate inputs without executing rebuild, default False.
Return:
    status (str): 'success', 'partial_success', or 'error'.
    msg (str): Human-readable execution summary.
    output_dir (str): Run-specific directory under tool_result/pulchura_rebuild_result.
    rebuilt_pdb_files (List[str]): Absolute paths to rebuilt PDB files.
```

How to use tool *pulchura_rebuild* :

```python
response = await client.session.call_tool(
    "pulchura_rebuild",
    arguments={
        "input_pdbs": "/path/to/input.pdb",
        "mode": "full",
        "optimize_hbond": False,
        "detect_cis_pro": False,
        "verbose": False,
        "preserve_coords": False,
        "dry_run": False
    }
)
result = client.parse_result(response)
rebuilt_pdb_files = result["rebuilt_pdb_files"]

```

#### Example parameter sets

```python
# 1) Main mode
{
    "input_pdbs": "/path/to/input.pdb",
    "mode": "full",
    "optimize_hbond": True,
    "detect_cis_pro": False,
    "verbose": False,
    "preserve_coords": False,
    "dry_run": False
}

# 2) Variant mode
{
    "input_pdbs": "relative/path/to/frame_0.pdb",
    "mode": "backbone",
    "optimize_hbond": False,
    "detect_cis_pro": False,
    "verbose": False,
    "preserve_coords": False,
    "dry_run": True
}
```
