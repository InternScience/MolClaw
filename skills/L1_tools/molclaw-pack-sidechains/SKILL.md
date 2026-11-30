---
name: molclaw-pack-sidechains
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-model__pack_sidechains`. Predicts full-atom sidechain conformations from backbone PDBs using AttnPacker for structure preparation workflows."
license: MIT license
metadata:
    skill-author: PJLab
---

# AttnPacker Sidechain Packing

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

## Usage

### 1. Protein Sidechain Packing
The description of tool *pack_sidechains*.

```text
Predict full-atom sidechain conformations from backbone PDBs for protein structure preparation.
Args:
    input_pdb (str): Input PDB file path, required.
    device (str | None): Compute device such as cuda:0, default None (auto).
    chunk_size (int): Inference chunk size for long proteins, default 500.
    no_post_process (bool): Skip rotamer post-processing for faster runtime, default False.
    max_optim_iters (int): Maximum optimization iterations in post-process, default 250.
    steric_wt (float): Steric clash penalty weight, default 1.0.
    optim_repeats (int): Post-process optimization repeats, default 2.
    dry_run (bool): Create run directory without running inference, default False.
Return:
    status (str): 'success', 'error', or 'partial_success'.
    msg (str): Human-readable execution message.
    output_dir (str): Unique run directory under result root.
    output_pdb (str): Expected or generated output PDB path.
```

How to use tool *pack_sidechains* :

```python
response = await client.session.call_tool(
    "pack_sidechains",
    arguments={
        "input_pdb": "/path/to/input.pdb",
        "device": "cuda:0",
        "chunk_size": 500,
        "no_post_process": False,
        "max_optim_iters": 250,
        "steric_wt": 1.0,
        "optim_repeats": 2,
        "dry_run": False
    }
)
result = client.parse_result(response)
output_pdb = result["output_pdb"]

```

#### Example parameter sets

```python
# 1) Main mode
{
    "input_pdb": "/path/to/input.pdb",
    "device": "cuda:0",
    "chunk_size": 500,
    "no_post_process": False,
    "max_optim_iters": 250,
    "steric_wt": 1.0,
    "optim_repeats": 2,
    "dry_run": False
}

# 2) Variant mode
{
    "input_pdb": "relative/path/to/test_backbone.pdb",
    "chunk_size": 500,
    "dry_run": True
}
```
