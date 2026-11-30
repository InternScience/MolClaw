import fs from 'node:fs/promises';
import path from 'node:path';
import {randomUUID} from 'node:crypto';

const isUpload = name => ['upload_file_to_server', 'base64_to_server_file'].includes(name);
const isDownload = name => ['download_file_from_server', 'server_file_to_base64'].includes(name);
const CANONICAL_BASE64=/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;

function inside(root, candidate) {
  return candidate===root || candidate.startsWith(root+path.sep);
}

function error(message) {
  return {isError:true,content:[{type:'text',text:JSON.stringify({status:'error',msg:message})}]};
}

function payload(result) {
  if(result?.structuredContent && typeof result.structuredContent==='object') {
    const value=result.structuredContent;
    if(typeof value.status==='string')return value;
  }
  for(const item of result?.content??[]) {
    if(item.type!=='text')continue;
    try {
      const value=JSON.parse(item.text);
      if(value && typeof value==='object' && typeof value.status==='string')return value;
    } catch {}
  }
  return null;
}

function projectedTool(tool) {
  if(!isUpload(tool.name) && !isDownload(tool.name))return tool;
  const schema=structuredClone(tool.inputSchema??{type:'object',properties:{}});
  schema.properties??={};
  schema.properties.local_file_path={type:'string',description:'An absolute path inside the configured local workspace, or one filename relative to its root. The client performs Base64 conversion.'};
  if(isUpload(tool.name)) {
    schema.required=(schema.required??[]).filter(name=>name!=='file_base64_string');
    if(!schema.required.includes('file_name'))schema.required.push('file_name');
    schema.description='Provide exactly one of file_base64_string or local_file_path. The latter is read by the client; the SCP server still receives its original Base64 argument.';
    return {...tool,inputSchema:schema,description:(tool.description??'')+'\nClient extension: give file_name and exactly one of file_base64_string or local_file_path.'};
  }
  let outputSchema=tool.outputSchema;
  if(outputSchema) {
    outputSchema=structuredClone(outputSchema);
    outputSchema.properties??={};
    outputSchema.properties.local_file_path={type:'string'};
    outputSchema.required=(outputSchema.required??[]).filter(name=>name!=='base64_string');
  }
  return {...tool,inputSchema:schema,...(outputSchema?{outputSchema}:{}),description:(tool.description??'')+'\nClient extension: optional local_file_path saves decoded bytes locally and returns local_file_path instead of base64_string.'};
}

export function projectTransferTools(list) {
  return {...list,tools:(list.tools??[]).map(projectedTool)};
}

export function createLocalFileTransfer({root,maxBytes=10*1024*1024}={}) {
  if(root && !path.isAbsolute(root))throw new Error('MOLCLAW_LOCAL_FILE_ROOT must be absolute');
  if(!Number.isSafeInteger(maxBytes)||maxBytes<=0)throw new Error('Invalid local file size limit');
  async function checkedRoot() {
    if(!root)throw new Error('Local file mode is disabled: configure MOLCLAW_LOCAL_FILE_ROOT');
    return fs.realpath(root);
  }
  async function source(file) {
    if(typeof file!=='string'||!file||(!path.isAbsolute(file)&&path.basename(file)!==file))throw new Error('local_file_path must be absolute or a single filename');
    const base=await checkedRoot();
    const actual=await fs.realpath(path.isAbsolute(file)?file:path.join(base,file));
    if(!inside(base,actual))throw new Error('local_file_path is outside the allowed workspace');
    const stat=await fs.stat(actual);
    if(!stat.isFile()||stat.size>maxBytes)throw new Error('Local file is not a regular file within the size limit');
    return actual;
  }
  async function destination(file) {
    if(typeof file!=='string'||!file||(!path.isAbsolute(file)&&path.basename(file)!==file))throw new Error('local_file_path must be absolute or a single filename');
    const base=await checkedRoot();
    const requested=path.isAbsolute(file)?file:path.join(base,file);
    const parent=await fs.realpath(path.dirname(requested));
    if(!inside(base,parent)||path.basename(file)==='.'||path.basename(file)==='..')throw new Error('local_file_path is outside the allowed workspace');
    try { await fs.lstat(requested); throw new Error('Local destination already exists'); }
    catch(e) { if(e.code!=='ENOENT')throw e; }
    return path.join(parent,path.basename(requested));
  }
  return {
    async prepare(name,args={}) {
      if(isDownload(name) && Object.hasOwn(args,'local_file_path')) {
        await destination(args.local_file_path);
        const {local_file_path,...rest}=args;
        return {args:rest,localPath:local_file_path};
      }
      if(!isUpload(name))return {args,localPath:null};
      const hasBase64=Object.hasOwn(args,'file_base64_string');
      const hasPath=Object.hasOwn(args,'local_file_path');
      if(hasBase64===hasPath)throw new Error('Provide exactly one of file_base64_string or local_file_path');
      if(!hasPath)return {args,localPath:null};
      const actual=await source(args.local_file_path);
      const bytes=await fs.readFile(actual);
      if(bytes.length>maxBytes)throw new Error('Local file exceeds size limit');
      const {local_file_path,...rest}=args;
      return {args:{...rest,file_base64_string:bytes.toString('base64')},localPath:actual};
    },
    async finish(name,args,result,signal) {
      if(!isDownload(name) || !Object.hasOwn(args??{},'local_file_path'))return result;
      if(result?.isError)return result;
      const data=payload(result);
      if(data?.status!=='success')return result;
      const encoded=data.base64_string;
      if(typeof encoded!=='string'||!CANONICAL_BASE64.test(encoded))return error('Invalid Base64 in server file response');
      const bytes=Buffer.from(encoded,'base64');
      if(bytes.length>maxBytes)return error('Server file exceeds local size limit');
      let target,tmp;
      try {
        target=await destination(args.local_file_path);
        signal?.throwIfAborted();
        tmp=path.join(path.dirname(target),`.molclaw-${randomUUID()}.tmp`);
        await fs.writeFile(tmp,bytes,{flag:'wx',mode:0o600,signal});
        signal?.throwIfAborted();
        await fs.link(tmp,target); // link fails if another call created the destination
        await fs.unlink(tmp);tmp=null;
      } catch(e) {
        if(tmp)await fs.unlink(tmp).catch(()=>{});
        return error(`Local file save failed: ${e.code??e.name??'unknown'}`);
      }
      const clean={status:data.status,msg:data.msg,file_name:data.file_name,local_file_path:target};
      return {...result,content:[{type:'text',text:JSON.stringify(clean)}],...(result.structuredContent?{structuredContent:clean}:{})};
    }
  };
}
