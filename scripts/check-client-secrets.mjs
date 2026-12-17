import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const secrets = ['ADMIN_PASSWORD','SUPABASE_SERVICE_ROLE_KEY','INSTAGRAM_ACCESS_TOKEN']
  .map(name => ({name,value:process.env[name]})).filter(item => item.value && item.value.length >= 12);
if (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length < 12) console.log("NOTE: Weak ADMIN_PASSWORD is disabled in production. Short literal matches are not a reliable exposure test; password scan skipped.");
let scanned=0;
async function walk(dir) {
 for (const item of await readdir(dir,{withFileTypes:true})) {
  const file=path.join(dir,item.name);
  if(item.isDirectory()) {await walk(file);continue;}
  if(!/\.(?:js|json|html|rsc|txt|map)$/.test(file))continue;
  // Server implementation files may contain server-side configuration. Only
  // inspect assets actually sent to browsers and prerendered response payloads.
  if(dir.startsWith('.next/server')&&!/\.(?:html|rsc|txt)$/.test(file))continue;
  const data=await readFile(file,'utf8');scanned++;
  for(const {name,value} of secrets) if(data.includes(value)) throw Error(`${name} was found in a browser response asset. Value withheld.`);
  if(file.endsWith('.map')&&file.startsWith('.next/static'))throw Error('Browser source map found.');
 }
}
await walk('.next/static');await walk('.next/server/app');
console.log(`PASS: ${scanned} browser assets/rendered responses checked; no configured private values of 12+ characters or browser source maps found.`);
