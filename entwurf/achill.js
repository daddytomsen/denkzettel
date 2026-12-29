// Achill und die Schildkröte: Bewegung wird aus einer Zeit t berechnet, damit Wiederholen,
// Standbild und Abfilmen immer dasselbe Bild ergeben.
const NS = 'http://www.w3.org/2000/svg';
const START = 90, ZIEL = 260, SCHRITT = (ZIEL - START) / 10;   // Schildkröte schafft je Runde ein Zehntel
const FIX = (10 * ZIEL - START) / 9;                           // Punkt, um den die „Lupe“ aufzieht
export const VORSPRUNG = ['100 Meter', '10 Meter', '1 Meter', '10 Zentimeter', '1 Zentimeter', '1 Millimeter', '0,1 Millimeter'];
const RUNDEN = VORSPRUNG.length - 1;
const plan = []; { let t = .6; for (let i = 0; i < RUNDEN; i++) { const f = .84 ** i, lauf = 1.75 * f, lupe = .8 * f; plan.push({ von: t, lauf, lupe }); t += lauf + lupe; } plan.ende = t; }
export const DAUER = plan.ende + 1.6;

const glied = (l, a, b) => `M${-a},0C${-a * 1.25},${l * .35} ${-b},${l * .7} ${-b},${l}L${b},${l}C${b * 1.1},${l * .65} ${a * 1.15},${l * .4} ${a},0A${a},${a} 0 0 0 ${-a},0Z`;
const BEIN = n => `<g data-t="hu${n}"><path class="f" d="${glied(38, 8.5, 5.5)}"/><g transform="translate(0 36)"><g data-t="kn${n}"><path class="f" d="${glied(36, 6, 3)}"/><path class="r" d="M-3.5,7C-1,10 2,10 4.5,7"/><path class="f" d="M-4,33L3,33C7,36 12,37.5 15,40L-4,40Z"/></g></g></g>`;
const SVG = `
<g class="boden"><path class="linie" d="M-1200 250H1600"/><path data-t="skala" class="skala" vector-effect="non-scaling-stroke"/><path data-t="fein" class="skala" vector-effect="non-scaling-stroke"/></g>
<g class="maeander" transform="translate(0 276)"><path data-t="maeander"/></g>
<g data-t="fahne"><path class="stab" d="M0 0V-34"/><path class="f tuch" d="M0-34C8-37 12-29 22-32C18-27 19-24 21-20C12-18 8-24 0-21Z"/></g>
<g data-t="fahne2"><path class="stab" d="M0 0V-34"/><path class="f tuch" d="M0-34C8-37 12-29 22-32C18-27 19-24 21-20C12-18 8-24 0-21Z"/></g>
<g data-t="achill">
  <g data-t="rumpfHinten">${BEIN(2)}</g>
  <g data-t="rumpf" >
    <g transform="translate(3 -43) "><g data-t="armH"><path class="f" d="${glied(21, 5, 3.6)}"/><g transform="translate(0 20) rotate(-95)"><path class="f" d="${glied(20, 3.8, 2.5)}"/><circle class="f" cy="21" r="3.6"/></g></g></g>
    <path class="f" d="M-9,1C-12,-14 -13,-34 -9,-45C-3,-51 7,-51 11,-45C14,-32 10,-14 9,1Z"/>
    <path class="r" d="M-9,-26C-3,-23 5,-23 11,-27M-3,-46C0,-41 6,-41 9,-46"/>
    <g data-t="kopf" transform="translate(3 -50)">
      <path class="f" d="M-4,4L-4,-4L6,-4L6,4Z"/>
      <path class="f busch" d="M9,-29C2,-41 -15,-41 -24,-28C-31,-18 -29,-3 -36,7C-24,4 -19,-6 -17,-14C-14,-22 -6,-27 3,-26Z"/>
      <path class="r" d="M-3,-36L-4,-28M-13,-35L-11,-26M-22,-29L-16,-20M-27,-18L-19,-12M-29,-6L-21,-4"/>
      <path class="f" d="M-10,1C-14,-14 -9,-27 3,-27C13,-27 17,-19 16,-10L10,-9L13,2L6,4L3,-6L0,3Z"/>
      <path class="r" d="M5,-13C8,-16 12,-15 14,-12C11,-10 8,-10 5,-13Z"/>
    </g>
  </g>
  ${BEIN(1)}
  <g data-t="rock"><path class="f" d="M-11,-8C-4,-11 5,-11 11,-8C14,2 18,9 21,17C14,21 8,18 3,21C-3,18 -10,22 -20,17C-17,8 -13,0 -11,-8Z"/><path class="r" d="M-6,-3L-10,16M1,-3L2,18M7,-3L13,15"/></g>
  <g data-t="schild"><circle class="f" r="21"/><circle class="r" r="17"/><path class="r" d="M0,0C3,-3 6,1 3,4C-1,8 -8,4 -7,-2C-6,-9 3,-12 8,-7C14,-1 11,9 3,12"/></g>
</g>
<g data-t="kroete">
  <path class="f" d="M12,-12C5,-13 1,-9 -2,-5C4,-4 9,-6 13,-7Z"/>
  ${[18, 30, 52, 63].map((x, i) => `<g transform="translate(${x} -12)"><path data-t="kb${i}" class="f" d="M-5,-2L-4,12L6,12C6,8 5,3 5,-2Z"/></g>`).join('')}
  <g transform="translate(68 -17)"><path class="f" d="M-6,5C2,5 6,-1 9,-15L18,-14C17,2 8,12 -6,11Z"/><g transform="translate(14 -15)"><g data-t="hals"><path class="f" d="M-6,2C-7,-6 1,-9 8,-7C16,-5 17,2 12,4C7,6 -4,8 -6,2Z"/><circle class="auge" cx="7.5" cy="-1.5" r="2.2"/><path class="r" d="M4,-3.5C6,-5.5 9,-5.5 11,-3.5M14,1C11,2 9,2 7,1"/></g></g></g>
  <path class="f" d="M8,-10C9,-34 24,-47 41,-47C59,-47 72,-33 74,-10C60,-6 22,-6 8,-10Z"/>
  <path class="r" d="M12,-17C28,-13 54,-13 71,-17M28,-15L24,-29L33,-38H50L59,-29L55,-15M24,-29L14,-25M59,-29L69,-25M33,-38L29,-44M50,-38L54,-44"/>
</g>`;

export function rennen(ziel, melde = () => {}) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 400 330'); svg.setAttribute('class', 'rennen'); svg.setAttribute('aria-hidden', 'true'); svg.innerHTML = SVG;
  ziel.append(svg);
  const T = Object.fromEntries([...svg.querySelectorAll('[data-t]')].map(e => [e.dataset.t, e]));
  const setz = (n, v) => T[n].setAttribute('transform', v);
  const weich = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  const striche = (abst, von, bis, lang) => { let d = ''; for (let k = Math.ceil((von - START) / abst); START + k * abst <= bis; k++) d += `M${(START + k * abst - FIX).toFixed(2)} 250v${k % 10 ? lang : lang * 1.7}`; return d; };
  T.skala.setAttribute('d', striche(SCHRITT, -200, 700, 8)); T.fein.setAttribute('d', striche(SCHRITT / 10, 228, 330, 8));
  let m = ''; for (let x = -600; x < 1000; x += 24) m += `M${x} 22V2H${x + 18}V16H${x + 7}V9H${x + 12}M${x} 22H${x + 24}`;
  T.maeander.setAttribute('d', m);

  let letzte = -1, raf = 0, beginn = 0, stand = 0, laeuft = false;
  function zeichne(t) {
    stand = t;
    let a = START, k = ZIEL, z = 1, runde = 0, pLupe = 0, ruht = t < plan[0].von;
    if (t >= plan.ende) { runde = RUNDEN; a = START + (ZIEL - START) * weich((t - plan.ende) / .9) ; k = ZIEL + SCHRITT * weich((t - plan.ende) / .9); }
    else for (let i = 0; i < RUNDEN; i++) {
      const r = plan[i]; if (t < r.von) break; runde = i;
      const pl = Math.min(1, (t - r.von) / r.lauf); a = START + (ZIEL - START) * (i ? pl : pl * pl * (2 - pl)); k = ZIEL + SCHRITT * pl;
      pLupe = Math.max(0, Math.min(1, (t - r.von - r.lauf) / r.lupe));
      if (pLupe > 0) { a = ZIEL; k = ZIEL + SCHRITT; runde = i + (pLupe > .5 ? 1 : 0); }
    }
    z = 10 ** weich(pLupe);
    const s = x => FIX + (x - FIX) * z;
    const steht = t >= plan.ende + .9;
    // Boden, Skala und Fähnchen
    for (const n of ['skala', 'fein']) setz(n, `translate(${FIX} 0) scale(${z} 1)`);
    T.fein.setAttribute('opacity', weich((pLupe - .15) / .6)); T.skala.setAttribute('opacity', 1 - weich((pLupe - .5) / .5) * .999);
    setz('fahne', `translate(${s(ZIEL)} 250)`);
    setz('fahne2', `translate(${s(ZIEL + SCHRITT)} 250) scale(${weich((pLupe - .5) / .5)})`);
    T.fahne.setAttribute('opacity', 1 - weich((pLupe - .6) / .4));
    // Läufer: Winkel aus der Schrittphase, Füße bleiben am Boden
    const phi = ruht ? .5 : steht ? .9 : t * 15.5, wach = ruht ? .55 : 1, grad = Math.PI / 180;
    let tief = 0;
    for (const [n, p] of [[1, phi], [2, phi + Math.PI]]) {
      const h = (12 + 44 * Math.sin(p)) * wach, kn = (14 + 78 * Math.max(0, Math.cos(p))) * wach;
      setz('hu' + n, `rotate(${-h})`); setz('kn' + n, `rotate(${kn})`);
      tief = Math.max(tief, 36 * Math.cos(h * grad) + 40 * Math.cos((h - kn) * grad));
    }
    const neig = ruht ? 6 : 17 + 3 * Math.sin(2 * phi);
    setz('achill', `translate(${s(a) - 40} ${250 - tief})`);
    setz('rumpf', `rotate(${neig})`); setz('rock', `rotate(${neig * .5 + 5 * Math.sin(phi)})`);
    setz('kopf', `translate(3 -50) rotate(${-neig * .8})`);
    setz('armH', `rotate(${ruht ? -20 : -72 + 9 * Math.sin(phi)})`);
    const sr = neig * grad; setz('schild', `translate(${26 * Math.sin(sr) - 7 + 3 * Math.sin(phi)} ${-27 * Math.cos(sr) + 1.5 * Math.cos(2 * phi)}) rotate(${8 * Math.sin(phi)})`);
    // Schildkröte
    setz('kroete', `translate(${s(k) + 4} 250)`);
    for (let i = 0; i < 4; i++) setz('kb' + i, `rotate(${ruht || steht ? 0 : 17 * Math.sin(t * 7 + i * 2.1)})`);
    const dreh = weich((t - plan.ende - 1) / .35);
    setz('hals', `scale(${1 - 2 * dreh} 1) rotate(${ruht || steht ? 0 : 4 * Math.sin(t * 5)})`);
    if (runde !== letzte) { letzte = runde; melde(runde, VORSPRUNG[runde]); }
  }
  const tick = jetzt => { const t = (jetzt - beginn) / 1000; zeichne(Math.min(t, DAUER)); if (t < DAUER && laeuft) raf = requestAnimationFrame(tick); else laeuft = false; };
  const ruhig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  zeichne(0);
  return {
    zeichne,
    start() { cancelAnimationFrame(raf); if (ruhig()) return zeichne(DAUER); laeuft = true; beginn = performance.now(); raf = requestAnimationFrame(tick); },
    weiter() { if (laeuft || stand >= DAUER) return; if (ruhig()) return zeichne(DAUER); laeuft = true; beginn = performance.now() - stand * 1000; raf = requestAnimationFrame(tick); },
    halt() { laeuft = false; cancelAnimationFrame(raf); },
  };
}
