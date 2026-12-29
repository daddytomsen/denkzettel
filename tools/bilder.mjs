// Rechnet Bilder aus bilder/eingang/ (stoa-08.png …) auf 1080×1350 WebP um und trägt sie in die Karte ein.
// Aufruf: node tools/bilder.mjs   · braucht python3 mit Pillow
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const pfad = p => fileURLToPath(new URL('../' + p, import.meta.url));
const PY = `
import sys
from PIL import Image, ImageOps
ein, aus = sys.argv[1:3]
im = ImageOps.exif_transpose(Image.open(ein)).convert('RGB')
klein = im.width < 1080 or im.height < 1350
im = ImageOps.fit(im, (1080, 1350), Image.LANCZOS)
import io
for q in range(86, 30, -4):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
    if b.tell() < 178 * 1024: break
open(aus, 'wb').write(b.getvalue())
print(f"{b.tell() // 1024} KB, Qualität {q}" + (", Vorlage war kleiner als 1080x1350" if klein else ""))
`;
const auftraege = await readFile(pfad('bilder/auftraege.md'), 'utf8');
const altText = id => auftraege.split(/^### /m).find(a => a.includes('`' + id + '`'))?.match(/\*\*Alternativtext:\*\* (.+)/)?.[1];
const eingang = (await readdir(pfad('bilder/eingang')).catch(() => [])).filter(d => /\.(png|jpe?g|webp)$/i.test(d));
const fehlt = [], benutzt = new Set();

for (const p of JSON.parse(await readFile(pfad('content/pfade.json'), 'utf8'))) {
  const datei = pfad('content/' + p.datei), karten = JSON.parse(await readFile(datei, 'utf8'));
  let neu = false;
  for (const k of karten) {
    if (k.bild.art !== 'gemaelde') continue;
    const roh = eingang.find(d => d.replace(/\.\w+$/, '') === k.id);
    if (!roh) { if (!k.bild.datei) fehlt.push(`${k.id}  ${k.titel}${altText(k.id) ? '' : '  (noch kein Auftrag)'}`); continue; }
    benutzt.add(roh);
    const alt = altText(k.id);
    if (!alt) { console.log(`${k.id}: übersprungen, in bilder/auftraege.md fehlt der Alternativtext`); continue; }
    const ziel = `bilder/${k.id}.webp`;
    console.log(`${k.id}: ` + execFileSync('python3', ['-c', PY, pfad('bilder/eingang/' + roh), pfad(ziel)], { encoding: 'utf8' }).trim());
    Object.assign(k.bild, { datei: ziel, bewegung: k.bild.bewegung ?? 'fahrt', alt, herkunft: 'mit KI erzeugt', lizenz: 'eigen' });
    neu = true;
  }
  if (neu) await writeFile(datei, JSON.stringify(karten, null, 1) + '\n');
}
for (const d of eingang) if (!benutzt.has(d)) console.log(`${d}: gehört zu keiner Gemälde-Karte`);
console.log(fehlt.length ? `\nEs fehlen ${fehlt.length} Gemälde:\n  ` + fehlt.join('\n  ') : '\nAlle Gemälde sind da.');
