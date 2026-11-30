---
name: molclaw-compound-retrieve
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__fetch_smiles_by_compound_name`. Retrieve SMILES strings by compound name using PubChem with an NCI resolver fallback."
license: MIT license
metadata:
    skill-author: PJLab
---

# Retrieve Compound SMILES

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

The description of tool *fetch_smiles_by_compound_name*.

```text
通过化合物名称从 PubChem 批量获取 SMILES（IsomericSMILES 优先）。

        Args:
            compound_names: 化合物名称列表，例如 ["aspirin", "caffeine"]。

        Returns:
            统一 envelope；retrieve_smiles 为 [{compound_name, smiles}]。
            单次调用会顺序请求 PubChem，名称较多时耗时较长。
```

How to use tool *fetch_smiles_by_compound_name* :

```python
response = await client.session.call_tool(
    "fetch_smiles_by_compound_name",
    arguments={
        "compound_names": compound_names
    }
)
result = client.parse_result(response)
retrieve_smiles = result["retrieve_smiles"]
```

## Related service tools

- `mcp__molclaw-scp__convert_smiles_to_smi` — 把 SMILES 列表逐个保存为 .smi 文件（Open Babel）。
