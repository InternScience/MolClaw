---
name: molclaw-protein-ligand-mmpbsa
description: Execution-ready protein-ligand MM/GB(PB)SA workflow with explicit MCP handoffs and optional analysis.
license: MIT license
metadata:
    skill-author: PJLab
---

# Protein-Ligand MM/PBSA Workflow (Execution-Ready)

**Before calling the tools**

- Local files are not directly accessible by the server. Please upload them to the server using `molclaw-file-transfer` before execution. 
- For PDB file inputs, it is recommended to preprocess them using `molclaw-pdbfixer` before execution.
- Please refer to skill `molclaw-scp-server` to complete tool invocation.

## Canonical Toolchain

1. `fix_pdb` → cleans the receptor and returns `fix_pdb_file_path`.
2. `prepare_complex` → consumes the repaired protein plus ligand to build the MD workspace and writes `output_dir`.
3. `run_mmpbsa` → consumes `work_dir` to execute GB/PB calculations and emits CSV summaries.
4. `analyze_mmpbsa` (optional) → consumes `run_mmpbsa.output_dir` to derive plots/reports from the MM/PBSA results.

## SCP Tool Names (must use)

- `fix_pdb`
- `prepare_complex`
- `run_mmpbsa`
- `analyze_mmpbsa`

## Tool References

- `fix_pdb`: [tool reference](#fix_pdb-reference)
- `prepare_complex`: [tool reference](#prepare_complex-reference)
- `run_mmpbsa`: [tool reference](#run_mmpbsa-reference)
- `analyze_mmpbsa`: [tool reference](#analyze_mmpbsa-reference)

## Data Handover Contract

1. Transfer the repaired PDB from DrugSDA-Tool to DrugSDA-Model. Use the Model-side upload path as `prepare_complex.protein`.
2. `prepare_complex.output_dir` → `run_mmpbsa.work_dir` (required to contain em.gro, md.xtc, md.tpr, topol.top, ligand files).
3. `run_mmpbsa.output_dir` → `analyze_mmpbsa.work_dir` when analysis is enabled.

## Step Details

### Step 1: `fix_pdb`

Follow [the repair reference](#fix_pdb-reference). Use the returned `fix_pdb_file_path`. Transfer the repaired file to the Model service before the next call.

### Step 2: `prepare_complex`

- **Pre-flight checks**: confirm the repaired `protein` and `ligand` files are available on DrugSDA-Model, and any `pose` index is valid within the ligand file.
- **Inputs**: `protein`, `ligand`, `pose`, `gpu_ids`, `full_md`, `nvt_time`, `npt_time`, `md_time`, `ph`.
- **Optional stage**: short circuits such as `full_md=False` for quick workspace generation, but then downstream steps must adjust expectations.
- **Success criteria**: `status == "success"`, `output_dir` is non-empty, `files` contains `em.gro`/`md.xtc`/`topol.top`.
- **Fallback hints**: if GPU resources are oversubscribed, rerun with `gpu_ids` trimmed or `full_md=False`; if ligand conversion fails, switch to `.mol2` or `.pdb` input.

### Step 3: `run_mmpbsa`

- **Pre-flight checks**: `work_dir` exists and matches `prepare_complex.output_dir`; verify expected `em.gro`, `md.xtc`, and `topol.top` exist before invoking.
- **Inputs**: `work_dir`, `method` (gb/pb/both), `nproc`, `interval`, `startframe`, `endframe`, `generate_input`, `dry_run`.
- **Optional stage**: `method` controls whether GB, PB, or both runs execute; `dry_run=True` tests configuration without executing heavy compute.
- **Success criteria**: `status == "success"`, `gb_dir` or `pb_dir` is created, `results` dictionary contains energy estimates, required CSVs (`FINAL_RESULTS.csv`) exist.
- **Fallback hints**: on missing CSVs, check `nproc` limits or re-run with `generate_input=True`; if `dry_run` was left `True`, rerun with the actual run.

### Step 4: `analyze_mmpbsa` (optional)

- **Pre-flight checks**: `enable_analysis` flag `True` and `work_dir` equals `run_mmpbsa.output_dir`; confirm the CSV outputs are present.
- **Inputs**: `work_dir`.
- **Optional stage**: no extra per-file overrides are required in normal workflow usage.
- **Success criteria**: `status == "success"`, `output_dir` exists, `reports` dictionary lists generated PNG/CSV/MD artifacts.
- **Fallback hints**: treat analyzer failures as soft; log the `msg` and keep the `run_mmpbsa` results as the primary output.

## Agent Flow

1. **Protein repair → complex build**: pass the Model-side copy of the repaired receptor to `prepare_complex.protein`.
2. **Workspace build → free-energy run**: `prepare_complex.output_dir` becomes `run_mmpbsa.work_dir`, producing both `mmgbsa/FINAL_RESULTS.csv` and `mmpbsa/FINAL_RESULTS.csv` depending on `method`.
3. **Optional analysis**: when enabled, the analyzer consumes `run_mmpbsa.output_dir` (`work_dir`) to assemble summary plots, which are then surfaced through `analyze_mmpbsa.output_dir` and `reports`.
4. **Normalized insights**: every branch funnels into the same `work_dir` CSV artifacts so downstream agents can compare GB, PB, and analyzer outputs uniformly.

## Normalized Outputs (per workflow)

- `fix_pdb`: `fix_pdb_file_path` (cleaned receptor).
- `prepare_complex`: `output_dir`/`files` (workspace containing GROMACS artifacts).
- `run_mmpbsa`: `work_dir`, `gb_dir`, `pb_dir`, `results`, `command`.
- `analyze_mmpbsa`: `output_dir`, `reports`, `detected_mode`, `missing_files` (optional insights).

## Safety Checklist

- Never pass manual MD files instead of `prepare_complex.output_dir`.
- Treat any missing `output_file`/`output_dir` as a hard failure and stop before the next tool.
- Validate GPU/CPU resources before running long `run_mmpbsa` jobs (`nproc`, `gpu_ids`).
- If `method="both"`, ensure both PB and GB CSVs are created; otherwise, rerun with `method="pb"` or `"gb"` only.
- Surface actionable diagnostics (`missing file`, `invalid pose`, `transport error`) in the `msg` field.

## fix_pdb reference

See [the fix_pdb skill](../molclaw-fix-pdb/SKILL.md) for arguments and examples. Use the returned `fix_pdb_file_path` for the next step.

## prepare_complex reference

Builds the MD-ready complex for MM/PBSA runs so that downstream `run_mmpbsa` can rely on a structured workspace.

**Arguments**

- `protein` (str): Path to the cleaned receptor PDB (required).
- `ligand` (str): Ligand file (`sdf`, `mol2`, `pdbqt`, or `pdb`) (required).
- `pose` (int): Pose index inside the ligand file (default: 1).
- `gpu_ids` (str | None): Comma-separated GPU IDs (default: "0").
- `full_md` (bool): Run the full minimization/equilibration/production MD pipeline (default: True).
- `nvt_time`, `npt_time`, `md_time` (float): Equilibration/production durations in picoseconds (defaults 1.0, 1.0, 100.0).
- `ph` (float | None): Optional pH override for protonation modeling.

**Returns**

- `status` (str): `'success'` or `'error'`.
- `msg` (str): Summary or failure details.
- `run_dir` (str): Timestamped run directory under `tool_result/gmx_mmpbsa_result`.
- `output_dir` (str): Complex workspace containing MD artifacts.
- `files` (List[str] | None): Enumerated files produced in `output_dir` (e.g., `em.gro`, `md.xtc`).

### Example call

```python
response = await client.session.call_tool(
    "prepare_complex",
    arguments={
        "protein": "fixed_protein.pdb",
        "ligand": "ligand.sdf",
        "pose": 1,
        "gpu_ids": "0",
        "full_md": True,
        "nvt_time": 1.0,
        "npt_time": 1.0,
        "md_time": 100.0,
    },
)
result = client.parse_result(response)
complex_dir = result.get("output_dir")
```

### Example parameter sets

1. **Full MD workspace (mirrors gmxMMPBSA scripts default)**

```python
{
    "protein": "fixed_protein.pdb",
    "ligand": "ligand.sdf",
    "pose": 1,
    "gpu_ids": "0",
    "full_md": True,
    "nvt_time": 1.0,
    "npt_time": 1.0,
    "md_time": 100.0,
}
```

2. **Variant with extended GPU/PH controls**

```python
{
    "protein": "fixed_protein.pdb",
    "ligand": "ligand.pdb",
    "pose": 1,
    "gpu_ids": "0,1",
    "full_md": True,
    "nvt_time": 2.0,
    "npt_time": 2.0,
    "md_time": 120.0,
    "ph": 6.5,
}
```

Key output for the workflow: `output_dir` feeds both `run_mmpbsa.work_dir` and (when enabled) `analyze_mmpbsa.work_dir`.

## run_mmpbsa reference

Executes gmx_MMPBSA on the prepared workspace; writes GB/PB CSVs and returns parsed energy summaries for the workflow.

**Arguments**

- `work_dir` (str): Workspace from `prepare_complex` containing em.gro, md.xtc, md.tpr, topol.top, ligand files (required).
- `method` (str): Select `'gb'`, `'pb'`, or `'both'` (default: `'both'`).
- `nproc` (int | str): MPI process count (default: 32).
- `interval` (int): Frame sampling interval (default: 1).
- `startframe`, `endframe` (int): Frame range (defaults: 1 and large upper bound to cover all frames).
- `generate_input` (bool): Auto-create `mmpbsa.in` (default: True).
- `dry_run` (bool): Validate inputs without running the analysis (default: False).

**Returns**

- `status` (str): `'success'` or `'error'`.
- `msg` (str): Execution narrative or failure detail.
- `work_dir` (str): Echoes the input workspace.
- `output_dir` (str): Directory where results are written.
- `command` (str | None): Executed gmx_MMPBSA command (absent on dry runs).
- `gb_dir`, `pb_dir` (str | None): Output folders (e.g., `work_dir/mmgbsa`, `work_dir/mmpbsa`).
- `results` (Dict[str, Any]): Parsed energies from FINAL_RESULTS/FINAL_DECOMP.

### Example call

```python
response = await client.session.call_tool(
    "run_mmpbsa",
    arguments={
        "work_dir": "complex_workspace",
        "method": "both",
        "nproc": 32,
        "generate_input": True,
        "interval": 1,
    },
)
result = client.parse_result(response)
```

### Example parameter sets

1. **GB+PB default run**

```python
{
    "work_dir": "complex_workspace",
    "method": "both",
    "nproc": 32,
    "generate_input": True,
    "interval": 1,
}
```

2. **PB-only quick pass**

```python
{
    "work_dir": "complex_workspace",
    "method": "pb",
    "nproc": 16,
    "generate_input": False,
    "interval": 1,
}
```

Key outputs: `results` provides final MM/GB(PB) energies and `pb_dir`/`gb_dir` contain the expected CSV artifacts referenced by the workflow.

## analyze_mmpbsa reference

Reads the MM/PBSA workspace from `run_mmpbsa`, auto-detects CSV files, and emits plots/reports so analysts can interpret the binding energy distributions.

**Arguments**

- `work_dir` (str): Workspace produced by `prepare_complex` and `run_mmpbsa` (required).

**Returns**

- `status` (str): `'success'` or `'error'`.
- `msg` (str): Run summary or failure explanation.
- `work_dir` (str): Echoes the input workspace.
- `output_dir` (str): Reports directory (typically `work_dir/results`).
- `detected_mode` (str): One of `'dual'`, `'single_pb'`, `'single_gb'`, or `'none'`.
- `detected_inputs` (Dict[str, str | None]): Auto-detected CSV paths.
- `missing_files` (List[str]): Files that were expected but not found.
- `command` (str): Executed analyzer command line.
- `files`, `reports` (Dict[str, str | None]): Generated artifact paths (CSV, PNG, MD).

### Example call

```python
response = await client.session.call_tool(
    "analyze_mmpbsa",
    arguments={
        "work_dir": "complex_workspace",
    },
)
result = client.parse_result(response)
```

### Example parameter sets

1. **Default report generation**

```python
{
    "work_dir": "complex_workspace",
}
```

2. **Variant workspace**

```python
{
    "work_dir": "complex_workspace_alt",
}
```

Key outputs: `reports` and `files` capture the generated PNGs/CSVs that can populate the final workflow summary, while `detected_mode` indicates whether PB/GB runs were found.
