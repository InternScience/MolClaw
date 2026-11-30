---
name: molclaw-mol-topology-metrics
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__calc_molecule_descriptors`. Compute a comprehensive set of topological descriptors for a list of SMILES strings, returning the Topological Polar Surface Area (TPSA), a series of valence and non-valence molecular connectivity indices (Chi0–Chi4), the Hall–Kier alpha value, and Kappa shape indices (Kappa1–Kappa3) for each input molecule."
license: MIT license
metadata:
    skill-author: PJLab
---

# Molecular Topology Properties Calculation

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

The description of tool *calc_molecule_descriptors*.

```text
计算分子描述符（RDKit）。通过 group 选择一组指标，避免工具爆炸。

        Args:
            smiles_list: SMILES 列表。
            group: 指标组：
                basic - 分子式、分子量、重原子/键数、价电子、形式电荷；
                hydrophobicity - LogP、摩尔折射率；
                hbond - HBD、HBA；
                structure_complexity - 可旋转键、环数、杂原子、桥头原子；
                topology - TPSA、Chi/Kappa 拓扑指数；
                drug_chemistry - QED、Lipinski 违规数；
                charge - Gasteiger 电荷统计、形式电荷；
                complexity - 自定义复杂度、芳香原子比例、非球形度。

        Returns:
            统一 envelope；metrics 为与输入顺序对应的列表，
            无法解析的分子在对应位置返回 error 字段。
```

How to use tool *calc_molecule_descriptors*:

```python
response = await client.session.call_tool(
    "calc_molecule_descriptors",
    arguments={
        "smiles_list": smiles_list,
        "group": "topology"
    }
)
result = client.parse_result(response)
metrics = result["metrics"]
```
