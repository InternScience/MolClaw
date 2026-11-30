---
name: molclaw-file-transfer
description: "Use when calling these MolClaw MCP tools: `mcp__molclaw-scp__upload_file_to_server`, `mcp__molclaw-scp__download_file_from_server`. Transfer files through the MCP client using a local path when supported, or Base64 directly."
license: MIT license
metadata:
    skill-author: PJLab
---

# File Transfer

## Choose the service that owns the file

DrugSDA-Model exposes `upload_file_to_server_scp` and `download_file_from_server_scp`. For uploads, pass `file_name`, PUT the original bytes to the returned upload URL, then use the returned `save_file` on the Model service. For downloads, pass `file_path` and GET the returned `download_url`. The gateway limits a single request or response to 8 MiB. To move an artifact between services, download from its owner and upload to its destination. A path returned by one server is scoped to that server.

## DrugSDA-Tool Base64 transfer

Use the exact tool name and parameter schema exposed by the current harness. Tool names in SDK examples below are raw MCP names, not model-facing aliases. Local files must be uploaded with `molclaw-file-transfer` before a server tool can use them. Repair PDB inputs first when the workflow requires it.

When the client-exposed schema includes `local_file_path`, prefer this client-side form for files already present in the current local workspace. For upload, call `upload_file_to_server` with `file_name` and `local_file_path` and omit `file_base64_string`. For download, call `download_file_from_server` with the server's `file_path` and a new, unique filename in `local_file_path`; a successful result returns its absolute local path. Reuse that returned path for later local operations or uploads. An absolute path inside the allowed workspace is also accepted; use it for a file created by a local tool. Do not copy file bytes through the model output. The client validates the path and performs the encoding or decoding; the MCP server still uses its original Base64 interface. If the exposed schema lacks `local_file_path`, use the original Base64 form below. Do not supply both upload forms in one call.

The Python examples below call the public SCP service directly and demonstrate its original Base64 interface. They do not show the client-side path extension.

### 1. Transfer local file to SCP server

Example code:

```python
import base64

client = DrugSDAClient("https://scp.intern-ai.org.cn/api/v1/mcp/2/DrugSDA-Tool")
if not await client.connect():
    print("connection failed")
    return

## Convert local file to base64 string
local_file = "/path/a.txt"		#Input local file path
with open(local_file, "rb") as f:
    file_content = f.read()
    file_base64_string = base64.b64encode(file_content).decode('utf-8')

## Call tool upload_file_to_server to save base64 string as server file
response = await client.session.call_tool(
    "upload_file_to_server",
    arguments={
        "file_name": "a.txt",
        "file_base64_string": file_base64_string
    }
)
result = client.parse_result(response)
save_file = result["save_file"]	#Server file path after transfer	

await client.disconnect() 
```

### 2. Transfer SCP server file to local

Example code:

```python
import base64

client = DrugSDAClient("https://scp.intern-ai.org.cn/api/v1/mcp/2/DrugSDA-Tool")
if not await client.connect():
    print("connection failed")
    return

## Call tool download_file_from_server to convert server file to base64 string
response = await client.session.call_tool(
    "download_file_from_server",
    arguments={
        "file_path": "/path/a.txt" 	#Input server file path
    }
)
result = client.parse_result(response)
base64_string = result["base64_string"]
file_name = result["file_name"]

## Convert base64 string to local file
file_data = base64.b64decode(base64_string)    
local_file_path = "/path/" + file_name
with open(local_file_path, "wb") as f:
    f.write(file_data)

await client.disconnect()
```

## Related service tools

- `mcp__molclaw-model__upload_file_to_server_scp` — 【优先推荐】通过 SCP 异构平台对象存储与 HTTP 流式通道上传文件至当前 molclaw-models GPU 服务（请优先使用本工具，避免使用低效的 Base64 文件传输工具；凡向本服务各 GPU/CPU 工具提供输入文件，必须调用本工具）。传入文件名 file_name，返回免鉴权直传地址 public_upload_url / upload_url；对其执行 HTTP PUT 上传原始文件字节流（单次请求上限 8 MiB），即可获得供本服务后续工具直接读取的服务端路径 save_file。

- `mcp__molclaw-model__download_file_from_server_scp` — 【优先推荐】通过 SCP 异构平台对象存储与 HTTP 流式通道从当前 molclaw-models GPU 服务下载文件（请优先使用本工具，避免使用低效的 Base64 文件传输工具；凡下载本服务各工具生成的产物文件，必须调用本工具）。传入服务端路径 file_path，返回 file_name 与免鉴权 download_url，直接执行 HTTP GET 即可获取原始文件字节流（网关单次响应上限 8 MiB）。
