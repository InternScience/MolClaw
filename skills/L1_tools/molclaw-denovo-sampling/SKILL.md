---
name: molclaw-denovo-sampling
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__generate_molecules_denovo`. Generate new molecules de novo."
license: MIT license
metadata:
    skill-author: PJLab
---

# Molecule Generation De Novo

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

### `generate_molecules_denovo`

De novo small-molecule generation (REINVENT4). Each call spawns a REINVENT subprocess and loads the prior (~80-95 MB); first/cold starts are slow, and complex filters add runtime.

**Arguments**

- `n` — Number of molecules to generate (positive integer).
- `filter_preset` — Filter preset none/minimal/default/strict/druglike/all.
- `lipinski` — Apply Lipinski rule filtering.
- `max_results` — Maximum SMILES returned in the response (0 = all).

**Returns**

Unified envelope; output_smiles_list (possibly truncated), n_generated, save_smiles_file (full CSV).

**Example call**

```python
response = await client.session.call_tool(
    "generate_molecules_denovo",
    arguments={
        "n": n,
        "lipinski": True,
        "filter_preset": filter_type
    }
)
result = client.parse_result(response)
output_smiles_list = result["output_smiles_list"]
```
