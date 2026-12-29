// Schreibt Dateiliste, Prüfsummen und Version in sw.js. Vor jedem Commit aufrufen: node tools/ausgabe.mjs
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const wurzel = new URL('../', import.meta.url);
const summe = async p => 'sha256-' + createHash('sha256').update(await readFile(new URL(p, wurzel))).digest('base64');
const ordner = async (n, passt) => (await readdir(new URL(n, wurzel))).filter(f => passt.test(f)).sort().map(f => `${n}/${f}`);

export async function block() {
  const css = (await Promise.all((await ordner('css', /\.css$/)).map(p => readFile(new URL(p, wurzel), 'utf8')))).join('');
  const schriften = [...new Set([...css.matchAll(/url\(\.\.\/(fonts\/[^)]+)\)/g)].map(m => m[1]))];
  const huelle = ['index.html', 'manifest.webmanifest', ...await ordner('css', /\.css$/), ...await ordner('js', /\.js$/), ...await ordner('content', /\.json$/), ...schriften, ...await ordner('icons', /\.png$/)];
  const texte = await Promise.all((await ordner('content', /\.json$/)).map(async p => JSON.parse(await readFile(new URL(p, wurzel), 'utf8'))));
  const bilder = [...new Set(texte.flat().flatMap(k => [k.bild?.datei, k.bild?.vordergrund]).filter(Boolean))].sort().map(d => `bilder/${d}`);
  const mit = async l => Object.fromEntries(await Promise.all(l.map(async p => [p, await summe(p)])));
  const H = await mit(huelle), B = await mit(bilder), eigen = (await readFile(new URL('sw.js', wurzel), 'utf8')).replace(/\/\/ <ausgabe>[^]*\/\/ <\/ausgabe>/, '');
  const version = createHash('sha256').update(JSON.stringify([H, B, eigen])).digest('hex').slice(0, 8);
  return `// <ausgabe>\nconst VERSION = '${version}', HUELLE = ${JSON.stringify(H, null, 2)}, BILDER = ${JSON.stringify(B, null, 2)};\n// </ausgabe>`;
}
if (process.argv[1]?.endsWith('ausgabe.mjs')) {
  const ort = new URL('sw.js', wurzel), alt = await readFile(ort, 'utf8'), b = await block();
  await writeFile(ort, alt.replace(/\/\/ <ausgabe>[^]*\/\/ <\/ausgabe>/, () => b)); console.log('Ausgabe', b.match(/'(\w+)'/)[1]);
}
