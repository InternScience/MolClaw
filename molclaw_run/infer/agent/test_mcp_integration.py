import json
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

_REPO_ROOT = str(Path(__file__).resolve().parents[3])
if _REPO_ROOT not in sys.path:
    sys.path.insert(0, _REPO_ROOT)

from molclaw_run.infer.agent import run_claude


class McpIntegrationTest(unittest.TestCase):
    def test_sample_config_is_direct_http_and_has_no_secret(self):
        with tempfile.TemporaryDirectory() as directory:
            workspace = Path(directory)
            with patch.dict(os.environ, {"MOQI_API_KEY": "test-secret"}, clear=True):
                config_path = run_claude._sample_mcp_config(str(workspace))
            raw = Path(config_path).read_text()
            self.assertNotIn("test-secret", raw)
            servers = json.loads(raw)["mcpServers"]
            self.assertEqual(list(servers.keys()), ["molclaw"])
            server = servers["molclaw"]
            self.assertEqual(server["type"], "http")
            self.assertEqual(
                server["url"],
                "https://moqi.intern-ai.org.cn/sandbox-services/ailab-scp/molclaw/mcp",
            )
            self.assertEqual(server["headers"], {"Authorization": "Bearer ${MOQI_API_KEY}"})

    def test_missing_credential_fails_before_agent_call(self):
        with tempfile.TemporaryDirectory() as directory:
            with patch.dict(os.environ, {"MOQI_API_KEY": "", "SCP_HUB_API_KEY": "", "MOLCLAW_SCP_API_KEY": ""}):
                with self.assertRaisesRegex(RuntimeError, "MOQI_API_KEY"):
                    run_claude._sample_mcp_config(directory)

    def test_repo_paths_point_to_cloned_project(self):
        project = Path(run_claude._llm_bench_root)
        self.assertTrue((project / "skills" / "L1_tools").is_dir())
        self.assertTrue((project / "skills" / "AGENTS.md").is_file())


if __name__ == "__main__":
    unittest.main()
