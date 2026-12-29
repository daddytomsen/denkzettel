// Verbindung zum Offline-Teil (sw.js): meldet den Ladestand und neue Ausgaben.
export const stand = { moeglich: false, bereit: false, fertig: 0, gesamt: 0, version: '' };

/** geaendert: Ladestand hat sich geändert. neueAusgabe(laden): neue Version liegt bereit, laden() wechselt zu ihr. */
export async function starte({ geaendert, neueAusgabe }) {
  const sw = navigator.serviceWorker;
  if (!sw || location.protocol !== 'https:' && !new URLSearchParams(location.search).has('offline')) return;   // beim Entwickeln stört der Zwischenspeicher
  stand.moeglich = true; let gewollt = false;
  sw.addEventListener('message', e => { if (e.data?.art === 'stand') { Object.assign(stand, e.data); geaendert(); } });
  sw.addEventListener('controllerchange', () => { if (gewollt) location.reload(); });
  try {
    const reg = await sw.register('sw.js');
    const melde = () => { const w = reg.waiting; if (w && sw.controller) neueAusgabe(() => { gewollt = true; w.postMessage({ art: 'sofort' }); }); };
    melde();
    reg.addEventListener('updatefound', () => { const n = reg.installing; n?.addEventListener('statechange', () => { if (n.state === 'installed') melde(); }); });
    (await sw.ready).active.postMessage({ art: 'laden' });
    let zuletzt = Date.now();
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - zuletzt > 36e5) { zuletzt = Date.now(); reg.update().catch(() => {}); if (!stand.bereit) reg.active?.postMessage({ art: 'laden' }); } });
  } catch { stand.moeglich = false; geaendert(); }
}
