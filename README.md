# Denkzettel

Jeden Tag fünf Karten Philosophie, danach ist Schluss. Eine private Web-App für iPhone und iPad, ohne Konto, Werbung und Tracking.

**Stand:** Phase 2, drei Pfade mit 24 Karten. Acht Gemälde fehlen noch, dort läuft eine Zeichnung. Offline-Betrieb, Pfadübersicht, Wiederholung, Suche und Sicherung kommen in Phase 3.

## Starten
Die App braucht einen kleinen Webserver, ein Doppelklick auf `index.html` genügt nicht.

```bash
python3 -m http.server 8808
```

Dann http://localhost:8808 öffnen.

## Auf den Home-Bildschirm
In Safari https://daddytomsen.github.io/denkzettel/ öffnen, auf „Teilen“ tippen, „Zum Home-Bildschirm“ wählen.

## Tägliche Erinnerung mit Kurzbefehle
1. App „Kurzbefehle“ öffnen, unten „Automation“ wählen, neue Automation „Tageszeit“ anlegen und die Uhrzeit einstellen.
2. „Täglich“ und „Sofort ausführen“ wählen.
3. Als Aktion „URLs öffnen“ mit der Adresse der App einsetzen oder „Mitteilung anzeigen“ mit einem eigenen Satz.

## Prüfen
```bash
node tools/pruefe.mjs
```
```bash
node --test tests/*.test.mjs
```

## Neue Gemälde einbauen
Prompts stehen in `bilder/auftraege.md`. Fertige Bilder nach `bilder/eingang/` legen (Dateiname wie dort angegeben), dann:

```bash
node tools/bilder.mjs
```

Braucht Python mit Pillow.

## Rechte
Schriften Vollkorn und Hanken Grotesk stehen unter der SIL Open Font License. Die Fundstücke stammen aus dem Metropolitan Museum of Art und sind dort als gemeinfrei ausgewiesen, der Link steht auf jeder Karte unter „Quelle“.
