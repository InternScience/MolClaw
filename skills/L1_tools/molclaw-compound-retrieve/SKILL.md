---
name: molclaw-compound-retrieve
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__fetch_smiles_by_compound_name`. Retrieve SMILES strings by compound name using PubChem with an NCI resolver fallback."
license: MIT license
metadata:
    skill-author: PJLab
---

# Retrieve Compound SMILES

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

### `fetch_smiles_by_compound_name`

Batch-fetch SMILES from PubChem by compound name (IsomericSMILES preferred).

**Arguments**

- `compound_names` — List of compound names, e.g. ["aspirin", "caffeine"].

**Returns**

Unified envelope; retrieve_smiles is [{compound_name, smiles}]. PubChem is queried sequentially per name, so large lists take longer.

**Example call**

```python
response = await client.session.call_tool(
    "fetch_smiles_by_compound_name",
    arguments={
        "compound_names": compound_names
    }
)
result = client.parse_result(response)
retrieve_smiles = result["retrieve_smiles"]
```

## Related service tools

- `mcp__molclaw-scp__convert_smiles_to_smi` — Save each SMILES in a list as a .smi file (Open Babel).
