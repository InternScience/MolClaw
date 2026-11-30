---
name: molclaw-chai1-predict
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-model__chai1_predict`. Predict protein structures with Chai-1 from sequence or FASTA input and return model scoring summaries."
license: MIT license
metadata:
    skill-author: PJLab
---

# Chai-1 Protein Structure Prediction

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

## Usage

### 1. Chai-1 Prediction (Sequence/FASTA)

The description of tool *chai1_predict*.

```text
Predict protein structures with Chai-1 from sequences or FASTA, run inference (unless dry-run), and return per-model scoring summaries.
Args:
    mode (str): Prediction mode, options: ['sequence', 'fasta', 'info']. 'info' returns only metadata. (default: 'sequence')
    seq (str|None): Comma-separated protein sequence(s) for 'sequence' mode, e.g., "MKT..." or "MKT...,GAVL..." for multi-chain (default: None)
    name (str|None): Comma-separated chain names corresponding to `seq`, e.g., "ChainA,ChainB"; defaults to 'chain_1', 'chain_2'... if omitted (default: None)
    fasta_path (str|None): Path to a FASTA file for 'fasta' mode; required when mode='fasta' (default: None)
    samples (int): Number of models/samples to generate (must be >= 1) (default: 5)
    dry_run (bool): If True, prepare inputs (write input.fasta) but do not run Chai-1 inference (default: False)
    use_msa_server (bool): Send protein sequences to the external ColabFold MSA service during inference (default: False).
Return:
    status (str): 'success' or 'error'
    msg (str): Human-readable summary or error message
    output_dir (str|None): Path to the run-specific artifact directory (created for both dry-run and actual runs)
    model_scores (List[dict]|None): Per-model score summaries; each dict contains 'model_idx', 'cif_path', 'scores', and 'score_path'
    best_model (dict|None): Summary of the top-ranked model with keys 'model_idx', 'aggregate_score', and 'cif_path'
```

How to use tool *chai1_predict* :

```python
response = await client.session.call_tool(
    "chai1_predict",
    arguments={
        "mode": "sequence",
        "seq": "MKFLILLFNILCLFPVLAADNHGVS",
        "name": "my_protein",
        "samples": 5,
        "dry_run": True
    }
)
result = client.parse_result(response)
best_model = result["best_model"]

```

#### Example parameter sets

```python
# 1) Sequence mode (README/tool_factory validated; main mode)
{
    "mode": "predict",  # alias of sequence
    "seq": "MKFLILLFNILCLFPVLAADNHGVS",
    "name": "my_protein",
    "dry_run": True
}

# 2) FASTA mode (wrapper/API supported variant mode)
{
    "mode": "fasta",
    "fasta_path": "/abs/path/input.fasta",
    "samples": 5,
    "dry_run": True
}

# 3) Info mode (source code run_chai1 behavior)
{
    "mode": "info"
}
```
