---
name: molclaw-sequence-valid-check
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__validate_protein_sequence`. Check if the input protein sequence is valid."
license: MIT license
metadata:
    skill-author: PJLab
---

# Protein Sequence Valid Check

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

The description of tool *validate_protein_sequence*.

```text
校验蛋白质序列是否只包含标准氨基酸（不区分大小写，允许空白和 '*'）。

        Args:
            sequences: 待校验的蛋白质序列列表。

        Returns:
            统一 envelope；valid_res 中每项包含 index/sequence/is_valid/reason。
```

How to use tool *validate_protein_sequence* :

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
