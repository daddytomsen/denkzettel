// HTML für die Listen-Bereiche: Pfade, Stapel, Suche, Einstellungen, Meine Bilder, Zettel schreiben.
import { h, TYP } from './karte.js';
const zahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const worte = k => [k.text, ...k.tiefer, k.einwand, k.frage, k.aufloesung ?? ''].join(' ').split(/\s+/).length;
export const lesezeit = karten => Math.max(1, Math.round(karten.reduce((s, k) => s + worte(k), 0) / 200));   // 200 Wörter je Minute
const zurueck = wohin => `<button type="button" class="neu rueck" data-rueck>Zurück zu ${wohin}</button>`;

/** Eine Zeile je Karte. zusatz(k): kleiner Text darunter. */
export const zeilen = (karten, zusatz = () => '') => `<ul class="zeilen">${karten.map(k => { const z = zusatz(k); return `<li><button type="button" data-karte="${h(k.id)}" data-pfad="${k.pfad}"><span class="typ">${TYP[k.typ]}</span><span class="t">${h(k.titel)}</span>${z ? `<span class="klein">${h(z)}</span>` : ''}</button></li>`; }).join('')}</ul>`;

export const pfadListe = pfade => `<h1 tabindex="-1">Pfade</h1><ul class="pfade">${pfade.map(({ pfad, karten, gelesen }) => {
  const n = gelesen.filter(Boolean).length;
  return `<li><button type="button" data-oeffne-pfad="${pfad.id}" data-pfad="${pfad.id}"><span class="t">${h(pfad.titel)}</span><span class="versprechen">${h(pfad.versprechen)}</span>
    <span class="marken" aria-hidden="true">${gelesen.map(g => `<i${g ? ' class="voll"' : ''}></i>`).join('')}</span><span class="klein">${n === karten.length ? `Alle ${n} gelesen` : `${n} von ${karten.length} gelesen`}, ${lesezeit(karten)} Minuten mit „Tiefer“</span></button></li>`;
}).join('')}</ul>`;

export const stapelListe = ({ faellig, inHeute, naechste, gemerkt, stapel, zettel, fotos }) => `<h1 tabindex="-1">Stapel</h1>
  <div class="wieder">${faellig ? `<p>${faellig === 1 ? 'Eine Karte ist' : `${faellig} Karten sind`} zur Wiederholung dran.</p><button type="button" class="haupt" data-wiederholen>Wiederholen</button>` : `<p>${inHeute ? `${inHeute === 1 ? 'Eine Wiederholung steckt' : `${inHeute} Wiederholungen stecken`} in deiner heutigen Ausgabe.` : naechste ? `Nichts zu wiederholen. Die nächste Karte kommt ${naechste} zurück.` : gemerkt ? 'Nichts zu wiederholen.' : 'Karten mit Lesezeichen kommen nach 1, 3, 7, 21 und 60 Tagen als Frage zurück.'}</p>`}</div>
  <ul class="faecher"><li><button type="button" data-liste="gemerkt"><b>Gemerkt</b><span>${gemerkt}</span></button></li><li><button type="button" data-liste="zettel"><b>Eigene Zettel</b><span>${zettel}</span></button></li>${fotos === null ? '' : `<li><button type="button" data-bilder><b>Meine Bilder</b><span>${fotos}</span></button></li>`}</ul>
  <h2>Meine Stapel</h2>${stapel.length ? `<ul class="faecher">${stapel.map(s => `<li><button type="button" data-haufen="${h(s.id)}"><b>${h(s.name)}</b><span>${s.zahl}</span></button></li>`).join('')}</ul>` : '<p class="klein">Noch keiner. Karten legst du unter „Tiefer“ in einen Stapel.</p>'}
  <p class="taten"><button type="button" class="neu" data-stapel-anlegen>Neuer Stapel</button> <button type="button" class="neu" data-zettel-neu>Zettel schreiben</button></p>`;

export const unterliste = ({ titel, karten, zusatz, leer, taten = '' }) => `${zurueck('Stapel')}<h1 tabindex="-1">${h(titel)}</h1>${karten.length ? zeilen(karten, zusatz) : `<p>${leer}</p>`}${taten ? `<p class="taten">${taten}</p>` : ''}`;

const EPOCHE = { antike: 'Antike', mittelalter: 'Mittelalter', neuzeit: 'Neuzeit', moderne: 'Moderne', gegenwart: 'Gegenwart' };
const auswahl = (name, alle, werte, jetzt) => `<select name="${name}" aria-label="Nach ${alle} filtern"><option value="">${alle}</option>${werte.map(([w, t]) => `<option value="${h(w)}"${w === jetzt ? ' selected' : ''}>${h(t)}</option>`).join('')}</select>`;
export const suchSeite = ({ such, typen, epochen, personen }) => `<h1 tabindex="-1">Suche</h1><form class="suchfeld" role="search"><input type="search" name="frage" value="${h(such.frage)}" placeholder="Titel, Person, Stichwort, Notiz" aria-label="Suchen" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search">
  <div class="filter">${auswahl('typ', 'Art', typen.map(t => [t, TYP[t]]), such.typ)}${auswahl('epoche', 'Zeit', epochen.map(e => [e, EPOCHE[e] ?? e]), such.epoche)}${auswahl('person', 'Person', personen.map(p => [p, p]), such.person)}</div></form><div id="treffer"></div>`;
export const treffer = funde => funde.length ? `<p class="klein" role="status">${zahl(funde.length, 'Karte', 'Karten')}</p>${zeilen(funde.map(f => f.karte), k => funde.find(f => f.karte === k).notiz ? 'steht in deiner Notiz' : k.person?.name ?? '')}` : '<p role="status">Nichts gefunden. Probier ein kürzeres Wort oder nimm einen Filter weg.</p>';
export const stichworte = liste => `<h2>Zum Stöbern</h2><ul class="stichworte">${liste.map(s => `<li><button type="button" data-stichwort="${h(s)}">${h(s)}</button></li>`).join('')}</ul>`;

const gruppe = (name, titel, werte, jetzt, hilfe = '') => `<fieldset><legend>${titel}</legend><div class="schalter">${werte.map(([w, t]) => `<label><input type="radio" name="${name}" value="${w}"${String(jetzt) === String(w) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>${hilfe ? `<p class="klein">${hilfe}</p>` : ''}</fieldset>`;
export const einstellungen = ({ e, fotos, fotoGroesse, offline, lose }) => `<div class="einst"><h2>Einstellungen</h2>
  ${lose ? '<p class="hinweis-kasten"><b>Leg die App auf den Home-Bildschirm.</b> Im Safari-Fenster darf das iPhone deine Notizen löschen, wenn du die Seite sieben Tage nicht besuchst.</p>' : ''}
  ${gruppe('farbe', 'Darstellung', [['auto', 'Automatisch'], ['hell', 'Hell'], ['dunkel', 'Dunkel']], e.farbe)}
  ${gruppe('schrift', 'Schriftgröße', [['normal', 'Normal'], ['gross', 'Groß'], ['riesig', 'Sehr groß']], e.schrift)}
  ${gruppe('anzahl', 'Karten pro Tag', [[3, '3'], [5, '5'], [7, '7'], [10, '10']], e.anzahl, 'Gilt ab der nächsten Ausgabe. Die heutige bleibt, wie sie ist.')}
  ${fotos === null ? '' : `<fieldset><legend>Meine Bilder</legend><button type="button" class="neu" data-bilder>${fotos ? `${zahl(fotos, 'Foto', 'Fotos')} ansehen oder ergänzen` : 'Fotos hinzufügen'}</button>
    <label class="kreuz"><input type="checkbox" name="fotokarte"${e.fotokarte ? ' checked' : ''}><span>Jeden Tag eine Karte mit einem Foto von mir</span></label></fieldset>`}
  <fieldset><legend>Sicherung</legend><p class="klein">Eine Datei mit allem, was dir gehört. Damit kommt dein Stand auch auf ein anderes Gerät.</p>
    ${fotos ? `<label class="kreuz"><input type="checkbox" name="mitfotos" checked><span>Mit Fotos, zusammen etwa ${fotoGroesse}</span></label>` : ''}
    <p class="taten"><button type="button" class="haupt" data-sichern>Sicherung erstellen</button> <button type="button" class="neu" data-einspielen>Sicherung einspielen</button></p><p id="sicher-stand" role="status"></p></fieldset>
  <fieldset><legend>Ohne Netz</legend><p id="offline-stand" class="klein">${offline}</p></fieldset>
  <fieldset><legend>Neu anfangen</legend><button type="button" class="neu" data-alles-weg>Alles zurücksetzen</button></fieldset></div>`;
export const offlineText = s => !s.moeglich ? 'In diesem Fenster nicht verfügbar.' : s.bereit ? `Offline bereit. Alle Karten und Bilder liegen auf diesem Gerät. Ausgabe ${s.version}.` : s.fehler ? 'Noch nicht vollständig. Öffne die App mit Netz noch einmal.' : s.gesamt ? `Bild ${s.fertig} von ${s.gesamt} geladen.` : 'Wird vorbereitet.';

export const bilderSeite = ({ fotos, waehlen }) => `<div class="einst"><h2>${waehlen ? 'Foto aussuchen' : 'Meine Bilder'}</h2><p class="klein">${waehlen && fotos.length ? 'Tipp auf ein Foto.' : 'Die Fotos liegen verkleinert nur auf diesem Gerät, ohne Ort und Aufnahmedaten. Deine Originale bleiben unberührt.'}</p>
  <p class="taten"><button type="button" class="haupt" data-foto-neu>Fotos hinzufügen</button></p><p id="foto-stand" role="status"></p>
  ${fotos.length ? `<ul class="galerie">${fotos.map((f, i) => `<li><button type="button" data-foto="${h(f.id)}" aria-label="Foto ${i + 1} ${waehlen ? 'nehmen' : 'ansehen'}"><img src="${f.url}" alt="" loading="lazy"></button></li>`).join('')}</ul>${waehlen ? '' : `<p class="taten"><button type="button" class="neu" data-fotos-weg>${fotos.length === 1 ? 'Foto löschen' : `Alle ${fotos.length} Fotos löschen`}</button></p>`}` : ''}</div>`;

export const zettelForm = ({ z, fotos, gemerkt, neu }) => `<form class="einst zettel-form"><h2>${neu ? 'Zettel schreiben' : 'Zettel bearbeiten'}</h2>
  <label class="feld"><span>Titel</span><input type="text" name="titel" maxlength="120" value="${h(z.titel)}" autocomplete="off"></label>
  <label class="feld"><span>Text</span><textarea name="text" rows="7">${h(z.text)}</textarea></label>
  <label class="feld"><span>Quelle, wenn du eine hast</span><input type="text" name="quelle" maxlength="200" value="${h(z.quelle)}" autocomplete="off"></label>
  <label class="kreuz"><input type="checkbox" name="merken"${gemerkt ? ' checked' : ''}><span>Kommt als Frage zurück</span></label>
  ${fotos ? `<p class="taten"><button type="button" class="neu" data-zettel-bild>${z.bild ? 'Anderes Foto nehmen' : 'Foto dazu'}</button>${z.bild ? ' <button type="button" class="neu" data-zettel-ohne>Foto weglassen</button>' : ''}</p>` : ''}
  <p class="taten"><button type="submit" class="haupt">Fertig</button> <button type="button" class="neu" data-zettel-weg>${neu ? 'Verwerfen' : 'Löschen'}</button></p></form>`;
