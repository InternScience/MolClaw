<a id="top"></a>

# <img src="assets/molclaw_logo.png" alt="MolClaw Logo" width="42" /> MolClaw: An Autonomous Agent with Hierarchical Skills for Drug Molecule Evaluation, Screening, and Optimization

<div align="center">

<!-- [![bioRxiv](https://img.shields.io/badge/bioRxiv-10.64898%2F2026.04.03.716272v1-b31b1b?style=flat-square)](https://www.biorxiv.org/content/10.64898/2026.04.03.716272v1) -->
[![arXiv](https://img.shields.io/badge/arXiv-2604.21937-red?style=flat-square)](https://arxiv.org/abs/2604.21937)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](./LICENSE)
[![Python 3.12+](https://img.shields.io/badge/Python-3.12%2B-blue?style=flat-square)](https://www.python.org/downloads/)

**A reproducible pathway for autonomous molecular evaluation, screening, and optimization.**

✨ If MolClaw helps your research or engineering workflow, we'd really appreciate a star.

</div>

---

## 📖 Overview

Computational drug discovery is fundamentally a **long-horizon workflow orchestration problem**: each decision depends on upstream tool outputs, scientific constraints, and strict quality verification. MolClaw is designed for this setting as a practical and reproducible framework for **molecule evaluation, screening, and optimization**.

This open-source release combines a benchmark suite, a hierarchical skill library, and runnable inference/evaluation pipelines:

- **Hierarchical skill architecture (`L1`/`L2`/`L3`)** that separates atomic tool operations, workflow composition, and methodology-level scientific governance.
- **Model- and runtime-agnostic design philosophy**: skill definitions are intended to remain stable as backbone models and agent runtimes evolve.
- **Unified benchmark stack (`molbench`)** covering molecular screening and molecular optimization settings under standardized evaluation protocols.
- **Runnable execution pipelines in `molclaw_run`** for direct baseline LLM inference and agent-harness skill-driven execution.

<div align="center">
  <img src="assets/molclaw_architecture.png" alt="MolClaw Architecture" width="920" />
</div>

---

## 📊 MolBench

`molbench` is a **multi-dimensional benchmark suite for drug discovery agents**, designed to evaluate not only final answers but also the reliability of structured, tool-augmented scientific workflows.

- **`molbench-ms-1`**: molecular property filtering.
- **`molbench-ms-2`**: target-aware binding-affinity comparison QA.
- **`molbench-ms-3`**: virtual-screening style ranking and hit identification.
- **`molbench-mo`**: molecule optimization tasks, including editing and physicochemical optimization tracks.

`molbench/eval` contains unified evaluators (`eval_runner.py`, `run_eval_bench.py`) together with ChemCoTBench-related evaluation dependencies, enabling **comparable cross-run analysis** under one consistent evaluation interface.

<div align="center">
  <img src="assets/molbench_leaderboard.png" alt="MolBench Leaderboard" width="920" />
</div>

---

## 🤖 Skills

`skills/` is the reusable skill library for agent execution and workflow standardization:

- **`skills/L1_tools`**: tool-level operation skills (atomic actions, interface conventions, output checks).
- **`skills/L2_workflows`**: multi-step workflow skills (task decomposition, step ordering, failure recovery).
- **`skills/L3_methodology`**: high-level scientific methodology and governance principles.
- **`skills/LR_research`**: literature review and research-related skills.
- **`skills/auto-generated-skills`**: skills automatically generated during agent execution.
- **`skills/system_prompt`**: system prompts defining the agent's core behavior.

This hierarchy is built to be **modular, composable, and auditable**, so complex workflows remain maintainable as tasks, tools, and model backbones evolve.

Copy `skills/` into the skill directory recognized by your agent harness (for example `./.agents/skills/` or `./.claude/skills/`):

```bash
mkdir -p ./.agents/skills
cp -R <YOUR_CLONED_MOLCLAW_DIR>/skills/* ./.agents/skills/
```

---

## 🚀 Quick Start

### 1) Clone Repository and Create Conda Environment

```bash
git clone https://github.com/InternScience/MolClaw.git
cd MolClaw
conda env create -f environment.yaml
conda activate molclaw
```

This environment is the recommended baseline for `molbench` inference and evaluation dependencies.

### 2) Obtain a Moqi API Key & Configure Environment

1. Visit [https://moqi.intern-ai.org.cn/](https://moqi.intern-ai.org.cn/) and **apply for invocation access to `scp/ailab-scp/molclaw`**.
2. **Create your API key** on the Moqi platform.
3. Configure `.env` locally (never commit `.env`):

```bash
cp .env.template .env
# edit .env and set MOQI_API_KEY (plus OPENAI_API_KEY if running baselines)

# load env vars into current shell
set -a
source .env
set +a
```

### 3) Connect Your Agent Harness to the MolClaw MCP Server

All **116 MolClaw tools** are served through a single unified Streamable HTTP MCP endpoint on Moqi:

- **MCP URL:** `https://moqi.intern-ai.org.cn/sandbox-services/ailab-scp/molclaw/mcp`
- **Auth Header:** `Authorization: Bearer ${MOQI_API_KEY}`

Add this server in any MCP-compatible coding agent / agent harness (e.g., Codex, Claude Code, Cursor, OpenCode, etc.). Standard MCP client JSON configuration:

```json
{
  "mcpServers": {
    "molclaw": {
      "type": "http",
      "url": "https://moqi.intern-ai.org.cn/sandbox-services/ailab-scp/molclaw/mcp",
      "headers": {
        "Authorization": "Bearer ${MOQI_API_KEY}"
      }
    }
  }
}
```

### 4) Load Skills into Your Agent Workspace

MolClaw's MCP tools and hierarchical skills are **harness-agnostic**. Copy `skills/` into your task workspace's skill folder (e.g., `./.agents/skills/` or your harness's configured skill path), start your agent harness in that workspace, and prompt your drug discovery task:

```bash
# in your task workspace
mkdir -p ./.agents/skills
cp -R <YOUR_CLONED_MOLCLAW_DIR>/skills/* ./.agents/skills/
```

### 5) Benchmark Runs

Use the commands below for baseline and agent-harness benchmark runs; each command performs inference and automatic `molbench` evaluation.

```bash
# Baseline benchmark run (direct LLM inference + auto evaluation)
bash molclaw_run/infer/baselines/launch_baseline.sh --cfg config/baseline_molbench-ms-1.yaml

# Reference agent-harness benchmark run (skills + MCP + auto evaluation)
bash molclaw_run/infer/agent/launch_claude.sh --cfg config/claude_template.yaml --claude-mode both
```

You can switch datasets/tasks by replacing the config file with other templates in `config/`.

### 6) Evaluate an Existing Run Directory

If you have an existing run directory with generated outputs and want to evaluate it under `molbench` protocols, you can use the unified evaluation script:

```bash
python molbench/eval/run_eval_bench.py <RESULTS_DIR> --cfg <CONFIG_PATH>
```

---

## 📄 License

This project is licensed under the MIT License - see the `LICENSE` file for details.

---

## 📝 Citation

If you use MolClaw in your research or projects, please consider citing our paper:

```bibtex
@article{zhang2026molclaw,
  title={MolClaw: An Autonomous Agent with Hierarchical Skills for Drug Molecule Evaluation, Screening, and Optimization},
  author={Zhang, Lisheng and Wang, Lilong and Sun, Xiangyu and Tang, Wei and Su, Haoyang and Qian, Yuehui and Yang, Qikui and Li, Qingsong and Tang, Zhenyu and Sun, Haoran and others},
  journal={arXiv preprint arXiv:2604.21937},
  year={2026}
}
```
---

<div align="center">

**Made with ❤️ by the MolClaw Team**

[GitHub: InternScience/MolClaw](https://github.com/InternScience/MolClaw) • [⬆ back to top](#top)

</div>
