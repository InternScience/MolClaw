---
name: molclaw-mol-similarity
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__calc_common_fragments`, `mcp__molclaw-scp__calc_morgan_similarity`. Calculate both Tanimoto similarities and the count of shared structural fragments between a target molecule and a list of candidate molecules via Morgan fingerprints."
license: MIT license
metadata:
    skill-author: PJLab
---

# Molecule Similarity Calculation

## Invocation

Use the tool name and arguments listed by your MCP client. Python examples use raw MCP tool names. For local input files, follow `molclaw-file-transfer` to upload them to the service that will read them.

**Scene 1**: Compute the Tanimoto similarities between a target molecule and a list of candidate molecules using Morgan fingerprints. Need to use the tool *calc_morgan_similarity*.

### `calc_morgan_similarity`

Compute Morgan-fingerprint Tanimoto similarity between a target molecule and candidate molecules.

**Arguments**

- `target_smiles` — SMILES of the target molecule.
- `candidate_smiles_list` — List of candidate SMILES.
- `radius` — Morgan fingerprint radius, default 2.
- `n_bits` — Fingerprint length, default 2048.

**Returns**

Unified envelope; similarities is [{smiles, score}] (score 0-1); invalid_smiles lists unparsable candidates.

**Example call**

```python
response = await client.session.call_tool(
    "calc_morgan_similarity",
    arguments={
        "target_smiles": target_smiles,
        "candidate_smiles_list": candidate_smiles_list,
        "radius": radius,
        "n_bits": n_bits
    }
)
result = client.parse_result(response)
similarities = result["similarities"]
```

**Scene 2**: Compute the count of shared structural fragments between a target molecule and a list of candidate molecules using Morgan fingerprints. Need to use the tool *calc_common_fragments*.

### `calc_common_fragments`

Count common Morgan fragments between a target molecule and candidates.

**Arguments**

- `target_smiles` — SMILES of the target molecule.
- `candidate_smiles_list` — List of candidate SMILES.
- `radius` — Morgan fingerprint radius, default 2.

**Returns**

Unified envelope; fragments_info is [{smiles, common_fragment_count}].

**Example call**

```python
response = await client.session.call_tool(
    "calc_common_fragments",
    arguments={
        "target_smiles": target_smiles,
        "candidate_smiles_list": candidate_smiles_list,
        "radius": radius
    }
)
result = client.parse_result(response)
fragments_info = result["fragments_info"]
```
