---
name: reference_gmx_mmpbsa_propro
description: Tool reference for the MCP `gmx_mmpbsa_propro_gb` / `gmx_mmpbsa_propro_pb` / `gmx_mmpbsa_propro_both` / `gmx_mmpbsa_propro_index` call that calculates protein-protein free energy.
license: MIT license
metadata:
    skill-author: PJLab
---

# gmx_mmpbsa_propro_gb / gmx_mmpbsa_propro_pb / gmx_mmpbsa_propro_both / gmx_mmpbsa_propro_index Reference

## Usage

### 1. Scenario Description

Run `gmx_MMPBSA_propro` inside the prepared protein-only MD directory to compute GB, PB, or both binding energies.

Args:
- `work_dir` (str): `prepare_protein_md_run` `run_dir` containing `em.gro`, `md.xtc`, `md.tpr`, `topol.top`, etc. (required).
- `method` (str): Calculation mode, one of `['gb', 'pb', 'both']` (default: `'gb'`).
- `nproc` (int | str): MPI process count (default: 16).
- `skip_mmpbsa` (bool): If True, only builds the index file (default: False).
- `gro` (str | None): Optional override for the GRO file path (default: None).
- `dry_run` (bool): Validate inputs without executing the full calculation (default: False).

Return:
- `status` (str): `'success'`, `'error'`, or `'partial_success'`.
- `msg` (str): Summary or error message.
- `output_dir` (str): Result directory under `tool_result/gmx_mmpbsa_propro_result`.
- `work_dir` (str): Resolved absolute path of the input workspace.
- `method` (str): Effective calculation method.
- `nproc` (int): Effective process count.
- `skip_mmpbsa` (bool): Effective flag used.
- `dry_run` (bool): Effective flag used.
- `resolved_inputs` (dict): Absolute paths selected for inputs.
- `output_files` (dict): Key output paths (index files, `gb_result_csv`, `pb_result_csv`).
- `metrics` (dict): Parsed binding energy metrics (e.g., DELTA G values).

### 2. How to use tool `gmx_mmpbsa_propro_gb` / `gmx_mmpbsa_propro_pb` / `gmx_mmpbsa_propro_both` / `gmx_mmpbsa_propro_index`

```python
response = await client.session.call_tool(
    "gmx_mmpbsa_propro_gb",
    arguments={
        "work_dir": "Protein_MD_01",
        "nproc": 32,
        "dry_run": False,
    },
)
result = client.parse_result(response)
```

#### Example parameter sets

1. **Production GB run** (matching `python gmx_mmpbsa_propro.py -g em.gro --method gb --nproc 64` documented in the CLI guide)

```python
{
    "work_dir": "Protein_MD_01",
    "method": "gb",
    "nproc": 64,
    "skip_mmpbsa": False,
}
```

2. **Dual-mode variant** (inspired by the `gmx_mmpbsa_propro_gb` / `gmx_mmpbsa_propro_pb` / `gmx_mmpbsa_propro_both` / `gmx_mmpbsa_propro_index` validations with both modes enabled)

```python
{
    "work_dir": "Protein_MD_02",
    "method": "both",
    "nproc": 32,
    "skip_mmpbsa": False,
}
```
