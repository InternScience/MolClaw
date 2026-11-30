---
name: molclaw-karmadock-tool
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-model__karmadock_tool`. Run KarmaDock graph generation and virtual screening to produce ranked ligand poses and summary metrics."
license: MIT license
metadata:
    skill-author: PJLab
---

# KarmaDock Virtual Screening

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

## Usage

### 1. KarmaDock Virtual Screening

The description of tool *karmadock_tool*.

```text
Performs protein-ligand virtual screening with KarmaDock for ranking ligands and optionally exporting docked poses.
The crystal ligand must contain co-crystal coordinates aligned with the protein; independently generated coordinates are invalid. The server selects the output directory.
Args:
    ligand_smi (str): Path to the ligand SMILES list file (required)
    protein_file (str): Path to the target protein PDB file (required)
    crystal_ligand_file (str): Path to the crystal ligand MOL2 file used to locate the binding pocket (required)
    score_threshold (float): Score cutoff used during pose post-processing (default: 50.0)
    batch_size (int): Inference batch size for model execution (default: 64)
    random_seed (int): Random seed for reproducibility (default: 2020)
    dry_run (bool): Create tracked output directory and validate parameters without executing model inference (default: False)
Return:
    status (str): 'success', 'error', or 'partial_success'
    msg (str): Human-readable run summary or error message
    output_dir (str|None): Unique run directory under tool_result/karmadock_tool_result
    ligand_smi (str): Resolved absolute path of the input ligand SMILES file
    protein_file (str): Resolved absolute path of the input protein PDB file
    crystal_ligand_file (str): Resolved absolute path of the input crystal ligand MOL2 file
    score_threshold (float): Effective score threshold used by the wrapper
    batch_size (int): Effective batch size used by the wrapper
    random_seed (int): Effective random seed used by the wrapper
    dry_run (bool): Effective dry_run flag used by the wrapper
    key_files (dict): Generated key output files relative to output_dir (e.g., 'score_csv', 'pose_sdf_files')
    metrics (dict): Aggregated screening metrics parsed from score.csv (e.g., 'num_ligands_scored', 'best_karma_score')
```

#### Scoring Interpretation (KarmaDock)

- `score.csv` columns:
    - `pdb_id`: ligand identifier from input library (or dataset complex ID).
    - `karma_score`: direct KarmaDock score from the MDN-based scoring head.
    - `karma_score_ff`: score after MMFF94 force-field corrected pose.
    - `karma_score_aligned`: score after RDKit-aligned corrected pose.
- Direction: all KarmaDock scores are interpreted as higher-is-better in ranking workflows.
- Practical readout:
    - Prefer candidates with consistently high values across `karma_score`, `karma_score_ff`, and `karma_score_aligned`.
    - If `karma_score` is high but corrected scores drop strongly, pose stability/reliability is weaker and should be down-weighted.
- Threshold usage:
    - `score_threshold` is a practical filtering knob and should be tuned per target/library distribution.
    - Common practice is to rank by score and select top N or top N%, instead of relying on one fixed threshold.
- Limitation note:
    - KarmaDock is efficient for large-scale prescreening, but pose physical validity can still require downstream docking/MD validation.

How to use tool *karmadock_tool* :

```python
response = await client.session.call_tool(
    "karmadock_tool",
    arguments={
        "ligand_smi": "/path/to/ligands.smi",
        "protein_file": "/path/to/protein.pdb",
        "crystal_ligand_file": "/path/to/crystal_ligand.mol2",
        "score_threshold": 70.0,
        "batch_size": 64
    }
)
result = client.parse_result(response)
key_output = result["output_dir"]

```

#### Example parameter sets

```python
# 1) Main mode: dry run check
{
    "ligand_smi": "/path/to/ligands.smi",
    "protein_file": "/path/to/protein.pdb",
    "crystal_ligand_file": "/path/to/crystal_ligand.mol2",
    "score_threshold": 70.0,
    "batch_size": 64,
    "random_seed": 2020,
    "dry_run": True
}

# 2) Variant mode: real run with stricter threshold
{
    "ligand_smi": "/path/to/ligands.smi",
    "protein_file": "/path/to/protein.pdb",
    "crystal_ligand_file": "/path/to/crystal_ligand.mol2",
    "score_threshold": 50.0,
    "batch_size": 64,
    "random_seed": 2023,
    "dry_run": False
}
```
