import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createLocalFileTransfer,projectTransferTools} from './local_file_transfer.mjs';
import {createAdapter} from './adapter_server.mjs';

const UP='upload_file_to_server',DOWN='download_file_from_server';
function response(value,isError=false) {return {isError,content:[{type:'text',text:JSON.stringify(value)}]};}
async function fixture(fn) {
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'molclaw-transfer-'));
  try {return await fn(root);}finally {await fs.rm(root,{recursive:true,force:true});}
}

test('schema changes only the two client-facing transfer tools',()=>{
  const original={tools:[{name:UP,inputSchema:{type:'object',properties:{file_name:{type:'string'},file_base64_string:{type:'string'}},required:['file_name','file_base64_string']}},{name:DOWN,inputSchema:{type:'object',properties:{file_path:{type:'string'}},required:['file_path']}},{name:'science',inputSchema:{type:'object'}}]};
  const projected=projectTransferTools(original);
  assert.equal(projected.tools.length,3);
  assert.deepEqual(original.tools[0].inputSchema.required,['file_name','file_base64_string']);
  assert.deepEqual(projected.tools[0].inputSchema.required,['file_name']);
  assert.ok(projected.tools[0].inputSchema.properties.local_file_path);
  assert.deepEqual(projected.tools[1].inputSchema.required,['file_path']);
  assert.equal(projected.tools[2],original.tools[2]);
});

test('upload encodes exact bytes while original Base64 is untouched',async()=>fixture(async root=>{
  const transfer=createLocalFileTransfer({root});
  const file=path.join(root,'probe.bin'),bytes=Buffer.from([0,255,13,10,0,128]);
  await fs.writeFile(file,bytes);
  const local=await transfer.prepare(UP,{file_name:'probe.bin',local_file_path:file});
  assert.deepEqual(Buffer.from(local.args.file_base64_string,'base64'),bytes);
  assert.deepEqual(Object.keys(local.args).sort(),['file_base64_string','file_name']);
  const old={file_name:'x',file_base64_string:'eA=='};
  assert.equal((await transfer.prepare(UP,old)).args,old);
  await assert.rejects(()=>transfer.prepare(UP,{file_name:'x',file_base64_string:'eA==',local_file_path:file}),/exactly one/);
}));

test('download writes a binary file once and returns only the path',async()=>fixture(async root=>{
  const transfer=createLocalFileTransfer({root});
  const target=path.join(root,'result.cif'),bytes=Buffer.from([0,1,2,255,10]);
  const args={file_path:'/remote/result.cif',local_file_path:target};
  assert.deepEqual((await transfer.prepare(DOWN,args)).args,{file_path:'/remote/result.cif'});
  const original=response({status:'success',msg:'ok',file_name:'result.cif',base64_string:bytes.toString('base64')});
  const result=await transfer.finish(DOWN,args,original);
  assert.deepEqual(await fs.readFile(target),bytes);
  assert.equal(JSON.parse(result.content[0].text).base64_string,undefined);
  assert.equal(JSON.parse(result.content[0].text).local_file_path,await fs.realpath(target));
  assert.equal(await transfer.finish(DOWN,args,original).then(x=>x.isError),true);
  const relative={file_path:'/remote/second.cif',local_file_path:'unique-second.cif'};
  const second=await transfer.finish(DOWN,relative,original);
  assert.equal(JSON.parse(second.content[0].text).local_file_path,path.join(await fs.realpath(root),'unique-second.cif'));
  assert.deepEqual(await fs.readFile(path.join(root,'unique-second.cif')),bytes);
}));

test('errors and cancellations do not create a local file',async()=>fixture(async root=>{
  const transfer=createLocalFileTransfer({root,maxBytes:2}),target=path.join(root,'x');
  const args={file_path:'/remote/x',local_file_path:target};
  const business=response({status:'error',msg:'missing',base64_string:'eA=='});
  assert.equal(await transfer.finish(DOWN,args,business),business);
  assert.equal((await transfer.finish(DOWN,args,response({status:'success',base64_string:'////'}))).isError,true);
  const signal=AbortSignal.abort();
  assert.equal((await transfer.finish(DOWN,args,response({status:'success',base64_string:'eA=='}),signal)).isError,true);
  await assert.rejects(fs.stat(target),{code:'ENOENT'});
}));

test('rejects traversal, symlink escape and missing workspace configuration',async()=>fixture(async root=>{
  const outside=await fs.mkdtemp(path.join(os.tmpdir(),'molclaw-outside-'));
  try {
    const transfer=createLocalFileTransfer({root});
    await fs.writeFile(path.join(outside,'x'),'x');
    await fs.symlink(outside,path.join(root,'escape'));
    await assert.rejects(()=>transfer.prepare(UP,{file_name:'x',local_file_path:path.join(root,'escape','x')}),/outside/);
    await assert.rejects(()=>transfer.prepare(DOWN,{file_path:'x',local_file_path:path.join(root,'escape','y')}),/outside/);
    await assert.rejects(()=>createLocalFileTransfer().prepare(UP,{file_name:'x',local_file_path:path.join(root,'x')}),/disabled/);
  }finally {await fs.rm(outside,{recursive:true,force:true});}
}));

test('public adapter transforms both directions using only advertised arguments',async()=>fixture(async root=>{
  const file=path.join(root,'upload.bin'),download=path.join(root,'download.bin');
  await fs.writeFile(file,Buffer.from([0,255,42]));
  const seen=[];
  class Server {
    constructor(){this.handlers=new Map();}
    setRequestHandler(schema,handler){this.handlers.set(schema,handler);}
  }
  const schemas={ListToolsRequestSchema:Symbol('list'),CallToolRequestSchema:Symbol('call'),CallToolResultSchema:Symbol('result')};
  const remote={listTools:async()=>({tools:[{name:UP,inputSchema:{type:'object',properties:{},required:['file_base64_string']}},{name:DOWN,inputSchema:{type:'object',properties:{},required:['file_path']}}]}),request:async rpc=>{
    seen.push(rpc);
    if(rpc.params.name===UP)return response({status:'success',save_file:'/remote/upload.bin'});
    return response({status:'success',base64_string:Buffer.from([1,2,3]).toString('base64'),file_name:'download.bin'});
  }};
  const server=createAdapter({Server,schemas,remote,polling:false,localFileRoot:root});
  const list=await server.handlers.get(schemas.ListToolsRequestSchema)({params:{}});
  assert.ok(list.tools[0].inputSchema.properties.local_file_path);
  await server.handlers.get(schemas.CallToolRequestSchema)({params:{name:UP,arguments:{file_name:'upload.bin',local_file_path:file}}},{signal:new AbortController().signal});
  const result=await server.handlers.get(schemas.CallToolRequestSchema)({params:{name:DOWN,arguments:{file_path:'/remote/download.bin',local_file_path:download}}},{signal:new AbortController().signal});
  assert.deepEqual(Buffer.from(seen[0].params.arguments.file_base64_string,'base64'),Buffer.from([0,255,42]));
  assert.equal(seen[1].params.arguments.local_file_path,undefined);
  assert.equal(JSON.parse(result.content[0].text).local_file_path,await fs.realpath(download));
  assert.deepEqual(await fs.readFile(download),Buffer.from([1,2,3]));
  assert.ok(seen.every(rpc => !Object.hasOwn(rpc.params.arguments, "_molclaw_poll")));
  assert.equal(seen.length,2);
}));
