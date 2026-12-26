---
name: molclaw-conformational-sampling-analysis
description: >
  Protein conformational sampling and analysis: coarse-grained and all-atom simulation,
  full-atom reconstruction, multi-conformation pocket identification, and cryptic pocket discovery.
license: MIT license
metadata:
    skill-author: PJLab
    skill-level: L2-Workflow
    version: 3.0-enhanced
    methodology-ref: >
      L3 Principle 3 (More than one method),
      L3 Principle 14 (Mandatory structure file collection — download ALL conformational ensemble structures and trajectories),
      L3 Principle 15 (Mandatory image file collection — download RMSD plots, pocket analysis images),
      L3 Principle 11 (Count-Before-Report — verify conformation counts from actual files)
---

# Conformational Sampling and Analysis Workflow

## Applicability

**Use this skill when:** Exploring protein conformational diversity for cryptic pocket discovery, ensemble docking, assessing conformational effects on drug binding, or studying protein folding/assembly dynamics.

**Do NOT use this skill when:** The protein is small (< 80 residues) and known to be rigid; or when a single high-quality crystal structure with a well-defined pocket is sufficient for the task.

## Prerequisites

| Input | Source | Required? |
|-------|--------|-----------|
| Protein structure | Skill 1 `prepared_pdb` | Yes (for GoCa, OpenAWSEM, OpenMM) |
| Protein sequence | Skill 1 `fasta_path` | Yes (for BioEmu, ESMFold alternative) |

## Sampling Method Selection

| Method | Tool | Input | Speed | Conformational range | Best for |
|--------|------|-------|-------|---------------------|----------|
| **BioEmu** | `molclaw-run-bioemu` | Existing sequence or FASTA | Fast | Equilibrium ensemble | Quick diverse sampling; proteins < 300 residues |
| **GoCa** | `molclaw-goca-tool` | Structure (PDB) | Medium | Large-amplitude motions | Multi-protein complexes; domain motions |
| **OpenAWSEM** | `molclaw-openawsem-tool` | Structure (PDB) | Medium | Folding landscape, large transitions | DFG-flip studies; fold switching |
| **OpenMM** | `molclaw-protein-openmm` | Structure (PDB) | Slow (most accurate) | Local fluctuations, loop dynamics | Precise local conformational changes |

**Selection decision tree:**
- Protein > 500 residues → GoCa or OpenAWSEM (coarse-grained)
- Need fast diverse conformations → BioEmu
- Need time-resolved dynamics → OpenMM
- Studying large domain motions → GoCa or OpenAWSEM
- Need highest accuracy for local loop region → OpenMM

### Recommended Parameters

**BioEmu:** Call `run_bioemu` with the existing `sequence` and `num_samples` (20–50 for exploration, 100+ for statistical analysis). Set `export_pdbs=True` for individual structure files.

**GoCa:** Call `goca_full_md` with `protein_pdb` for production sampling. Set `md_time` in ps (default 12000). The default `temperature=45.0` is a GoCa reduced temperature. Read trajectory and structure paths from `key_files` relative to `output_dir`.

**OpenAWSEM:** Call `openawsem_sim_annealing` or `openawsem_sim_nvt` with the existing `pdb` and `steps` (10000–100000). When using `openawsem_sim_nvt`, set `temperature` in K (default 300). Use `openawsem_traj_extract` with `sim_dir` set to the returned `simulation_dir` to extract frame PDBs.

**OpenMM:** Call `protein_openmm_md_run` with `protein_pdb`, `force_field="amber14"` and `md_time` in ps (5000–20000 for pocket analysis, 50000–100000 for thorough sampling). Use `solvent_type="explicit"` with `water_model="tip3p"`, or select `solvent_type="implicit"`. Read `trajectory_path` and `generated_files`, and use `openmm_extract_frames` with the returned `work_dir` for individual frame PDBs.

## Core Workflow

### Step 1: Generate Conformational Ensemble

Execute the chosen sampling method on DrugSDA-Model with the parameters above. Upload local structure files to DrugSDA-Model via `molclaw-file-transfer` and use the returned `save_file`. Target: at least 10 distinct conformations for downstream analysis.

### Mandatory Ensemble Download (L3 Principle 14 — CRITICAL)

**After sampling completes, download ALL structure and trajectory files:**

| Tool | Files to download | Category |
|------|------------------|----------|
| BioEmu | Individual PDB samples and trajectory reported in `files` | **A — MUST download** |
| GoCa | Trajectory and structure files reported in `key_files` | **A — MUST download** |
| OpenAWSEM | Structure and trajectory in `output_files` and extracted `frame_files` | **A — MUST download** |
| OpenMM | DCD trajectory, topology and final structure from `generated_files`, and extracted `frame_files` | **A — MUST download** |

For each returned Model-service artifact path, use `download_file_from_server_scp` on DrugSDA-Model and GET the returned `download_url`. Save the bytes in the local workspace and verify the file before continuing. See `molclaw-file-transfer` for transfer limits.

**⚠ COUNT GATE (L3 Principle 11):** After downloading, count the actual number of conformations obtained:
```
Conformational sampling verification:
- Requested: 50 conformations
- Output files: [list]
- Actual count: 47 valid conformations (verified by file count)
```

### Step 2: Full-Atom Reconstruction (coarse-grained methods only)

If GoCa or OpenAWSEM was used, reconstruct full-atom structures:

1. Call `molclaw-pulchura-rebuild` to rebuild backbone and side-chain heavy atoms.
2. Call `molclaw-pack-sidechains` (AttnPacker) to optimize side-chain conformations.
3. Validate: call `calc_pdb_quality_metrics` and `calc_pdb_basic_info` on each reconstructed structure.

**Post-reconstruction download (L3 Principle 14):** Download ALL reconstructed full-atom PDB files from DrugSDA-Model. These are Category A outputs. Upload each conformation to DrugSDA-Tool to obtain `pdb_file_path` for quality checks and geometry analysis.

### Step 3: Conformational Analysis

**Quality check on each conformation:**
- Call `calc_pdb_structural_geometry(pdb_file_path=...)` on DrugSDA-Tool for radius of gyration and center of mass
- Call `calc_pdb_quality_metrics(pdb_file_path=...)` on DrugSDA-Tool for quality metrics
- Discard conformations with severe steric clashes or unfolded structures (Rg > 2× initial structure)

**Pocket identification across conformations:**
Use service-local copies of each retained conformation. Run `detect_pockets_fpocket(pdb_file=...)` on DrugSDA-Tool and/or `pred_pocket_prank(pdb_file_path=...)` on DrugSDA-Model. Record pocket counts and positions for both methods, volumes and druggability scores from fpocket, and confidence probabilities from P2Rank.

**Cryptic pocket discovery (core step):**
Compare pockets across conformations vs. the initial reference structure:
- Pockets in reference AND most conformations → stable, canonical
- Pockets in reference but ABSENT in some → conformationally dependent
- Pockets ABSENT in reference but APPEARING in some → **candidate cryptic pockets**

For each candidate cryptic pocket, record: frequency, druggability score range, key residues, conformational change that opens it.

### Post-Analysis Image Download (L3 Principle 15 — MANDATORY)

Download ALL visualization outputs generated during analysis:
- RMSD/RMSF plots (PNG)
- Pocket volume variation plots (PNG)
- Conformational clustering dendrograms (PNG)
- Any other images from analysis tools

### Step 4: Downstream Applications

**Ensemble docking:** Pass representative conformations to Skill 2. Dock the same molecule library against each conformation.

**Cryptic pocket drug design:** For validated cryptic pockets, use Skill 4 (generative design) to generate molecules targeting the new pocket shape, then Skill 2 to dock and validate.

## Common Failures & Recovery

| Failure | Likely cause | Recovery |
|---------|-------------|----------|
| BioEmu produces very similar conformations | Protein is genuinely rigid; or temperature too low | Increase temperature to 350K; accept limited diversity as a valid finding |
| Pulchra reconstruction produces distorted structures | Input Cα trace had unphysical bond lengths | Filter Cα frames by geometry before reconstruction |
| OpenMM simulation crashes | Missing parameters for non-standard residues | Use `fix_pdb` with `replace_nonstandard=True`; try implicit solvent |
| No cryptic pockets found | Protein may not have them; or sampling insufficient | Run longer simulation; try different method; report the negative result |

## Quality Gates (Active Checkpoints)

**CHECKPOINT after Step 1 (sampling):**
- [ ] All conformation/trajectory files downloaded and verified non-empty
- [ ] Actual conformation count verified from file count (not from requested count)

**CHECKPOINT after Step 2 (reconstruction, if applicable):**
- [ ] Reconstructed full-atom PDB files downloaded and verified
- [ ] Structures validated (atom counts reasonable, no unfolded structures)

**CHECKPOINT after Step 3 (analysis):**
- [ ] Pocket identification run on multiple conformations
- [ ] Analysis images downloaded
- [ ] Cryptic pocket claims supported by frequency data
- [ ] If task mentions specific residues, numbering context clarified

## Output Specification (Data Handoff Contract)

| Output | Format | Consumed by | Download Policy |
|--------|--------|-------------|-----------------|
| Representative conformation PDBs | PDB files (numbered) | Skill 2 (ensemble docking) | **A — MUST download** |
| Trajectory files | XTC/DCD/PDB trajectory | Archive | **A — MUST download** |
| Pocket comparison table | Markdown | Report | B — record in log |
| Cryptic pocket report | Markdown | Report, Skill 4 | B — record in log |
| RMSD/analysis plots | PNG | Report | **A — MUST download** |
| Sampling parameters and statistics | Markdown | Report | B — record in log |
