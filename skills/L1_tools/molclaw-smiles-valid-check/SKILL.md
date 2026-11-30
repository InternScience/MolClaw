---
name: molclaw-smiles-valid-check
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__validate_smiles`. Check if the input molecule SMILES string is valid."
license: MIT license
metadata:
    skill-author: PJLab
---

# Molecule SMILES Valid Check

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

The description of tool *validate_smiles*.

```text
用 RDKit 校验 SMILES 列表是否可解析。

        Args:
            smiles_list: 待校验的 SMILES 列表。

        Returns:
            统一 envelope；valid_res 中每项包含 index/smiles/is_valid/reason。
```

How to use tool *validate_smiles* :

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
