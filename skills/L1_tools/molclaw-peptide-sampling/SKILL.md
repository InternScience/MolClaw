---
name: molclaw-peptide-sampling
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw__get_pepinvent_templates`, `mcp__molclaw__get_pepinvent_amino_acids`, `mcp__molclaw__generate_peptide_by_peptide`, `mcp__molclaw__generate_peptide_by_template`. Generate new peptide molecules sampling from the input peptide sequence."
license: MIT license
metadata:
    skill-author: PJLab
---

# Peptide Molecule Generation

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

### `generate_peptide_by_peptide`

Peptide generation conditioned on a given peptide (residue-SMILES string) (PepInvent).

**Arguments**

- `peptide` — Residue SMILES separated by '|?|', e.g. "N[C@@H](CCCCN)C(=O)|?|N[C@@H](CC(C)C)C(=O)".
- `n` — Number of molecules to generate.
- `filter_preset` — none/minimal/default/strict.
- `mw_min` / `mw_max` — Molecular-weight range (0 = unlimited).
- `max_results` — Maximum SMILES returned in the response (0 = all).

**Returns**

Unified envelope; output_smiles_list, n_generated, save_smiles_file.

**Example call**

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
