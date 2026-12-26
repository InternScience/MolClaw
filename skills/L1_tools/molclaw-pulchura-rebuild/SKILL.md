---
name: molclaw-pulchura-rebuild
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw__pulchura_rebuild_full / mcp__molclaw__pulchura_rebuild_backbone / mcp__molclaw__pulchura_rebuild_sidechain / mcp__molclaw__pulchura_rebuild_hydrogen_full`, `mcp__molclaw__pulchura_rebuild_full / mcp__molclaw__pulchura_rebuild_backbone / mcp__molclaw__pulchura_rebuild_sidechain / mcp__molclaw__pulchura_rebuild_hydrogen_backbone`, `mcp__molclaw__pulchura_rebuild_full / mcp__molclaw__pulchura_rebuild_backbone / mcp__molclaw__pulchura_rebuild_sidechain / mcp__molclaw__pulchura_rebuild_hydrogen_sidechain`, `mcp__molclaw__pulchura_rebuild_full / mcp__molclaw__pulchura_rebuild_backbone / mcp__molclaw__pulchura_rebuild_sidechain / mcp__molclaw__pulchura_rebuild_hydrogen_hydrogen`. Rebuilds incomplete protein PDB structures with PULCHRA for downstream docking and simulation preparation."
license: MIT license
metadata:
    skill-author: PJLab
---

# PULCHRA Protein Structure Rebuild

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

## Usage

### 1. Protein PDB Rebuild with PULCHRA
**Tools** `pulchura_rebuild_full`, `pulchura_rebuild_backbone`, `pulchura_rebuild_sidechain`, `pulchura_rebuild_hydrogen`

> Note: Call the specific tool name directly; the legacy dispatch parameter (`mode`) is encoded in the tool name and must NOT be passed as an argument.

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

**Example call**

```python
response = await client.session.call_tool(
    "pulchura_rebuild_full",
    arguments={
        "input_pdbs": "/path/to/input.pdb",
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
