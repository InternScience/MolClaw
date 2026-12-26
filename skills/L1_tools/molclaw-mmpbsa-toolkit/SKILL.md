---
name: molclaw-mmpbsa-toolkit
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw__analyze_mmpbsa`, `mcp__molclaw__gmx_mmpbsa_propro_gb / mcp__molclaw__gmx_mmpbsa_propro_pb / mcp__molclaw__gmx_mmpbsa_propro_both / mcp__molclaw__gmx_mmpbsa_propro_index_gb`, `mcp__molclaw__gmx_mmpbsa_propro_gb / mcp__molclaw__gmx_mmpbsa_propro_pb / mcp__molclaw__gmx_mmpbsa_propro_both / mcp__molclaw__gmx_mmpbsa_propro_index_pb`, `mcp__molclaw__gmx_mmpbsa_propro_gb / mcp__molclaw__gmx_mmpbsa_propro_pb / mcp__molclaw__gmx_mmpbsa_propro_both / mcp__molclaw__gmx_mmpbsa_propro_index_both`, `mcp__molclaw__gmx_mmpbsa_propro_gb / mcp__molclaw__gmx_mmpbsa_propro_pb / mcp__molclaw__gmx_mmpbsa_propro_both / mcp__molclaw__gmx_mmpbsa_propro_index_index`, `mcp__molclaw__prepare_complex_setup / mcp__molclaw__prepare_complex_md_setup`, `mcp__molclaw__prepare_complex_setup / mcp__molclaw__prepare_complex_md_md`, `mcp__molclaw__prepare_protein_setup`, `mcp__molclaw__prepare_protein_setup / mcp__molclaw__prepare_protein_md_run_run`, `mcp__molclaw__run_mmpbsa_gb / mcp__molclaw__run_mmpbsa_pb / mcp__molclaw__run_mmpbsa_both_gb`, `mcp__molclaw__run_mmpbsa_gb / mcp__molclaw__run_mmpbsa_pb / mcp__molclaw__run_mmpbsa_both_pb`, `mcp__molclaw__run_mmpbsa_gb / mcp__molclaw__run_mmpbsa_pb / mcp__molclaw__run_mmpbsa_both_both`. Prepare, run, and analyze protein-ligand or protein-protein MM/GB(PB)SA calculations."
license: MIT license
metadata:
    skill-author: PJLab
---

# MM/GB(PB)SA Toolkit

## Invocation

Use the exact tool name and parameter schema exposed by the current harness. All input paths must be server-visible paths returned by earlier MolClaw tools.

## Protein-ligand path

1. `prepare_complex_setup` (setup only) or `prepare_complex_md` (full MD) consumes `protein` and `ligand` and returns an MD workspace in `output_dir`.
2. `run_mmpbsa_gb`, `run_mmpbsa_pb`, or `run_mmpbsa_both` consumes that directory as `work_dir` (do not pass `method`).
3. `analyze_mmpbsa` consumes the calculation output as `work_dir` and generates reports.

## Protein-protein path

1. `prepare_protein_setup` (setup only) or `prepare_protein_md_run` (full MD) consumes a protein-only complex through `protein_pdb` and returns `run_dir`.
2. `gmx_mmpbsa_propro_gb`, `gmx_mmpbsa_propro_pb`, `gmx_mmpbsa_propro_both`, or `gmx_mmpbsa_propro_index` consumes that directory as `work_dir` (do not pass `method` or `skip_mmpbsa`).
3. `analyze_mmpbsa` consumes the calculation output as `work_dir`.

Check each call's `status`, preserve returned directories exactly, and do not treat dry-run outputs as scientific results. Detailed protein-ligand and protein-protein handoff and recovery notes are retained under this skill's `references/` directory; read only the relevant files when needed.
