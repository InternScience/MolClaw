---
name: molclaw-denovo-sampling
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__generate_molecules_denovo`. Generate new molecules de novo."
license: MIT license
metadata:
    skill-author: PJLab
---

# Molecule Generation De Novo

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

The description of tool *generate_molecules_denovo*.

```text
从零生成小分子（REINVENT4 de novo）。

        每次调用会启动 REINVENT 子进程并加载 prior（约 80–95 MB），
        首次/冷启动较慢；复杂过滤会进一步增加耗时。

        Args:
            n: 生成数量（正整数）。
            filter_preset: 过滤器预设 none/minimal/default/strict/druglike/all。
            lipinski: 是否应用 Lipinski 规则过滤。
            max_results: 响应中最多返回多少个 SMILES（0=全部）。

        Returns:
            统一 envelope；output_smiles_list（可能截断）、n_generated、
            save_smiles_file（完整 CSV）。
```

How to use tool *generate_molecules_denovo* :

```python
response = await client.session.call_tool(
    "generate_molecules_denovo",
    arguments={
        "n": n,
        "lipinski": True,
        "filter_preset": filter_type
    }
)
result = client.parse_result(response)
output_smiles_list = result["output_smiles_list"]
```
