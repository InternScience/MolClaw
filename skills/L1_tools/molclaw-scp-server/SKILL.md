---
name: molclaw-scp-server
description: Use the configured MolClaw MCP tools through any MCP-compatible agent harness; direct Python SDK access is an optional fallback for standalone scripts.
license: MIT license
metadata:
    skill-author: PJLab
---

SCP (Science Context Protocol) is an open-source standard protocol designed to accelerate scientific discovery by building a global collaboration network for autonomous scientific agents, connecting heterogeneous scientific resources (software tools, AI models, datasets, workflow engines, lab instruments, etc.).

## Agent harness MCP usage

All **116 MolClaw tools** are served through the unified Moqi MCP endpoint:

- **Endpoint URL:** `https://moqi.intern-ai.org.cn/sandbox-services/ailab-scp/molclaw/mcp`
- **Authentication:** `Authorization: Bearer ${MOQI_API_KEY}`
- **Access setup:** Go to [https://moqi.intern-ai.org.cn/](https://moqi.intern-ai.org.cn/), (1) apply for invocation permission to `scp/ailab-scp/molclaw`, and (2) create your API key.

Call the tool names and parameter schemas exposed in your agent harness's live tool list; do not write a Python MCP client inside an agent answer merely to invoke a listed tool. Local-path upload/download is supported directly via the MCP file-transfer tools; see `molclaw-file-transfer`. A server-side path is not a local file.

The Python examples below are for standalone scripts that connect directly to the MolClaw MCP endpoint.

### 1. Server Definition

If the `mcp` package is not installed, run `pip install mcp`.

Configure your credential through the repository environment template. Never
write an API key into a skill, source file, command example, or committed
configuration file.

```bash
cd /path/to/MolClaw
cp .env.template .env
# Set MOQI_API_KEY in .env (created at https://moqi.intern-ai.org.cn/ after
# requesting scp/ailab-scp/molclaw access), then load it into the current shell:
set -a
source .env
set +a
```

The server is defined as below:

```python
import json
import os
from mcp.client.streamable_http import streamablehttp_client
from mcp import ClientSession

MOLCLAW_MCP_URL = os.environ.get(
    "MOLCLAW_MCP_URL",
    "https://moqi.intern-ai.org.cn/sandbox-services/ailab-scp/molclaw/mcp",
)

class MolClawMCPClient:
    def __init__(self, server_url: str = MOLCLAW_MCP_URL):
        self.server_url = server_url
        self.session = None
        self.api_key = os.environ.get("MOQI_API_KEY") or os.environ.get("SCP_HUB_API_KEY")
        if not self.api_key:
            raise RuntimeError(
                "MOQI_API_KEY is not set. Apply for scp/ailab-scp/molclaw access "
                "and create an API key at https://moqi.intern-ai.org.cn/, then set "
                "MOQI_API_KEY in .env and load it into the current shell."
            )

    async def connect(self):
        print(f"server url: {self.server_url}")
        try:
            self.transport = streamablehttp_client(
                url=self.server_url,
                headers={"Authorization": f"Bearer {self.api_key}"}
            )
            self.read, self.write, self.get_session_id = await self.transport.__aenter__()

            self.session_ctx = ClientSession(self.read, self.write)
            self.session = await self.session_ctx.__aenter__()

            await self.session.initialize()
            session_id = self.get_session_id()

            print("✓ connect success")
            return True

        except Exception as e:
            print(f"✗ connect failure: {e}")
            import traceback
            traceback.print_exc()
            return False

    async def disconnect(self):
        try:
            if self.session:
                await self.session_ctx.__aexit__(None, None, None)
            if hasattr(self, "transport"):
                await self.transport.__aexit__(None, None, None)
            print("✓ already disconnect")
        except Exception as e:
            print(f"✗ disconnect error: {e}")

    def parse_result(self, result):
        try:
            if hasattr(result, "content") and result.content:
                content = result.content[0]
                if hasattr(content, "text"):
                    return json.loads(content.text)
            return str(result)
        except Exception as e:
            return {"error": f"parse error: {e}", "raw": str(result)}
```

### 2. Server Connection

The **initialization** and **shutdown** of the MCP server are shown below:

```python
## When start, connect the MCP server
client = MolClawMCPClient(MOLCLAW_MCP_URL)
if not await client.connect():
    print("connection failed")
    return

## When finish, disconnect the MCP server
await client.disconnect()
```

All 116 tools (both Tool-group and Model-group capabilities below) are exposed by the unified Moqi MCP endpoint `https://moqi.intern-ai.org.cn/sandbox-services/ailab-scp/molclaw/mcp` and share the unified artifact store.

## Related service tools

- `get_environment_info` — Inspect the MCP service runtime environment: dependency packages, external binaries, output directories, GPU.

## Public tool routing

All 116 tools below are served on the unified Moqi endpoint (`https://moqi.intern-ai.org.cn/sandbox-services/ailab-scp/molclaw/mcp`). Use the exact tool names advertised by your harness's live `tools/list` schema (e.g., `mcp__molclaw__<name>` or split legacy prefixes if connecting to a dual-endpoint deployment). See [File Transfer](../molclaw-file-transfer/SKILL.md) for workspace boundary transfers.

### DrugSDA-Tool

`calc_common_fragments`, `calc_mol_basic_descriptors`, `calc_mol_charge_descriptors`, `calc_mol_complexity_descriptors`, `calc_mol_drug_chemistry_descriptors`, `calc_mol_hbond_descriptors`, `calc_mol_hydrophobicity_descriptors`, `calc_mol_structure_complexity`, `calc_mol_topology_descriptors`, `calc_morgan_similarity`, `calc_pdb_basic_info`, `calc_pdb_composition_info`, `calc_pdb_quality_metrics`, `calc_pdb_structural_geometry`, `calc_protein_sequence_properties`, `convert_complex_cif_to_pdb`, `convert_pdb_to_pdbqt_dock`, `convert_smiles_to_format`, `convert_smiles_to_smi`, `detect_pockets_fpocket`, `dock_molecule_qvina2`, `dock_molecule_qvina_w`, `dock_molecule_vina`, `download_file_from_server`, `extract_pdb_chains`, `fetch_protein_sequence`, `fetch_protein_structure_by_gene`, `fetch_protein_structure_by_pdb`, `fetch_protein_structure_by_uniprot`, `fetch_smiles_by_compound_name`, `fix_pdb`, `generate_linker_by_warhead_pair_name`, `generate_linker_by_warheads`, `generate_molecules_denovo`, `generate_peptide_by_peptide`, `generate_peptide_by_template`, `generate_rgroup_by_scaffold`, `generate_rgroup_by_scaffold_name`, `get_environment_info`, `get_pepinvent_amino_acids`, `get_pepinvent_templates`, `list_pdb_chains`, `mdpocket_characterize_pocket`, `mdpocket_detect_pockets`, `optimize_molecule_mol2mol`, `predict_admet`, `predict_protein_structure_esmfold`, `run_dpocket`, `run_tpocket`, `upload_file_to_server`, `validate_protein_sequence`, `validate_smiles`.

### DrugSDA-Model

`analyze_mmpbsa`, `analyze_protein_ligand_interactions`, `chai1_model_info`, `chai1_predict_fasta`, `chai1_predict_sequence`, `chroma_complex`, `chroma_monomer`, `chroma_symmetry`, `download_file_from_server_scp`, `equiscore_pipeline`, `equiscore_pocket`, `equiscore_screen`, `extract_bioemu_structures`, `foldx_alascan`, `foldx_analyse_complex`, `foldx_build_model`, `foldx_position_scan`, `foldx_pssm`, `foldx_repair_pdb`, `foldx_sequence_detail`, `foldx_stability`, `gmx_mmpbsa_propro_both`, `gmx_mmpbsa_propro_gb`, `gmx_mmpbsa_propro_index`, `gmx_mmpbsa_propro_pb`, `goca_full_md`, `goca_setup`, `hdock_tool`, `karmadock_tool`, `molecule_docking_quickvina_fullprocess`, `openawsem_sim_annealing`, `openawsem_sim_nvt`, `openawsem_traj_extract`, `openmm_extract_frames`, `pack_sidechains`, `pred_binding_affinity_boltz2`, `pred_pocket_prank`, `prepare_complex_md`, `prepare_complex_setup`, `prepare_protein_md_run`, `prepare_protein_setup`, `prolif_docking`, `prolif_md`, `prolif_pdb`, `prolif_protein_protein`, `protein_openmm_md_run`, `protein_openmm_setup`, `proteinmpnn_design_sequence`, `proteinmpnn_score_sequence`, `pulchura_rebuild_backbone`, `pulchura_rebuild_full`, `pulchura_rebuild_hydrogen`, `pulchura_rebuild_sidechain`, `residue_mapper`, `run_bioemu`, `run_mmpbsa_both`, `run_mmpbsa_gb`, `run_mmpbsa_pb`, `upload_file_to_server_scp`, `visualize_ligand_interactions`, `visualize_molecule`, `visualize_peptide_interactions`, `visualize_protein`, `visualize_protein_interactions`.
