// Eine Szene je Karte. zeichne(T, t, setz) stellt alle Teile für den Zeitpunkt t; T enthält alle Elemente mit data-t.
// dauer 0 = ruhiges Bild ohne Ablauf (Ersatz, solange das Gemälde fehlt).
import { mensch, stell, gang, SITZ, maeander, boden, weich, zwischen, misch } from './figuren.js';
const GRUND = boden() + maeander(), reihe = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const rund = v => +v.toFixed(2);
const wellen = (y, von = -480, bis = 880, h = 5) => { let d = `M${von} ${y}`; for (let x = von; x < bis; x += 24) d += `q6 ${-h} 12 0t12 0`; return d; };
const zeig = (e, v) => e.setAttribute('opacity', rund(v));

// ---------- Kopfkino ----------
const schiff = (() => {
  const L = 78, N = 6, o = u => -12 - 32 * Math.abs(u) ** 3, un = u => 18 - 46 * Math.abs(u) ** 3, m = u => (o(u) + un(u)) / 2;
  const brett = (i, r) => { const a = -1 + 2 * i / N, b = a + 2 / N, [f, g] = r ? [m, un] : [o, m]; let d = ''; for (let k = 0; k <= 6; k++) { const u = a + (b - a) * k / 6; d += `${k ? 'L' : 'M'}${rund(u * L)},${rund(f(u))}`; } for (let k = 6; k >= 0; k--) { const u = a + (b - a) * k / 6; d += `L${rund(u * L)},${rund(g(u))}`; } return d + 'Z'; };
  const TEILE = [
    'M-74,-30C-92,-40 -94,-66 -76,-68C-66,-68 -66,-56 -74,-57C-82,-52 -76,-42 -66,-34Z', 'M74,-34C84,-42 86,-54 82,-64C94,-56 94,-38 72,-26Z',
    'M-3,-12L-3,-92L3,-92L3,-12ZM-42,-84H42V-79H-42Z', 'M-38,-79H38C44,-60 42,-44 36,-32C14,-26 -14,-26 -36,-32C-30,-46 -32,-62 -38,-79Z',
    ...Array.from({ length: 12 }, (_, i) => brett(i % N, i >= N))];
  const FOLGE = [9, 5, 14, 7, 11, 4, 12, 8, 0, 15, 6, 10, 13, 1, 2, 3], A = [104, 112], B = [292, 236], TAKT = .48, FLUG = 1.1;
  return {
    dauer: .6 + 16 * TAKT + FLUG + .8,
    svg: `<path class="linie" d="${wellen(126, -480, 200)}"/><path class="linie" d="${wellen(250, 190, 880)}"/>${maeander()}
      ${TEILE.map((d, i) => `<path data-t="n${i}" class="f neu" d="${d}"/>`).join('')}${TEILE.map((d, i) => `<path data-t="a${i}" class="f" d="${d}"/>`).join('')}`,
    zeichne(T, t, setz) {
      FOLGE.forEach((i, n) => {
        const p = zwischen(t, .6 + n * TAKT, .6 + n * TAKT + FLUG), bogen = Math.sin(p * Math.PI);
        setz('a' + i, `translate(${rund(misch(A[0], B[0], p) + 26 * bogen)} ${rund(misch(A[1], B[1], p) - 34 * bogen)}) rotate(${rund(38 * bogen * (n % 2 ? 1 : -1))})`);
        setz('n' + i, `translate(${A})`); zeig(T['n' + i], zwischen(t, .75 + n * TAKT, 1.15 + n * TAKT));
      });
    },
  };
})();

const ring = {
  dauer: 7,
  svg: `${GRUND}<path class="f" d="M262,250V176H318V96H330V250H318V192H274V250Z"/><path class="r" d="M322,104V240"/>${mensch('k', { kopf: ['bart'], rock: null })}${mensch('h', { kopf: ['bart'] })}
    <g data-t="krone"><path class="f gold" d="M-11,0L-14,-14L-5,-7L0,-17L5,-7L14,-14L11,0Z"/></g><g data-t="blitz"><path class="linie" d="M0,-13V-7M9,-9L5,-5M13,0H7M-9,-9L-5,-5"/><circle class="linie leer" r="3.4"/></g>
    ${reihe(8, i => `<path data-t="s${i}" class="f" d="M-7,0C-7,-4 -2,-4 1,-3C5,-5 9,-3 9,0C9,3 5,4 1,3C-2,4 -7,4 -7,0Z" transform="translate(${112 + i * 18} ${260 + i % 2 * 5})"/>`)}`,
  zeichne(T, t, setz) {
    const weg = zwischen(t, 1.1, 2), klau = zwischen(t, 4.2, 5.4), dreh = zwischen(t, .4, .9);
    stell(T, 'h', { x: 88, k: 10 * dreh, a1: [misch(20, 48, dreh), misch(20, 62, dreh)], a2: [misch(-10, 40, dreh), misch(15, 78, dreh)] }); zeig(T.h, 1 - weg);
    setz('blitz', `translate(131 171) scale(${rund(zwischen(t, .5, .9) * (1 - zwischen(t, 1.5, 2)) + .001)})`);
    for (let i = 0; i < 8; i++) zeig(T['s' + i], zwischen(t, 2.1 + i * .24, 2.3 + i * .24));
    const merkt = zwischen(t, 5, 5.7);
    stell(T, 'k', { x: 296, y: 176, hueft: true, blick: -1, ...SITZ, k: misch(4, -16, merkt), a1: [misch(48, 112, merkt), misch(40, 92, merkt)], a2: [38, 50] });
    const schweb = 2.5 * Math.sin(Math.max(0, t - 5.4) * 2.4) * (t < 7 ? 1 : 1);
    setz('krone', `translate(${rund(misch(294, 226, klau))} ${rund(misch(105, 92, klau) - 22 * Math.sin(klau * Math.PI) + schweb)}) rotate(${rund(-10 * klau)})`);
  },
};

const bahn = (() => {
  const LEUTE = [226, 256, 286, 316, 344];
  // Weiche: +1 oben (fünf), -1 unten (einer). Der Hebel zögert und bleibt in der Mitte stehen.
  const WECHSEL = [[1.7, -1], [2.6, 1], [3.3, -1], [3.9, 1], [4.4, -1], [4.9, 0]];
  const lage = t => { let v = 1; for (const [z, w] of WECHSEL) v = misch(v, w, zwischen(t, z, z + .28)); return v; };
  return {
    dauer: 5.8,
    svg: `<path class="linie" d="M-480 168H150M206 110H880M206 240H880"/>${reihe(32, i => `<path class="skala" d="M${140 - i * 18} 168v7"/>`)}${reihe(36, i => `<path class="skala" d="M${216 + i * 18} 110v7M${216 + i * 18} 240v7"/>`)}
      <g data-t="weiche"><path class="linie dick" d="M0 0H64"/></g><circle class="f" cx="148" cy="168" r="5"/>
      ${LEUTE.map((_, i) => mensch('l' + i)).join('')}${mensch('e')}
      <path class="linie" d="M-480 284H190"/><g data-t="hebel"><path class="linie dick" d="M0 0V-44"/><circle class="f gold" cy="-46" r="6"/></g><path class="f" d="M112,284L118,274H132L138,284Z"/>${mensch('d', { kopf: ['dutt'] })}
      <g data-t="wagen"><path class="f" d="M-88,-10V-52C-88,-60 -82,-64 -74,-64H-6C4,-64 8,-52 10,-34V-10Z"/><path class="f neu" d="M-80,-54H-62V-34H-80ZM-55,-54H-37V-34H-55ZM-30,-54H-12V-34H-30ZM-5,-54C1,-53 3,-44 4,-34H-5Z"/><path class="r" d="M-86,-26H8M-86,-20H9"/><circle class="f" cx="-66" cy="-7" r="8"/><circle class="f" cx="-12" cy="-7" r="8"/><circle class="r" cx="-66" cy="-7" r="3"/><circle class="r" cx="-12" cy="-7" r="3"/><path class="linie" d="M-46,-64L-36,-78H-26"/></g>`,
    zeichne(T, t, setz) {
      const v = lage(t), fahrt = 1 - (1 - Math.min(1, t / 4.6)) ** 2.2;
      setz('wagen', `translate(${rund(-70 + 206 * fahrt)} ${rund(168 + .8 * Math.sin(t * 22) * (t < 4.4))})`);
      setz('weiche', `translate(148 168) rotate(${rund(-v * (v > 0 ? 45 : 50))})`);
      setz('hebel', `translate(125 276) rotate(${rund(-v * 28)})`);
      const hx = 125 - 46 * Math.sin(v * 28 * Math.PI / 180);
      stell(T, 'd', { x: 74, y: 284, s: .6, r: 6, k: -14, a1: [78 + (hx - 125) * .5, 14], a2: [66, 26] });
      LEUTE.forEach((x, i) => stell(T, 'l' + i, { x, y: 110, s: .44, blick: i % 2 ? -1 : 1, r: 16, k: t > 3 + i * .15 ? -20 : 14, a1: [52 + 9 * Math.sin(Math.min(t, 3) * 5 + i), 20], a2: [40, 30], b1: [14, 12], b2: [-10, 8] }));
      stell(T, 'e', { x: 304, y: 240, s: .5, blick: -1, r: 14, k: t > 3.4 ? -20 : 12, a1: [54 + 9 * Math.sin(Math.min(t, 3) * 5), 18], a2: [38, 30], b1: [14, 12], b2: [-10, 8] });
    },
  };
})();

const tank = {
  dauer: 6.6,
  svg: `${GRUND}<path class="f neu" d="M66,74H164V88C152,92 152,98 162,104C190,122 196,170 178,210C170,228 160,240 156,250H74C70,240 60,228 52,210C34,170 40,122 68,104C78,98 78,92 66,88Z"/>
    <path class="linie duenn" d="M46,124C70,129 92,119 115,124S160,129 185,124"/>${mensch('i', { rock: null })}
    <path class="linie duenn" d="M96,144C92,112 108,96 112,74V60M106,142C108,116 120,100 122,74V60"/><path class="f" d="M102,62V46H132V62Z"/>
    ${reihe(6, i => `<circle data-t="b${i}" class="linie duenn leer" r="${2 + i % 3}"/>`)}
    <circle data-t="w0" class="f neu" cx="150" cy="44" r="6"/><circle data-t="w1" class="f neu" cx="172" cy="50" r="10"/>
    <g data-t="wolke"><path class="f neu" d="M-78,34C-104,30 -106,-6 -82,-14C-86,-44 -48,-58 -30,-44C-16,-66 28,-66 38,-44C62,-56 92,-36 82,-10C104,0 98,34 72,36C52,52 -56,52 -78,34Z"/>
      <path class="f" d="M-20,34V16H20V34Z"/>${mensch('s', { kopf: ['kranz'] })}${mensch('p', {})}${mensch('q', {})}</g>`,
  zeichne(T, t, setz) {
    const e = Math.min(t, 6.6), w = p => rund(p + .001);
    stell(T, 'i', { x: 116, y: 186 + 3 * Math.sin(e * 1.4), hueft: true, s: .74, dreh: -14 + 2 * Math.sin(e), k: 16, a1: [40 + 6 * Math.sin(e * 1.4), 18], a2: [-34 - 6 * Math.sin(e * 1.4), 24], b1: [22 + 4 * Math.sin(e * 1.2), 34], b2: [-12, 26] });
    for (let i = 0; i < 6; i++) { const p = (e * .28 + i / 6) % 1; setz('b' + i, `translate(${rund(76 + i * 15 + 4 * Math.sin(p * 9 + i))} ${rund(236 - p * 104)})`); zeig(T['b' + i], Math.min(1, (1 - p) * 4)); }
    setz('w0', `translate(150 44) scale(${w(zwischen(t, .5, .8))}) translate(-150 -44)`); setz('w1', `translate(172 50) scale(${w(zwischen(t, .8, 1.1))}) translate(-172 -50)`);
    setz('wolke', `translate(288 106) scale(${w(zwischen(t, 1, 1.8) * 1.05)})`);
    const jubel = zwischen(t, 2.4, 3), kl = 14 * Math.sin(e * 9) * (t > 2.6 && t < 6.2);
    stell(T, 's', { x: 0, y: 16, s: .46, k: -8 * jubel, a1: [misch(10, 158, jubel), 14], a2: [misch(-8, 200, jubel), -14] });
    stell(T, 'p', { x: -50, y: 34, s: .38, k: -12, a1: [84 + kl, 20], a2: [84 - kl, 20] }); stell(T, 'q', { x: 50, y: 34, s: .38, blick: -1, k: -12, a1: [84 - kl, 20], a2: [84 + kl, 20] });
  },
};

const schleier = (() => {
  const X = [46, 122, 200, 278, 352], ZIEL = [3, 0, 4, 2, 1], falten = reihe(17, i => `<path class="r" d="M${20 + i * 23},4C${14 + i * 23},50 ${28 + i * 23},80 ${20 + i * 23},118"/>`);
  return {
    dauer: 6.2,
    svg: `${GRUND}${mensch('p0', { kopf: ['bart', 'krone'], rock: 'lang' })}${mensch('p1', { kopf: ['dutt'], rock: 'lang' })}${mensch('p2', { kopf: ['helm'] })}${mensch('p3', { kopf: ['bart'] })}${mensch('p4')}
      <g data-t="tuch"><path class="f neu" d="M-480,0H880V122C${reihe(29, i => `${880 - i * 48 - 12},${i % 2 ? 114 : 130} ${880 - i * 48 - 36},${i % 2 ? 114 : 130} ${880 - i * 48 - 48},122 `)}L-480,122Z"/>${falten}</g><path class="linie dick" d="M-480 92H880"/>${reihe(18, i => `<circle class="f" cx="${i * 24 - 4}" cy="92" r="4"/>`)}`,
    zeichne(T, t, setz) {
      const zu = zwischen(t, 1.2, 2.4), tausch = zwischen(t, 2.7, 5.2);
      setz('tuch', `translate(0 94) scale(1 ${rund(.07 + .93 * zu)})`);
      const P = [{ s: .86, a1: [54, 60] }, { s: .84, a1: [20, 40] }, { s: .84, a1: [30, 70] }, { s: .8, r: 22, k: -10, a1: [52, 16] }, { s: .56, a1: [100, 30], k: -14 }];
      P.forEach((p, i) => { const ziel = X[ZIEL[i]], geht = tausch > 0 && tausch < 1, g = geht ? gang(t * 9 + i) : {}; stell(T, 'p' + i, { ...p, x: misch(X[i], ziel, tausch), blick: geht ? Math.sign(ziel - X[i]) || 1 : i < 3 ? 1 : -1, ...(geht ? { b1: g.b1, b2: g.b2 } : {}) }); });
    },
  };
})();

const zimmer = {
  dauer: 7.4,
  svg: `${GRUND}<path class="f neu" d="M92,250V76H308V250Z"/><path class="linie dick" d="M92,250V198M92,172V76H308V172M308,198V250"/><path class="linie dick" d="M80,76L200,40L320,76Z"/>
    ${mensch('d', { rock: null })}<path class="f" d="M196,250V220H226V250H221V226H201V250Z"/><path class="f" d="M134,250V194H128V188H192V194H186V250H180V194H140V250Z"/><g data-t="buch"><path class="f" d="M-19,0L-16,-13C-10,-16 -4,-16 0,-12C4,-16 10,-16 16,-13L19,0C10,-4 4,-3 0,0C-4,-3 -10,-4 -19,0Z"/><path class="r" d="M0,-12V-1M-12,-10H-4M-12,-7H-4M4,-10H12M4,-7H12"/></g>
    ${[0, 1].map(i => `<g data-t="z${i}"><path class="f zettel" d="M-12,-14H12V14H-12Z"/><path class="zeichen" d="${i ? 'M-7,-4H7M0,-9C0,0 -3,6 -8,9M0,-3C2,3 5,7 8,9' : 'M0,-9C0,0 -3,6 -8,9M0,-2C2,3 5,7 8,9'}"/></g>`).join('')}
    ${mensch('l')}${mensch('m', { kopf: ['dutt'] })}`,
  zeichne(T, t, setz) {
    const rein = zwischen(t, .6, 2.1), raus = zwischen(t, 4, 5.5), liest = zwischen(t, 2.2, 2.6) * (1 - zwischen(t, 3.8, 4.2)), ratlos = zwischen(t, 5.6, 6.1), froh = zwischen(t, 5.6, 6);
    setz('z0', `translate(${rund(misch(56, 146, rein))} ${rund(185 - 9 * zwischen(t, 1.6, 2.1))})`); zeig(T.z0, 1 - zwischen(t, 3.4, 3.8));
    setz('z1', `translate(${rund(misch(146, 348, raus))} ${rund(176 + 9 * zwischen(t, 4.2, 4.8))})`); zeig(T.z1, zwischen(t, 3.6, 4));
    setz('buch', `translate(170 188) rotate(${rund(3 * Math.sin(t * 16) * liest)})`);
    stell(T, 'd', { x: 214, y: 217, hueft: true, blick: -1, s: .8, b1: [84, 82], b2: [76, 84], r: misch(10, -4, ratlos), k: misch(14 * liest, -8, ratlos), a1: [misch(62, 40, ratlos), misch(24, 100, ratlos)], a2: [misch(48, -40, ratlos), misch(38, -80, ratlos)] });
    stell(T, 'l', { x: 30, s: .66, a1: [misch(80, 30, rein), 14], a2: [misch(66, 10, rein), 20], k: 4 });
    stell(T, 'm', { x: 372, s: .66, blick: -1, k: -14 * froh, a1: [misch(60, 150, froh), 20], a2: [misch(40, 165, froh), 10] });
  },
};

const mary = {
  dauer: 7,
  svg: `${GRUND}<path class="f neu" d="M26,250V84H262V250Z"/>${reihe(16, i => `<path class="skala matt" d="M${34 + i * 15},86V246"/>`)}<path class="linie dick" d="M26,250V84H262V126"/>
    <path class="f" d="M66,250V200H60V194H128V200H122V250H116V200H72V250Z"/><path class="f" d="M72,194V150H114V194Z"/><path class="f neu" d="M77,155H109V183H77Z"/><path class="skala" d="M82,163H104M82,169H98M82,175H102"/><path class="f" d="M146,250V218H180V250H174V224H152V250Z"/>
    <g data-t="tuer"><path class="f" d="M256,126H268V250H256Z"/></g>${mensch('m', { kopf: ['dutt'] })}
    <path class="f" d="M312,250V198H306V190H362V198H356V250Z"/><path class="r" d="M318,204H350M318,210H350"/>
    <g data-t="tomate"><path class="f" d="M-22,-14C-24,-30 -8,-34 0,-29C8,-34 24,-30 22,-14C20,2 -20,2 -22,-14Z"/><path data-t="rot" class="tomate" d="M-22,-14C-24,-30 -8,-34 0,-29C8,-34 24,-30 22,-14C20,2 -20,2 -22,-14Z"/><path class="f" d="M0,-27C-6,-33 -12,-31 -14,-26C-8,-25 -4,-24 0,-27C4,-23 9,-24 14,-27C10,-33 5,-32 1,-29L3,-38L-1,-38Z"/></g>`,
  zeichne(T, t, setz) {
    const auf = zwischen(t, 1, 2), steht = zwischen(t, 2.1, 2.7), lauf = zwischen(t, 2.7, 4.4), rot = zwischen(t, 4.3, 5.2), geht = t > 2.7 && t < 4.4, staunt = zwischen(t, 4.6, 5.1);
    setz('tuer', `translate(0 ${rund(-122 * auf)})`); zeig(T.tuer, 1 - zwischen(t, 1.7, 2));
    const g = gang(t * 8), blick = t < 2.1 ? -1 : 1;
    const p = geht ? { b1: g.b1, b2: g.b2, a1: g.a1, a2: g.a2 } : { b1: misch(SITZ.b1, [6, 4], steht), b2: misch(SITZ.b2, [-6, 4], steht), a1: misch(misch([54, 30], [8, 12], steht), [66, 62], staunt), a2: misch([40, 40], [-8, 12], steht) };
    stell(T, 'm', { x: misch(163, 236, lauf), blick, k: misch(0, -8, staunt), r: misch(4, 0, steht), ...p });
    setz('tomate', `translate(334 190) scale(${rund(1 + .22 * rot)})`); zeig(T.rot, rot);
  },
};

const teleporter = (() => {
  const N = 90, z = i => { const x = Math.sin(i * 127.1 + 4) * 43758.5; return x - Math.floor(x); };
  const kabine = x => `<path class="f neu" d="M${x - 44},250V128C${x - 44},76 ${x + 44},76 ${x + 44},128V250Z"/><path class="linie dick leer" d="M${x - 44},250V128C${x - 44},76 ${x + 44},76 ${x + 44},128V250"/><path class="f" d="M${x - 10},84L${x - 4},66H${x + 4}L${x + 10},84Z"/><circle class="f gold" cx="${x}" cy="60" r="7"/>`;
  return {
    dauer: 8,
    svg: `${GRUND}<circle class="f neu" cx="356" cy="46" r="7"/><circle class="f neu" cx="384" cy="64" r="4"/><path class="skala" d="M214 250c4 7 20 7 24 0M250 250c2 4 12 4 14 0M376 250c4 6 16 6 20 0"/>${reihe(9, i => `<path class="skala" d="M${130 + i * 17} ${40 + (i * 37) % 60}v5m-2.5 -2.5h5"/>`)}
      ${kabine(82)}${kabine(318)}${mensch('a', { kopf: ['bart'] })}${mensch('b', { kopf: ['bart'] })}${reihe(N, i => `<path data-t="q${i}" class="f punkt" d="M-2.6,-2.6H2.6V2.6H-2.6Z"/>`)}`,
    zeichne(T, t, setz) {
      const weg = zwischen(t, 1, 2.4), da = zwischen(t, 3.4, 4.8), zurueck = zwischen(t, 5.8, 6.4), gruss = zwischen(t, 6.6, 7.1), schau = zwischen(t, 5, 5.4);
      stell(T, 'a', { x: 82, s: .9, k: misch(0, 6, zurueck), a1: misch([10, 14], [60, 70], gruss), a2: [-8, 12] }); zeig(T.a, 1 - weg + zurueck);
      stell(T, 'b', { x: 318, s: .9, blick: t > 6.3 ? -1 : 1, k: misch(0, -6, schau * (t < 6.3)), a1: misch([10, 14], [150, 24], gruss), a2: [-8, 12] }); zeig(T.b, da);
      for (let i = 0; i < N; i++) {
        const h = z(i), y = 112 + h * 134, dx = (z(i + 200) - .5) * (h < .22 ? 22 : 30), s = 1 + h * 1.1 + z(i + 50) * .3, p = zwischen(t, s, s + 2.2), an = p > 0 && p < 1;
        zeig(T['q' + i], an ? Math.min(1, 8 * Math.min(p, 1 - p)) : 0);
        setz('q' + i, `translate(${rund(82 + dx + 236 * p)} ${rund(y - Math.sin(p * Math.PI) * (40 + 50 * z(i + 400)))}) rotate(${rund(p * 180)})`);
      }
    },
  };
})();

// ---------- Ersatz für Gemälde ----------
const still = (svg, stelle = () => {}) => ({ dauer: 0, svg, zeichne: stelle });

const regen = still(`${GRUND}<path class="f" d="M112,92C84,88 88,54 116,56C122,28 164,22 180,42C202,18 252,24 256,52C288,46 304,84 274,92Z"/><path class="r" d="M126,72C140,62 152,66 158,76M196,58C214,50 230,56 236,68"/>
  ${reihe(22, i => `<path class="linie duenn" d="M${64 + (i * 53) % 280},${108 + (i * 31) % 116}l-5,16"/>`)}${mensch('a')}${mensch('b', { rock: 'lang' })}`, T => {
  stell(T, 'a', { x: 112, k: -22, r: -6, a1: [152, 12], a2: [214, -12], b1: [34, 58], b2: [-8, 4] });
  stell(T, 'b', { x: 288, r: 30, k: 22, a1: [96, 88], a2: [104, 80], b1: [18, 26], b2: [2, 20] });
});

const bett = { dauer: 8,
  svg: `${GRUND}<path class="f" d="M34,250V120H44V206H356V160H366V250H356V222H44V250Z"/><circle class="f" cx="39" cy="116" r="7"/><circle class="f" cx="361" cy="156" r="7"/><path class="f neu" d="M46,206V190C90,184 300,184 354,190V206Z"/>
  <path class="f" d="M60,196C58,172 84,166 96,150C112,118 146,112 164,132C178,96 226,92 244,128C262,112 296,122 304,152C314,168 322,176 322,198C240,206 130,206 60,196Z"/><path class="r" d="M98,152C116,150 122,168 142,170M166,134C162,156 178,168 200,168M244,130C232,146 238,160 252,170M302,154C286,156 276,172 280,190M84,186C120,178 150,190 188,184"/>
  <path class="f" d="M318,190C330,188 334,178 334,164C334,158 344,156 345,164C347,178 346,194 334,199Z"/><path class="r" d="M336,163V169M340,162V168"/><g transform="translate(39 122) rotate(-14)"><path class="f gold" d="M-20,6C-26,-4 -20,-16 -8,-18C6,-22 22,-14 20,2C18,14 8,20 -4,18L-2,11C8,12 13,6 12,0C10,-10 -4,-12 -10,-6C-14,-2 -13,4 -10,8Z"/></g>
  <g data-t="ameisen">${reihe(7, i => `<g transform="translate(${-i * 26} 246)"><circle class="f" r="2.6"/><circle class="f" cx="5" cy="-1" r="2.2"/><ellipse class="f" cx="-6" cy="-.5" rx="4" ry="2.8"/><path class="skala" d="M-2,1L-5,5M1,1V5M4,1L7,5M6,-2L10,-6"/>${i % 2 ? '' : '<path class="f gold" d="M-6,-6C-4,-11 6,-11 8,-6Z"/>'}</g>`)}</g>`,
  zeichne(T, t, setz) { setz('ameisen', `translate(${rund(-10 + 300 * Math.min(1, t / 8))} ${rund(.7 * Math.sin(t * 18) * (t < 8 ? 1 : 0))})`); } };

const fels = still(`${GRUND}<path class="f" d="M92,250V228H116V206H140V184H164V162H188V140H212V118H236C262,112 290,124 306,152C326,176 334,214 330,250Z"/><path class="r" d="M240,132C262,140 280,156 288,180M226,178C244,190 256,206 260,232M300,200L310,224M196,206L206,232"/>
  <path class="linie duenn" d="M360 72a16 16 0 1 0 .1 0M360 44v14M360 118v-14M330 88h-8M398 88h-8"/>${mensch('w')}`, T => stell(T, 'w', { x: 168, y: 184, s: .8, r: 14, k: -14, a1: [58, 30], a2: [-26, 34], b1: [58, 62], b2: [-10, 6] }));

const brot = still(`${GRUND}${[30, 330].map(x => `<path class="f" d="M${x - 8},250V240H${x + 48}V250ZM${x},240V62H${x + 40}V240ZM${x - 12},62C${x - 12},46 ${x + 52},46 ${x + 52},62Z"/><path class="r" d="M${x + 10},70V234M${x + 20},70V234M${x + 30},70V234"/>`).join('')}<path class="f" d="M-20,46H420V28H-20Z"/><path class="r" d="M0,37H400"/>
  <path class="f" d="M206,250V196C206,168 304,168 304,196V250Z"/><path class="r" d="M206,204H304M222,180V250M288,180V250"/><path class="f gold" d="M246,198H264V216H246Z"/>
  ${mensch('m', { kopf: ['bart'], rock: null })}<path class="f neu" d="M164,240C164,228 196,228 196,240V249H164Z"/><path class="skala" d="M172,234l4,6M180,232l4,6"/>`, T =>
  stell(T, 'm', { x: 98, y: 243, hueft: true, r: 10, k: 12, a1: [60, 34], a2: [46, 30], b1: [128, 74], b2: [116, 66] }));

const schatten = still(`${GRUND}<g class="wand">${mensch('s', { rock: null })}</g>${mensch('m', { kopf: ['bart'], rock: null })}<path class="f" d="M86,250V210H122V250H116V216H92V250Z"/><path class="f" d="M146,250V194H138V187H226V194H218V250H211V194H153V250Z"/>
  <path class="f neu" d="M152,176H184C184,190 152,190 152,176Z"/><path class="f" d="M202,187V164H209V187Z"/><path class="flamme" d="M205.500,162C199,155 203,150 206,143C210,150 212,155 205.500,162Z"/>`, T => {
  stell(T, 'm', { x: 104, y: 206, hueft: true, ...SITZ, r: 8, k: 8, a1: [58, 44], a2: [44, 26] });
  stell(T, 's', { x: 306, y: 168, hueft: true, s: 1.45, blick: -1, r: 30, k: 28, a1: [150, 78], a2: [134, 88], b1: [58, 88], b2: [40, 84] });
});

const sockel = still(`${GRUND}<path class="f" d="M216,250V236H326V250ZM228,236V118H314V236ZM218,118V106H324V118Z"/><path class="r" d="M228,130H314M228,224H314M262,130L252,154L268,172L258,196"/>
  ${mensch('k', { kopf: ['bart', 'krone'] })}${mensch('a')}${mensch('b', { kopf: ['dutt'], rock: 'lang' })}${mensch('c')}<path class="linie duenn" d="M314,150C330,152 336,160 340,170"/><g transform="translate(342 170) rotate(14)"><path class="f neu" d="M0,-6L12,8V44H-12V8Z"/><circle class="linie duenn leer" cy="5" r="3"/><path class="skala" d="M-6,20H6M-6,27H6M-6,34H2"/></g>`, T => {
  stell(T, 'k', { x: 270, y: 106, s: .56, blick: -1, k: -6, a1: [152, 10], a2: [-24, -50] });
  stell(T, 'a', { x: 62, s: .74, k: -24, a1: [128, 14], a2: [146, 10] }); stell(T, 'b', { x: 118, s: .7, k: -26, a1: [104, 40], a2: [96, 46] }); stell(T, 'c', { x: 168, s: .78, k: -26, a1: [142, 10], a2: [116, 20] });
});

const fluss = { dauer: 9,
  svg: `<path class="f" d="M-480,214H88C104,216 108,232 120,240V330H-480Z"/><path class="r" d="M-20,226H92M-20,234H102"/>${mensch('m', { kopf: ['bart'] })}<path class="wasser" d="M112,236H880V340H112Z"/>${[238, 256, 274, 292, 310].map((y, i) => `<path data-t="w${i}" class="linie" d="${wellen(y, -200 + i * 7, 1200, 6)}"/>`).join('')}<path class="f" d="M-480,214H88C104,216 108,232 120,240V340H-480Z"/>
  <path class="f neu" d="M300,262C304,246 334,244 342,262C330,268 312,268 300,262Z"/><g data-t="blatt"><path class="f gold" d="M-12,0C-4,-9 8,-8 14,0C6,6 -6,6 -12,0Z"/><path class="skala" d="M-12,0H10"/></g>`,
  zeichne(T, t, setz) {
    const e = Math.min(t, 9); stell(T, 'm', { x: 84, y: 163, hueft: true, k: 16, r: 14, a1: [52, 20], a2: [-46, 10], b1: [33, 4], b2: [52, 97] });
    for (let i = 0; i < 5; i++) setz('w' + i, `translate(${rund(-(24 - 3 * i) * e % 24 * 1)} 0)`);
    setz('blatt', `translate(${rund(370 - 210 * e / 9)} ${rund(280 + 2.5 * Math.sin(e * 3))}) rotate(${rund(8 * Math.sin(e * 2))})`);
  } };

const amphore = still(`${GRUND}<path class="f" d="M166,52H234V64C222,70 220,84 222,98C262,112 280,150 270,190C262,220 236,236 224,240V250H176V240C164,236 138,220 130,190C120,150 138,112 178,98C180,84 178,70 166,64Z"/>
  <path class="linie dick leer" d="M176,76C146,70 134,96 146,122M224,76C254,70 266,96 254,122"/><path class="r" d="M136,140H264M134,148H266M150,226H250"/>
  <path class="riss" d="M206,98L194,122L212,142L188,168L206,190L190,216L198,240M212,142L240,156L268,150M188,168L158,176L132,192"/>
  ${[[203, 132, 20], [200, 155, -40], [197, 180, 35], [198, 203, -30], [240, 156, 80], [160, 176, -70]].map(([x, y, w]) => `<g transform="translate(${x} ${y}) rotate(${w})"><path class="f gold" d="M-13,-4H13V4H-13Z"/><path class="skala" d="M-9,0h.1M9,0h.1"/></g>`).join('')}
  <path class="f" d="M306,250L312,232L334,238L340,250Z"/>`);

// Steht für eigene Zettel ohne Foto und für Fotos, die nicht mehr da sind.
const zettel = still(`${GRUND}<path class="f neu" d="M112,34H246L272,60V238H112Z"/><path class="linie duenn leer" d="M246,34V60H272"/><path class="linie duenn leer" d="${[84, 106, 128, 150].map((y, i) => `M134,${y}q8,-7 16,0t16,0t16,0t16,0${i < 3 ? 't16,0t16,0' : ''}`).join('')}"/>
  <path class="f" d="M204,170C224,120 262,76 330,48C326,92 298,136 232,158L208,176Z"/><path class="r" d="M212,166C244,126 276,94 318,60M244,142l4,-22M262,122l6,-24M250,148l26,-6M272,128l28,-10"/><path class="linie dick" d="M196,184L208,170"/>`);

export const SZENEN = {
  zettel,
  'kopf-01': schiff, 'kopf-02': ring, 'kopf-03': bahn, 'kopf-04': tank, 'kopf-05': schleier, 'kopf-06': zimmer, 'kopf-07': mary, 'kopf-08': teleporter,
  'stoa-02': regen, 'stoa-03': bett, 'stoa-05': fels, 'stoa-07': brot, 'stoa-08': schatten, 'zitat-01': sockel, 'zitat-06': fluss, 'zitat-08': amphore,
};

/** Setzt eine Szene in ein Element und gibt die Steuerung zurück. Bei „Bewegung reduzieren“ steht sofort das Schlussbild. */
export function spiele(ziel, id) {
  const szene = SZENEN[id], svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 400 330'); svg.setAttribute('class', 'szene'); svg.setAttribute('aria-hidden', 'true'); svg.innerHTML = szene.svg; ziel.replaceChildren(svg);
  const T = Object.fromEntries([...svg.querySelectorAll('[data-t]')].map(e => [e.dataset.t, e]));
  const setz = (n, v) => T[n].setAttribute('transform', v), ruhig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf = 0, beginn = 0, stand = 0, laeuft = false;
  const zeichne = t => { stand = t; szene.zeichne(T, t, setz); };
  const takt = jetzt => { zeichne(Math.min((jetzt - beginn) / 1000, szene.dauer)); if (laeuft && stand < szene.dauer) raf = requestAnimationFrame(takt); else laeuft = false; };
  const lauf = ab => { cancelAnimationFrame(raf); if (ruhig() || !szene.dauer) return zeichne(szene.dauer); laeuft = true; beginn = performance.now() - ab * 1000; raf = requestAnimationFrame(takt); };
  zeichne(ruhig() ? szene.dauer : 0);
  return { zeichne, dauer: szene.dauer, start: () => lauf(0), weiter() { if (!laeuft && stand < szene.dauer) lauf(stand); }, halt() { laeuft = false; cancelAnimationFrame(raf); } };
}
