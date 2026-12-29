// Figurenbaukasten im Stil schwarzfiguriger Vasen: Gliederpuppen aus Winkeln.
// f = Fläche, r = eingeritzte Linie. Winkel in Grad, positiv heißt nach vorn.
const RAD = Math.PI / 180;
export const weich = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
export const zwischen = (t, von, bis) => weich((t - von) / (bis - von));
export const misch = (a, b, p) => Array.isArray(a) ? a.map((x, i) => misch(x, b[i], p)) : a + (b - a) * p;
const glied = (l, a, b) => `M${-a},0C${-a * 1.25},${l * .35} ${-b},${l * .7} ${-b},${l}L${b},${l}C${b * 1.1},${l * .65} ${a * 1.15},${l * .4} ${a},0A${a},${a} 0 0 0 ${-a},0Z`;

const bein = n => `<g data-t="${n}o"><path class="f" d="${glied(38, 8, 5.5)}"/><g transform="translate(0 36)"><g data-t="${n}u"><path class="f" d="${glied(36, 6, 3)}"/><path class="f" d="M-4,33L3,33C7,36 12,37.5 15,40L-4,40Z"/></g></g></g>`;
const arm = n => `<g transform="translate(1 -42)"><g data-t="${n}o"><path class="f" d="${glied(22, 5, 3.6)}"/><g transform="translate(0 21)"><g data-t="${n}u"><path class="f" d="${glied(20, 3.8, 2.5)}"/><circle class="f" cy="21" r="3.7"/><g data-t="${n}h" transform="translate(0 22)"></g></g></g></g></g>`;
const KOPF = {
  bart: '<path class="f" d="M1,-7L13,-5C15,3 11,11 5,12C0,9 -2,0 1,-7Z"/><path class="r" d="M4,-1L6,8M8,-1L9,7"/>',
  dutt: '<path class="f" d="M-9,-17C-19,-22 -24,-12 -16,-8C-13,-6 -10,-8 -9,-11Z"/>',
  krone: '<path class="f gold" d="M-10,-21L-13,-35L-5,-28L0,-38L5,-28L13,-34L11,-20C4,-23 -4,-24 -10,-21Z"/>',
  kranz: '<path class="f gold" d="M-12,-15C-16,-20 -14,-24 -10,-25C-11,-29 -6,-31 -3,-29C0,-33 6,-31 7,-27C12,-27 14,-22 12,-18C5,-23 -5,-22 -12,-15Z"/>',
  helm: '<path class="f" d="M9,-29C2,-41 -15,-41 -24,-28C-31,-18 -29,-3 -34,5C-24,3 -19,-6 -17,-14C-14,-22 -6,-27 3,-26Z"/><path class="r" d="M-3,-36L-4,-28M-13,-35L-11,-26M-22,-29L-16,-20M-27,-18L-19,-12"/>',
};
const ROCK = {
  kurz: '<path class="f" d="M-11,-8C-4,-11 5,-11 11,-8C14,2 17,10 19,19C13,23 8,20 3,23C-3,20 -10,24 -18,19C-16,9 -13,0 -11,-8Z"/><path class="r" d="M-6,-3L-10,17M1,-3L1,19M7,-3L12,16"/>',
  lang: '<path class="f" d="M-11,-8C-4,-11 5,-11 11,-8C15,16 17,42 18,62C10,66 2,63 -4,66C-9,63 -13,65 -18,62C-17,40 -15,14 -11,-8Z"/><path class="r" d="M-6,-3L-10,60M1,-3L1,62M7,-3L11,60M-16,54C-6,57 6,57 17,54"/>',
};

/** Figur als SVG-Text. n = Kurzname, wird allen Teilen vorangestellt. kopf: Liste aus KOPF, rock: 'kurz' | 'lang' | null */
export const mensch = (n, { kopf = [], rock = 'kurz', art = '' } = {}) => `<g data-t="${n}" class="${art}">
  <g data-t="${n}r2">${arm(n + 'a2')}</g>${bein(n + 'b2')}${bein(n + 'b1')}
  <g data-t="${n}r"><path class="f" d="M-9,1C-12,-14 -13,-34 -9,-45C-3,-50 7,-50 11,-45C14,-32 10,-14 9,1Z"/><path class="r" d="M-8,-44C-3,-30 5,-18 9,-14"/>
    <g data-t="${n}k" transform="translate(1 -49)"><path class="f" d="M-4,4L-4,-4L6,-4L6,4Z"/>
      <path class="f" d="M-8,0C-15,-10 -11,-26 2,-27C11,-27 14,-20 13,-15L17,-9L13,-8L13,-3L9,0L2,1Z"/><path class="r" d="M-12,-14C-4,-20 5,-21 13,-17M6,-13C8,-14 10,-14 11,-13"/>
      ${kopf.map(k => KOPF[k]).join('')}</g></g>
  ${rock ? `<g data-t="${n}s">${ROCK[rock]}</g>` : ''}<g data-t="${n}r1">${arm(n + 'a1')}</g></g>`;

/** Stellt eine Figur. x, y = Standpunkt am Boden (oder Hüfte, wenn hueft gesetzt ist). */
export function stell(T, n, { x, y = 250, s = 1, blick = 1, r = 0, k = 0, a1 = [8, 12], a2 = [-8, 12], b1 = [6, 4], b2 = [-6, 4], hueft = false, dreh = 0 }) {
  const setz = (m, v) => T[m]?.setAttribute('transform', v);
  const tief = hueft ? 0 : Math.max(...[b1, b2].map(([h, kn]) => 36 * Math.cos(h * RAD) + 40 * Math.cos((h - kn) * RAD)));
  setz(n, `translate(${x} ${y - tief * s}) scale(${s * blick} ${s}) rotate(${dreh})`);
  for (const m of ['r', 'r1', 'r2']) setz(n + m, `rotate(${r})`);
  setz(n + 's', `rotate(${r * .4 - (b1[0] + b2[0]) * .25})`);
  setz(n + 'k', `translate(1 -49) rotate(${k})`);
  for (const [m, [o, u]] of [['a1', a1], ['a2', a2]]) { setz(n + m + 'o', `rotate(${-o - r * .5})`); setz(n + m + 'u', `rotate(${-u})`); }
  for (const [m, [h, kn]] of [['b1', b1], ['b2', b2]]) { setz(n + m + 'o', `rotate(${-h})`); setz(n + m + 'u', `rotate(${kn})`); }
}
/** Gehbewegung aus einer Schrittphase. */
export const gang = phi => ({ b1: [22 * Math.sin(phi), 8 + 26 * Math.max(0, Math.cos(phi))], b2: [-22 * Math.sin(phi), 8 + 26 * Math.max(0, -Math.cos(phi))], a1: [-18 * Math.sin(phi), 14], a2: [18 * Math.sin(phi), 14] });
export const SITZ = { b1: [84, 82], b2: [76, 84] };

export const maeander = (y = 276) => { let m = ''; for (let x = -480; x < 880; x += 24) m += `M${x} 22V2H${x + 18}V16H${x + 7}V9H${x + 12}M${x} 22H${x + 24}`; return `<g class="maeander" transform="translate(0 ${y})"><path d="${m}"/></g>`; };
export const boden = (y = 250) => `<path class="linie" d="M-480 ${y}H880"/>`;
