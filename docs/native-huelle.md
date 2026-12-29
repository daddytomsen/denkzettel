# Native Hülle fürs iPhone (Stufe B)

Stand der Prüfung: 29.12.2026. **Noch nicht gebaut**, erst nach ausdrücklicher Freigabe.

## Wozu
Die Web-App bekommt Fotos nur, wenn man sie in der iOS-Auswahl antippt. Eine kleine native App um dieselbe Web-App könnte mit Erlaubnis ein festes Album, z. B. „Denkzettel“, selbst lesen und neue Bilder übernehmen.

## Weg
1. Xcode-Projekt mit einer einzigen Ansicht: ein `WKWebView`, das die Dateien der App aus dem App-Paket lädt. Dadurch läuft sie offline, ohne `sw.js`. Service Worker sind in `WKWebView` laut Entwicklerberichten nur eingeschränkt nutzbar [4].
2. Ein natives Stück liest über PhotoKit das Album, verkleinert die Bilder und reicht sie an die Web-App weiter.
3. In der Web-App wird nur `js/bildquelle.js` ersetzt. Der Rest kennt ausschließlich `verfuegbar()`, `auswaehlen()`, `liste()`, `lade(id)`, `entferne(id)` und für die Sicherung `aufnehmen(blob, angaben)`.
4. Umzug des Stands: Sicherung in der Web-App erstellen und in der nativen App einspielen. Die beiden teilen sich keinen Speicher.

## Berechtigung
- Eintrag `NSPhotoLibraryUsageDescription` mit einer Begründung in normalen Worten. Fehlt er, stürzt die App beim Zugriff ab [2].
- Nötig ist **voller** Lesezugriff. Bei „Ausgewählte Fotos“ sieht die App nur diese Fotos und kann keine Alben abfragen [3]. iOS kennt keine Erlaubnis nur für ein Album: Die App würde freiwillig nur eines lesen.
- Keine iCloud-Anmeldung, kein Passwort.

## Signieren und Kosten
| | Kostenloses Apple-Konto | Entwicklerprogramm |
|---|---|---|
| Aufs eigene iPhone | ja, über Xcode | ja |
| Gültigkeit | 7 Tage, dann neu aufspielen [1] | dauerhafter Betrieb mit jährlicher Verlängerung |
| Grenzen | 3 Apps je Gerät, 3 Geräte [1] | für diesen Zweck keine spürbaren |
| Preis | 0 € | 99 US-Dollar im Jahr, Euro-Preis bei der Anmeldung [5] |

## Aufwand (Schätzung)
Klein: eine Ansicht, ein Foto-Leser, eine Brücke. Dazu Xcode (auf dem Mac derzeit nicht installiert) und Tests auf dem echten iPhone. Danach fällt nach jeder neuen Ausgabe ein erneutes Aufspielen an, das bei der Web-App von selbst geht.

## Empfehlung
Erst entscheiden, wenn die Handauswahl wirklich nervt. Mit kostenlosem Konto lohnt es sich nicht, weil die App jede Woche neu aufgespielt werden muss.

## Quellen
1. https://developer.apple.com/support/compare-memberships/
2. https://developer.apple.com/library/archive/documentation/General/Reference/InfoPlistKeyReference/Articles/CocoaKeys.html (Suchauszug, Seite nicht vollständig gelesen)
3. https://developer.apple.com/videos/play/wwdc2020/10641/ (Suchauszug)
4. https://developer.apple.com/forums/thread/773539 und https://developer.apple.com/forums/thread/781744 (Berichte aus dem Forum, keine offizielle Doku)
5. https://developer.apple.com/programs/enroll/ (Suchauszug)
