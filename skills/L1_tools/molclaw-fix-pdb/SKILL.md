---
name: molclaw-fix-pdb
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__fix_pdb`. Repair and clean PDB or mmCIF structures with PDBFixer, returning a repaired PDB path and topology counts."
license: MIT license
metadata:
    skill-author: PJLab
---

# PDBFixer Repair

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

## Usage

### 1. PDB Repair

The description of tool *fix_pdb*.

```text
用 PDBFixer 修复蛋白结构（补原子/氢、处理非标准残基等）。

        对接前处理的等价写法：
        fix_pdb(path, keep_heterogens="none", add_atoms="hydrogen", ph=7.0)

        Args:
            pdb_file_path: 输入 PDB/mmCIF 路径。
            output_file: 输出路径；None 自动生成到 workspace/pdbfixer。
            keep_heterogens: 杂原子保留策略 none/water/all。
            add_atoms: 补原子策略 all/heavy/hydrogen/none。
            replace_nonstandard: 是否替换非标准残基。
            add_residues: 是否补全缺失残基（可能显著变慢）。
            ph: 补氢 pH，范围 [0, 14]。
            timeout: 子进程超时秒数；None 使用 MOLCLAW_PDBFIXER_TIMEOUT。

        Returns:
            统一 envelope；fix_pdb_file_path 为输出文件。
```

How to use tool *fix_pdb* :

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
