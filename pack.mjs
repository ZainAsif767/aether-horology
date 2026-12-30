// Rebuild the portable page from the editable source without external packages.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));

const read = (path) => readFile(path, 'utf8');
let css = await read('styles.css');
const licenses = [];
for (const font of ['spacegrotesk', 'inter', 'jetbrainsmono']) {
  const filename = 'fonts/' + font + '.woff2';
  const encoded = (await readFile(filename)).toString('base64');
  css = css.replace(filename, 'data:font/woff2;base64,' + encoded);
  licenses.push(await read('fonts/' + font + '-OFL.txt'));
}

const scripts = await Promise.all(['movement.js', 'app.js'].map(read));
const html = (await read('index.html'))
  .replace(/<link rel="stylesheet" href="styles.css"\s*\/?>/, () => '<style>\n' + css + '\n</style>')
  .replace(/<script defer src="(movement|app)\.js"><\/script>/g, '')
  .replace('</body>', () => scripts.map((s) => '<script>\n' + s + '\n</script>').join('\n') + '\n</body>')
  .replace('</html>', () => '<' + '!-- Bundled font licenses\n' + licenses.join('\n') + '-->\n</html>');
if (html.includes('fonts/') || html.includes('src="app.js"'))
  throw Error('An external asset was left in the portable page');
await writeFile('Aether-X01.html', html);
