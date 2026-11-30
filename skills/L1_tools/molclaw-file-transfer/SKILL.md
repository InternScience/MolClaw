---
name: molclaw-file-transfer
description: "Upload local files and download server artifacts. Prefer the DrugSDA-Model SCP streaming tools for agentic tasks. Use the DrugSDA-Tool Base64 tools as a fallback."
license: MIT license
metadata:
    skill-author: PJLab
---

# File Transfer

**Prefer the two `_scp` tools on DrugSDA-Model** for agentic tasks because they transfer raw bytes efficiently. If the SCP tool or its HTTP transfer fails, try the corresponding DrugSDA-Tool Base64 tool when that service can access the file.

| Operation | Preferred on DrugSDA-Model | Fallback on DrugSDA-Tool |
| --- | --- | --- |
| Upload | `mcp__molclaw-model__upload_file_to_server_scp` | `mcp__molclaw-scp__upload_file_to_server` |
| Download | `mcp__molclaw-model__download_file_from_server_scp` | `mcp__molclaw-scp__download_file_from_server` |

Use the names in the table for Claude and the raw tool names below for MCP SDK calls. **File paths are service-local.** Upload an input to the service that will process it. To move a result between services, download it from the service that produced it, upload the bytes to the destination, and use the new `save_file` there.

## Preferred transfer with DrugSDA-Model

- **Upload.** Call `upload_file_to_server_scp` with `file_name`. Send the original file bytes in an HTTP PUT to the returned `public_upload_url`. The PUT response contains `save_file`, the path to pass to the next Model call.
- **Download.** Call `download_file_from_server_scp` with the Model-side `file_path`. GET the returned `download_url` and write the response bytes to a local file. The tool also returns `file_name`.

The returned transfer URLs require no authentication header. The gateway limit is **8 MiB per PUT request or GET response**.

## Fallback transfer with DrugSDA-Tool

### With a workspace-aware client

When the exposed schema includes `local_file_path`, the client handles the Base64 conversion. Use this form to keep file contents out of agent messages.

- **Upload.** Call `upload_file_to_server` with `file_name` and `local_file_path` pointing to an existing file in the allowed workspace. Omit `file_base64_string`. Use the returned `save_file` for Tool calls.
- **Download.** Call `download_file_from_server` with a Tool-readable `file_path` and a new `local_file_path` in the allowed workspace. On success, the client returns the absolute local path.

### With a direct MCP client

- **Upload.** Base64-encode the local file bytes and pass the encoded string as `file_base64_string` alongside `file_name` to `upload_file_to_server`. Read `save_file` from the successful result. The server keeps the basename and appends a random suffix.
- **Download.** Pass `file_path` to `download_file_from_server`, decode the returned `base64_string`, and write the bytes locally. The result includes `file_name`. The path must be under a Tool-side allowed root.

The Tool service defaults to **50 MB for uploads** and **10 MB for downloads**. Both tools accept an optional `max_bytes` cap.
