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
2. `prepare_complex_setup` / `prepare_complex_md` → consumes the repaired protein plus ligand to build the MD workspace and writes `output_dir`.
3. `run_mmpbsa_gb` / `run_mmpbsa_pb` / `run_mmpbsa_both` → consumes `work_dir` to execute GB/PB calculations and emits CSV summaries.
4. `analyze_mmpbsa` (optional) → consumes `run_mmpbsa_gb / run_mmpbsa_pb / run_mmpbsa_both.output_dir` to derive plots/reports from the MM/PBSA results.

## SCP Tool Names (must use)

- `fix_pdb`
- `prepare_complex_setup` / `prepare_complex_md`
- `run_mmpbsa_gb` / `run_mmpbsa_pb` / `run_mmpbsa_both`
- `analyze_mmpbsa`

## Tool References

- `fix_pdb`: [tool reference](reference_fix_pdb.md)
- `prepare_complex_setup` / `prepare_complex_md`: [tool reference](reference_prepare_complex.md)
- `run_mmpbsa_gb` / `run_mmpbsa_pb` / `run_mmpbsa_both`: [tool reference](reference_run_mmpbsa.md)
- `analyze_mmpbsa`: [tool reference](reference_analyze_mmpbsa.md)

## Data Handover Contract

1. Transfer the repaired PDB from DrugSDA-Tool to DrugSDA-Model. Use the Model-side upload path as `prepare_complex_setup / prepare_complex_md.protein`.
2. `prepare_complex_md` `output_dir` → `run_mmpbsa_gb / run_mmpbsa_pb / run_mmpbsa_both.work_dir` (required to contain em.gro, md.xtc, md.tpr, topol.top, ligand files).
3. `run_mmpbsa_gb / run_mmpbsa_pb / run_mmpbsa_both.output_dir` → `analyze_mmpbsa.work_dir` when analysis is enabled.

## Step Details

### Step 1: `fix_pdb`

Follow [the repair reference](reference_fix_pdb.md). Use the returned `fix_pdb_file_path`. Transfer the repaired file to the Model service before the next call.

### Step 2: `prepare_complex_setup` / `prepare_complex_md`

- **Pre-flight checks**: confirm the repaired `protein` and `ligand` files are available on DrugSDA-Model, and any `pose` index is valid within the ligand file.
- **Inputs**: `protein`, `ligand`, `pose`, `gpu_ids`, `full_md`, `nvt_time`, `npt_time`, `md_time`, `ph`.
- **Optional stage**: short circuits such as `full_md=False` for quick workspace generation, but then downstream steps must adjust expectations.
- **Success criteria**: `status == "success"`, `output_dir` is non-empty, `files` contains `em.gro`/`md.xtc`/`topol.top`.
- **Fallback hints**: if GPU resources are oversubscribed, rerun with `gpu_ids` trimmed or `full_md=False`; if ligand conversion fails, switch to `.mol2` or `.pdb` input.

### Step 3: `run_mmpbsa_gb` / `run_mmpbsa_pb` / `run_mmpbsa_both`

- **Pre-flight checks**: `work_dir` exists and matches `prepare_complex_md` `output_dir`; verify expected `em.gro`, `md.xtc`, and `topol.top` exist before invoking.
- **Inputs**: `work_dir`, `method` (gb/pb/both), `nproc`, `interval`, `startframe`, `endframe`, `generate_input`, `dry_run`.
- **Optional stage**: `method` controls whether GB, PB, or both runs execute; `dry_run=True` tests configuration without executing heavy compute.
- **Success criteria**: `status == "success"`, `gb_dir` or `pb_dir` is created, `results` dictionary contains energy estimates, required CSVs (`FINAL_RESULTS.csv`) exist.
- **Fallback hints**: on missing CSVs, check `nproc` limits or re-run with `generate_input=True`; if `dry_run` was left `True`, rerun with the actual run.

### Step 4: `analyze_mmpbsa` (optional)

- **Pre-flight checks**: `enable_analysis` flag `True` and `work_dir` equals `run_mmpbsa_gb / run_mmpbsa_pb / run_mmpbsa_both.output_dir`; confirm the CSV outputs are present.
- **Inputs**: `work_dir`.
- **Optional stage**: no extra per-file overrides are required in normal workflow usage.
- **Success criteria**: `status == "success"`, `output_dir` exists, `reports` dictionary lists generated PNG/CSV/MD artifacts.
- **Fallback hints**: treat analyzer failures as soft; log the `msg` and keep the `run_mmpbsa_gb` / `run_mmpbsa_pb` / `run_mmpbsa_both` results as the primary output.

## Agent Flow

1. **Protein repair → complex build**: pass the Model-side copy of the repaired receptor to `prepare_complex_setup / prepare_complex_md.protein`.
2. **Workspace build → free-energy run**: `prepare_complex_md` `output_dir` becomes `run_mmpbsa_gb / run_mmpbsa_pb / run_mmpbsa_both.work_dir`, producing both `mmgbsa/FINAL_RESULTS.csv` and `mmpbsa/FINAL_RESULTS.csv` depending on `method`.
3. **Optional analysis**: when enabled, the analyzer consumes `run_mmpbsa_gb / run_mmpbsa_pb / run_mmpbsa_both.output_dir` (`work_dir`) to assemble summary plots, which are then surfaced through `analyze_mmpbsa.output_dir` and `reports`.
4. **Normalized insights**: every branch funnels into the same `work_dir` CSV artifacts so downstream agents can compare GB, PB, and analyzer outputs uniformly.

## Normalized Outputs (per workflow)

- `fix_pdb`: `fix_pdb_file_path` (cleaned receptor).
- `prepare_complex_setup` / `prepare_complex_md`: `output_dir`/`files` (workspace containing GROMACS artifacts).
- `run_mmpbsa_gb` / `run_mmpbsa_pb` / `run_mmpbsa_both`: `work_dir`, `gb_dir`, `pb_dir`, `results`, `command`.
- `analyze_mmpbsa`: `output_dir`, `reports`, `detected_mode`, `missing_files` (optional insights).

## Safety Checklist

- Never pass manual MD files instead of `prepare_complex_md` `output_dir`.
- Treat any missing `output_file`/`output_dir` as a hard failure and stop before the next tool.
- Validate GPU/CPU resources before running long `run_mmpbsa_gb` / `run_mmpbsa_pb` / `run_mmpbsa_both` jobs (`nproc`, `gpu_ids`).
- If `method="both"`, ensure both PB and GB CSVs are created; otherwise, rerun with `method="pb"` or `"gb"` only.
- Surface actionable diagnostics (`missing file`, `invalid pose`, `transport error`) in the `msg` field.
