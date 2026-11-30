---
name: molclaw-esmfold
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__predict_protein_structure_esmfold`. Use ESMFold model to predict 3D structure of the input protein sequence."
license: MIT license
metadata:
    skill-author: PJLab
---

# Protein Structure Prediction

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

### `predict_protein_structure_esmfold`

Predict a protein 3D structure from sequence with ESMFold (single chain, up to 1024 aa). The model is a lazy-loaded in-process singleton; the first call loads ~700 MB of weights. Falls back to CPU when no GPU is available, but CPU inference is slow.

**Arguments**

- `sequence` — One-letter amino-acid sequence.
- `output_dir` — PDB output directory; relative paths go under the MCP workspace.
- `device` — Optional device override, e.g. "cuda:1", "cpu".

**Returns**

Unified envelope; pdb_path, mean_plddt, sequence_length, device.

**Example call**

```python
response = await client.session.call_tool(
    "predict_protein_structure_esmfold",
    arguments={
        "sequence": sequence
    }
)
result = client.parse_result(response)
pred_protein_structure = result["pdb_path"]
```
