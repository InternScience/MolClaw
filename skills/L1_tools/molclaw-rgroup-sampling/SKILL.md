---
name: molclaw-rgroup-sampling
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__generate_rgroup_by_scaffold`, `mcp__molclaw-scp__generate_rgroup_by_scaffold_name`. Generate new molecules sampling from the input scaffold."
license: MIT license
metadata:
    skill-author: PJLab
---

# Molecule Generation from Scaffold

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

### `generate_rgroup_by_scaffold`

Generate R-group-decorated molecules on a given scaffold (LibInvent).

**Arguments**

- `scaffold` — Scaffold SMILES with R-group markers, e.g. "c1ccc([*:1])cc1C(=O)N[*:2]".
- `n` — Number of molecules to generate.
- `filter_preset` — none/minimal/default/strict.
- `lipinski` — Apply Lipinski filtering.
- `max_results` — Maximum SMILES returned in the response (0 = all).

**Returns**

Unified envelope; output_smiles_list (decorated_smiles), n_generated, save_smiles_file.

**Example call**

```python
response = await client.session.call_tool(
    "generate_rgroup_by_scaffold",
    arguments={
        "scaffold": scaffold,
        "n": n,
        "lipinski": True,
        "filter_preset": filter_type
    }
)
result = client.parse_result(response)
output_smiles_list = result["output_smiles_list"]
```
