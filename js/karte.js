// Baut die Texte einer Karte als HTML. Inhalte stammen aus content/, Eingaben des Nutzers kommen hier nie hinein.
export const TYP = { gedanke: 'Gedanke', experiment: 'Gedankenexperiment', paradox: 'Paradox', zoff: 'Zoff', anekdote: 'Anekdote', zitatcheck: 'Zitat-Check' };
export const ZEICHEN = {
  nochmal: '<svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 107-7H7M10 2L7 5l3 3"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg>',
  los: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>',
};
const absaetze = a => a.map(p => `<p>${p}</p>`).join('');
const fremd = (url, text) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`;
const wahlListe = k => `<ul class="wahl${k.typ === 'zitatcheck' ? ' zwei' : ''}">${k.wahl.map((w, n) => `<li><button type="button" data-wahl="${n}">${w.antwort}</button></li>`).join('')}</ul>`;

/** Textfeld der Vorderseite. zustand: 'text' | 'wahl' | 'ergebnis', wahl: Nummer der Antwort oder null. */
export function vorderseite(k, { zustand = 'text', wahl = null, frueher = '' } = {}) {
  const leute = (k.personen ?? [k.person]).map(p => `<b>${p.name}</b>${k.typ === 'zitatcheck' && zustand !== 'ergebnis' ? '?' : ''}, ${p.leben}`).join('<br>');
  if (zustand === 'wahl') return `<p class="text kurz">Was sagst du?</p>${wahlListe(k)}<button type="button" class="neu" data-zurueck>Karte noch einmal lesen</button>`;
  if (zustand === 'ergebnis') {
    const w = wahl === null ? null : k.wahl[wahl], echt = k.wahl.find(x => x.richtig);
    return `${echt ? `<p class="urteil" tabindex="-1">${echt.antwort}.</p>` : ''}${w ? `<p class="du"><b>Du sagst:</b> ${w.antwort}</p><p class="haken"${echt ? '' : ' tabindex="-1"'}>${w.haken}</p>` : ''}
      ${k.aufloesung ? `<p class="haken">${k.aufloesung}</p>` : ''}${frueher ? `<p class="frueher">${frueher}</p>` : ''}<button type="button" class="neu" data-zurueck>${echt ? 'Noch einmal zum Zitat' : 'Karte noch einmal lesen'}</button>`;
  }
  return `<p class="text">${k.text}</p><p class="person">${leute}</p>${k.typ === 'zitatcheck' ? wahlListe(k) : ''}`;
}

export function tief(k, karten, pfad) {
  const { werk, stelle } = k.quelle, b = k.bild;
  return `<div class="tief"><p class="klein pfadname">${pfad.titel}</p><h2>${k.titel}</h2>${absaetze(k.tiefer)}
    <h3>Einwand</h3><p class="einwand">${k.einwand}</p>
    <h3>Zum Mitnehmen</h3><p class="mitnehmen">${k.frage}</p>
    <h3><label for="notiz">Meine Notiz</label></h3><textarea id="notiz" rows="3" placeholder="Bleibt nur auf diesem Gerät"></textarea>
    <h3>Verwandt</h3><ul class="verwandt">${k.verwandt.map(id => `<li><button type="button" data-karte="${id}" data-pfad="${karten.get(id).pfad}">${karten.get(id).titel}</button></li>`).join('')}</ul>
    <h3>Quelle</h3><p class="klein">${werk}${stelle ? `, ${stelle}` : ''}<br>${k.pruefstatus === 'geprueft' ? `<b>Geprüft</b>, ${fremd(k.pruefquelle, 'nachgeschlagen hier')}` : `<b>Noch offen</b>, Stelle nicht nachgeschlagen${k.pruefquelle ? `. ${fremd(k.pruefquelle, 'Hintergrund')}` : ''}`}</p>
    <p class="klein">Bild: ${b.link ? fremd(b.link, b.herkunft) : b.herkunft}</p></div>`;
}

export const erstDu = k => `<div class="tief erst"><h2>Erst du, dann ich.</h2><p>${k.typ === 'zitatcheck' ? 'Echt oder untergeschoben? Tipp links, dann steht hier die ganze Geschichte.' : 'Entscheide dich links, dann steht hier, was dahintersteckt.'}</p></div>`;

export function ende({ frage, titel, id, alte, neu, uebrig, gesamt }) {
  return `<div class="ende-inhalt"><h1>Das war’s für heute.</h1>
    ${alte ? `<p class="hinweis">${neu ? `${alte === 1 ? 'Eine Karte kanntest' : `${alte} Karten kanntest`} du schon, so viele neue sind nicht mehr da.` : `Du hast alle ${gesamt} Karten gelesen. Deshalb mische ich ältere neu.`}</p>` : ''}
    <p class="offen">Eine Frage bleibt offen:</p><p class="tagesfrage">${frage}</p><p class="klein">aus <button type="button" class="neu" data-hin="${id}">${titel}</button></p>
    ${uebrig ? `<p class="nachschlag"><button type="button" class="neu" data-nachschlag>Nachschlag: ${uebrig === 1 ? 'eine weitere Karte' : `${uebrig} weitere Karten`}</button></p>` : '<p class="klein nachschlag">Mehr Karten gibt es heute nicht. Morgen geht es weiter.</p>'}</div>`;
}
