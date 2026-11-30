---
name: molclaw-chroma-toolkit
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-model__chroma_complex`, `mcp__molclaw-model__chroma_monomer`, `mcp__molclaw-model__chroma_symmetry`. Chroma toolkit skill covering chroma_monomer for single-chain generation, chroma_complex for multi-chain assembly generation, and chroma_symmetry for symmetry-constrained protein design."
license: MIT license
metadata:
    skill-author: PJLab
    tool-summary: |
        chroma_monomer: Generates a de novo single-chain protein candidate.
        chroma_complex: Generates a de novo multi-chain protein complex candidate.
        chroma_symmetry: Generates a symmetry-constrained oligomeric protein candidate.
---

# Chroma Protein Generation Toolkit

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

## Usage

### 1. Monomer Protein Generation
The description of tool *chroma_monomer*.

```text
Generates a de novo single-chain protein candidate for exploratory protein design workflows.
Args:
    length (int): Number of residues in the monomer chain, default 100.
    steps (int): Diffusion sampling step count, default 500.
    device (str): Chroma execution device string, default 'cuda:0'.
    fmt (str): Output structure format in {'cif','pdb'}, default 'cif'.
    api_key (str | None): Chroma API key, default built-in key.
    dry_run (bool): Validate parameters without model sampling, default False.
Return:
    status (str): 'success' or 'error'.
    msg (str): Human-readable execution summary.
    output_dir (str): Run-specific output directory under tool_result/chroma_toolkit_result.
    output_file (str): Target output structure file path.
```

How to use tool *chroma_monomer* :

```python
response = await client.session.call_tool(
    "chroma_monomer",
    arguments={
        "length": 150,
        "steps": 500,
        "device": "cuda:0",
        "fmt": "cif",
        "dry_run": False
    }
)
result = client.parse_result(response)
output_file = result["output_file"]

```

#### Example parameter sets

```python
# 1) Main mode
{
    "length": 150,
    "steps": 500,
    "device": "cuda:0",
    "fmt": "cif",
    "dry_run": False
}

# 2) Variant mode
{
    "length": 100,
    "steps": 50,
    "fmt": "cif",
    "dry_run": True
}
```

### 2. Complex Protein Generation
The description of tool *chroma_complex*.

```text
Generates a multi-chain protein complex candidate for interface and assembly design studies.
Args:
    chains (str): Comma-separated chain lengths, e.g., '100,120', default '100,100'.
    steps (int): Diffusion sampling step count, default 500.
    device (str): Chroma execution device string, default 'cuda:0'.
    fmt (str): Output structure format in {'cif','pdb'}, default 'cif'.
    api_key (str | None): Chroma API key, default built-in key.
    dry_run (bool): Validate parameters without model sampling, default False.
Return:
    status (str): 'success' or 'error'.
    msg (str): Human-readable execution summary.
    output_dir (str): Run-specific output directory under tool_result/chroma_toolkit_result.
    output_file (str): Target output structure file path.
```

How to use tool *chroma_complex* :

```python
response = await client.session.call_tool(
    "chroma_complex",
    arguments={
        "chains": "100,120",
        "steps": 500,
        "device": "cuda:0",
        "fmt": "cif",
        "dry_run": False
    }
)
result = client.parse_result(response)
output_file = result["output_file"]

```

#### Example parameter sets

```python
# 1) Main mode
{
    "chains": "100,120",
    "steps": 500,
    "device": "cuda:0",
    "fmt": "cif",
    "dry_run": False
}

# 2) Variant mode
{
    "chains": "80,80,80",
    "steps": 50,
    "fmt": "pdb",
    "dry_run": True
}
```

### 3. Symmetry-Constrained Protein Generation
The description of tool *chroma_symmetry*.

```text
Generates a symmetry-constrained protein design candidate for oligomeric architecture exploration.
Args:
    group (str): Symmetry group label such as 'C_3' or 'D_2'.
    length (int): Residue count per protomer chain, default 100.
    steps (int): Diffusion sampling step count, default 500.
    num_chain_neighbors (int): Neighbor-chain count for symmetry conditioner, default 2.
    langevin_factor (float): Langevin factor for conditioned sampling, default 8.0.
    inverse_temperature (float): Inverse temperature for conditioned sampling, default 8.0.
    device (str): Chroma execution device string, default 'cuda:0'.
    fmt (str): Output structure format in {'cif','pdb'}, default 'cif'.
    api_key (str | None): Chroma API key, default built-in key.
    dry_run (bool): Validate parameters without model sampling, default False.
Return:
    status (str): 'success' or 'error'.
    msg (str): Human-readable execution summary.
    output_dir (str): Run-specific output directory under tool_result/chroma_toolkit_result.
    output_file (str): Target output structure file path.
```

How to use tool *chroma_symmetry* :

```python
response = await client.session.call_tool(
    "chroma_symmetry",
    arguments={
        "group": "C_3",
        "length": 80,
        "steps": 500,
        "num_chain_neighbors": 2,
        "langevin_factor": 8.0,
        "inverse_temperature": 8.0,
        "device": "cuda:0",
        "fmt": "cif",
        "dry_run": False
    }
)
result = client.parse_result(response)
output_file = result["output_file"]

```

#### Example parameter sets

```python
# 1) Main mode
{
    "group": "C_3",
    "length": 80,
    "steps": 500,
    "num_chain_neighbors": 2,
    "langevin_factor": 8.0,
    "inverse_temperature": 8.0,
    "device": "cuda:0",
    "fmt": "cif",
    "dry_run": False
}

# 2) Variant mode
{
    "group": "D_2",
    "length": 100,
    "steps": 50,
    "num_chain_neighbors": 3,
    "langevin_factor": 6.0,
    "inverse_temperature": 10.0,
    "fmt": "pdb",
    "dry_run": True
}
```
