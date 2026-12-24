# CLAUDE.md – Fork von ma-easy-player-card

Fork von `deejay4959/ma-easy-player-card` (Home-Assistant-Karte für Music Assistant, eine einzige JS-Datei, MIT-Lizenz).
Der Fork gehört `salentizzero` und ist öffentlich. Hier dürfen keine privaten Daten stehen (keine IPs, Tokens, Domains, keine echten Namen von Geräten oder Personen), auch nicht in `tools/` oder in Screenshots.

## Zusammenarbeit
- Antworte auf Deutsch. Commit-Nachrichten kurz und auf Englisch.
- Gib fertige, direkt verwendbare Änderungen aus, keine losen Schnipsel.
- Wenn ich dich korrigiere, übernimm die Korrektur sofort.
- Bevor du etwas behauptest, schau im Code nach. Sag klar, was du geprüft hast und was nur eine Vermutung ist.

## Ziel
Der Fork wird eigenständig weiterentwickelt. Der Code des Originals darf frei verändert werden, auch das Standardverhalten.
Die Karte folgt der Logik von Music Assistant: Wo Karte und MA verschieden rechnen oder anzeigen, wird die Karte an MA angepasst, nicht umgekehrt.
Updates vom Original werden nicht mehr laufend übernommen.

## Regeln
- `CCM_VERSION` (Zeile 7) ist die Versionsnummer der Karte und muss zum Release-Tag passen: Tag = `v` + `CCM_VERSION` (Tag `v2.13.0-7` → `'2.13.0-7'`). Der Wert steckt in der jsDelivr-Adresse der Sendspin-Datei (rund Zeile 357), die auf diesen Fork zeigt; ohne passendes Tag findet sie die Datei dort nicht.
- Vor jedem Commit: `node --check ma-easy-player-card.js`.
- Ein Commit pro Änderung.
- Neue Config-Optionen in snake_case. Soll eine Option im visuellen Editor erscheinen, braucht sie einen Eintrag in `MAEP_ED_DEFAULTS` (rund Zeile 3632), in der Beschriftung `MAEP_ED_LABELS` (rund Zeile 3641), bei Bedarf einen Hilfetext in `MAEP_ED_HELP` (rund Zeile 3708) und einen Eintrag im Schema `_schema()` (rund Zeile 3777). Ein Boolean mit Wert `true` bleibt beim Speichern im Editor auch ohne diese Einträge erhalten.
- Neue Texte (Karte und Editor) bekommen eine deutsche Übersetzung in `MAEP_STRINGS.de` (ab rund Zeile 3931).
- Neue Optionen kommen in die Optionstabelle der README und, wenn sie den Fork vom Original unterscheiden, in den Fork-Hinweis oben in der README.

## Prüfen
- Layout und CSS: mit dem Testaufbau in `tools/harness/` (headless Chrome mit einem Mock-Home-Assistant, siehe `tools/harness/README.md`). Beispiel: `tools/harness/run.sh 390 844 '{"fixed_height_mobile":"screen"}' phone` gibt Screenshot und Grössen von Cover, Steuerung, Lautstärke und Knöpfen aus. Der Mock liefert auch 60 Einträge pro Bibliotheksseite. Ausgaben landen in `tools/harness/out/` (nicht im Repo).
- Alles mit Music Assistant, Diensten und echten Lautsprechern: von Hand in Home Assistant, nach dem Release über HACS.

## Wichtige Stellen (Zeilen von v2.13.0-9, können sich verschieben)
- `setConfig` rund Zeile 510: liest `fixed_height` / `fixed_height_mobile` (Zahl, `700px` oder `screen`), setzt die Klassen `fixh` / `fixhm` auf der Karte und die CSS-Variablen `--maep-fh` / `--maep-fhm`. `screen` = `100dvh` minus HA-Kopfzeile, obere und untere Safe Area und 16 px.
- `_haColor()` rund Zeile 549: Farbthemen `ha` / `ha_primary` lesen `--accent-color` / `--primary-color` aus dem HA-Theme und setzen daraus die Akzentfarben der Karte. Wird bei Theme-Wechsel neu berechnet (`set hass`).
- `_speakers()` rund Zeile 920–941: baut die Lautsprecherliste. Zeile 928 versteckt die Mitglieder einer MA-Sync-Gruppe, sobald die Gruppe angeboten wird, ausser mit `show_group_members`. Der Editor hat ein eigenes `_speakers()` (rund Zeile 3766).
- Gruppen-Lautstärke und Gruppen-Mute rund Zeile 1180–1250. Mit `group_volume: false` ausschaltbar. Gruppenwert wie in MA = lautester Lautsprecher (`_groupLevel`); ohne MA-Gruppenbefehl skaliert `_groupVolSpread` die Lautsprecher wie MA (`set_group_volume`: hoch Richtung 100, runter Richtung 0).
- `_artFit()` rund Zeile 1291: verkleinert das Cover. Der erste Zweig gilt für `fixed_height`: Cover so klein, dass Now Playing bis zu den Knöpfen Lyrics / Als Nächstes in die Karte passt (mindestens 120 px). Aufgerufen über den ResizeObserver (Zeile 704) → `_alignEnds()`.
- Bibliotheksseiten: `_htmlLibrary()` rund Zeile 1710 zeichnet Kacheln (`_tile()`) oder mit `library_layout: list` Zeilen (`_lrow()`, rund Zeile 1728).
- CSS-Block für `library_layout` und `fixed_height` am Ende des Stylesheets (rund Zeile 3598–3620). Die Handy-Regeln (`fixhm`) stehen in `@container maep (max-width:700px)`.
- Visueller Editor rund Zeile 3632–3930, Speichern in `_changed()` (rund Zeile 3909).
- `PAGE = 50` (Zeile 282): wie viele Einträge die Bibliotheksseiten auf einmal laden.

## Stolperfallen im CSS
- Das schmale Layout („Handy“) hängt an der Breite der Karte, nicht des Bildschirms: `@container maep (max-width:700px)`.
- Die Klasse `wrap` gibt es zweimal: der äussere Rahmen (`.box > .wrap`) und Knopfzeilen (`.row.wrap`). Regeln für den Rahmen immer mit `.box > .wrap` schreiben.
- `.main.isnow .top` und `.topbtns` haben `display:contents` (Zeile 3513); ihre Kinder sind direkt Flex-Kinder von `.main`.
- `.topbtns .pill.green` hat `flex-basis:100%`; `flex-grow:0` allein reicht nicht, es braucht `flex:none`.
- `.mini` ist auf dem Handy `sticky` mit `bottom:96px` und `margin-bottom:96px` (Zeile 3548).
- `:host(.x) .sel` schlägt ein einfaches `.sel` (höhere Spezifität).

## Aufgaben
1. [x] Option `show_group_members` (Standard aus): Mitglieder einer Sync-Gruppe zusätzlich zur Gruppe anzeigen.
2. [x] Schalter für `show_group_members` im visuellen Editor (Default, Schema, Beschriftung).
3. [x] Release anlegen und in HACS testen.
4. [x] Testen: Was passiert, wenn man ein Mitglied wählt, während die Gruppe ebenfalls sichtbar ist? (Funktioniert, keine Änderung nötig.)
5. [x] Gruppen-Lautstärke wie MA: Anzeige = lautester Lautsprecher, − / + skalieren wie `set_group_volume`.
6. [x] Farbthemen `ha` und `ha_primary` (Farben aus dem HA-Profil).
7. [x] `fixed_height` / `fixed_height_mobile` (Pixel oder `screen`), Now Playing passt auf dem Handy ganz in die Karte.
8. [x] `screen` auf dem iPhone prüfen (v2.13.0-7, untere Safe Area abgezogen): passt.
9. [x] Einträge pro Ladevorgang auf den Bibliotheksseiten: `PAGE` von 120 auf 50 gesenkt (v2.13.0-8). Keine Option, weil die Liste mit `fixed_height` in der Karte scrollt.
10. [x] Option `library_layout`: Bibliothek als Kacheln (Standard) oder Liste (`list`, gleiche Zeilen wie die Songs in der Suche, `_lrow()`). Zeilen zum Seitwärtsscrollen wie in Discover verworfen: passen nicht zu „Mehr laden“.
11. ~~Sprungleiste A–Z auf den Bibliotheksseiten~~ (gestrichen: mit 50 Einträgen pro Ladevorgang und der Suche nicht nötig).

## Release und Update
- Ablauf: `CCM_VERSION` hochzählen (`2.13.0-N`) und committen, pushen, dann das Tag `v2.13.0-N` mit git setzen und pushen. Das Release selbst veröffentlichst du im Browser auf GitHub (Tag wählen, Ziel `main`); die `gh`-CLI ist nicht installiert.
- Reine Änderungen an Doku oder `tools/` brauchen kein Release.
- In HACS als benutzerdefiniertes Repository, Kategorie Dashboard. HACS lädt nur `ma-easy-player-card.js` (`hacs.json`).
- Kein „Sync fork“ mehr: Er würde Änderungen vom Original über unsere legen und Konflikte erzeugen. Einzelne Verbesserungen aus dem Original nur gezielt und von Hand übernehmen.
