---
name: molclaw-protein-openmm
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw__openmm_extract_frames`, `mcp__molclaw__protein_openmm_setup`, `mcp__molclaw__protein_openmm_setup / mcp__molclaw__protein_openmm_md_run_run`. Run OpenMM protein MD and extract evenly spaced trajectory frames for downstream structural analysis."
license: MIT license
metadata:
    skill-author: PJLab
---

# Protein OpenMM MD and Frame Extraction

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

## Usage

### 1. Protein OpenMM MD
**Tools** `protein_openmm_setup`, `protein_openmm_md_run`

> Note: Call the specific tool name directly; the legacy dispatch parameter (`full_md`) is encoded in the tool name and must NOT be passed as an argument.

```text
Run OpenMM protein MD simulation (explicit or implicit solvent) and return run directory plus key artifacts.
Args:
    protein_pdb (str): Input PDB file path for the protein structure (required)
    solvent_type (str): Solvent model type, either 'explicit' or 'implicit' (default: 'explicit')
    gb_model (str): Generalized Born solvent model when using implicit solvent (default: 'GBn2')
    water_model (str): Water model for explicit solvent simulations (default: 'tip3p')
    force_field (str): Force field to use for parameterization (default: 'amber14')
    md_time (float): Production MD simulation time in picoseconds (default: 100000 = 100 ns)
    platform (str): OpenMM compute platform, e.g., 'CUDA', 'OpenCL', 'CPU' (default: 'CUDA')
    full_md (bool): If True, run the full MD pipeline including minimization, equilibration, and production (default: False)
Return:
    status (str): 'success' or 'error'
    msg (str): Human-readable summary or error message
    command (str): The invoked command ('protein_openmm_setup', 'protein_openmm_md_run')
    run_dir (str|None): Path to the finalized run directory under tool_result/openmm_md_result
    work_dir (str|None): Same as run_dir (for compatibility)
    trajectory_path (str|None): Path to 'md_traj.dcd' if production run completed
    energy_log (str|None): Path to 'md.log' containing energy trajectory
    generated_files (List[str]|None): All files created in the run directory
    md_time (float|None): Echoed requested MD length in picoseconds
    solvent_type (str|None): Echoed solvent type used
    force_field (str|None): Echoed force field used
    full_md (bool|None): Whether the full pipeline was requested
```

**Example call**

```python
response = await client.session.call_tool(
    "protein_openmm_md_run",
    arguments={
        "protein_pdb": "/path/to/input.pdb",
        "solvent_type": "implicit",
        "gb_model": "OBC2",
        "water_model": "tip3p",
        "force_field": "amber14",
        "md_time": 1000.0,
        "platform": "CUDA",

    }
)
result = client.parse_result(response)
key_output = result["work_dir"]

```

#### Example parameter sets

```python
# 1) Main mode
{
    "protein_pdb": "/path/to/input.pdb",
    "solvent_type": "implicit",
    "gb_model": "OBC2",
    "water_model": "tip3p",
    "force_field": "amber14",
    "md_time": 1000.0,
    "platform": "CUDA",
    "full_md": True
}

# 2) Variant mode
{
    "protein_pdb": "relative/path/to/protein.pdb",
    "solvent_type": "explicit",
    "water_model": "tip3p",
    "force_field": "charmm36",
    "md_time": 10000.0,
    "platform": "CUDA",
    "full_md": False
}
```

### 2. OpenMM Trajectory Frame Extraction
**Tool** `openmm_extract_frames`

```text
Extracts evenly spaced protein conformations from an OpenMM work directory for downstream screening.
Args:
    work_dir (str): OpenMM MD output directory containing topology and trajectory files.
    num_frames (int): Number of evenly spaced frames to extract, default 100.
    protein_only (bool): Keep only protein atoms in extracted frames, default False.
    align (bool): Align extracted structures to the first frame, default False.
    prefix (str): Filename prefix for extracted PDB frames, default 'frame'.
    dry_run (bool): Validate inputs without extraction, default False.
Return:
    status (str): 'success', 'partial_success', or 'error'.
    msg (str): Human-readable extraction summary.
    output_dir (str): Run-specific directory under tool_result/openmm_md_result.
    frames_dir (str): Directory where extracted frame PDB files are saved.
    frame_count (int): Number of extracted frame files.
```

**Example call**

```python
response = await client.session.call_tool(
    "openmm_extract_frames",
    arguments={
        "work_dir": "/path/to/work_dir",
        "num_frames": 100,
        "protein_only": False,
        "align": False,
        "prefix": "frame",
        "dry_run": False
    }
)
result = client.parse_result(response)
key_output = result["frame_files"]

```

#### Example parameter sets

```python
# 1) Main mode
{
    "work_dir": "/path/to/work_dir",
    "num_frames": 100,
    "protein_only": False,
    "align": False,
    "prefix": "frame",
    "dry_run": False
}

# 2) Variant mode
{
    "work_dir": "relative/path/to/openmm_md_output",
    "num_frames": 50,
    "protein_only": True,
    "align": True,
    "prefix": "conf",
    "dry_run": False
}
```

### 3. End-to-End Collaboration Workflow
Use the two tools in sequence via API calls:
1. Call `protein_openmm_setup` / `protein_openmm_md_run` to generate MD outputs and get `work_dir`.
2. Pass that `work_dir` into *openmm_extract_frames* to extract evenly spaced PDB frames.

```python
client = DrugSDAClient("https://scp.intern-ai.org.cn/api/v1/mcp/3/DrugSDA-Model")
if not await client.connect():
    print("connection failed")
    return

md_resp = await client.session.call_tool(
    "protein_openmm_md_run",
    arguments={
        "protein_pdb": "/path/to/input.pdb",
        "solvent_type": "implicit",
        "gb_model": "OBC2",
        "md_time": 1000.0,

    }
)
md_result = client.parse_result(md_resp)
work_dir = md_result["work_dir"]

frames_resp = await client.session.call_tool(
    "openmm_extract_frames",
    arguments={
        "work_dir": work_dir,
        "num_frames": 100,
        "prefix": "frame"
    }
)
frames_result = client.parse_result(frames_resp)
key_output = frames_result["frame_files"]

await client.disconnect() 
```
