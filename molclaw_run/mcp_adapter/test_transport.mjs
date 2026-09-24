import assert from 'node:assert/strict';
import test from 'node:test';
import {awaitToolResult} from './polling_client_core.mjs';
import {retrySameRequest} from './transport_recovery.mjs';

test('long-running tool is polled and only its final result reaches Claude', async()=>{
  const seen=[];
  const final={content:[{type:'text',text:JSON.stringify({status:'success',value:7})}]};
  const request=async rpc=>{
    seen.push(rpc.params.arguments._molclaw_poll);
    if(seen.length===1)return {content:[{type:'text',text:JSON.stringify({
      __molclaw_poll_v1:{id:'test_job_id_1234567890123456',state:'running',elapsed_seconds:2}
    })}]};
    return final;
  };
  const result=await awaitToolResult({request,name:'slow_tool',arguments:{input:'x'},
    jobId:'test_job_id_1234567890123456',waitSeconds:1,timeoutMs:5000});
  assert.equal(result,final);
  assert.deepEqual(seen.map(x=>x.action),['start','poll']);
  assert.equal(seen[0].id,seen[1].id);
});

test('forwarded EOF retries the same durable job instead of starting another',async()=>{
  const calls=[];
  const request=async rpc=>{
    calls.push(rpc);
    if(calls.length===1)throw Object.assign(new Error(
      'calling "tools/call": sending "tools/call": rejected by transport: Post "https://scp.example/mcp": unexpected EOF'),{code:-32603});
    return {content:[{type:'text',text:'{"status":"success"}'}]};
  };
  const safe=retrySameRequest(request,{delays:[0],recoveryBudgetMs:1000});
  const rpc={method:'tools/call',params:{name:'slow_tool',arguments:{
    _molclaw_poll:{id:'test_job_id_1234567890123456',action:'poll',wait_seconds:1}
  }}};
  const result=await safe(rpc);
  assert.equal(result.content[0].text,'{"status":"success"}');
  assert.equal(calls.length,2);
  assert.deepEqual(calls[0].params.arguments._molclaw_poll,calls[1].params.arguments._molclaw_poll);
});
