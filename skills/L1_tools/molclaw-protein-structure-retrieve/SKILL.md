---
name: molclaw-protein-structure-retrieve
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__fetch_protein_structure_by_gene`, `mcp__molclaw-scp__fetch_protein_structure_by_pdb`, `mcp__molclaw-scp__fetch_protein_structure_by_uniprot`. Retrieve and download a protein structure file (.pdb or .cif) using a gene name, UniProt ID, or PDB ID."
license: MIT license
metadata:
    skill-author: PJLab
---

# Retrieve Protein Structure 

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

**Scene 1**: If the **gene name** is provided, please use tool *fetch_protein_structure_by_gene*.

### `fetch_protein_structure_by_gene`

Search and download a protein structure by gene name (experimental PDB structures preferred, AlphaFold fallback). Pipeline: gene name -> UniProt ID -> RCSB search -> rank by strategy -> download and automatically extract the chain matching the target UniProt. A single call may take tens of seconds.

**Arguments**

- `gene_name` — Gene name, e.g. TP53.
- `organism` — NCBI Taxonomy ID string, default "9606" (human), "10090" (mouse). Note this differs from the species name used by fetch_protein_sequence.
- `sort_by` — "length" (default, prefer most complete coverage) or "resolution" (prefer highest resolution).
- `output_dir` — Output directory; relative paths are placed under the MCP workspace.

**Returns**

Unified envelope; prot_structure_path is a server-local file path.

**Example call**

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

### `fetch_protein_structure_by_uniprot`

Search and download a protein structure by UniProt ID (PDB preferred, AlphaFold fallback).

**Arguments**

- `uniprot_id` — UniProt ID, e.g. P04637.
- `sort_by` — "length" or "resolution".
- `output_dir` — Output directory; relative paths are placed under the MCP workspace.

**Returns**

Unified envelope; prot_structure_path is a server-local file path.

**Example call**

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

### `fetch_protein_structure_by_pdb`

Download a structure directly by PDB ID, optionally keeping only specified chains.

**Arguments**

- `pdb_id` — 4-character PDB ID, e.g. 5XYF, 1AKE.
- `chains` — List of chain IDs to keep; None downloads the full structure.
- `output_dir` — Output directory; relative paths are placed under the MCP workspace.

**Returns**

Unified envelope; prot_structure_path is a server-local file path.

**Example call**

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
