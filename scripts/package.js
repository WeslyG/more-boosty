import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { zipSync } from 'fflate';
import { archive, firefox, output, version } from './target.js';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const collect = async (files, root, path = '') => {
  const entries = await readdir(root + path, { withFileTypes: true });
  entries.sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
  for (const entry of entries) {
    const name = path + entry.name;
    if (entry.isDirectory()) await collect(files, root, name + '/');
    else if (entry.isFile()) files[name] = new Uint8Array(await readFile(root + name));
  }
};
const writeZip = async (name, files) => {
  await writeFile(name, zipSync(files, { mtime: new Date(1980, 0, 1) }));
  console.log('Created ' + name);
};
const files = {};
await collect(files, output + '/');
await writeZip(archive, files);

if (firefox) {
  // AMO reviewers rebuild bundled code from a separate source archive.
  const sources = {};
  for (const path of ['package.json', 'package-lock.json', 'LICENSE', 'README-firefox.md']) {
    sources[path] = new Uint8Array(await readFile(path));
  }
  for (const dir of ['source', 'scripts', 'test', 'store', 'docs/images']) {
    await collect(sources, '', dir + '/');
  }
  await writeZip(`artifacts/more-boosty-firefox-source-v${version}.zip`, sources);
}
