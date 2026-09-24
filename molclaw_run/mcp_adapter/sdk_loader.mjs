// Resolve the package installed beside this public adapter. An explicit
// MOLCLAW_DEPS_ROOT remains useful for shared, read-only installations.
import {pathToFileURL} from 'node:url';
const root=process.env.MOLCLAW_DEPS_ROOT;
export const load=part=>root
  ? import(pathToFileURL(`${root}/node_modules/@modelcontextprotocol/sdk/dist/esm/${part}`))
  : import(`@modelcontextprotocol/sdk/${part}`);
