# Kleiderschrank

Digitaler Kleiderschrank als Web-App (PWA): eigene Kleider am drehbaren 3D-Avatar kombinieren und als Outfits speichern.

- **Bereitstellung:** dieses Repository über GitHub Pages, ohne Build-Schritt. Bei jeder Änderung `?v=` in `index.html`, `app.js` und `foto.js` erhöhen: Der Knopf «Aktualisieren» in den Einstellungen erkennt daran eine neue Version. Kommt eine neue Datei dazu, auch in `aktualisieren()` ergänzen.
- **Fotos:** werden von Hand in den Google-Drive-Ordner «Kleiderschrank» gelegt (auch Unterordner). Nie hier ablegen. In der App lassen sich keine Fotos hinzufügen.
- **Rechte bei Google:** `drive.readonly` (Fotos lesen) und `drive.file` (nur die eigene Datei `kleiderschrank-daten.json` mit Teilen, Outfits und Anlässen).
- **Client-ID** wird mit FitTrack geteilt. Darum nie `revoke` aufrufen.

| Datei | Aufgabe |
| --- | --- |
| `app.js` | Oberfläche, Zustand, Abgleich zwischen den Geräten (je Eintrag gewinnt die neuere Fassung) |
| `drive.js` | Anmeldung, Fotos lesen, Datendatei lesen und schreiben |
| `foto.js` | Freistellen, ausmessen, Kategorie erkennen, Vorder- und Rückseite zusammenfinden |
| `avatar.js` | 3D-Figur und Kleider aus Fotos (three.js 0.170, MIT, `three-LICENSE.txt`) |
| `speicher.js` | Fotos und Vorschaubilder auf dem Gerät (IndexedDB) |
