---
name: molclaw-mmpbsa-toolkit
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-model__analyze_mmpbsa`, `mcp__molclaw-model__gmx_mmpbsa_propro`, `mcp__molclaw-model__prepare_complex`, `mcp__molclaw-model__prepare_protein_md`, `mcp__molclaw-model__run_mmpbsa`. Prepare, run, and analyze protein-ligand or protein-protein MM/GB(PB)SA calculations."
license: MIT license
metadata:
    skill-author: PJLab
---

# MM/GB(PB)SA Toolkit

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. All input paths must be server-visible paths returned by earlier MolClaw tools.

## Protein-ligand path

1. `prepare_complex` consumes `protein` and `ligand` and returns an MD workspace in `output_dir`.
2. `run_mmpbsa` consumes that directory as `work_dir`; choose `method` from `gb`, `pb`, or `both`.
3. `analyze_mmpbsa` consumes the calculation output as `work_dir` and generates reports.

## Protein-protein path

1. `prepare_protein_md` consumes a protein-only complex through `protein_pdb` and returns `run_dir`.
2. `gmx_mmpbsa_propro` consumes that directory as `work_dir`; choose `method` from `gb`, `pb`, or `both`.
3. `analyze_mmpbsa` consumes the calculation output as `work_dir`.

Check each call's `status`, preserve returned directories exactly, and do not treat dry-run outputs as scientific results.

For parameters, examples and recovery steps, see the [protein-ligand workflow](../molclaw-protein-ligand-mmpbsa/SKILL.md) or the [protein-protein workflow](../molclaw-protein-protein-mmpbsa/SKILL.md).
