import { readdir, readFile, writeFile, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { brotliCompressSync, gzipSync, constants } from 'node:zlib';

// Only static JS/CSS bundles. Do not compress private API responses or images.
export async function precompress(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  let original = 0, brotli = 0, gzip = 0, count = 0;
  for (const entry of entries) {
    if (!entry.isFile() || !/^[A-Za-z0-9_.-]+-[A-Za-z0-9_-]{8,}\.(?:js|css)$/.test(entry.name)) continue;
    const file = join(directory, entry.name);
    const data = await readFile(file);
    if (data.length < 1024) continue;
    const br = brotliCompressSync(data, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } });
    const gz = gzipSync(data, { level: 6 });
    for (const [ext, bytes] of [['.br', br], ['.gz', gz]]) {
      if (bytes.length < data.length) await writeFile(file + ext, bytes);
      else await rm(file + ext, { force: true });
    }
    count++; original += data.length; brotli += Math.min(br.length, data.length); gzip += Math.min(gz.length, data.length);
  }
  return { count, original, brotli, gzip };
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const result = await precompress(resolve('dist/assets'));
  console.log('V12.9a static compression:', result);
}
