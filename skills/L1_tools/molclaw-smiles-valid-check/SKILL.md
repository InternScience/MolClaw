---
name: molclaw-smiles-valid-check
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__validate_smiles`. Check if the input molecule SMILES string is valid."
license: MIT license
metadata:
    skill-author: PJLab
---

# Molecule SMILES Valid Check

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

### `validate_smiles`

Validate that a list of SMILES strings is parsable by RDKit.

**Arguments**

- `smiles_list` — List of SMILES to validate.

**Returns**

Unified envelope; each item in valid_res contains index/smiles/is_valid/reason.

**Example call**

```python
response = await client.session.call_tool(
    "validate_smiles",
    arguments={
        "smiles_list": smiles_list
    }
)
result = client.parse_result(response)
valid_res = result["valid_res"]
```
