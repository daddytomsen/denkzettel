# Entscheidungen und offene Punkte

## Phase 1 (29.12.2026)
Entwurf: `entwurf/index.html` (Richtung A Farbbogen, Richtung B Karteikasten). Am 29.12.2026 wurde **Richtung A** gewählt.

### Widersprüche im Auftrag, mit Vorschlag
1. **Wiederholung läuft über.** Jede gemerkte Karte kommt fünfmal zurück, die Tagesausgabe hat 1 bis 2 Plätze. Wer täglich eine Karte merkt, hat nach zwei Monaten rund fünf fällige pro Tag. Vorschlag: höchstens 2 in „Heute“, der Rest wartet sichtbar unter „Stapel“, die älteste zuerst.
2. **96 Karten reichen knapp drei Wochen** bei 5 bis 6 neuen pro Tag. Vorschlag: Standard 5 Karten pro Tag, neue Pfade nachliefern.
3. **Tippen aufs Bild** soll Vollbild öffnen und Zeichnungen wiederholen. Entwurf: Tippen = Vollbild, eigener Knopf = Wiederholen oder Pause.
4. **Bildformat:** Auf der Karte ist oben fast nur ein Quadrat sichtbar, 4:5 erst im Vollbild. Motiv gehört in die Mitte.
5. **Speicher:** Tiefenbilder brauchen zwei Dateien (Beispiel: 235 KB statt 180 KB). 12 Videos zu 1,5 MB sprengen zusammen mit den Bildern die 25 MB. Vorschlag: Videos weglassen.
6. **Datenformat:** Es fehlen `aufloesung` (Paradox, Zitat-Check) und `personen` als Liste (Zoff).
7. **Übersetzungen:** Vorschlag, aus gemeinfreien Originalen selbst zu übersetzen, gekennzeichnet als „eigene Übersetzung“.

### Bilder
Higgsfield ist angeschlossen, Guthaben 0. Geschätzt 0,75 Credits je Bild (3 Proben 2,25, 48 Gemälde 36). Nichts erzeugt.

## Phase 2 (29.12.2026)
Mit der Wahl von A gelten die Vorschläge 1 bis 7 als angenommen.

- **Leiste** zeigt nur „Heute“ und „Gemerkt“. Pfade, Stapel, Suche und Einstellungen kommen in Phase 3.
- **Tagesausgabe:** 5 Karten, höchstens zwei je Pfad, Rätsel und Gedanken gemischt. „Nachschlag“ holt weitere, bis alle 24 gelesen sind.
- **Bildhöhe** richtet sich nach der Textlänge (31 bis 46 %), damit die Karte bei normaler Schriftgröße ohne Scrollen passt.
- **Fundstücke:** acht Bilder aus dem Metropolitan Museum, alle dort als gemeinfrei ausgewiesen.
- **Gemälde:** acht Aufträge in `bilder/auftraege.md`, noch keines erzeugt. Kosten geschätzt 0,75 Credits je Bild, zusammen 6.
- **Quellen:** antike Texte, Machiavelli und Nietzsche im Wortlaut nachgeschlagen. Bei den neueren Gedankenexperimenten stammen die Belege aus Nachschlagewerken (Stanford Encyclopedia, Wikipedia), nicht aus den Büchern selbst.

- **Veröffentlichung:** seit 29.12.2026 über GitHub Pages, freigegeben vom Auftraggeber. Öffentlich sind Texte, Bilder, Code und diese Notizen. Commits laufen unter der anonymen GitHub-Adresse, keine Klarnamen in Dateien oder Commits.

### Geprüft und nicht geprüft
- Geprüft in Chrome (iPhone- und iPad-Größe, hell, dunkel, große Schrift) und in WebKit auf dem Mac, der Technik hinter Safari.
- Nicht geprüft: echtes iPhone, Vorlesen und Teilen auf iOS, VoiceOver, Home-Bildschirm. Xcode mit iPhone-Simulator fehlt auf dem Mac.

### Offen
- Urteil zum Ton nach dem Probelesen.
- Gemälde erzeugen, ja oder nein.

## Phase 3 (29.12.2026)
- **Kein Ton:** „Wir brauchen keinen Ton“ ist als Verzicht aufs Vorlesen verstanden und umgesetzt.
- **Wiederholung:** höchstens zwei fällige Karten in „Heute“ (bei drei Karten am Tag eine), der Rest wartet unter „Stapel“, die älteste zuerst. Sie zählen zur Tageszahl.
- **Lesezeichen und Stapel sind getrennt:** Das Lesezeichen holt eine Karte als Frage zurück, ein Stapel sortiert nur.
- **Foto-Karte:** jeden Tag eine, sobald Fotos da sind, ab dem Tag nach dem Hinzufügen. Fotos und Fragen laufen reihum. Abschaltbar.
- **Einspielen einer Sicherung** ersetzt den Stand, löscht aber keine Fotos.
- **Dasselbe Foto** wird nur einmal gespeichert (Kennung aus dem Bildinhalt).
- **Neue Ausgabe** erst nach Tipp auf „Jetzt laden“. Prüfsummen verhindern, dass alte und neue Dateien gemischt werden.

### Geprüft und nicht geprüft
- WebKit auf dem Mac: ganzer Ablauf mit simuliertem Tageswechsel, 20 Fotos, Export, Zurücksetzen und Import (Stand danach identisch), hell, dunkel, große Schrift, iPhone- und iPad-Größe.
- Chrome: Offline-Betrieb bei abgeschaltetem Server, halb fertige Veröffentlichung, Wechsel auf eine neue Ausgabe.
- Nicht geprüft: echtes iPhone, echte iOS-Fotoauswahl mit iCloud- und HEIC-Bildern, Teilen-Menü beim Sichern, Offline in Safari selbst, VoiceOver.
