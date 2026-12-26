---
name: molclaw-run-bioemu
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw__extract_bioemu_structures`, `mcp__molclaw__run_bioemu`. Run BioEmu sequence sampling and extract ensemble structures for downstream conformation analysis."
license: MIT license
metadata:
    skill-author: PJLab
---

# BioEmu Sampling and Structure Extraction

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

## Usage

### 1. BioEmu Sampling

**Tool** `run_bioemu`

```text
Generate BioEmu conformational samples for a protein sequence and return run metadata plus key artifacts.
Args:
    sequence (str): Input protein sequence string or path readable by BioEmu (required)
    num_samples (int): Number of conformational samples to generate (required)
    export_pdbs (bool): If True, export individual PDB files for each sample (default: False)
    dry_run (bool): If True, validate inputs and create run directory without executing BioEmu (default: False)
Return:
    status (str): 'success' or 'error'
    msg (str): Human-readable summary or error message
    command (str): The invoked command ('run_bioemu')
    run_dir (str|None): Path to the run-specific output directory under tool_result/bioemu_result
    output_dir (str|None): Same as run_dir (for compatibility)
    files (List[str]|None): Sorted list of generated files under the run directory
    pdb_path (str|None): First detected PDB file path if PDB export was enabled
    xtc_path (str|None): First detected XTC trajectory file path if present
    sampling_statistics (dict|None): Parsed sampling statistics from sampling_statistics.json if available
    sampling_statistics_path (str|None): Path to sampling_statistics.json if present
    sequence_input (str|None): Resolved sequence or input path echoed by BioEmu
    num_samples_requested (int|None): Number of requested samples echoed back
    export_pdbs (bool|None): Whether PDB export was requested
```

**Example call**

```python
response = await client.session.call_tool(
    "run_bioemu",
    arguments={
        "sequence": "GYDPETGTWG",
        "num_samples": 5,
        "export_pdbs": False,
        "dry_run": True
    }
)
result = client.parse_result(response)
key_output = result["run_dir"]

```

#### Example parameter sets

```python
# 1) Main mode: short sampling from sequence string
{
    "sequence": "GYDPETGTWG",
    "num_samples": 5,
    "export_pdbs": False,
    "dry_run": False
}

# 2) Variant mode: FASTA file input with PDB export
{
    "sequence": "relative/path/to/sequence.fasta",
    "num_samples": 200,
    "export_pdbs": True,
    "dry_run": False
}
```

### 2. BioEmu Structure Extraction

**Tool** `extract_bioemu_structures`

```text
Extracts per-conformation structures and ensemble metadata from a BioEmu output directory.
Args:
    input_dir (str): BioEmu output directory containing topology PDB and XTC trajectory.
    prefix (str): Prefix for individual PDB filenames, default 'conf'.
    merge_pdb (bool): Export merged multi-model PDB, default False.
    extract_npz (bool): Extract NPZ payload data when present, default False.
    no_individual_pdbs (bool): Skip individual PDB exports, default False.
    no_stats (bool): Skip ensemble statistics computation, default False.
    sidechain_relax (bool): Run sidechain relaxation step, default False.
    dry_run (bool): Validate input without extraction, default False.
Return:
    status (str): 'success', 'partial_success', or 'error'.
    msg (str): Human-readable extraction summary.
    output_dir (str): Run-specific directory under tool_result/bioemu_result.
    individual_pdb_dir (str): Directory for individual extracted PDB files.
    exported_individual_count (int): Number of individual PDB files exported.
```

**Example call**

```python
response = await client.session.call_tool(
    "extract_bioemu_structures",
    arguments={
        "input_dir": "/path/to/bioemu_run_dir",
        "prefix": "conf",
        "merge_pdb": False,
        "extract_npz": False,
        "no_individual_pdbs": False,
        "no_stats": False,
        "sidechain_relax": False,
        "dry_run": False
    }
)
result = client.parse_result(response)
key_output = result["individual_pdb_dir"]

```

#### Example parameter sets

```python
# 1) Main mode: extract individual PDBs + stats
{
    "input_dir": "/path/to/bioemu_run_dir",
    "prefix": "conf",
    "merge_pdb": False,
    "extract_npz": False,
    "no_individual_pdbs": False,
    "no_stats": False,
    "sidechain_relax": False,
    "dry_run": False
}

# 2) Variant mode: merged PDB + NPZ extraction
{
    "input_dir": "relative/path/to/bioemu_output",
    "prefix": "sample",
    "merge_pdb": True,
    "extract_npz": True,
    "no_individual_pdbs": True,
    "no_stats": False,
    "sidechain_relax": False,
    "dry_run": False
}
```

### 3. End-to-End Collaboration Workflow

Use the two tools in sequence via API calls:
1. Call *run_bioemu* to produce sampling outputs and get `run_dir`.
2. Pass that `run_dir` to *extract_bioemu_structures* for per-frame structure extraction.

```python
client = DrugSDAClient("https://scp.intern-ai.org.cn/api/v1/mcp/3/DrugSDA-Model")
if not await client.connect():
    print("connection failed")
    return

run_resp = await client.session.call_tool(
    "run_bioemu",
    arguments={
        "sequence": "GYDPETGTWG",
        "num_samples": 5,
        "export_pdbs": False,
        "dry_run": False
    }
)
run_result = client.parse_result(run_resp)
bioemu_run_dir = run_result["run_dir"]

extract_resp = await client.session.call_tool(
    "extract_bioemu_structures",
    arguments={
        "input_dir": bioemu_run_dir,
        "prefix": "conf",
        "merge_pdb": False,
        "extract_npz": False,
        "no_individual_pdbs": False,
        "no_stats": False,
        "sidechain_relax": False,
        "dry_run": False
    }
)
extract_result = client.parse_result(extract_resp)
key_output = extract_result["files"]

await client.disconnect() 
```

## Input & Filtering Notes
- `sequence`: accepts inline 20-standard-AA sequences of any length (raw sequences >=200 aa are automatically staged to FASTA by the gateway) or a FASTA `molclaw://` Artifact URI. Non-standard letters (`X`, `B`, `Z`, `J`, `O`, `U`, `*`) are rejected with `invalid_arguments`.
- `num_samples`: must be an integer `>= 1`.
- Physical filtering (`filter_samples=True`) is enabled by default, so `num_samples_obtained` may be smaller than `num_samples`. If 0 conformations pass physical filtering, the call fails with `error_code=bioemu_all_samples_unphysical` rather than returning unphysical structures.
