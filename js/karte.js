// Baut die Texte einer Karte als HTML. Alles läuft durch h(), denn eigene Zettel und Stapelnamen kommen aus der Tastatur.
export const h = t => String(t ?? '').replace(/[&<>"']/g, z => `&#${z.charCodeAt(0)};`);
export const TYP = { gedanke: 'Gedanke', experiment: 'Gedankenexperiment', paradox: 'Paradox', zoff: 'Zoff', anekdote: 'Anekdote', zitatcheck: 'Zitat-Check', zettel: 'Eigener Zettel', foto: 'Dein Foto' };
export const ZEICHEN = {
  nochmal: '<svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 107-7H7M10 2L7 5l3 3"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg>',
  los: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>',
};
const absaetze = a => a.map(p => `<p>${h(p)}</p>`).join('');
const fremd = (url, text) => `<a href="${h(url)}" target="_blank" rel="noopener noreferrer">${h(text)}</a>`;
const wahlListe = k => `<ul class="wahl${k.typ === 'zitatcheck' ? ' zwei' : ''}">${k.wahl.map((w, n) => `<li><button type="button" data-wahl="${n}">${h(w.antwort)}</button></li>`).join('')}</ul>`;

/**
 * Textfeld der Vorderseite. zustand: 'text' | 'wahl' | 'ergebnis', bei Wiederholungen 'frage' | 'auf' | 'erledigt'.
 * wahl: Nummer der Antwort oder null, damals: frühere Antwort als Text, sass/weg/wieder: Zeitangaben zur Wiederholung.
 */
export function vorderseite(k, { zustand = 'text', wahl = null, frueher = '', damals = '', sass = '', weg = '', wieder = '' } = {}) {
  if (k.typ === 'foto') return `<p class="text">${h(k.text)}</p>${k.nach ? `<p class="person">Angeregt von <b>${h(k.nach)}</b></p>` : ''}`;
  const leute = (k.personen ?? (k.person ? [k.person] : [])).map(p => `<b>${h(p.name)}</b>${k.typ === 'zitatcheck' && ['text', 'wahl'].includes(zustand) ? '?' : ''}, ${h(p.leben)}`).join('<br>');
  const person = leute ? `<p class="person">${leute}</p>` : k.typ === 'zettel' && k.quelle.werk ? `<p class="person">${h(k.quelle.werk)}</p>` : '';
  if (zustand === 'frage') return `<p class="person oben">Weißt du noch, worum es ging?</p><p class="mitnehmen">${h(k.frage)}</p>`;
  if (zustand === 'auf' || zustand === 'erledigt') return `<p class="text" tabindex="-1">${h(k.aufloesung ?? k.text)}</p>${damals ? `<p class="du damals"><b>Deine Antwort damals:</b> ${h(damals)}</p>` : person}
    ${zustand === 'erledigt' ? `<p class="frueher">${h(wieder)}</p>` : `<ul class="wahl zwei gleich"><li><button type="button" data-sass="1">Saß<small>${h(sass)}</small></button></li><li><button type="button" data-sass="0">Weg<small>${h(weg)}</small></button></li></ul>`}`;
  if (zustand === 'wahl') return `<p class="text kurz">Was sagst du?</p>${wahlListe(k)}<button type="button" class="neu" data-zurueck>Karte noch einmal lesen</button>`;
  if (zustand === 'ergebnis') {
    const w = wahl === null ? null : k.wahl[wahl], echt = k.wahl.find(x => x.richtig);
    return `${echt ? `<p class="urteil" tabindex="-1">${h(echt.antwort)}.</p>` : ''}${w ? `<p class="du"><b>Du sagst:</b> ${h(w.antwort)}</p><p class="haken"${echt ? '' : ' tabindex="-1"'}>${h(w.haken)}</p>` : ''}
      ${k.aufloesung ? `<p class="haken">${h(k.aufloesung)}</p>` : ''}${frueher ? `<p class="frueher">${h(frueher)}</p>` : ''}<button type="button" class="neu" data-zurueck>${echt ? 'Noch einmal zum Zitat' : 'Karte noch einmal lesen'}</button>`;
  }
  return `<p class="text">${h(k.text)}</p>${person}${k.typ === 'zitatcheck' ? wahlListe(k) : ''}`;
}

const stapelWahl = (k, stapel) => `<h3>Stapel</h3>${stapel.length ? `<ul class="ankreuzen">${stapel.map(s => `<li><label><input type="checkbox" data-stapel="${h(s.id)}"${s.karten.includes(k.id) ? ' checked' : ''}><span>${h(s.name)}</span></label></li>`).join('')}</ul>` : ''}<button type="button" class="neu" data-neuer-stapel>Neuer Stapel mit dieser Karte</button>`;

/** Inhalt von „Tiefer“. stapel: eigene Stapel, eigenesBild: die Karte zeigt gerade ein eigenes Foto, fotos: Fotospeicher vorhanden. */
export function tief(k, karten, pfad, { stapel = [], eigenesBild = false, fotos = false } = {}) {
  if (k.typ === 'zettel') return `<div class="tief"><p class="klein pfadname">Eigener Zettel</p><h2>${h(k.titel)}</h2>${k.quelle.werk ? `<p class="klein">Quelle: ${h(k.quelle.werk)}</p>` : ''}
    <button type="button" class="haupt" data-bearbeiten="${h(k.id)}">Bearbeiten</button>${stapelWahl(k, stapel)}</div>`;
  const { werk, stelle } = k.quelle, b = k.bild;
  return `<div class="tief"><p class="klein pfadname">${h(pfad.titel)}</p><h2>${h(k.titel)}</h2>${absaetze(k.tiefer)}
    <h3>Einwand</h3><p class="einwand">${h(k.einwand)}</p>
    <h3>Zum Mitnehmen</h3><p class="mitnehmen">${h(k.frage)}</p>
    <h3><label for="notiz">Meine Notiz</label></h3><textarea id="notiz" rows="3" placeholder="Bleibt nur auf diesem Gerät"></textarea>
    ${stapelWahl(k, stapel)}
    <h3>Verwandt</h3><ul class="verwandt">${k.verwandt.map(id => `<li><button type="button" data-karte="${id}" data-pfad="${karten.get(id).pfad}">${h(karten.get(id).titel)}</button></li>`).join('')}</ul>
    <h3>Quelle</h3><p class="klein">${h(werk)}${stelle ? `, ${h(stelle)}` : ''}<br>${k.pruefstatus === 'geprueft' ? `<b>Geprüft</b>, ${fremd(k.pruefquelle, 'nachgeschlagen hier')}` : `<b>Noch offen</b>, Stelle nicht nachgeschlagen${k.pruefquelle ? `. ${fremd(k.pruefquelle, 'Hintergrund')}` : ''}`}</p>
    <h3>Bild</h3><p class="klein">${eigenesBild ? 'Dein eigenes Foto' : b.link ? fremd(b.link, b.herkunft) : h(b.herkunft)}</p>
    ${fotos ? `<button type="button" class="neu" data-eigenes-bild>${eigenesBild ? 'Anderes Foto nehmen' : 'Eigenes Foto für diese Karte nehmen'}</button>` : ''}${eigenesBild ? ' <button type="button" class="neu" data-standardbild>Zurück zum ursprünglichen Bild</button>' : ''}</div>`;
}

export const erstDu = (k, wieder) => `<div class="tief erst"><h2>Erst du, dann ich.</h2><p>${wieder ? 'Überleg kurz, was du noch weißt. Dann deck links auf.' : k.typ === 'zitatcheck' ? 'Echt oder untergeschoben? Tipp links, dann steht hier die ganze Geschichte.' : 'Entscheide dich links, dann steht hier, was dahintersteckt.'}</p></div>`;

export function ende({ frage, titel, id, alte, neu, uebrig, gesamt, denktage, warten }) {
  return `<div class="ende-inhalt"><h1>Das war’s für heute.</h1>${denktage ? `<p class="denktag">Dein ${denktage}. Denktag.</p>` : ''}
    ${alte ? `<p class="hinweis">${neu ? `${alte === 1 ? 'Eine Karte kanntest' : `${alte} Karten kanntest`} du schon, so viele neue sind nicht mehr da.` : `Du hast alle ${gesamt} Karten gelesen. Deshalb mische ich ältere neu.`}</p>` : ''}
    ${frage ? `<p class="offen">Eine Frage bleibt offen:</p><p class="tagesfrage">${h(frage)}</p><p class="klein">aus <button type="button" class="neu" data-hin="${id}">${h(titel)}</button></p>` : ''}
    <p class="nachschlag">${uebrig ? `<button type="button" class="neu" data-nachschlag>Nachschlag: ${uebrig === 1 ? 'eine weitere Karte' : `${uebrig} weitere Karten`}</button>` : '<span class="klein">Mehr Karten gibt es heute nicht. Morgen geht es weiter.</span>'}</p>
    ${warten ? `<p><button type="button" class="neu" data-wiederholen>${warten === 1 ? 'Eine Wiederholung wartet' : `${warten} Wiederholungen warten`} noch im Stapel</button></p>` : ''}</div>`;
}
