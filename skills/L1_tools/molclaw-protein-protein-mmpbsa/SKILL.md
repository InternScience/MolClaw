---
name: molclaw-protein-protein-mmpbsa
description: Execution-ready protein-protein MM/GB(PB)SA workflow with MCP-exposed tool names, strict file validation, and failure guards.
license: MIT license
metadata:
    skill-author: PJLab
---

# Protein-Protein MM/PBSA Workflow (Execution-Ready)

**Before calling the tools**

- Local files are not directly accessible by the server. Please upload them to the server using `molclaw-file-transfer` before execution. 
- For PDB file inputs, it is recommended to preprocess them using `molclaw-pdbfixer` before execution.
- Please refer to skill `molclaw-scp-server` to complete tool invocation.

This skill guides agents through the protein-protein MM/GB(PB)SA pipeline with enforced MCP handoffs, file validation, and optional analysis.

## Canonical Toolchain & References

1. Step 1 — `fix_pdb` ([tool reference](reference_fix_pdb.md)): repair the protein-protein complex and emit a cleaned PDB.
2. Step 2 — `prepare_protein_setup` / `prepare_protein_md_run` ([tool reference](reference_prepare_protein_md.md)): build the protein-only MD workspace with the requested MD duration.
3. Step 3 — `gmx_mmpbsa_propro_gb` / `gmx_mmpbsa_propro_pb` / `gmx_mmpbsa_propro_both` / `gmx_mmpbsa_propro_index` ([tool reference](reference_gmx_mmpbsa_propro.md)): compute GB/PB binding energies inside the prepared workspace.
4. Optional Step 4 — `analyze_mmpbsa` ([tool reference](reference_analyze_mmpbsa.md)): aggregate the CSV/plot outputs into a final report.

## SCP Tool Names (must use)

- `fix_pdb`
- `prepare_protein_setup` / `prepare_protein_md_run`
- `gmx_mmpbsa_propro_gb` / `gmx_mmpbsa_propro_pb` / `gmx_mmpbsa_propro_both` / `gmx_mmpbsa_propro_index`
- `analyze_mmpbsa` (optional)

## Entry / Data Handover

### Pre-flight checks

- Confirm the raw protein-protein complex PDB and associated restraints are accessible before calling `fix_pdb`.
- Decide whether `enable_analysis` will turn on Step 4 ahead of `gmx_mmpbsa_propro_gb` / `gmx_mmpbsa_propro_pb` / `gmx_mmpbsa_propro_both` / `gmx_mmpbsa_propro_index`.
- Keep `dry_run=False` for any production-grade binding energy request; use dry run only during validation loops.
- Prefer a validated quick profile first (`md_time=20`, `nvt_time=1`, `npt_time=1`) to avoid long blocking runs, then scale up only if needed.

### Data Handover Contract

1. Transfer the repaired PDB from DrugSDA-Tool to DrugSDA-Model. Use the Model-side upload path as `prepare_protein_md_run` `protein_pdb`.
2. `prepare_protein_md_run` `run_dir` → `gmx_mmpbsa_propro_gb` / `gmx_mmpbsa_propro_pb` / `gmx_mmpbsa_propro_both` `work_dir`
3. Optional analysis consumes the MM/GBSA result workspace: `gmx_mmpbsa_propro_gb` / `gmx_mmpbsa_propro_pb` / `gmx_mmpbsa_propro_both` `output_dir` → `analyze_mmpbsa.work_dir`
4. `gmx_mmpbsa_propro_gb` / `gmx_mmpbsa_propro_pb` / `gmx_mmpbsa_propro_both` `output_files` (e.g., `gb_result_csv`, `pb_result_csv`) are the canonical GB/PB summaries for downstream reporting.

Never request users to provide intermediate GROMACS artifacts (`em.gro`, `md.xtc`, `md.tpr`, `topol.top`); those files are generated inside the SCP-managed workspace.

## Step-by-step Execution Details

### Step 1: `fix_pdb`

Follow [the repair reference](reference_fix_pdb.md). Use the returned `fix_pdb_file_path`. Transfer the repaired file to the Model service before the next call.

### Step 2: `prepare_protein_setup` / `prepare_protein_md_run`

- Entry checks
  - Pass the Model-side path of the repaired PDB as `protein_pdb`.
  - `full_md=True` is enforced for this workflow, and `temperature`, `nvt_time`, and `npt_time` must align with resource limits.
- Success criteria
  - `status == "success"` and `run_dir` contains the expected MD workspace.
  - Ensure the required files (`em.gro`, `md.xtc`, `md.tpr`, `topol.top`) exist inside `run_dir` before Step 3.
  - `files` lists the produced artifacts for troubleshooting.

### Step 3: `gmx_mmpbsa_propro_gb` / `gmx_mmpbsa_propro_pb` / `gmx_mmpbsa_propro_both` / `gmx_mmpbsa_propro_index`

- Entry checks
  - `work_dir` is the validated `prepare_protein_md_run` `run_dir` and still contains the MD artifacts.
  - Default to `method="gb"` for quick runs or `method="both"` when PB outputs are also desired.
  - Keep `skip_mmpbsa=False` unless agents explicitly plan to build indexes only.
- Success criteria
  - `status` is `"success"` or `"partial_success"`; keep the latter when one method fails.
  - `output_files.gb_result_csv` and/or `output_files.pb_result_csv` capture the FINAL_RESULTS.* summary.
  - `metrics` aggregates the binding energies parsed from GB/PB outputs.

### Step 4: `analyze_mmpbsa` (optional)

- Entry checks
  - `enable_analysis` must be true and `work_dir` must point to a `gmx_mmpbsa_propro_gb` / `gmx_mmpbsa_propro_pb` / `gmx_mmpbsa_propro_both` `output_dir` that houses the `mmgbsa`/`mmpbsa` directories.
  - Use `work_dir = gmx_mmpbsa_propro_gb / gmx_mmpbsa_propro_pb / gmx_mmpbsa_propro_both / gmx_mmpbsa_propro_index.output_dir` instead of the MD preparation directory.
- Success criteria
  - `status == "success"` and `reports` lists CSV/PNG/MD artifacts produced under `output_dir`.
  - `detected_mode` clarifies whether dual, PB-only, or GB-only data were compiled.
- Fallback behavior
  - If analysis fails, keep Step 3 outputs as the workflow deliverable, log the analyzer `msg`, and report `missing_files` in the summary.
  - Retry `gmx_mmpbsa_propro_gb` / `gmx_mmpbsa_propro_pb` / `gmx_mmpbsa_propro_both` / `gmx_mmpbsa_propro_index` with the missing method before rerunning the analyzer if a branch is absent.

## Agent Flow

- Use the Model-side copy of the repaired PDB for `prepare_protein_md_run` `protein_pdb`.
- `prepare_protein_md_run` `run_dir` is the canonical `gmx_mmpbsa_propro_gb` / `gmx_mmpbsa_propro_pb` / `gmx_mmpbsa_propro_both` `work_dir`.
- `gmx_mmpbsa_propro_gb` / `gmx_mmpbsa_propro_pb` / `gmx_mmpbsa_propro_both` `output_dir` is the canonical `analyze_mmpbsa.work_dir`.
- `gmx_mmpbsa_propro_gb / gmx_mmpbsa_propro_pb / gmx_mmpbsa_propro_both / gmx_mmpbsa_propro_index.output_files.gb_result_csv`/`pb_result_csv` are the verified binding energy CSVs; both should be reported when `method="both"`.
- Optional `analyze_mmpbsa.output_dir` contains the final plots/tables enumerated in `reports`/`files`, and `detected_mode`/`missing_files` explain data coverage.

## Recommended Sequential Calling

```python
# Step 1: fix_pdb
r1 = tool_client.parse_result(await tool_client.session.call_tool(
    "fix_pdb",
    arguments={"pdb_file_path": "protein_protein_complex.pdb", "add_atoms": "hydrogen"},
))
fixed_pdb = r1["fix_pdb_file_path"]
# Download fixed_pdb from Tool and upload it to Model as model_pdb (see molclaw-file-transfer).

# Step 2: prepare_protein_setup / prepare_protein_md_run
r2 = client.parse_result(await client.session.call_tool(
    "prepare_protein_md_run",
    arguments={
        "protein_pdb": model_pdb,
        "md_time": 20.0,
        "temperature": 300.0,
        "nvt_time": 1.0,
        "npt_time": 1.0,
    },
))
md_work_dir = r2["run_dir"]

# Validate required files before MM/PBSA
required_files = ["em.gro", "md.xtc", "md.tpr", "topol.top"]
# Agents should verify these exist under md_work_dir and return an error if missing

# Step 3: gmx_mmpbsa_propro_gb / gmx_mmpbsa_propro_pb / gmx_mmpbsa_propro_both / gmx_mmpbsa_propro_index
r3 = client.parse_result(await client.session.call_tool(
    "gmx_mmpbsa_propro_gb",
    arguments={
        "work_dir": md_work_dir,
        "nproc": 64,
        "dry_run": False,
    },
))

# Step 4: analyze_mmpbsa (optional)
if enable_analysis:
    r4 = client.parse_result(await client.session.call_tool(
        "analyze_mmpbsa",
        arguments={
            "work_dir": r3["output_dir"],
        },
    ))
```

## Practical Parameter Sets

1. **GB-only production run** (mirrors the CLI validation command)
   - `fix_pdb`: `{"pdb_file_path": "protein_protein_complex.pdb", "add_atoms": "hydrogen"}`
  - `prepare_protein_setup` / `prepare_protein_md_run`: `{"protein_pdb": "protein_protein_complex_fixed.pdb", "full_md": True, "md_time": 20.0, "temperature": 300.0, "nvt_time": 1.0, "npt_time": 1.0}`
  - `gmx_mmpbsa_propro_gb` / `gmx_mmpbsa_propro_pb` / `gmx_mmpbsa_propro_both` / `gmx_mmpbsa_propro_index`: `{"work_dir": "Protein_MD_01", "method": "gb", "nproc": 64, "skip_mmpbsa": False}`
  - Optional `analyze_mmpbsa`: `{"work_dir": "gmx_mmpbsa_propro_result_dir"}`

2. **Dual-method variant** (driven by the dual-mode CLI command)
   - `fix_pdb`: same as above
  - `prepare_protein_setup` / `prepare_protein_md_run`: `{"protein_pdb": "protein_protein_complex_fixed.pdb", "full_md": True, "md_time": 50.0, "temperature": 300.0, "nvt_time": 1.0, "npt_time": 1.0}`
   - `gmx_mmpbsa_propro_gb` / `gmx_mmpbsa_propro_pb` / `gmx_mmpbsa_propro_both` / `gmx_mmpbsa_propro_index`: `{"work_dir": "Protein_MD_02", "method": "both", "nproc": 64, "skip_mmpbsa": False}`
  - Optional `analyze_mmpbsa`: `{"work_dir": "gmx_mmpbsa_propro_result_dir"}`

## Agent Safety Checklist

1. Enforce `full_md=True` and realistic MD times before invoking the MM/PBSA stage.
2. Confirm `em.gro`, `md.xtc`, `md.tpr`, and `topol.top` exist under the `run_dir`; abort with missing-file names if any are absent.
3. Surface `partial_success` explicitly when `method="both"` runs complete only one branch.
4. Do not propagate `dry_run=True` outputs to end users.
5. If the optional analyzer fails, keep `gmx_mmpbsa_propro_gb` / `gmx_mmpbsa_propro_pb` / `gmx_mmpbsa_propro_both` / `gmx_mmpbsa_propro_index` results as the canonical output and append the analyzer `msg`/`missing_files` to the summary.
6. Do not wait indefinitely for long MD stages: report progress between steps and offer a quick-profile rerun when runtime exceeds expected limits.
7. Avoid repeated filesystem polling loops; if required files are missing after one check, fail fast and surface missing filenames.
