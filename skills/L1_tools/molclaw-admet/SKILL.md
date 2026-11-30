---
name: molclaw-admet
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__predict_admet`. Predict the ADMET (absorption, distribution, metabolism, excretion, and toxicity) properties of the input molecules."
license: MIT license
metadata:
    skill-author: PJLab
---

# ADMET Properties Prediction

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

The description of tool *predict_admet*.

```text
预测 41 项 ADMET 属性 + DrugBank 百分位 + 8 项 RDKit 理化性质。

        Args:
            smiles_list: SMILES 列表（与 smiles_file 二选一）。
            smiles_file: SMILES 文件路径（.txt 每行一个或 .csv 含 smiles 列）。
            include_content: 是否在响应中返回完整 json_content。
                结果很大时建议设 False，仅从 files 下载 JSON。
            output_dir: 输出目录；相对路径放到 MCP workspace 下。

        Returns:
            统一 envelope；json_content（可选）、json_file、n_input、
            n_predicted。依赖 admet_ai、pandas、rdkit。
```

How to use tool *predict_admet* :

```python
response = await client.session.call_tool(
    "predict_admet",
    arguments={
        "smiles_list": smiles_list,
        "smiles_file": ''
    }
)
result = client.parse_result(response)
admet_predictions = result["json_content"]
```
