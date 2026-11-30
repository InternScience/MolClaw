---
name: molclaw-mol-hbond-metrics
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__calc_molecule_descriptors`. Compute hydrogen bonding-related properties for a list of SMILES strings, specifically determining the number of hydrogen bond donors and acceptors for each input molecule."
license: MIT license
metadata:
    skill-author: PJLab
---

# Molecular Hydrogen Bonding-related Properties Calculation

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

### `calc_molecule_descriptors`

Compute molecular descriptors with RDKit.

**Arguments**

- `smiles_list` — List of SMILES.
- `group` — Use `"hbond"` for HBD, HBA.

**Returns**

Unified envelope; metrics is a list aligned with input order; unparsable molecules carry an error field at their position.

**Example call**

```python
response = await client.session.call_tool(
    "calc_molecule_descriptors",
    arguments={
        "smiles_list": smiles_list,
        "group": "hbond"
    }
)
result = client.parse_result(response)
metrics = result["metrics"]
```
