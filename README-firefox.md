# More Boosty for Firefox

## Reproducing the Firefox package

Extract this source archive to an empty directory. Use Node.js 24 LTS and npm 11 from
[nodejs.org](https://nodejs.org/). The release was built on Windows x64 with Node.js
24.22.1 and npm 11.19.1. The scripts also support Ubuntu and require no global npm packages.

Run these commands from the directory containing package.json.

```sh
npm ci
npm test
npm run release:firefox
```

The unpacked extension is in `artifacts/firefox/`. Compare it with the submitted ZIP.
The installable package for signing is `artifacts/more-boosty-firefox-v<version>.zip`.
The separate `more-boosty-firefox-source-v<version>.zip` is for reviewers.

esbuild bundles local modules without minification and maps the WebExtension API to
`browser` for Firefox. The build sets a Firefox event page, a stable ID, the minimum
desktop version (142) and the required data disclosures. The add-on runs only on
Boosty. It contacts the Boosty API after the user requests video links.

## Testing

Open a public video post on boosty.to. The extension displays a notice below the player.
Choose **Show video links**, then **Choose quality**. Verify that the menu lists the
available video links, that Escape closes it and that the preview opens separately.
No developer keys or build-time secrets are needed.
