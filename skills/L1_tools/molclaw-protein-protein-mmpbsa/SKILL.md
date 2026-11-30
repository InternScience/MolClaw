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

1. Step 1 — `fix_pdb` ([tool reference](#fix_pdb-reference)): repair the protein-protein complex and emit a cleaned PDB.
2. Step 2 — `prepare_protein_md` ([tool reference](#prepare_protein_md-reference)): build the protein-only MD workspace with the requested MD duration.
3. Step 3 — `gmx_mmpbsa_propro` ([tool reference](#gmx_mmpbsa_propro-reference)): compute GB/PB binding energies inside the prepared workspace.
4. Optional Step 4 — `analyze_mmpbsa` ([tool reference](#analyze_mmpbsa-reference)): aggregate the CSV/plot outputs into a final report.

## SCP Tool Names (must use)

- `fix_pdb`
- `prepare_protein_md`
- `gmx_mmpbsa_propro`
- `analyze_mmpbsa` (optional)

## Entry / Data Handover

### Pre-flight checks

- Confirm the raw protein-protein complex PDB and associated restraints are accessible before calling `fix_pdb`.
- Decide whether `enable_analysis` will turn on Step 4 ahead of `gmx_mmpbsa_propro`.
- Keep `dry_run=False` for any production-grade binding energy request; use dry run only during validation loops.
- Prefer a validated quick profile first (`md_time=20`, `nvt_time=1`, `npt_time=1`) to avoid long blocking runs, then scale up only if needed.

### Data Handover Contract

1. Transfer the repaired PDB from DrugSDA-Tool to DrugSDA-Model. Use the Model-side upload path as `prepare_protein_md.protein_pdb`.
2. `prepare_protein_md.run_dir` → `gmx_mmpbsa_propro.work_dir`
3. Optional analysis consumes the MM/GBSA result workspace: `gmx_mmpbsa_propro.output_dir` → `analyze_mmpbsa.work_dir`
4. `gmx_mmpbsa_propro.output_files` (e.g., `gb_result_csv`, `pb_result_csv`) are the canonical GB/PB summaries for downstream reporting.

Never request users to provide intermediate GROMACS artifacts (`em.gro`, `md.xtc`, `md.tpr`, `topol.top`); those files are generated inside the SCP-managed workspace.

## Step-by-step Execution Details

### Step 1: `fix_pdb`

Follow [the repair reference](#fix_pdb-reference). Use the returned `fix_pdb_file_path`. Transfer the repaired file to the Model service before the next call.

### Step 2: `prepare_protein_md`

- Entry checks
  - Pass the Model-side path of the repaired PDB as `protein_pdb`.
  - `full_md=True` is enforced for this workflow, and `temperature`, `nvt_time`, and `npt_time` must align with resource limits.
- Success criteria
  - `status == "success"` and `run_dir` contains the expected MD workspace.
  - Ensure the required files (`em.gro`, `md.xtc`, `md.tpr`, `topol.top`) exist inside `run_dir` before Step 3.
  - `files` lists the produced artifacts for troubleshooting.

### Step 3: `gmx_mmpbsa_propro`

- Entry checks
  - `work_dir` is the validated `prepare_protein_md.run_dir` and still contains the MD artifacts.
  - Default to `method="gb"` for quick runs or `method="both"` when PB outputs are also desired.
  - Keep `skip_mmpbsa=False` unless agents explicitly plan to build indexes only.
- Success criteria
  - `status` is `"success"` or `"partial_success"`; keep the latter when one method fails.
  - `output_files.gb_result_csv` and/or `output_files.pb_result_csv` capture the FINAL_RESULTS.* summary.
  - `metrics` aggregates the binding energies parsed from GB/PB outputs.

### Step 4: `analyze_mmpbsa` (optional)

- Entry checks
  - `enable_analysis` must be true and `work_dir` must point to a `gmx_mmpbsa_propro.output_dir` that houses the `mmgbsa`/`mmpbsa` directories.
  - Use `work_dir = gmx_mmpbsa_propro.output_dir` instead of the MD preparation directory.
- Success criteria
  - `status == "success"` and `reports` lists CSV/PNG/MD artifacts produced under `output_dir`.
  - `detected_mode` clarifies whether dual, PB-only, or GB-only data were compiled.
- Fallback behavior
  - If analysis fails, keep Step 3 outputs as the workflow deliverable, log the analyzer `msg`, and report `missing_files` in the summary.
  - Retry `gmx_mmpbsa_propro` with the missing method before rerunning the analyzer if a branch is absent.

## Agent Flow

- Use the Model-side copy of the repaired PDB for `prepare_protein_md.protein_pdb`.
- `prepare_protein_md.run_dir` is the canonical `gmx_mmpbsa_propro.work_dir`.
- `gmx_mmpbsa_propro.output_dir` is the canonical `analyze_mmpbsa.work_dir`.
- `gmx_mmpbsa_propro.output_files.gb_result_csv`/`pb_result_csv` are the verified binding energy CSVs; both should be reported when `method="both"`.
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

# Step 2: prepare_protein_md
r2 = client.parse_result(await client.session.call_tool(
    "prepare_protein_md",
    arguments={
        "protein_pdb": model_pdb,
        "full_md": True,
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

# Step 3: gmx_mmpbsa_propro
r3 = client.parse_result(await client.session.call_tool(
    "gmx_mmpbsa_propro",
    arguments={
        "work_dir": md_work_dir,
        "method": "gb",
        "nproc": 64,
        "skip_mmpbsa": False,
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
  - `prepare_protein_md`: `{"protein_pdb": "protein_protein_complex_fixed.pdb", "full_md": True, "md_time": 20.0, "temperature": 300.0, "nvt_time": 1.0, "npt_time": 1.0}`
  - `gmx_mmpbsa_propro`: `{"work_dir": "Protein_MD_01", "method": "gb", "nproc": 64, "skip_mmpbsa": False}`
  - Optional `analyze_mmpbsa`: `{"work_dir": "gmx_mmpbsa_propro_result_dir"}`

2. **Dual-method variant** (driven by the dual-mode CLI command)
   - `fix_pdb`: same as above
  - `prepare_protein_md`: `{"protein_pdb": "protein_protein_complex_fixed.pdb", "full_md": True, "md_time": 50.0, "temperature": 300.0, "nvt_time": 1.0, "npt_time": 1.0}`
   - `gmx_mmpbsa_propro`: `{"work_dir": "Protein_MD_02", "method": "both", "nproc": 64, "skip_mmpbsa": False}`
  - Optional `analyze_mmpbsa`: `{"work_dir": "gmx_mmpbsa_propro_result_dir"}`

## Agent Safety Checklist

1. Enforce `full_md=True` and realistic MD times before invoking the MM/PBSA stage.
2. Confirm `em.gro`, `md.xtc`, `md.tpr`, and `topol.top` exist under the `run_dir`; abort with missing-file names if any are absent.
3. Surface `partial_success` explicitly when `method="both"` runs complete only one branch.
4. Do not propagate `dry_run=True` outputs to end users.
5. If the optional analyzer fails, keep `gmx_mmpbsa_propro` results as the canonical output and append the analyzer `msg`/`missing_files` to the summary.
6. Do not wait indefinitely for long MD stages: report progress between steps and offer a quick-profile rerun when runtime exceeds expected limits.
7. Avoid repeated filesystem polling loops; if required files are missing after one check, fail fast and surface missing filenames.

## fix_pdb reference

See [the fix_pdb skill](../molclaw-fix-pdb/SKILL.md) for arguments and examples. Use the returned `fix_pdb_file_path` for the next step.

## prepare_protein_md reference

Prepare a protein-only MD workspace for protein-protein MM/PBSA analysis by running the full GROMACS pipeline with customizable times and temperatures.

**Arguments**

- `protein_pdb` (str): Cleaned protein PDB path produced by `fix_pdb` (required).
- `full_md` (bool): Run full MD pipeline (setup, minimization, equilibration, production) (default: False, but True for this workflow).
- `md_time` (float): Production MD time in picoseconds (default: 100000.0 = 100 ns).
- `temperature` (float): Thermostat temperature in Kelvin (default: 300.0).
- `nvt_time` (float): NVT equilibration time in picoseconds (default: 100.0).
- `npt_time` (float): NPT equilibration time in picoseconds (default: 100.0).

**Returns**

- `status` (str): `'success'` or `'error'`.
- `msg` (str): Execution summary or failure message.
- `protein_pdb` (str): Resolved path of the input PDB.
- `run_dir` (str): Generated workspace directory (e.g., `<protein>_MD_<timestamp>`).
- `full_md` (bool): Effective full-MD flag used this run.
- `md_time` (float): Effective MD duration applied.
- `temperature` (float): Applied thermostat temperature.
- `nvt_time` (float): Effective NVT time.
- `npt_time` (float): Effective NPT time.
- `files` (List[str]): Files generated in `run_dir` (e.g., em.gro, md.tpr, md.xtc, topol.top).

### Example call

```python
response = await client.session.call_tool(
    "prepare_protein_md",
    arguments={
        "protein_pdb": "protein_protein_complex_fixed.pdb",
        "full_md": True,
        "md_time": 100000.0,
        "temperature": 300.0,
        "nvt_time": 100.0,
        "npt_time": 100.0,
    },
)
result = client.parse_result(response)
workspace = result.get("run_dir")
```

### Example parameter sets

1. **Standard full-MD run** (from `prepare_protein_md.py -p protein_fixed.pdb --full-md --md-time 20 --temperature 300 --nvt-time 1 --npt-time 1` documented in README files)

```python
{
    "protein_pdb": "protein_fixed.pdb",
    "full_md": True,
    "md_time": 20.0,
    "temperature": 300.0,
    "nvt_time": 1.0,
    "npt_time": 1.0,
}
```

2. **Extended equilibration** (inspired by the `prepare_protein_md.py` CLI examples with longer runs)

```python
{
    "protein_pdb": "protein_fixed.pdb",
    "full_md": True,
    "md_time": 50000.0,
    "temperature": 310.0,
    "nvt_time": 2.0,
    "npt_time": 2.0,
}
```

## gmx_mmpbsa_propro reference

Run `gmx_MMPBSA_propro` inside the prepared protein-only MD directory to compute GB, PB, or both binding energies.

**Arguments**

- `work_dir` (str): `prepare_protein_md.run_dir` containing `em.gro`, `md.xtc`, `md.tpr`, `topol.top`, etc. (required).
- `method` (str): Calculation mode, one of `['gb', 'pb', 'both']` (default: `'gb'`).
- `nproc` (int | str): MPI process count (default: 16).
- `skip_mmpbsa` (bool): If True, only builds the index file (default: False).
- `gro` (str | None): Optional override for the GRO file path (default: None).
- `dry_run` (bool): Validate inputs without executing the full calculation (default: False).

**Returns**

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

### Example call

```python
response = await client.session.call_tool(
    "gmx_mmpbsa_propro",
    arguments={
        "work_dir": "Protein_MD_01",
        "method": "gb",
        "nproc": 32,
        "skip_mmpbsa": False,
        "dry_run": False,
    },
)
result = client.parse_result(response)
```

### Example parameter sets

1. **Production GB run** (matching `python gmx_mmpbsa_propro.py -g em.gro --method gb --nproc 64` documented in the CLI guide)

```python
{
    "work_dir": "Protein_MD_01",
    "method": "gb",
    "nproc": 64,
    "skip_mmpbsa": False,
}
```

2. **Dual-mode variant** (inspired by the `gmx_mmpbsa_propro` validations with both modes enabled)

```python
{
    "work_dir": "Protein_MD_02",
    "method": "both",
    "nproc": 32,
    "skip_mmpbsa": False,
}
```

## analyze_mmpbsa reference

Detect MM/PBSA and MM/GBSA outputs inside the MM/PBSA workspace, summarize binding energies, and write CSV/plot/MD tables under `work_dir/results`.

**Arguments**

- `work_dir` (str): Workspace generated by `prepare_protein_md`/`gmx_mmpbsa_propro` containing `mmgbsa/` and `mmpbsa/`.

**Returns**

- `status` (str): `'success'` or `'error'`.
- `msg` (str): Execution summary or failure message.
- `work_dir` (str): Input workspace path.
- `output_dir` (str): Report directory under `work_dir/results`.
- `detected_mode` (str): One of `'dual'`, `'single_pb'`, `'single_gb'`, or `'none'`.
- `detected_inputs` (Dict[str, str | None]): Detected CSV paths.
- `missing_files` (List[str]): Files that were expected but not found.
- `command` (str): Executed analyzer command.
- `files` (Dict[str, str]): Generated artifact paths inside `output_dir`.
- `reports` (Dict[str, str | None]): Named CSV/PNG/MD artifacts when available.

### Example call

```python
response = await client.session.call_tool(
    "analyze_mmpbsa",
    arguments={
        "work_dir": "Protein_MD_02",
    },
)
result = client.parse_result(response)
```

### Example parameter sets

1. **Default analysis run** (matching the API validation command from `tool_src/mmpbsa_analyzer/readme.md`)

```python
{
    "work_dir": "Protein_MD_02",
}
```

2. **Variant workspace**

```python
{
    "work_dir": "Protein_MD_03",
}
```
