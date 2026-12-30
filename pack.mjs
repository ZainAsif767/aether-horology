// Make a portable edition from the same React tree as the Next.js home page.
import { build } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { resolve } from "node:path";

process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const entry = `
  import './src/app/globals.css';
  import { SoundProvider } from './src/components/system';
  import Home from './src/app/page';
  const site = <SoundProvider><Home /></SoundProvider>;
`;

async function bundle(server) {
  const render = server
    ? `import {renderToString} from 'react-dom/server';
       module.exports = renderToString(site);`
    : `import {hydrateRoot} from 'react-dom/client';
       hydrateRoot(document.getElementById('site'), site);`;

  const result = await build({
    stdin: { contents: entry + render, loader: "tsx", resolveDir: process.cwd() },
    platform: server ? "node" : "browser",
    format: server ? "cjs" : "iife",
    external: server ? ["react", "react-dom"] : [],
    define: { "process.env.SITE_URL": "undefined", "process.env.NODE_ENV": '"production"' },
    plugins: [{
      name: "public-assets",
      setup(build) {
        build.onResolve({filter: /^\/[^/].*\.(webp|svg|png)$/}, ({path}) =>
          ({path: resolve("public", path.slice(1))}));
      }
    }],
    loader: { ".woff2": "dataurl", ".svg": "dataurl", ".webp": "dataurl", ".png": "dataurl" },
    jsx: "automatic",
    target: "es2022",
    bundle: true,
    // Keep CSS module class names identical across the two targets.
    minifyWhitespace: true,
    minifySyntax: true,
    legalComments: "eof",
    outfile: "site.js",
    write: false,
  });
  return result.outputFiles.map((file) => file.text);
}

const [serverCode] = await bundle(true);
const mod = { exports: null };
new Function("module", "require", serverCode)(mod, createRequire(import.meta.url));
const [clientCode, css] = await bundle(false);
const licenses = await Promise.all(
  ["spacegrotesk", "inter", "jetbrainsmono", "anton"].map(name =>
    readFile(`public/licenses/${name}-OFL.txt`, "utf8"))
);
const icon = await readFile("src/app/icon.svg", "base64");
const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>AETHER Horology — Caliber X-01</title>
<link rel="icon" href="data:image/svg+xml;base64,${icon}">
<style>${css}</style>
</head><body>
<div id="site">${mod.exports}</div>
<script>${clientCode.replace(/<\/script/gi, "<\\/script")}</script>
<!-- Bundled font licenses
${licenses.join("\n").replace(/\r\n/g, "\n").replace(/[ \t]+$/gm, "")}
-->
</body></html>`;

await writeFile("Aether-X01.html", html);
