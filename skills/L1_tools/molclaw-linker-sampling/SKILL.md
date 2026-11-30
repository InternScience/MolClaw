---
name: molclaw-linker-sampling
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__generate_linker_by_warhead_pair_name`, `mcp__molclaw-scp__generate_linker_by_warheads`. Generate new molecules sampling from the input two warhead fragments."
license: MIT license
metadata:
    skill-author: PJLab
---

# Molecule Generation from Warhead Fragments

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

### `generate_linker_by_warheads`

Design linkers from two warhead fragments (LinkInvent).

**Arguments**

- `warheads` — Two fragments with '*' attachment points, separated by '|', e.g. "*c1ccc(O)cc1|*N1CCNCC1".
- `n` — Number of molecules to generate.
- `filter_preset` — none/minimal/default/strict.
- `lipinski` — Apply Lipinski filtering.
- `min_linker_atoms` — Minimum linker atom count (0 = unlimited).
- `max_linker_atoms` — Maximum linker atom count (0 = unlimited).
- `max_results` — Maximum SMILES returned in the response (0 = all).

**Returns**

Unified envelope; output_smiles_list (linked_smiles), n_generated, save_smiles_file.

**Example call**

```python
response = await client.session.call_tool(
    "generate_linker_by_warheads",
    arguments={
        "warheads": warheads,
        "n": n,
        "lipinski": True,
        "filter_preset": filter_type,
        "min_linker_atoms": min_linker_atoms,
        "max_linker_atoms": max_linker_atoms
    }
)
result = client.parse_result(response)
output_smiles_list = result["output_smiles_list"]
```
