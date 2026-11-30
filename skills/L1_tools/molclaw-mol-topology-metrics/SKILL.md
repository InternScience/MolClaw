---
name: molclaw-mol-topology-metrics
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__calc_molecule_descriptors`. Compute a comprehensive set of topological descriptors for a list of SMILES strings, returning the Topological Polar Surface Area (TPSA), a series of valence and non-valence molecular connectivity indices (Chi0–Chi4), the Hall–Kier alpha value, and Kappa shape indices (Kappa1–Kappa3) for each input molecule."
license: MIT license
metadata:
    skill-author: PJLab
---

# Molecular Topology Properties Calculation

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

### `calc_molecule_descriptors`

Compute molecular descriptors with RDKit.

**Arguments**

- `smiles_list` — List of SMILES.
- `group` — Use `"topology"` for TPSA, Chi/Kappa topological indices.

**Returns**

Unified envelope; metrics is a list aligned with input order; unparsable molecules carry an error field at their position.

**Example call**

```python
response = await client.session.call_tool(
    "calc_molecule_descriptors",
    arguments={
        "smiles_list": smiles_list,
        "group": "topology"
    }
)
result = client.parse_result(response)
metrics = result["metrics"]
```
