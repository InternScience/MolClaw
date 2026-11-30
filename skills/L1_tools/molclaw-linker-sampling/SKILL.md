---
name: molclaw-linker-sampling
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__generate_linker_by_warhead_pair_name`, `mcp__molclaw-scp__generate_linker_by_warheads`. Generate new molecules sampling from the input two warhead fragments."
license: MIT license
metadata:
    skill-author: PJLab
---

# Molecule Generation from Warhead Fragments

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

The description of tool *generate_linker_by_warheads*.

```text
用两个 warhead 片段设计连接子（LinkInvent）。

        Args:
            warheads: 两个含 '*' 连接点的片段，用 '|' 分隔，如
                "*c1ccc(O)cc1|*N1CCNCC1"。
            n: 生成数量。
            filter_preset: none/minimal/default/strict。
            lipinski: 是否应用 Lipinski 过滤。
            min_linker_atoms: linker 最小原子数（0=不限制）。
            max_linker_atoms: linker 最大原子数（0=不限制）。
            max_results: 响应中最多返回多少个 SMILES（0=全部）。

        Returns:
            统一 envelope；output_smiles_list（linked_smiles）、
            n_generated、save_smiles_file。
```

How to use tool *generate_linker_by_warheads* :

```python
response = await client.session.call_tool(
    "generate_linker_by_warheads",
    arguments={
        "warheads": warheads,
        "n": n,
        "lipinski": True,
        "filter_preset": filter_type,
        "min_linker_atoms": min_linker_atoms,
        "max_linker_atoms": max_linker_atoms
    }
)
result = client.parse_result(response)
output_smiles_list = result["output_smiles_list"]
```
