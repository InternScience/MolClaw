---
name: molclaw-mol-structure-metrics
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw__calc_mol_structure_complexity`. Compute a set of molecular structure complexity descriptors for a list of SMILES strings, returning detailed metrics for each molecule including the number of rotatable bonds, total/aromatic/aliphatic/saturated rings, heteroatoms, and bridgehead atoms, as well as the fraction of sp³-hybridized carbon atoms (Fsp³)."
license: MIT license
metadata:
    skill-author: PJLab
---

# Molecular Structure Properties Calculation

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

### `calc_mol_structure_complexity`

Compute molecular descriptors with RDKit.

**Arguments**

- `smiles_list` — List of SMILES.

**Returns**

Unified envelope; metrics is a list aligned with input order; unparsable molecules carry an error field at their position.

**Example call**

```python
response = await client.session.call_tool(
    "calc_mol_structure_complexity",
    arguments={
        "smiles_list": smiles_list

    }
)
result = client.parse_result(response)
metrics = result["metrics"]
```
