---
name: molclaw-fix-pdb
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__fix_pdb`. Repair and clean PDB or mmCIF structures with PDBFixer, returning a repaired PDB path and topology counts."
license: MIT license
metadata:
    skill-author: PJLab
---

# PDBFixer Repair

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

## Usage

### 1. PDB Repair

**Tool** `fix_pdb`

Repair a protein structure with PDBFixer (add missing atoms/hydrogens, handle non-standard residues, etc.). Equivalent pre-docking recipe: fix_pdb(path, keep_heterogens="none", add_atoms="hydrogen", ph=7.0)

**Arguments**

- `pdb_file_path` — Input PDB/mmCIF path.
- `output_file` — Output path; None auto-generates under workspace/pdbfixer.
- `keep_heterogens` — Heterogen retention policy none/water/all.
- `add_atoms` — Atom addition policy all/heavy/hydrogen/none.
- `replace_nonstandard` — Whether to replace non-standard residues.
- `add_residues` — Whether to build missing residues (can be significantly slower).
- `ph` — Protonation pH for hydrogen addition, range [0, 14].
- `timeout` — Subprocess timeout seconds; None uses MOLCLAW_PDBFIXER_TIMEOUT.

**Returns**

Unified envelope; fix_pdb_file_path is the output file.

**Example call**

```python
response = await client.session.call_tool(
    "fix_pdb",
    arguments={
        "pdb_file_path": "/path/to/input.pdb",
        "output_file": None,
        "keep_heterogens": "none",
        "add_atoms": "hydrogen",
        "replace_nonstandard": True,
        "add_residues": False,
        "ph": 7.0,
    }
)
result = client.parse_result(response)
output_file = result.get("fix_pdb_file_path")

```

#### Example parameter sets

```python
# 1) Main mode: basic repair with hydrogens added
{
    "pdb_file_path": "/path/to/input.pdb",
    "add_atoms": "hydrogen"
}

# 2) Variant mode: keep waters and heterogens, write explicit output
{
    "pdb_file_path": "/path/to/input.pdb",
    "keep_heterogens": "all",
    "output_file": "/path/to/repaired.pdb"
}
```

Schema migration note (old → new): `input_path`→`pdb_file_path` (required); `add_hydrogens`/`remove_water`/`remove_heterogens` booleans replaced by `add_atoms` (all/heavy/hydrogen/none) and `keep_heterogens` (none/water/all); `add_missing_residues`→`add_residues`; `keep_chains` and `dry_run` removed; `replace_nonstandard` now defaults to True; result path field is `fix_pdb_file_path` (also listed in `files`).
