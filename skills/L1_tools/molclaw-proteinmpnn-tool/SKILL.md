---
name: molclaw-proteinmpnn-tool
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw__proteinmpnn_design_sequence`, `mcp__molclaw__proteinmpnn_score_sequence`. Design or score protein sequences from PDB structures using a ProteinMPNN workflow wrapper."
license: MIT license
metadata:
    skill-author: PJLab
---

# ProteinMPNN Sequence Design

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

## Usage

### 1. Protein Sequence Design and Scoring
**Tools** `proteinmpnn_design_sequence`, `proteinmpnn_score_sequence`

> Note: Call the specific tool name directly; the legacy dispatch parameter (`score_only`) is encoded in the tool name and must NOT be passed as an argument.

```text
Run ProteinMPNN sequence design or scoring from protein structures with optional interface constraints and amino-acid controls.
Args:
    pdb_input (str): Input PDB file path or directory containing PDB files (required)
    model_name (str): ProteinMPNN model name, options: ['v_48_002', 'v_48_010', 'v_48_020', 'v_48_030'] (default: 'v_48_020')
    use_soluble (bool): Whether to use soluble model weights for improved stability (default: False)
    ca_only (bool): Whether to run C-alpha-only model mode for coarse-grained design (default: False)
    num_seq (int): Number of sequences to generate per target structure (default: 8)
    sampling_temp (str): Sampling temperature string; supports multi-temperature values separated by spaces (default: '0.1')
    chains_to_design (str): Chains to redesign, e.g., 'A' or 'A C'; empty means all chains (default: '')
    fixed_positions (str): Fixed positions per chain, comma-separated by chain, e.g., 'A:1,2,3;B:5,6' (default: '')
    specify_non_fixed (bool): If True, listed positions are interpreted as designable (not fixed) (default: False)
    homooligomer (bool): Whether to enable homooligomer tied-position mode for symmetric complexes (default: False)
    omit_aas (str): Globally omitted amino acids from design, e.g., 'CX' to omit Cys and unknown (default: 'X')
    bias_aa (str): Amino-acid bias JSON string, e.g., '{"A": 0.5, "G": 0.3}' to favor Ala/Gly (default: '')
    score_only (bool): Whether to run scoring-only mode (evaluate given sequences instead of designing) (default: False)
    path_to_fasta (str): FASTA file path for scoring mode when score_only is True (default: '')
    save_probs (bool): Whether to save probability matrices for each designed position (default: False)
    seed (int): Random seed value for reproducibility (default: 0)
    skip_check (bool): Whether to skip dependency checks in source workflow for faster startup (default: False)
    dry_run (bool): Validate inputs and create output directory without running ProteinMPNN pipeline (default: False)
Return:
    status (str): 'success', 'error', or 'partial_success' execution status
    msg (str): Human-readable execution summary or error message
    output_dir (str): Unique run directory under tool_result/proteinmpnn_tool_result
    results_dir (str): Result directory path under output_dir/results containing designed sequences
    model_name (str): Effective model name used in this run
    num_seq (int): Effective number of sequences per target used in this run
    sampling_temp (str): Effective sampling temperature string used in this run
    score_only (bool): Effective score-only flag used in this run
    dry_run (bool): Effective dry-run flag used in this run
    output_files (dict): Key produced output paths including 'seq_dir', 'score_dir', 'prob_dir' when available
    metrics (dict): Summary metrics such as 'num_seq_files', 'total_sequences', 'score_file_count' when available
```

**Example call**

```python
response = await client.session.call_tool(
    "proteinmpnn_design_sequence",
    arguments={
        "pdb_input": "/path/to/input.pdb",
        "num_seq": 8,
        "sampling_temp": "0.1",
        "dry_run": True
    }
)
result = client.parse_result(response)
key_output = result["results_dir"]

```

#### Example parameter sets

```python
# 1) Main mode
{
    "pdb_input": "/path/to/input.pdb",
    "model_name": "v_48_020",
    "num_seq": 8,
    "sampling_temp": "0.1",
    "chains_to_design": "A",
    "dry_run": False
}

# 2) Variant mode
{
    "pdb_input": "/path/to/input.pdb",
    "score_only": True,
    "path_to_fasta": "relative/path/to/sequences.fasta",
    "seed": 42,
    "dry_run": False
}
```
