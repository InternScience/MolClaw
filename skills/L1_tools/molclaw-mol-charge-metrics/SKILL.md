---
name: molclaw-mol-charge-metrics
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__calc_molecule_descriptors`. Compute Gasteiger partial charges and formal charge for a list of SMILES strings, returning the minimum, maximum, average, and range of the Gasteiger charges alongside the formal charge for each molecule."
license: MIT license
metadata:
    skill-author: PJLab
---

# Molecular Charge-related Properties Calculation

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

### `calc_molecule_descriptors`

Compute molecular descriptors with RDKit.

**Arguments**

- `smiles_list` — List of SMILES.
- `group` — Use `"charge"` for Gasteiger charge statistics, formal charge.

**Returns**

Unified envelope; metrics is a list aligned with input order; unparsable molecules carry an error field at their position.

**Example call**

```python
response = await client.session.call_tool(
    "calc_molecule_descriptors",
    arguments={
        "smiles_list": smiles_list,
        "group": "charge"
    }
)
result = client.parse_result(response)
metrics = result["metrics"]
```
