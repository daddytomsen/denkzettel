# Denkzettel

Jeden Tag fünf Karten Philosophie, danach ist Schluss. Eine private Web-App für iPhone und iPad, ohne Konto, Werbung und Tracking.

**Stand:** Phase 3, drei Pfade mit 24 Karten. Heute, Pfade, Stapel, Wiederholung, Suche, eigene Zettel, eigene Fotos, Sicherung und Offline-Betrieb sind da. Acht Gemälde fehlen noch, dort läuft eine Zeichnung.

## Starten
Die App braucht einen kleinen Webserver, ein Doppelklick auf `index.html` genügt nicht.

```bash
python3 -m http.server 8808
```

Dann http://localhost:8808 öffnen.

## Auf den Home-Bildschirm
In Safari https://daddytomsen.github.io/denkzettel/ öffnen, auf „Teilen“ tippen, „Zum Home-Bildschirm“ wählen. Das ist mehr als Bequemlichkeit: Im normalen Safari-Fenster darf iOS Notizen und Fotos nach sieben Tagen Safari-Nutzung ohne Besuch der Seite löschen.

Beim ersten Start mit Netz lädt die App alles aufs Gerät und meldet „Offline bereit“. Danach geht sie im Flugmodus.

## Sicherung
Einstellungen (Symbol oben rechts), „Sicherung erstellen“, dann in „Dateien“ ablegen. Auf einem anderen Gerät „Sicherung einspielen“. Der Stand dort wird ersetzt, Fotos kommen nur dazu. Die Datei ist nicht verschlüsselt.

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

## Neue Ausgabe
Nach jeder Änderung an App oder Inhalten, sonst merken die Geräte nichts davon:

```bash
node tools/ausgabe.mjs
```

## Neue Gemälde einbauen
Prompts stehen in `bilder/auftraege.md`. Fertige Bilder nach `bilder/eingang/` legen (Dateiname wie dort angegeben), dann:

```bash
node tools/bilder.mjs
```

Braucht Python mit Pillow.

## Rechte
Schriften Vollkorn und Hanken Grotesk stehen unter der SIL Open Font License. Die Fundstücke stammen aus dem Metropolitan Museum of Art und sind dort als gemeinfrei ausgewiesen, der Link steht auf jeder Karte unter „Quelle“.
