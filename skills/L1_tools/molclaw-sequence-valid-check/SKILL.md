---
name: molclaw-sequence-valid-check
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__validate_protein_sequence`. Check if the input protein sequence is valid."
license: MIT license
metadata:
    skill-author: PJLab
---

# Protein Sequence Valid Check

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

### `validate_protein_sequence`

Validate that protein sequences contain only standard amino acids (case-insensitive; whitespace and '*' allowed).

**Arguments**

- `sequences` — List of protein sequences to validate.

**Returns**

Unified envelope; each item in valid_res contains index/sequence/is_valid/reason.

**Example call**

```python

response = await client.session.call_tool(
    "validate_protein_sequence",
    arguments={
        "sequences": sequence_list
    }
)
result = client.parse_result(response)
valid_res = result["valid_res"]
```
