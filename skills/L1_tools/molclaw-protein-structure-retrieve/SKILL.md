---
name: molclaw-protein-structure-retrieve
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__fetch_protein_structure_by_gene`, `mcp__molclaw-scp__fetch_protein_structure_by_pdb`, `mcp__molclaw-scp__fetch_protein_structure_by_uniprot`. Retrieve and download a protein structure file (.pdb or .cif) using a gene name, UniProt ID, or PDB ID."
license: MIT license
metadata:
    skill-author: PJLab
---

# Retrieve Protein Structure 

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

**Scene 1**: If the **gene name** is provided, please use tool *fetch_protein_structure_by_gene*.

The description of tool *fetch_protein_structure_by_gene*.

```text
按基因名检索并下载蛋白质结构（PDB 实验结构优先，失败回退 AlphaFold）。

        流程：基因名 -> UniProt ID -> RCSB 搜索 -> 按策略排序 -> 下载
        并自动提取目标 UniProt 对应的链。单次调用可能耗时数十秒。

        Args:
            gene_name: 基因名，如 TP53。
            organism: **NCBI Taxonomy ID** 字符串，默认 "9606"（人），
                "10090"（小鼠）。注意与 fetch_protein_sequence 的物种名不同。
            sort_by: "length"（默认，优先覆盖最完整的结构）或
                "resolution"（优先分辨率最高的结构）。
            output_dir: 输出目录；相对路径会放到 MCP workspace 下。

        Returns:
            统一 envelope；prot_structure_path 为服务器本地文件路径。
```

How to use tool *fetch_protein_structure_by_gene* :

```python
response = await client.session.call_tool(
    "fetch_protein_structure_by_gene",
    arguments={
        "gene_name": gene_name,
        "organism": "9606",
        "sort_by": "length"
    }
)
result = client.parse_result(response)
prot_structure_path = result["prot_structure_path"]
```

**Scene 2**: If the **UniProt ID** is provided, please use tool *fetch_protein_structure_by_uniprot*.

The description of tool *fetch_protein_structure_by_uniprot*.

```text
按 UniProt ID 检索并下载蛋白质结构（PDB 优先，回退 AlphaFold）。

        Args:
            uniprot_id: UniProt ID，如 P04637。
            sort_by: "length" 或 "resolution"。
            output_dir: 输出目录；相对路径会放到 MCP workspace 下。

        Returns:
            统一 envelope；prot_structure_path 为服务器本地文件路径。
```

How to use tool *fetch_protein_structure_by_uniprot* :

```python
response = await client.session.call_tool(
    "fetch_protein_structure_by_uniprot",
    arguments={
        "uniprot_id": uniprot_id,
        "sort_by": "length"
    }
)
result = client.parse_result(response)
prot_structure_path = result["prot_structure_path"]
```

**Scene 3**: If the **PDB ID** is provided, please use tool *fetch_protein_structure_by_pdb*.

The description of tool *fetch_protein_structure_by_pdb*.

```text
按 PDB ID 直接下载结构，可选只保留指定链。

        Args:
            pdb_id: 4 位 PDB ID，如 5XYF、1AKE。
            chains: 要保留的链 ID 列表；None 表示下载完整结构。
            output_dir: 输出目录；相对路径会放到 MCP workspace 下。

        Returns:
            统一 envelope；prot_structure_path 为服务器本地文件路径。
```

How to use tool *fetch_protein_structure_by_pdb* :

```python
response = await client.session.call_tool(
    "fetch_protein_structure_by_pdb",
    arguments={
        "pdb_id": pdb_id
    }
)
result = client.parse_result(response)
prot_structure_path = result["prot_structure_path"]
```
