import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from MolClaw.molclaw_run.infer.claude_agent import run_claude


class McpIntegrationTest(unittest.TestCase):
    def test_sample_config_is_scoped_and_has_no_secret(self):
        with tempfile.TemporaryDirectory() as directory:
            workspace = Path(directory)
            entry = workspace / "stdio_public.mjs"
            entry.write_text("// test\n")
            with patch.dict(os.environ, {"SCP_HUB_API_KEY": "test-secret", "MOLCLAW_SCP_API_KEY": ""}, clear=True):
                config_path = run_claude._sample_mcp_config(str(workspace), str(entry), "node")
            raw = Path(config_path).read_text()
            self.assertNotIn("test-secret", raw)
            server = json.loads(raw)["mcpServers"]["molclaw-scp"]
            model = json.loads(raw)["mcpServers"]["molclaw-model"]
            self.assertEqual(model["env"]["MOLCLAW_SCP_SERVER_URL"],
                             "https://scp.intern-ai.org.cn/api/v1/mcp/3/DrugSDA-Model")
            self.assertEqual(server["command"], "node")
            self.assertEqual(server["args"], [str(entry)])
            self.assertEqual(server["env"], {"MOLCLAW_LOCAL_FILE_ROOT": str(workspace)})

    def test_missing_credential_fails_before_claude_call(self):
        with tempfile.TemporaryDirectory() as directory:
            entry = Path(directory) / "stdio_public.mjs"
            entry.write_text("// test\n")
            with patch.dict(os.environ, {"SCP_HUB_API_KEY": "", "MOLCLAW_SCP_API_KEY": ""}):
                with self.assertRaisesRegex(RuntimeError, "SCP_HUB_API_KEY"):
                    run_claude._sample_mcp_config(directory, str(entry), "node")

    def test_repo_paths_point_to_cloned_project(self):
        project = Path(run_claude._llm_bench_root)
        self.assertTrue((project / "skills" / "L1_tools").is_dir())
        self.assertTrue((project / "molclaw_run" / "mcp_adapter" / "stdio_public.mjs").is_file())


if __name__ == "__main__":
    unittest.main()
