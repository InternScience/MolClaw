---
name: molclaw-scp-server
description: Use the configured MolClaw MCP tools through Claude; direct Python SDK access is an optional fallback for standalone scripts.
license: MIT license
metadata:
    skill-author: PJLab
---

SCP (Science Context Protocol) is an open-source standard protocol designed to accelerate scientific discovery by building a global collaboration network for autonomous scientific agents, connecting heterogeneous scientific resources (software tools, AI models, datasets, workflow engines, lab instruments, etc.).

## Claude MCP usage

The MolClaw Claude runner configures both `molclaw-scp` and `molclaw-model` in each sample workspace. Call the tool names and parameter schemas exposed in Claude's live tool list; do not write a Python MCP client inside an agent answer merely to invoke a listed tool. It also supports local-path upload/download when the file-transfer tool schema advertises `local_file_path`; see `molclaw-file-transfer`. A server-side path is not a local file. The public SCP service retains its original Base64 API.

Before running Claude with skills, install the public client's JavaScript dependencies once with `npm install --prefix molclaw_run/mcp_adapter`, use Node 22.22 or newer, and export `SCP_HUB_API_KEY` in the runner's environment. The runner's per-sample MCP config inherits that credential without writing it to disk and limits local file access to that sample's workspace. `MOLCLAW_NODE_BIN` can select a different Node executable. `--claude-mode non` does not inject the MolClaw MCP client.

The Python examples below are for standalone scripts that connect directly to SCP. They bypass the Claude stdio client and its local-path extensions.

### 1. Server Definition

If MCP environment. is not installed, please run `pip install mcp`.

Configure the credential through the repository environment template. Never
write an API key into a skill, source file, command example, or committed
configuration file.

```bash
cd /path/to/MolClaw
cp .env.template .env
# Set SCP_HUB_API_KEY in .env, then load it into the current shell:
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

DrugSDA_Model_SERVER_URL = "https://scp.intern-ai.org.cn/api/v1/mcp/3/DrugSDA-Model"
DrugSDA_Tool_SERVER_URL = "https://scp.intern-ai.org.cn/api/v1/mcp/2/DrugSDA-Tool"

class DrugSDAClient:    
    def __init__(self, server_url: str):
        self.server_url = server_url
        self.session = None
        self.api_key = os.environ.get("SCP_HUB_API_KEY")
        if not self.api_key:
            raise RuntimeError(
                "SCP_HUB_API_KEY is not set. Copy .env.template to .env, "
                "set the key, and load .env into the current shell."
            )
        
    async def connect(self):
        print(f"server url: {self.server_url}")
        try:
            self.transport = streamablehttp_client(
                url=self.server_url,
                headers={"SCP-HUB-API-KEY": self.api_key}
            )
            self.read, self.write, self.get_session_id = await self.transport.__aenter__()
            
            self.session_ctx = ClientSession(self.read, self.write)
            self.session = await self.session_ctx.__aenter__()

            await self.session.initialize()
            session_id = self.get_session_id()
            
            print(f"✓ connect success")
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
            if hasattr(self, 'transport'):
                await self.transport.__aexit__(None, None, None)
            print("✓ already disconnect")
        except Exception as e:
            print(f"✗ disconnect error: {e}")
    
    def parse_result(self, result):
        try:
            if hasattr(result, 'content') and result.content:
                content = result.content[0]
                if hasattr(content, 'text'):
                    return json.loads(content.text)
            return str(result)
        except Exception as e:
            return {"error": f"parse error: {e}", "raw": str(result)}
```

### 2. Server Connection

The **initialization** and **shutdown** of the MCP server are shown below:

```python
## When start, connect the MCP server
client = DrugSDAClient(DrugSDA_Tool_SERVER_URL)
if not await client.connect():
    print("connection failed")
    return

## When finish, disconnect the MCP server
await client.disconnect() 
```

Use `DrugSDA_Tool_SERVER_URL` for the Tool service and `DrugSDA_Model_SERVER_URL` for the Model service. Each Python session lists and calls tools on its own endpoint. Claude registers them as `molclaw-scp` and `molclaw-model`, respectively.

## Related service tools

- `mcp__molclaw-scp__get_environment_info` — Inspect the MCP service runtime environment: dependency packages, external binaries, output directories, GPU.

## Public tool routing

In SDK examples, bind `client` to the endpoint that owns the named tool. For workflows that span both endpoints, keep two sessions. Move each required file with the transfer tools on its source and destination services. See [File Transfer](../molclaw-file-transfer/SKILL.md). Use the live `tools/list` schema when the deployment changes.

### DrugSDA-Tool

`calc_common_fragments`, `calc_molecule_descriptors`, `calc_morgan_similarity`, `calc_pdb_basic_info`, `calc_pdb_composition_info`, `calc_pdb_quality_metrics`, `calc_pdb_structural_geometry`, `calc_protein_sequence_properties`, `convert_complex_cif_to_pdb`, `convert_pdb_to_pdbqt_dock`, `convert_smiles_to_format`, `convert_smiles_to_smi`, `detect_pockets_fpocket`, `dock_molecule`, `download_file_from_server`, `extract_pdb_chains`, `fetch_protein_sequence`, `fetch_protein_structure_by_gene`, `fetch_protein_structure_by_pdb`, `fetch_protein_structure_by_uniprot`, `fetch_smiles_by_compound_name`, `fix_pdb`, `generate_linker_by_warhead_pair_name`, `generate_linker_by_warheads`, `generate_molecules_denovo`, `generate_peptide_by_peptide`, `generate_peptide_by_template`, `generate_rgroup_by_scaffold`, `generate_rgroup_by_scaffold_name`, `get_environment_info`, `get_pepinvent_info`, `list_pdb_chains`, `optimize_molecule_mol2mol`, `predict_admet`, `predict_protein_structure_esmfold`, `run_dpocket`, `run_mdpocket`, `run_tpocket`, `upload_file_to_server`, `validate_protein_sequence`, `validate_smiles`.

### DrugSDA-Model

`analyze_mmpbsa`, `analyze_protein_ligand_interactions`, `chai1_predict`, `chroma_complex`, `chroma_monomer`, `chroma_symmetry`, `download_file_from_server_scp`, `equiscore_pipeline`, `equiscore_pocket`, `equiscore_screen`, `extract_bioemu_structures`, `foldx_tool`, `gmx_mmpbsa_propro`, `goca_pipeline`, `hdock_tool`, `interaction_visualizer`, `karmadock_tool`, `openawsem_sim`, `openawsem_traj_extract`, `openmm_extract_frames`, `pack_sidechains`, `pred_binding_affinity_boltz2`, `pred_pocket_prank`, `prepare_complex`, `prepare_protein_md`, `prolif_docking`, `prolif_md`, `prolif_pdb`, `prolif_protein_protein`, `protein_openmm_md`, `proteinmpnn_tool`, `pulchura_rebuild`, `residue_mapper`, `run_bioemu`, `run_mmpbsa`, `upload_file_to_server_scp`, `visualize_molecule`, `visualize_protein`.
