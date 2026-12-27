# MosaicTopic

Setzt viele eigene Fotos zu einem großen Bild zusammen und bereitet druckfertige Dateien für Leinwand, Poster, Acrylglas, Metall, T-Shirt, Pullover und Hoodie vor. Alles läuft im Browser, beim Gestalten wird nichts übertragen.

## Schutz der Entwürfe

- `js/sperre.js` sperrt bekannte verbotene Parolen. Sie werden nicht gezeichnet.
- `js/pfeil.js` zeichnet einen Dartpfeil mit Schild über jede Vorschau, jede Szene und den gespeicherten Entwurf. Darunter wird das Mosaik gar nicht erst gezeichnet, die Stelle lässt sich also nicht freilegen.
- Das vollständige Mosaik entsteht erst für die Bestellung und geht dann an den Bestellserver.
- Die Vorschau wird verdeckt, sobald das Fenster den Fokus verliert oder die Taste für Bildschirmfotos gedrückt wird. Jedes Bildschirmfoto verhindern kann eine Webseite nicht.

## Bestellungen einschalten

In `index.html` und `en.html` steht `js/kasse.js` mit `data-server=""`. Dort die Adresse des Bestellservers eintragen. Solange sie leer ist, sagt das Fenster, dass Bestellungen bald öffnen. Mit `?testkasse` in der Adresse lässt sich der Ablauf ausprobieren, ohne dass etwas bezahlt oder übertragen wird.

## Auf dem eigenen Rechner testen

    python3 -m http.server 8000

und `http://localhost:8000` öffnen. Ein Doppelklick auf `index.html` reicht nicht.

## Aufbau

| Datei | Aufgabe |
| --- | --- |
| `index.html`, `en.html` | deutsche und englische Seite, `js/en.js` übersetzt die Texte des Programms |
| `js/app.js` | Oberfläche |
| `js/mosaik.js`, `js/mosaik-helfer.js` | Mosaik berechnen, läuft neben der Seite her |
| `js/scene.js`, `img/raum`, `img/person` | Räume und Personen |
| `js/buehne.js`, `js/pfeil.js`, `js/schutz.js` | Vorschau, Dartpfeil, Abdeckung |
| `js/beispiele.js`, `img/band`, `img/demo` | Beispiele und Beispielfotos |
| `js/startfilm.js`, `img/film` | Startfilm |
| `js/kasse.js` | Bestellfenster |
