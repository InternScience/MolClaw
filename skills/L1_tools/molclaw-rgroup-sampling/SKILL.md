---
name: molclaw-rgroup-sampling
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__generate_rgroup_by_scaffold`, `mcp__molclaw-scp__generate_rgroup_by_scaffold_name`. Generate new molecules sampling from the input scaffold."
license: MIT license
metadata:
    skill-author: PJLab
---

# Molecule Generation from Scaffold

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

The description of tool *generate_rgroup_by_scaffold*.

```text
在给定骨架上生成 R 基团装饰分子（LibInvent）。

        Args:
            scaffold: 含 R 基团标记的骨架 SMILES，如
                "c1ccc([*:1])cc1C(=O)N[*:2]"。
            n: 生成数量。
            filter_preset: none/minimal/default/strict。
            lipinski: 是否应用 Lipinski 过滤。
            max_results: 响应中最多返回多少个 SMILES（0=全部）。

        Returns:
            统一 envelope；output_smiles_list（decorated_smiles）、
            n_generated、save_smiles_file。
```

How to use tool *generate_rgroup_by_scaffold* :

```python
response = await client.session.call_tool(
    "generate_rgroup_by_scaffold",
    arguments={
        "scaffold": scaffold,
        "n": n,
        "lipinski": True,
        "filter_preset": filter_type
    }
)
result = client.parse_result(response)
output_smiles_list = result["output_smiles_list"]
```
