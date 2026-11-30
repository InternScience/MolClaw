---
name: molclaw-esmfold
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__predict_protein_structure_esmfold`. Use ESMFold model to predict 3D structure of the input protein sequence."
license: MIT license
metadata:
    skill-author: PJLab
---

# Protein Structure Prediction

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

The description of tool *predict_protein_structure_esmfold*.

```text
用 ESMFold 从序列预测蛋白质 3D 结构（单链，最多 1024 aa）。

        模型为进程内单例懒加载；首次调用会加载约 700 MB 权重。
        GPU 不可用时自动回退 CPU，但 CPU 推理很慢。

        Args:
            sequence: 单字母氨基酸序列。
            output_dir: PDB 输出目录；相对路径放到 MCP workspace 下。
            device: 可选设备覆盖，如 "cuda:1"、"cpu"。

        Returns:
            统一 envelope；pdb_path、mean_plddt、sequence_length、device。
```

How to use tool *predict_protein_structure_esmfold* :

```python
response = await client.session.call_tool(
    "predict_protein_structure_esmfold",
    arguments={
        "sequence": sequence
    }
)
result = client.parse_result(response)
pred_protein_structure = result["pdb_path"]
```
