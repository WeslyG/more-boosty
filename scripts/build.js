import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { firefox, output, version } from './target.js';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const manifest = JSON.parse(await readFile('source/manifest.json', 'utf8'));
if (firefox) {
  delete manifest.minimum_chrome_version;
  manifest.background = { scripts: [manifest.background.service_worker] };
  manifest.browser_specific_settings = {
    gecko: {
      id: 'more-boosty@weslyg.github.io',
      strict_min_version: '142.0',
      data_collection_permissions: {
        required: ['authenticationInfo', 'browsingActivity', 'websiteContent'],
      },
    },
  };
}
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await build({
  entryPoints: ['source/content/content.js', 'source/background/background.js'],
  outbase: 'source',
  outdir: output,
  bundle: true,
  format: 'iife',
  target: firefox ? 'firefox142' : 'chrome109',
  // Firefox exposes promise-based runtime messaging under browser.*.
  define: firefox ? { chrome: 'browser' } : {},
  legalComments: 'none',
});
for (const path of ['content/content.css', 'assets', '_locales']) {
  await cp('source/' + path, output + '/' + path, { recursive: true });
}
await cp('LICENSE', output + '/LICENSE');
await writeFile(output + '/manifest.json', JSON.stringify({ ...manifest, version }, null, 2) + '\n');
console.log(`Built More Boosty ${version} in ${output}/`);
