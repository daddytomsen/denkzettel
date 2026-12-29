# Bildaufträge

Stand Phase 2: alle acht Gemälde der Pfade Stoa und Zitat-Check. Noch keines ist erzeugt, bis dahin läuft auf den Karten eine Zeichnung.

Fertige Bilder unverändert in `bilder/eingang/` legen, Dateiname wie angegeben (PNG oder JPG), dann `node tools/bilder.mjs` starten. Das Werkzeug übernimmt auch den Alternativtext von hier.

## Gemeinsame Stilformel (hängt an jedem Prompt)

> Painterly illustration in oil and gouache on toned paper, visible brushwork, fine graphite underdrawing showing through in places. Muted palette of night blue and warm ochre with a single luminous accent colour: {AKZENT}. One clear subject, generous quiet space, one detail that is subtly wrong. Soft directional light, matte surface, gentle dry humour, no drama. Subject placed inside the middle square of a vertical 4:5 frame; the outer top and bottom fifth hold only calm background. Foreground subject clearly separated from a simple, continuous background. No text, letters, numbers, signature or watermark. No busts, no thinker pose, no light bulbs, no brains. No frame or border.

Warum die Mitte so wichtig ist: Auf der Karte ist oben nur ein fast quadratischer Ausschnitt zu sehen, das ganze Hochformat erst im Vollbild. Die klare Trennung von vorn und hinten braucht die Tiefenbewegung.

## Aufträge (1 bis 3 zuerst, als Stilproben)

### 1. `stoa-08`: Du leidest auf Vorrat
- **Datei:** `stoa-08.png` · **Akzent:** glowing amber (`{AKZENT}`)
- **Alternativtext:** Ein Mann löffelt nachts bei Kerzenlicht Suppe. Sein riesiger Schatten an der Wand duckt sich mit erhobenen Armen.
- **Motiv:** Ein Mann sitzt nachts vor einer Suppe, sein Schatten an der Wand duckt sich schon vor etwas, das nicht da ist.
- **Prompt:** A man in a plain linen shirt sits calmly at a small wooden table at night, spoon in hand, a bowl of soup and one candle in front of him, seen from the side at a slight distance. On the wide bare wall behind him the candle casts his enormous shadow, but the shadow does not match him: it cowers with both arms raised over its head, as if something were about to fall. The man has not noticed. + Stilformel, Akzent *glowing amber*

### 2. `stoa-03`: Der Kaiser will nicht aufstehen
- **Datei:** `stoa-03.png` · **Akzent:** glowing amber
- **Alternativtext:** Ein riesiges Feldbett im Morgenlicht, darin ein Berg aus Decken, aus dem ein Fuß schaut. Davor wartet ein winziger Bote.
- **Motiv:** Ein riesiges Feldbett im Morgenlicht, darin nur ein Deckenberg, aus dem ein Fuß schaut. Davor wartet ein sehr kleiner Bote.
- **Prompt:** Early morning inside a Roman army tent. An absurdly large camp bed stands in the middle, piled with a mountain of heavy blankets like a small snowy hill range; a single bare foot sticks out at the end, a golden laurel wreath hangs crooked on the bedpost. In front of the bed stands one tiny messenger, no taller than the mattress, holding a rolled scroll and waiting patiently. A narrow blade of dawn light falls through the tent flap across the blankets. + Stilformel, Akzent *glowing amber*

### 3. `zitat-06`: „Alles fließt“
- **Datei:** `zitat-06.png` · **Akzent:** luminous sea green
- **Alternativtext:** Durch ein Wohnzimmer fließt ein Fluss. Ein Sessel steht im Wasser, am Fuß der Stehlampe ist ein Ruderboot festgemacht.
- **Motiv:** Durch ein stilles Wohnzimmer fließt ein Fluss. Der Sessel steht bis zu den Knien im Wasser, am Stehlampenfuß ist ein Ruderboot festgemacht.
- **Prompt:** A quiet old-fashioned living room at dusk through which a slow shallow river flows from the back door to the front, as if it had always done so. An upholstered armchair stands ankle-deep in the water, still dry on the seat, with a folded newspaper on it. A small rowing boat is moored with a neat knot to the foot of a lit floor lamp, whose light glows in the ripples. No people. + Stilformel, Akzent *luminous sea green*

### 4. `stoa-02`: Die Dinge können nichts dafür
- **Datei:** `stoa-02.png` · **Akzent:** glowing amber
- **Alternativtext:** Zwei Nachbarn im selben Regen: Der eine genießt ihn im Liegestuhl mit Handtuch, der andere kauert unter drei Schirmen.
- **Motiv:** Zwei Nachbarn vor ihren Haustüren im selben Regen. Der eine badet genüsslich mit Hut und Handtuch, der andere steht als Häuflein Elend unter drei Schirmen.
- **Prompt:** Two neighbouring front doors in one plain house wall, the same steady rain falling on both. On the left a man reclines blissfully in a deck chair in the downpour, a towel over his shoulder, face turned up as if to the sun. On the right his neighbour huddles miserably under three umbrellas at once, held at awkward angles. One single grey cloud covers both equally. + Stilformel, Akzent *glowing amber*

### 5. `stoa-05`: Das Hindernis wird der Weg
- **Datei:** `stoa-05.png` · **Akzent:** glowing amber
- **Alternativtext:** Ein großer Fels liegt quer auf einer Landstraße. In ihn ist eine kleine Treppe mit Geländer gehauen, davor liegt eine Fußmatte.
- **Motiv:** Ein Fels versperrt die Straße. In ihn ist eine kleine, sauber geputzte Treppe gehauen, mit Fußmatte und Geländer.
- **Prompt:** A huge rounded boulder lies squarely across a narrow country road in open empty land, blocking it completely. Someone has carved a small, neat domestic staircase into the rock, with a worn wooden handrail and a clean doormat at the first step. A pair of muddy boots stands tidily beside the mat. Warm light glows from behind the top of the boulder where the stairs lead. No people. + Stilformel, Akzent *glowing amber*

### 6. `stoa-07`: Drei Tage Armut auf Probe
- **Datei:** `stoa-07.png` · **Akzent:** glowing amber
- **Alternativtext:** Ein Mann im groben Kittel sitzt auf dem Boden eines prächtigen Saals und isst trockenes Brot. Neben ihm hält ein Diener eine Serviette bereit.
- **Motiv:** Ein reicher Römer übt Armut: Er sitzt auf dem Marmorboden seines Saals bei trockenem Brot, ein Diener hält ihm trotzdem die Serviette hin.
- **Prompt:** Inside a vast, sumptuous Roman hall with tall columns, a well-fed elderly man in a deliberately coarse sackcloth tunic sits on the bare marble floor, solemnly chewing a crust of dark bread. Beside him a perfectly groomed servant stands to attention and holds out a spotless folded napkin on a silver tray. A golden couch behind them is empty. + Stilformel, Akzent *glowing amber*

### 7. `zitat-01`: „Der Zweck heiligt die Mittel“
- **Datei:** `zitat-01.png` · **Akzent:** luminous sea green
- **Alternativtext:** Ein offener Werkzeugkasten mit Maske, Dietrichen und Brecheisen steht wie eine Reliquie auf einem Samtkissen, darüber schwebt ein Heiligenschein.
- **Motiv:** Ein Heiligenschein liegt auf einem Werkzeugkasten voller verdächtiger Dinge: Dietrich, Maske, Schlagstock.
- **Prompt:** A battered open wooden toolbox holding a black eye mask, a bundle of lock picks and a crowbar rests on a velvet cushion on a small stone altar, presented like a holy relic. A perfect thin glowing halo hovers just above it, slightly tilted. Two church candles burn on either side, one of them has gone out. Renaissance chapel wall, plain and dim, behind. No people. + Stilformel, Akzent *luminous sea green*

### 8. `zitat-08`: „Was mich nicht umbringt, macht mich stärker“
- **Datei:** `zitat-08.png` · **Akzent:** luminous sea green
- **Alternativtext:** Drei Krüge auf einem Siegerpodest. Ganz oben steht der geflickte, voller Klammern und Verbände, und tropft.
- **Motiv:** Ein bandagierter, geklammerter Tonkrug steht auf dem Siegerpodest, neben ihm zwei makellose Krüge. Aus ihm tropft es.
- **Prompt:** A three-step winners' podium in an empty hall. On the two lower steps stand two flawless clay jugs. On the highest step stands a third jug, badly broken and repaired with metal staples, string and a white bandage, wearing a laurel wreath at a proud angle, while a thin trickle of glowing water leaks from its side and runs down the podium. + Stilformel, Akzent *luminous sea green*
