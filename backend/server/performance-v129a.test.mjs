import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer, request } from 'node:http';
import { once } from 'node:events';
import { brotliDecompressSync, gunzipSync } from 'node:zlib';
import { hosting, acceptedEncodings } from './hosting.mjs';
// The build-time script is tested separately; hosting tests create equivalent sidecars.
import { brotliCompressSync, gzipSync } from 'node:zlib';

test('encoding negotiation respects explicit rejection, wildcard and quality', () => {
  assert.deepEqual(acceptedEncodings('gzip, br'), ['br','gzip']);
  assert.deepEqual(acceptedEncodings('gzip;q=0.9, br;q=0.1'), ['gzip','br']);
  assert.deepEqual(acceptedEncodings('br;q=0, *;q=1'), ['gzip']);
  assert.deepEqual(acceptedEncodings('br;q=0, gzip;q=0'), []);
  assert.deepEqual(acceptedEncodings('identity'), []);
  assert.deepEqual(acceptedEncodings(''), []);
});
test('static HTTP serves negotiated sidecars, HEAD, original fallback and private cache policy', async () => {
  const dir = await mkdtemp(join(tmpdir(),'if129a-'));
  await mkdir(join(dir,'assets'));
  const name = 'index-ABCD1234.js', original = Buffer.from('console.log("sample");\n'.repeat(1000));
  const file = join(dir,'assets',name);
  await writeFile(file, original); await writeFile(file+'.br',brotliCompressSync(original)); await writeFile(file+'.gz',gzipSync(original));
  await writeFile(join(dir,'index.html'),'<html>fixture</html>');
  await writeFile(join(dir,'assets','other-ABCD1234.css'),'body{}');
  const web = hosting({directory:dir,password:'test-only-password'});
  const server = createServer((req,res)=>web.serve(req,res,new URL(req.url,'http://localhost').pathname));
  server.listen(0,'127.0.0.1'); await once(server,'listening');
  const get=(path,encoding,method='GET')=>new Promise((resolve,reject)=>{
    const req=request({hostname:'127.0.0.1',port:server.address().port,path,method,headers:{'Accept-Encoding':encoding}},res=>{const chunks=[];res.on('data',c=>chunks.push(c));res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(chunks)}));});req.on('error',reject);req.end();
  });
  try {
    const path='/assets/'+name;
    const br=await get(path,'br,gzip'); assert.equal(br.headers['content-encoding'],'br'); assert.deepEqual(brotliDecompressSync(br.body),original); assert.equal(br.headers.vary,'Accept-Encoding'); assert.match(br.headers['cache-control'],/private.*immutable/); assert.match(br.headers['content-type'],/javascript/);
    const gz=await get(path,'br;q=0,gzip'); assert.equal(gz.headers['content-encoding'],'gzip'); assert.deepEqual(gunzipSync(gz.body),original);
    const plain=await get(path,'identity'); assert.equal(plain.headers['content-encoding'],undefined); assert.deepEqual(plain.body,original);
    const head=await get(path,'br','HEAD'); assert.equal(head.headers['content-encoding'],'br'); assert.equal(head.body.length,0);
    const missing=await get('/assets/other-ABCD1234.css','br'); assert.equal(missing.headers['content-encoding'],undefined); assert.equal(missing.body.toString(),'body{}');
    const html=await get('/payments','br'); assert.equal(html.headers['content-encoding'],undefined); assert.match(html.headers['cache-control'],/no-store/); assert.match(html.body.toString(),/fixture/);
    assert.equal((await get('/assets/missing.js','br')).status,404);
    assert.deepEqual(await readFile(file),original);
  } finally {server.close(); await once(server,'close'); await rm(dir,{recursive:true,force:true});}
});
