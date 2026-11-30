---
name: molclaw-mol2mol-sampling
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__optimize_molecule_mol2mol`. Generate new molecules sampling from the input molecule."
license: MIT license
metadata:
    skill-author: PJLab
---

# Mol2Mol Molecule Generation

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

### `optimize_molecule_mol2mol`

Similarity/scaffold/MMP-based optimization around a reference molecule (REINVENT4 Mol2Mol).

**Arguments**

- `smiles` — Reference molecule SMILES.
- `n` — Number of molecules to generate.
- `min_similarity` — Minimum Tanimoto similarity to the reference [0, 1].
- `prior_type` — scaffold_generic/scaffold/mmp/similarity/ high_similarity/medium_similarity.
- `lipinski` — Apply Lipinski filtering.
- `filter_preset` — none/minimal/default/strict.
- `max_results` — Maximum SMILES returned in the response (0 = all).

**Returns**

Unified envelope; output_smiles_list, n_generated, save_smiles_file.

**Example call**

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
