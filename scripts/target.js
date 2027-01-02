import { readFile } from 'node:fs/promises';

export const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
export const firefox = process.argv.includes('--firefox');
export const output = firefox ? 'artifacts/firefox' : 'distribution';
export const archive = firefox ? `artifacts/more-boosty-firefox-v${version}.zip` : 'release.zip';
