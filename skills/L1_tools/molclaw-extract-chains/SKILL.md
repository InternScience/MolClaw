---
name: molclaw-extract-chains
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__list_pdb_chains`, `mcp__molclaw-scp__extract_pdb_chains`. Extract protein sequence of each chain from the protein structure file (pdb format)."
license: MIT license
metadata:
    skill-author: PJLab
---

# Extract Protein Chains

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

### `list_pdb_chains`

List chains in a PDB that can build polypeptide sequences, with their sequences. Only the first model is read; non-polymer chains are ignored and recorded in ignored_chains.

**Arguments**

- `pdb_file_path` — PDB file path.

**Returns**

Unified envelope; chains is [{chain, sequence}].

**Example call**

```python
response = await client.session.call_tool(
    "list_pdb_chains",
    arguments={
        "pdb_file_path": fixed_pdb_path
    }
)
result = client.parse_result(response)
protein_chains = result['chains']
```

To save selected chains, call `extract_pdb_chains` with `pdb_file_path` and `chain_ids`. The result contains the saved PDB path in `out_file`.
