---
name: molclaw-scp-server
description: Use the configured MolClaw MCP tools through Claude; direct Python SDK access is an optional fallback for standalone scripts.
license: MIT license
metadata:
    skill-author: PJLab
---

SCP (Science Context Protocol) is an open-source standard protocol designed to accelerate scientific discovery by building a global collaboration network for autonomous scientific agents, connecting heterogeneous scientific resources (software tools, AI models, datasets, workflow engines, lab instruments, etc.).

## Claude MCP usage

The MolClaw Claude runner configures the `molclaw-scp` MCP client in each sample workspace. Call the tool names and parameter schemas exposed in Claude's live tool list; do not write a Python MCP client inside an agent answer merely to invoke a listed tool. The client keeps a long-running server job alive through polling and retries recoverable forwarding interruptions with the same job ID. It also supports local-path upload/download when the file-transfer tool schema advertises `local_file_path`; see `molclaw-file-transfer`. A server-side path is not a local file. The public SCP service retains its original Base64 API.

Before running Claude with skills, install the public client's JavaScript dependencies once with `npm install --prefix molclaw_run/mcp_adapter`, use Node 22.22 or newer, and export `SCP_HUB_API_KEY` in the runner's environment. The runner's per-sample MCP config inherits that credential without writing it to disk and limits local file access to that sample's workspace. `MOLCLAW_NODE_BIN` can select a different Node executable. `--claude-mode non` does not inject the MolClaw MCP client.

The Python examples below are for standalone scripts that connect directly to SCP. They bypass the Claude stdio client and its polling, recovery, and local-path extensions.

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

**Note**: The deployed MolClaw tool endpoint is `https://scp.intern-ai.org.cn/api/v1/mcp/2/DrugSDA-Tool`.
