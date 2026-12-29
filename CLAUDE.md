# Denkzettel

Private Philosophie-App für iPhone und iPad. Reines HTML, CSS und JavaScript mit ES-Modulen. Kein Framework, kein Build-Schritt, kein Server, keine externen Skripte. Der Auftraggeber liest und beurteilt, er schreibt keinen Code. Antworten auf Deutsch, per du, kurz.

Der vollständige Auftrag steht in `~/Downloads/denkzettel-claude-code-prompt.md`, Entscheidungen in `docs/entscheidungen.md`.

## Regeln, die immer gelten
- Das Repository ist öffentlich, jeder Push auf `main` geht sofort online (https://daddytomsen.github.io/denkzettel/). Vor jedem Push fragen. Keine Klarnamen, E-Mail-Adressen oder privaten Angaben in Dateien und Commits.
- Keine Bilder kostenpflichtig erzeugen, ohne vorher zu fragen.
- Notizen und Fotos bleiben auf dem Gerät und gehören nie ins Repository. Fotos nicht hochladen, keine Bilderkennung.
- Kein Ton: Vorlesen ist auf Wunsch des Auftraggebers wieder ausgebaut.
- Nach jeder Änderung an App, Inhalten oder Bildern `node tools/ausgabe.mjs`, sonst schlägt ein Test fehl und Geräte bleiben auf dem alten Stand.
- Eigene Eingaben (Zettel, Stapelnamen, Notizen) laufen vor der Anzeige immer durch `h()` aus `js/karte.js`.
- Beim Teilen geht nur Text hinaus, nie ein Foto.
- Nicht bauen: Konten, Community, Likes, KI-Chat, Statistik-Seiten, Abzeichen, Benachrichtigungs-Tricks. Nichts von Deepstash übernehmen.
- Die Sicherheitsregel (CSP) in `index.html` verbietet Inline-Stile. Aussehen gehört in `css/`.

## Neuer Pfad („Schreib mir einen neuen Pfad über Hannah Arendt“)
1. Quellen nachschlagen, Links notieren.
2. `content/<pfad>.json` mit 8 Karten schreiben, Typen mischen. Pfad in `content/pfade.json` eintragen (`id`, `datei`, `titel`, `versprechen`, `fertig`).
3. Farbwelt für `[data-pfad=<pfad>]` in `css/app.css`, hell und dunkel, Kontrast mindestens 4,5:1.
4. Je Karte ein Bild: Fundstück, Zeichnung (`js/zeichnungen.js`) oder Bildauftrag in `bilder/auftraege.md`. Bis ein Gemälde da ist, braucht die Karte eine Ersatzzeichnung.
5. `node tools/ausgabe.mjs`, dann müssen `node tools/pruefe.mjs` und `node --test tests/*.test.mjs` ohne Fehler laufen.
6. Alles mit Abstand noch einmal lesen und die zwei schwächsten Karten neu schreiben.

## Ton
Ein kluger Freund am Küchentisch: konkret, trocken, nie belehrend. Der erste Satz ist eine Szene, eine Zumutung oder ein Widerspruch.

- Vorderseite 45–90 Wörter, Zitat-Check 10–40. Titel höchstens 6 Wörter, beim Zitat-Check ist das Zitat der Titel.
- „Tiefer“ 120–220 Wörter in Absätzen, danach ein ernst gemeinter Einwand und eine Frage zum Mitnehmen.
- Verboten: Kalendersprüche, „In einer Welt, in der …“, „Es geht nicht um X, sondern um Y“, Ausrufezeichen, Coaching-Sprache, erfundene Personen.
- Deutung als Deutung kennzeichnen („so gelesen“, „vermutlich“).

## Wahrheit
- Jede Karte nennt Werk und Stelle. `geprueft` nur, wenn die Stelle bei dieser Arbeit nachgeschlagen wurde, mit https-Link in `pruefquelle`. Sonst `offen`.
- Wörtliche Zitate nur aus gemeinfreien Texten, eigene Übersetzungen kennzeichnen. Neuere Denker nur mit eigenen Worten erklären.
- Zitat-Check: Fehlt ein Beleg, dann „kein Beleg“ sagen und nicht „nie gesagt“.

## Kartenformat
`id`, `typ` (gedanke, experiment, paradox, zitatcheck, zoff, wort, uebung), `pfad`, `titel`, `text`, `person` {name, leben} oder `personen` [..], `epoche`, `tiefer` [Absätze], `einwand`, `frage`, `quelle` {werk, stelle}, `pruefstatus`, `pruefquelle`, `schlagworte`, `verwandt` [IDs], `wahl` [{antwort, haken, richtig}], `aufloesung`, `bild` {art: gemaelde | fundstueck | zeichnung, datei, vordergrund, bewegung: tiefe | fahrt | vorfuehren, fokus, alt, herkunft, link, lizenz}.

`wahl` nur bei Experiment und Zitat-Check. `aufloesung` beim Zitat-Check Pflicht. IDs nie ändern, daran hängen Notizen und Gemerktes.

## Bilder
- 1080×1350 WebP, unter 180 KB, Motiv in der Mitte. Keine Büsten, Denkerposen, Glühbirnen, Gehirne, keine Schrift.
- Fundstücke nur, wenn die Museumsseite sie als gemeinfrei oder CC0 ausweist. Titel, Künstler, Museum und Link eintragen.
- Bewegt werden nur `transform` und `opacity`, nur auf der sichtbaren Karte. Pause bei „Tiefer“, Stillstand bei „Bewegung reduzieren“.

## Aufbau
- `js/app.js` Bedienung · `js/karte.js`, `js/ansichten.js` HTML-Bausteine · `js/figuren.js`, `js/zeichnungen.js` Zeichnungen · `js/vorab.js` Hell/Dunkel vor dem ersten Bild
- Reine Rechenteile, alle getestet: `js/tag.js` Tagesausgabe, `js/wiederholung.js`, `js/suche.js`, `js/sicherung.js`, `js/speicher.js` Daten im Gerät
- `js/bildquelle.js` eigene Fotos (IndexedDB), einzige Schnittstelle dafür, siehe `docs/native-huelle.md` · `js/offline.js`, `sw.js` Offline-Betrieb, läuft nur über https oder mit `?offline`
- `content/fotofragen.json` 30 Fragen für Foto-Karten
- `tools/` pruefe, bilder, ausgabe, fundstuecke, icon · `entwurf/alle.html` zeigt alle Karten nebeneinander
- Vorschau: `bash entwurf/spiegel.sh`, dann http://localhost:8808. Einzelne Karte: `?karte=stoa-08`
- Eine laufende Tagesausgabe bleibt bis Mitternacht gleich. Änderungen am Datenformat brauchen eine Umwandlung in `js/speicher.js`.
