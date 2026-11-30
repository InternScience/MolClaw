---
name: molclaw-admet
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__predict_admet`. Predict the ADMET (absorption, distribution, metabolism, excretion, and toxicity) properties of the input molecules."
license: MIT license
metadata:
    skill-author: PJLab
---

# ADMET Properties Prediction

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

### `predict_admet`

Predict 41 ADMET properties + DrugBank percentiles + 8 RDKit physicochemical properties.

**Arguments**

- `smiles_list` — List of SMILES (mutually exclusive with smiles_file).
- `smiles_file` — Path to a SMILES file (.txt one per line, or .csv with a smiles column).
- `include_content` — Whether to return the full json_content in the response. Set False for large results and download the JSON from files instead.
- `output_dir` — Output directory; relative paths go under the MCP workspace.

**Returns**

Unified envelope; json_content (optional), json_file, n_input, n_predicted. Requires admet_ai, pandas, rdkit.

**Example call**

```python
response = await client.session.call_tool(
    "predict_admet",
    arguments={
        "smiles_list": smiles_list,
        "smiles_file": ''
    }
)
result = client.parse_result(response)
admet_predictions = result["json_content"]
```
