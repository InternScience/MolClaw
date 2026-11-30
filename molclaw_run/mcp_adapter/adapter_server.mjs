import { randomUUID } from 'node:crypto';
import {retrySameRequest} from './transport_recovery.mjs';
import { awaitToolResult } from './polling_client_core.mjs';
import {createLocalFileTransfer,projectTransferTools} from './local_file_transfer.mjs';

// A standard MCP server boundary: polling envelopes never leave this handler.
export function createAdapter({ Server, schemas, remote, polling = true, waitSeconds = 60, timeoutMs = Number(process.env.MOLCLAW_TOOL_TIMEOUT_MS ?? 14400000), recoveryBudgetMs = 1800000, localFileRoot = process.env.MOLCLAW_LOCAL_FILE_ROOT, localFileMaxBytes = Number(process.env.MOLCLAW_LOCAL_FILE_MAX_BYTES ?? 10*1024*1024), onEvent = () => {} }) {
  const server = new Server({ name:'molclaw-scp', version:'polling-20260919' },
    { capabilities:{ tools:{} } });
  const recover=retrySameRequest((rpc,options)=>remote.request(rpc, schemas.CallToolResultSchema, options), {recoveryBudgetMs,onRetry:e=>onEvent({event:'transport_retry',...e}),onFailure:e=>onEvent({event:'transport_failure',...e})});
  const transfer=createLocalFileTransfer({root:localFileRoot,maxBytes:localFileMaxBytes});
  server.setRequestHandler(schemas.ListToolsRequestSchema, async request => {
    const list=await remote.listTools(request.params);
    return localFileRoot?projectTransferTools(list):list;
  });
  server.setRequestHandler(schemas.CallToolRequestSchema, async (request, extra) => {
    const name=request.params.name;
    const jobId=randomUUID();
    const started=performance.now();
    onEvent({event:'tool_wait_started',tool:name,jobId});
    const original=request.params.arguments??{};
    const prepared=await transfer.prepare(name,original);
    const result=polling ? await awaitToolResult({ name, arguments:prepared.args,
      waitSeconds, timeoutMs, jobId, signal:extra.signal,
      request:recover,
      onHeartbeat:async heartbeat=>{
        onEvent({event:'waiting',tool:name,...heartbeat});

      },
    }) : await remote.request(
      {method:'tools/call',params:{name,arguments:prepared.args}},
      schemas.CallToolResultSchema, {signal:extra.signal,timeout:timeoutMs}
    );
    const final=await transfer.finish(name,original,result,extra.signal);
    onEvent({event:'final_result',tool:name,jobId,elapsedSeconds:(performance.now()-started)/1000,isError:final.isError===true});
    return final;
  });
  return server;
}
