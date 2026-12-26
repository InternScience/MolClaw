---
name: molclaw-drug-likeness
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw__calc_mol_drug_chemistry_descriptors`. Compute the drug-likeness metrics (QED score and Number of violations of Lipinski's Rule of Five) of the input candidate molecules (SMILES format)."
license: MIT license
metadata:
    skill-author: PJLab
---

# Molecular Drug-likeness Metrics Calculation

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

### `calc_mol_drug_chemistry_descriptors`

Compute molecular descriptors with RDKit.

**Arguments**

- `smiles_list` — List of SMILES.

**Returns**

Unified envelope; metrics is a list aligned with input order; unparsable molecules carry an error field at their position.

**Example call**

```python
response = await client.session.call_tool(
    "calc_mol_drug_chemistry_descriptors",
    arguments={
        "smiles_list": smiles_list

    }
)
result = client.parse_result(response)
druglikeness_metrics = result["metrics"]
```
