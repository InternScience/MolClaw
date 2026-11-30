---
name: molclaw-prolif-tool
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-model__prolif_docking`, `mcp__molclaw-model__prolif_md`, `mcp__molclaw-model__prolif_pdb`, `mcp__molclaw-model__prolif_protein_protein`. Unified ProLIF analysis skill covering MD trajectories, docking poses, single complex structures, and protein-protein interfaces."
license: MIT license
metadata:
    skill-author: PJLab
    tool-summary: |
        prolif_md: Compute interaction fingerprints from MD trajectories with frame slicing and residue controls.
        prolif_docking: Summarize docking pose sets into interaction fingerprints or counts.
        prolif_pdb: Analyze one static protein-ligand complex structure.
        prolif_protein_protein: Profile interface interactions across protein-protein trajectories.
---

# ProLIF Multi-Scenario Analysis Toolkit

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

> [!IMPORTANT]
> **Tool Priority:** For **single-structure** interaction analysis (one complex, one pose),
> use `molclaw-interaction-visualizer` (local script) as the **primary** tool instead of
> `prolif_pdb`. ProLIF remains the **primary** tool for:
> - **`prolif_docking`** — batch docking pose fingerprint comparison
> - **`prolif_md`** — MD trajectory interaction dynamics
> - **`prolif_protein_protein`** — protein-protein trajectory interface profiling
>
> These capabilities are NOT available in interaction-visualizer.

> [!NOTE]
> Local files are not directly accessible by the server. Please upload them to the server using `molclaw-file-transfer` before execution.
> For PDB file inputs, it is recommended to preprocess them using `molclaw-fix-pdb` before execution.

## Usage

### 1. MD Trajectory Fingerprinting
The description of tool *prolif_md*.

```text
Compute ProLIF fingerprints for an MD trajectory and return standardized summary metrics.
Args:
    topology_path (str): Path to the system topology file (.psf/.pdb/.prmtop) (required)
    trajectory_path (str): Path to the trajectory file to analyze (required)
    ligand_selection (str): Selection string identifying ligand atoms (required)
    protein_selection (str): Selection string for protein atoms (default: 'protein')
    interactions (List[str]|None): Optional list of interaction types to compute (e.g., ['hb', 'hydrophobic'])
    count (bool): If True, compute counts instead of binary fingerprints (default: False)
    vicinity_cutoff (float|None): Optional distance cutoff for vicinity-based interactions
    params_json (str|None): Path or JSON string with additional ProLIF parameters
    start/stop/step (int|None): Optional frame slicing parameters for trajectory
    residues (List[str]|None): Optional specific residue list to include in analysis
    all_residues (bool): If True, include all residues regardless of selection (default: False)
Return:
    status (str): 'success' or 'error'
    msg (str): Human-readable summary or error message
    command (str): The subcommand executed ('md')
    output_dir (str|None): Run-specific directory under tool_result/prolif_result
    output_file (str|None): Path to the generated CSV file containing fingerprints or counts
    n_frames (int|None): Number of frames processed from the trajectory
    n_interactions (int|None): Number of unique interaction types detected
    frequent_interactions (List[dict]|None): High-frequency interactions (>30%) with 'interaction' and 'frequency' keys
    result_summary (dict|None): Full summary dict captured from the underlying ProLIF CLI
```

How to use tool *prolif_md* :

```python
response = await client.session.call_tool(
    "prolif_md",
    arguments={
        "topology_path": "relative/path/to/system.prmtop",
        "trajectory_path": "relative/path/to/md_prod.nc",
        "ligand_selection": "resname LIG",
        "protein_selection": "protein",
        "interactions": ["Hydrophobic", "HBDonor"],
        "start": 0,
        "stop": 100,
        "step": 2
    }
)
result = client.parse_result(response)
key_output = result["output_file"]
```

#### Example parameter sets

```python
# 1) Main mode
{
    "topology_path": "relative/path/to/system.prmtop",
    "trajectory_path": "relative/path/to/md_prod.nc",
    "ligand_selection": "resname LIG",
    "protein_selection": "protein",
    "interactions": ["Hydrophobic", "HBDonor", "HBAcceptor"],
    "start": 0,
    "stop": 100,
    "step": 2
}

# 2) Variant mode
{
    "topology_path": "relative/path/to/system.prmtop",
    "trajectory_path": "relative/path/to/md_prod.nc",
    "ligand_selection": "resname LIG",
    "count": True,
    "all_residues": True,
    "vicinity_cutoff": 4.5,
    "params_json": "relative/path/to/prolif_params.json"
}
```

### 2. Docking Pose Fingerprinting
The description of tool *prolif_docking*.

```text
Summarize docking poses with ProLIF and return a CSV of interaction fingerprints plus summary metrics.
Args:
    protein_path (str): Path to the receptor protein file used for docking analysis (required)
    ligand_paths (List[str]): List of ligand file paths to summarize (required)
    ligand_format (str): Format of ligand files, e.g., 'sdf', 'mol2', 'pdb' (required)
    template_smiles (str|None): Optional template SMILES to align or filter ligands
    interactions (List[str]|None): Optional subset of interaction types to compute
    count (bool): If True, compute interaction counts rather than binary fingerprints (default: False)
    vicinity_cutoff (float|None): Optional distance cutoff for vicinity interactions
    params_json (str|None): Extra ProLIF parameters as JSON string or file path
Return:
    status (str): 'success' or 'error'
    msg (str): Human-readable summary or error message
    command (str): The subcommand executed ('docking')
    output_dir (str|None): Run-specific directory under tool_result/prolif_result
    output_file (str|None): Path to the produced CSV summary file
    n_frames (int|None): Number of frames processed (if applicable)
    n_interactions (int|None): Number of interaction types observed across poses
    frequent_interactions (List[dict]|None): High-frequency interactions (>30%)
    result_summary (dict|None): Full summary dict from the underlying ProLIF CLI
```

How to use tool *prolif_docking* :

```python
response = await client.session.call_tool(
    "prolif_docking",
    arguments={
        "protein_path": "relative/path/to/receptor.pdb",
        "ligand_paths": [
            "relative/path/to/pose1.sdf",
            "relative/path/to/pose2.sdf"
        ],
        "ligand_format": "sdf",
        "interactions": ["Hydrophobic", "HBDonor"]
    }
)
result = client.parse_result(response)
key_output = result["output_file"]
```

#### Example parameter sets

```python
# 1) Main mode
{
    "protein_path": "relative/path/to/receptor.pdb",
    "ligand_paths": [
        "relative/path/to/docking_poses.sdf"
    ],
    "ligand_format": "sdf"
}

# 2) Variant mode
{
    "protein_path": "relative/path/to/receptor.pdb",
    "ligand_paths": [
        "relative/path/to/pose1.pdbqt",
        "relative/path/to/pose2.pdbqt"
    ],
    "ligand_format": "pdbqt",
    "template_smiles": "CCO",
    "count": True,
    "vicinity_cutoff": 4.0
}
```

### 3. Single-Structure PDB Fingerprinting
The description of tool *prolif_pdb*.

```text
Analyze a single PDB complex and return interaction fingerprints and summary metrics.
Args:
    structure_path (str): Path to the complex PDB/file to analyze (required)
    ligand_selection (str): Selection string identifying ligand atoms (required)
    protein_selection (str): Selection string for protein atoms (default: 'protein')
    interactions (List[str]|None): Optional list of interaction types to compute
    count (bool): If True, return counts instead of binary fingerprints (default: False)
    vicinity_cutoff (float|None): Optional distance cutoff for vicinity interactions
    params_json (str|None): Extra configuration for ProLIF as JSON or path
Return:
    status (str): 'success' or 'error'
    msg (str): Human-readable summary or error message
    command (str): The subcommand executed ('pdb')
    output_dir (str|None): Run-specific directory under tool_result/prolif_result
    output_file (str|None): Path to the produced CSV file with interaction data
    n_frames (int|None): Number of frames processed (if applicable, usually 1 for PDB)
    n_interactions (int|None): Number of interaction types observed
    frequent_interactions (List[dict]|None): High-frequency interactions (>30%)
    result_summary (dict|None): Full summary dict from the underlying ProLIF CLI
```

How to use tool *prolif_pdb* :

```python
response = await client.session.call_tool(
    "prolif_pdb",
    arguments={
        "structure_path": "relative/path/to/complex.pdb",
        "ligand_selection": "resname LIG",
        "protein_selection": "protein",
        "interactions": ["Hydrophobic", "HBAcceptor"]
    }
)
result = client.parse_result(response)
key_output = result["output_file"]
```

#### Example parameter sets

```python
# 1) Main mode
{
    "structure_path": "relative/path/to/complex.pdb",
    "ligand_selection": "resname LIG",
    "protein_selection": "protein",
    "interactions": ["Hydrophobic", "HBDonor"]
}

# 2) Variant mode
{
    "structure_path": "relative/path/to/complex.pdb",
    "ligand_selection": "resname LIG",
    "count": True,
    "params_json": "relative/path/to/prolif_override.json"
}
```

### 4. Protein-Protein Interface Fingerprinting
The description of tool *prolif_protein_protein*.

```text
Analyze a protein–protein trajectory and return interaction fingerprints or counts with summary metrics.
Args:
    topology_path (str): Path to the system topology file (required)
    trajectory_path (str): Path to the trajectory file to analyze (required)
    selection_a (str): Selection string for the first protein partner (required)
    selection_b (str): Selection string for the second protein partner (required)
    interactions (List[str]|None): Optional interaction types to compute (e.g., ['hb', 'saltbridge'])
    count (bool): If True, compute counts rather than binary fingerprints (default: False)
    vicinity_cutoff (float|None): Optional distance cutoff for interaction vicinity
    params_json (str|None): Extra configuration for ProLIF as JSON or path
    start/stop/step (int|None): Optional frame slicing parameters for trajectory analysis
Return:
    status (str): 'success' or 'error'
    msg (str): Human-readable summary or error message
    command (str): The subcommand executed ('protein-protein')
    output_dir (str|None): Run-specific directory under tool_result/prolif_result
    output_file (str|None): Path to the generated CSV results file
    n_frames (int|None): Number of frames processed from the trajectory
    n_interactions (int|None): Number of interaction types observed between partners
    frequent_interactions (List[dict]|None): High-frequency interactions (>30%)
    result_summary (dict|None): Full summary dict from the underlying ProLIF CLI
```

How to use tool *prolif_protein_protein* :

```python
response = await client.session.call_tool(
    "prolif_protein_protein",
    arguments={
        "topology_path": "relative/path/to/system.prmtop",
        "trajectory_path": "relative/path/to/md.nc",
        "selection_a": "segid A",
        "selection_b": "segid B",
        "start": 0,
        "step": 10
    }
)
result = client.parse_result(response)
key_output = result["output_file"]
```

#### Example parameter sets

```python
# 1) Main mode
{
    "topology_path": "relative/path/to/system.prmtop",
    "trajectory_path": "relative/path/to/md.nc",
    "selection_a": "segid A",
    "selection_b": "segid B",
    "start": 0,
    "step": 10
}

# 2) Variant mode
{
    "topology_path": "relative/path/to/system.prmtop",
    "trajectory_path": "relative/path/to/md.nc",
    "selection_a": "protein and chainid A",
    "selection_b": "protein and chainid B",
    "count": True,
    "vicinity_cutoff": 3.5,
    "stop": 200
}
```
