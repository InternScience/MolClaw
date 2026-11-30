---
name: molclaw-mol2mol-sampling
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__optimize_molecule_mol2mol`. Generate new molecules sampling from the input molecule."
license: MIT license
metadata:
    skill-author: PJLab
---

# Mol2Mol Molecule Generation

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

The description of tool *optimize_molecule_mol2mol*.

```text
基于参考分子做相似性/骨架/MMP 优化（REINVENT4 Mol2Mol）。

        Args:
            smiles: 参考分子 SMILES。
            n: 生成数量。
            min_similarity: 与参考分子的最小 Tanimoto 相似度 [0, 1]。
            prior_type: scaffold_generic/scaffold/mmp/similarity/
                high_similarity/medium_similarity。
            lipinski: 是否应用 Lipinski 过滤。
            filter_preset: none/minimal/default/strict。
            max_results: 响应中最多返回多少个 SMILES（0=全部）。

        Returns:
            统一 envelope；output_smiles_list、n_generated、save_smiles_file。
```

How to use tool *optimize_molecule_mol2mol*:

```python
response = await client.session.call_tool(
    "optimize_molecule_mol2mol",
    arguments={
        "smiles": smiles,
        "n": n,
        "min_similarity": min_similarity,
        "prior_type": prior_type,
        "lipinski": True,
        "filter_preset": filter_type
    }
)
result = client.parse_result(response)
output_smiles_list = result["output_smiles_list"]
```
