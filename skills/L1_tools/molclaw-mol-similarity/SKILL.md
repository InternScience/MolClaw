---
name: molclaw-mol-similarity
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__calc_common_fragments`, `mcp__molclaw-scp__calc_morgan_similarity`. Calculate both Tanimoto similarities and the count of shared structural fragments between a target molecule and a list of candidate molecules via Morgan fingerprints."
license: MIT license
metadata:
    skill-author: PJLab
---

# Molecule Similarity Calculation

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

**Scene 1**: Compute the Tanimoto similarities between a target molecule and a list of candidate molecules using Morgan fingerprints. Need to use the tool *calc_morgan_similarity*.

The description of tool *calc_morgan_similarity*.

```text
计算目标分子与候选分子的 Morgan 指纹 Tanimoto 相似度。

        Args:
            target_smiles: 目标分子 SMILES。
            candidate_smiles_list: 候选分子 SMILES 列表。
            radius: Morgan 指纹半径，默认 2。
            n_bits: 指纹长度，默认 2048。

        Returns:
            统一 envelope；similarities 为 [{smiles, score}]（score 0–1），
            invalid_smiles 列出无法解析的候选。
```

How to use tool *calc_morgan_similarity* :

```python
response = await client.session.call_tool(
    "calc_morgan_similarity",
    arguments={
        "target_smiles": target_smiles,
        "candidate_smiles_list": candidate_smiles_list,
        "radius": radius,
        "n_bits": n_bits
    }
)
result = client.parse_result(response)
similarities = result["similarities"]
```

**Scene 2**: Compute the count of shared structural fragments between a target molecule and a list of candidate molecules using Morgan fingerprints. Need to use the tool *calc_common_fragments*.

The description of tool *calc_common_fragments*.

```text
计算目标分子与候选分子的共同 Morgan 片段数量。

        Args:
            target_smiles: 目标分子 SMILES。
            candidate_smiles_list: 候选分子 SMILES 列表。
            radius: Morgan 指纹半径，默认 2。

        Returns:
            统一 envelope；fragments_info 为
            [{smiles, common_fragment_count}]。
```

How to use tool *calc_common_fragments* :

```python
response = await client.session.call_tool(
    "calc_common_fragments",
    arguments={
        "target_smiles": target_smiles,
        "candidate_smiles_list": candidate_smiles_list,
        "radius": radius
    }
)
result = client.parse_result(response)
fragments_info = result["fragments_info"]
```
