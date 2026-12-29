// Läuft vor dem ersten Bild: stellt Hell/Dunkel und Schriftgröße ein, damit nichts aufblitzt.
try {
  const a = JSON.parse(localStorage.getItem('denkzettel:ansicht')) || {};
  if (a.farbe === 'hell' || a.farbe === 'dunkel') document.querySelector('meta[name="color-scheme"]').content = a.farbe === 'hell' ? 'light' : 'dark';
  if (a.schrift) document.documentElement.dataset.schrift = a.schrift;
} catch { /* gesperrter Speicher: dann gilt die Einstellung des Geräts */ }
