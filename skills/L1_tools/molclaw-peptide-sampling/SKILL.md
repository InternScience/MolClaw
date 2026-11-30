---
name: molclaw-peptide-sampling
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__get_pepinvent_info`, `mcp__molclaw-scp__generate_peptide_by_peptide`, `mcp__molclaw-scp__generate_peptide_by_template`. Generate new peptide molecules sampling from the input peptide sequence."
license: MIT license
metadata:
    skill-author: PJLab
---

# Peptide Molecule Generation

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

The description of tool *generate_peptide_by_peptide*.

```text
基于给定的肽序列（SMILES 残基串）做肽类生成（PepInvent）。

        Args:
            peptide: 残基 SMILES 用 '|?|' 分隔，如
                "N[C@@H](CCCCN)C(=O)|?|N[C@@H](CC(C)C)C(=O)"。
            n: 生成数量。
            filter_preset: none/minimal/default/strict。
            mw_min / mw_max: 分子量范围（0=不限制）。
            max_results: 响应中最多返回多少个 SMILES（0=全部）。

        Returns:
            统一 envelope；output_smiles_list、n_generated、save_smiles_file。
```

How to use tool *generate_peptide_by_peptide* :

```python
response = await client.session.call_tool(
    "generate_peptide_by_peptide",
    arguments={
        "peptide": smiles,
        "n": n,
        "filter_preset": filter_type,
        "mw_min": mw_min,
        "mw_max": mw_max
    }
)
result = client.parse_result(response)
output_smiles_list = result["output_smiles_list"]
```
