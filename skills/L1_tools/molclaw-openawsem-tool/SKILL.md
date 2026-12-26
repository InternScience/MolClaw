---
name: molclaw-openawsem-tool
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw__openawsem_sim_annealing / mcp__molclaw__openawsem_sim_nvt_annealing`, `mcp__molclaw__openawsem_sim_annealing / mcp__molclaw__openawsem_sim_nvt_nvt`, `mcp__molclaw__openawsem_traj_extract`. Runs OpenAWSEM simulations and extracts representative trajectory frames for downstream ensemble analysis."
license: MIT license
metadata:
    skill-author: PJLab
---

# OpenAWSEM Simulation and Trajectory Extraction

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

## Usage

### 1. OpenAWSEM Simulation
**Tools** `openawsem_sim_annealing`, `openawsem_sim_nvt`

> Note: Call the specific tool name directly; the legacy dispatch parameter (`mode`) is encoded in the tool name and must NOT be passed as an argument.

```text
Run OpenAWSEM coarse-grained protein simulation for annealing or NVT workflows in structure screening and folding studies.
Args:
    sim_dir (str|None): Simulation directory containing *-openmmawsem.pdb or *_openmmawsem.pdb; if provided, skips structure creation (default: None)
    pdb (str|None): PDB file path or PDB ID used by awsem_create when sim_dir is not provided (default: None)
    steps (float): Total simulation step count (default: 1e5 = 100,000 steps)
    mode (str): Temperature control mode, options: ['annealing', 'nvt'] (default: 'annealing')
    temperature (float): Target temperature in Kelvin for NVT mode (default: 300.0)
    platform (str): OpenMM compute platform, options: ['CPU', 'CUDA', 'OpenCL'] (default: 'CUDA')
    use_frag_mem (bool): Whether to use fragment memory instead of single memory for contact terms (default: False)
    compute_q (bool): Whether to enable Q-value related terms in the energy function when available (default: False)
    dry_run (bool): If True, validate setup and create run directory without executing MD steps (default: False)
    gpu_id (str): GPU device index for CUDA/OpenCL platform (default: '0')
Return:
    status (str): 'success', 'error', or 'partial_success' execution status
    msg (str): Human-readable execution summary or error message
    output_dir (str): Unique run directory under tool_result/openawsem_sim_result
    simulation_dir (str): Effective simulation directory used by the delegated source script
    steps (float): Effective step count used in this run
    mode (str): Effective simulation mode used in this run
    temperature (float): Effective NVT temperature used in this run
    platform (str): Effective compute platform used in this run
    dry_run (bool): Effective dry-run flag used in this run
    output_files (dict): Key output file paths such as 'final_pdb', 'energy_log', 'checkpoint', 'trajectory_dcd'
    metrics (dict): Parsed summary metrics such as 'energy_log_lines', 'last_energy_value', 'min_energy', 'max_energy' when available
```

**Example call**

```python
response = await client.session.call_tool(
    "openawsem_sim_annealing",
    arguments={
        "sim_dir": "/path/to/awsem_sim_dir",
        "steps": 1000,
        "temperature": 300.0,
        "platform": "CUDA",
        "use_frag_mem": False,
        "compute_q": False,
        "dry_run": False,
        "gpu_id": "0"
    }
)
result = client.parse_result(response)
simulation_dir = result["simulation_dir"]

```

#### Example parameter sets

```python
# 1) Main mode
{
    "sim_dir": "/path/to/awsem_sim_dir",
    "steps": 1000,
    "mode": "annealing",
    "temperature": 300.0,
    "platform": "CUDA",
    "use_frag_mem": False,
    "compute_q": False,
    "dry_run": False,
    "gpu_id": "0"
}

# 2) Variant mode
{
    "pdb": "relative/path/to/input.pdb",
    "steps": 50000,
    "mode": "nvt",
    "temperature": 310.0,
    "platform": "CPU",
    "dry_run": True
}
```

### 2. OpenAWSEM Trajectory Frame Extraction
**Tool** `openawsem_traj_extract`

```text
Extracts representative structures from OpenAWSEM trajectories for downstream ensemble analysis.
Args:
    sim_dir (str): OpenAWSEM simulation directory containing trajectory and topology files.
    num_frames (int): Number of evenly spaced structures to extract when `times` is not provided, default 100.
    times (List[float] | None): Explicit extraction time points in picoseconds.
    backend (str): Trajectory backend in {mdtraj, mdanalysis, auto}, default auto.
    dry_run (bool): Validate file discovery without extraction, default False.
Return:
    status (str): 'success', 'error', or 'partial_success'.
    msg (str): Human-readable extraction summary.
    output_dir (str): Unique run directory under tool_result/openawsem_result.
    extracted_dir (str): Directory containing extracted PDB frames.
    frame_count (int): Number of extracted frame files.
```

**Example call**

```python
response = await client.session.call_tool(
    "openawsem_traj_extract",
    arguments={
        "sim_dir": "/path/to/awsem_sim_dir",
        "num_frames": 100,
        "backend": "auto",
        "dry_run": False
    }
)
result = client.parse_result(response)
frame_files = result["frame_files"]

```

#### Example parameter sets

```python
# 1) Main mode
{
    "sim_dir": "/path/to/awsem_sim_dir",
    "num_frames": 100,
    "backend": "auto",
    "dry_run": False
}

# 2) Variant mode
{
    "sim_dir": "relative/path/to/awsem_sim_dir",
    "times": [0.0, 50.0, 100.0],
    "backend": "mdtraj",
    "dry_run": True
}
```

### 3. Simulation to Extraction Workflow
Use `openawsem_sim_annealing` / `openawsem_sim_nvt` first, then feed its `simulation_dir` into `openawsem_traj_extract`.

```python
client = DrugSDAClient("https://scp.intern-ai.org.cn/api/v1/mcp/3/DrugSDA-Model")
if not await client.connect():
    print("connection failed")
    return

sim_resp = await client.session.call_tool(
    "openawsem_sim_annealing",
    arguments={
        "sim_dir": "/path/to/awsem_sim_dir",
        "steps": 1000,
        "platform": "CUDA",
        "dry_run": False
    }
)
sim_result = client.parse_result(sim_resp)

extract_resp = await client.session.call_tool(
    "openawsem_traj_extract",
    arguments={
        "sim_dir": sim_result["simulation_dir"],
        "num_frames": 100,
        "backend": "auto",
        "dry_run": False
    }
)
extract_result = client.parse_result(extract_resp)
frame_files = extract_result["frame_files"]

await client.disconnect()
```
