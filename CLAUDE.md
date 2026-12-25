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
Updates vom Original werden nicht laufend übernommen. Grössere Versionen des Originals (zuletzt 2.14.0) können nach Prüfung per `git merge upstream/main` übernommen werden: Konflikte von Hand lösen, danach mit dem Regressionstest (`tools/harness/regress.py`) und dem Testaufbau prüfen, besonders `fixed_height`. Die Quelle `upstream` holt keine Tags (`remote.upstream.tagOpt --no-tags`), damit die Versions-Tags des Originals nicht im Fork landen.

## Regeln
- `CCM_VERSION` (Zeile 7) ist die Versionsnummer der Karte und muss zum Release-Tag passen: Tag = `v` + `CCM_VERSION` (Tag `v2.14.0.13` → `'2.14.0.13'`). Der Wert steckt in der jsDelivr-Adresse der Sendspin-Datei (rund Zeile 411), die auf diesen Fork zeigt; ohne passendes Tag findet sie die Datei dort nicht.
- Versionsschema ab v2.14.0.13: Version des Originals + Punkt + unser Zähler (`2.14.0.13`, `2.14.0.14`, …), kein Bindestrich mehr. HACS vergleicht mit AwesomeVersion; `2.14.0-12` gilt dort als Vorabversion und ist nicht grösser als `2.14.0-9`, darum kam das Update bis v2.14.0-12 nicht an. Der Zähler bleibt zweistellig (Textsortierung stimmt bis 99): nach einem Merge einer neuen Version des Originals mit `.10` beginnen (z. B. `2.15.0.10`). Alte `-N`-Tags nicht löschen, ältere Versionen laden darüber ihre Sendspin-Datei.
- Vor jedem Commit: `node --check ma-easy-player-card.js`.
- Ein Commit pro Änderung.
- Neue Config-Optionen in snake_case. Soll eine Option im visuellen Editor erscheinen, braucht sie einen Eintrag in `MAEP_ED_DEFAULTS` (rund Zeile 4649), in der Beschriftung `MAEP_ED_LABELS` (rund Zeile 4658), bei Bedarf einen Hilfetext in `MAEP_ED_HELP` (rund Zeile 4729) und einen Eintrag im Schema `_schema()` (rund Zeile 4802). Ein Boolean mit Wert `true` bleibt beim Speichern im Editor auch ohne diese Einträge erhalten. Fehlende Beschriftungen oder Übersetzungen meldet der Regressionstest (Fall `editor`).
- Neue Texte (Karte und Editor) bekommen eine deutsche Übersetzung in `MAEP_STRINGS.de` (ab rund Zeile 4960).
- Neue Optionen kommen in die Optionstabelle der README und, wenn sie den Fork vom Original unterscheiden, in den Fork-Hinweis oben in der README.

## Prüfen
- Layout und CSS: mit dem Testaufbau in `tools/harness/` (headless Chrome mit einem Mock-Home-Assistant, siehe `tools/harness/README.md`). Beispiel: `tools/harness/run.sh 390 844 '{"fixed_height_mobile":"screen"}' phone` gibt Screenshot und Grössen von Cover, Steuerung, Lautstärke und Knöpfen aus. Der Mock liefert auch 60 Einträge pro Bibliotheksseite. Ausgaben landen in `tools/harness/out/` (nicht im Repo).
- Regressionstest: `python3 -I tools/harness/regress.py` rendert 44 Fälle (alle `cover_style` in Handy / Mittel / Breit, Gruppen-Panel, Lautsprecher, Alben, Farbe aus dem Cover) und prüft den visuellen Editor (Fall `editor`: keine Option doppelt oder verloren, jede mit Beschriftung und deutscher Übersetzung) und vergleicht sie mit `tools/harness/baseline.json`. Vor jedem Release laufen lassen. Nach einer gewollten Layout-Änderung Screenshots prüfen (`--shots`), dann `--update` und `baseline.json` mit der Änderung committen. Vor einem Merge vom Original: vorher alles ok, nach dem Merge zeigt jede Meldung, was der Merge verschoben hat.
- README-Bilder des Forks: `python3 -I tools/harness/screenshots.py` (nach sichtbaren Änderungen neu erzeugen und mitcommitten). Nie echte Screenshots aus Home Assistant ins Repo.
- Alles mit Music Assistant, Diensten und echten Lautsprechern: von Hand in Home Assistant, nach dem Release über HACS.

## Wichtige Stellen (Zeilen von v2.14.0-1, können sich verschieben)
- `setConfig` rund Zeile 564: liest `fixed_height` / `fixed_height_mobile` (Zahl, `700px` oder `screen`), setzt die Klassen `fixh` / `fixhm` auf der Karte und die CSS-Variablen `--maep-fh` / `--maep-fhm`. `screen` = `100dvh` minus HA-Kopfzeile, obere und untere Safe Area und 16 px.
- `_haColor()` rund Zeile 603: Farbthemen `ha` / `ha_primary` lesen `--accent-color` / `--primary-color` aus dem HA-Theme und setzen daraus über `_setTint()` die Akzentfarben der Karte. Wird bei Theme-Wechsel neu berechnet (`set hass`). Farbthema `cover`: `_coverTint()` (bei Songwechsel in `_onHass()` und nach `_checkArt()`), Farbe aus `artTint()` (32 × 32 Pixel, kräftigste Farbfamilie, `tintFix()` für Lesbarkeit), Cache `MAEP_TINT`; nicht lesbare Cover versuchen `entity_picture_local`.
- `_speakers()` rund Zeile 1103–1125: baut die Lautsprecherliste. Zeile 1111 versteckt die Mitglieder einer MA-Sync-Gruppe, sobald die Gruppe angeboten wird, ausser mit `show_group_members`. Der Editor hat ein eigenes `_speakers()` (rund Zeile 4791).
- Gruppen-Lautstärke und Gruppen-Mute rund Zeile 1468–1540. Mit `group_volume: false` ausschaltbar. Gruppenwert wie in MA = lautester Lautsprecher (`_groupLevel`); ohne MA-Gruppenbefehl skaliert `_groupVolSpread` die Lautsprecher wie MA (`set_group_volume`: hoch Richtung 100, runter Richtung 0).
- `_artFit()` rund Zeile 1603: verkleinert das Cover. Der erste Zweig gilt für `fixed_height`: Cover so klein, dass Now Playing bis zu den Knöpfen Lyrics / Als Nächstes in die Karte passt (mindestens 120 px). Aufgerufen über den ResizeObserver (Zeile 777) → `_alignEnds()`.
- Bibliotheksseiten: `_htmlLibrary()` rund Zeile 2037. Kacheln oder Liste kommen aus dem Original (`library_view`, Knopf auf der Seite, `_rowsOn()` rund Zeile 2055; unser früheres `library_layout` gilt dort als zweiter Name). Lange A–Z-Listen (ab `NAV_MIN = 40`, Zeile 326) laden nur den sichtbaren Teil in Abschnitten von `PAGE` (`_lz…`, `list_nav`); `_lzFit()` (rund Zeile 2549) gibt der Liste bei wachsender Karte eine Bildschirmhöhe (`--lzmin`).
- CSS-Block für `fixed_height` am Ende des Stylesheets (rund Zeile 4617–4640). Er schaltet dort auch `--lzmin` ab. Die Handy-Regeln (`fixhm`) stehen in `@container maep (max-width:700px)`.
- Visueller Editor rund Zeile 4649–4960, Speichern in `_changed()` (rund Zeile 4938).
- Benutzer in MA: `ma_username` → `_maUser()`, `_svc()` (`username` bei `get_library` / `search`) und `_ma()` (`user` bei `MA_AS_USER`). `play_media` und die Warteschlange laufen weiter als Konto der Integration.
- `PAGE = 50` (Zeile 324): wie viele Einträge die Bibliotheksseiten auf einmal laden (bei `list_nav: off` bis „Mehr laden“, sonst je Abschnitt).

## Stolperfallen im CSS
- Das schmale Layout („Handy“) hängt an der Breite der Karte, nicht des Bildschirms: `@container maep (max-width:700px)`.
- Die Klasse `wrap` gibt es zweimal: der äussere Rahmen (`.box > .wrap`) und Knopfzeilen (`.row.wrap`). Regeln für den Rahmen immer mit `.box > .wrap` schreiben.
- `.main.isnow .top` und `.topbtns` haben `display:contents` (Zeile 4475); ihre Kinder sind direkt Flex-Kinder von `.main`.
- `.topbtns .pill.green` hat `flex-basis:100%`; `flex-grow:0` allein reicht nicht, es braucht `flex:none`.
- `.mini` ist auf dem Handy `sticky` mit `bottom:96px` und `margin-bottom:96px` (Zeile 4511).
- `:host(.x) .sel` schlägt ein einfaches `.sel` (höhere Spezifität).
- Im 2-spaltigen Layout (`:host(.mid) .np`) ist Now Playing ein Grid. Ein absolut platziertes Kind mit `grid-column` misst ab dem Grid-Bereich (innerhalb des Innenabstands), nicht ab `offsetParent`; darum hat `.gvols.gvpop` `grid-column:auto;grid-row:auto`.
- `scrollHeight` zählt den Rahmen nicht mit: Wer `max-height` (mit `box-sizing:border-box`) daraus setzt, muss den Rahmen addieren, sonst erscheint eine kurze Scrollleiste.
- `getGridOptions()` meldet mit fester Höhe `rows: 'auto'`, sonst 10 Zeilen wie im Original; ein `grid_options` im YAML der Karte gilt vorher.
- `_gvFit()` muss nach `_artFit()` laufen: Das Panel der Einzellautstärken hängt an der Lautstärkezeile, und die verschiebt sich, wenn das Cover kleiner wird oder überlappt.
- Absolut platzierte Elemente in einem Flex- oder Grid-Container beachten `align-self` / `justify-self`: Ein `center` lässt sie trotz `inset:0` auf den Inhalt schrumpfen (darum `align-self:stretch` beim Cover als Hintergrund).
- `.view.scroll.lnl` / `.lns` (A–Z-Listen) haben `contain:size` und `min-height:var(--lzmin)` (Zeile 4544); mit fester Höhe muss die Mindesthöhe weg, sonst ragt die Liste aus der Karte.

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
10. [x] Option `library_layout`: Bibliothek als Kacheln oder Liste (v2.13.0-9). Mit 2.14.0 durch `library_view` des Originals ersetzt; `library_layout: list` funktioniert weiter.
11. ~~Sprungleiste A–Z auf den Bibliotheksseiten~~ (gestrichen; kam dann mit 2.14.0 aus dem Original: `list_nav`).
12. [x] Original 2.14.0 per Merge übernommen (v2.14.0-1), `fixed_height` mit den neuen A–Z-Listen geprüft.
13. [x] Listenansicht auch für Podcasts, nicht nur für Hörbücher (v2.14.0-2, `_htmlPodcasts()`).
14. ~~Doppelte Scrollleiste in der Mac-App von Home Assistant~~ (nach den Änderungen bis v2.14.0-11 nicht mehr aufgetreten).
15. [x] iPhone: Long-Press auf ein Cover öffnet nur noch das Menü der Karte, nicht zusätzlich „Bild sichern“ von iOS (`-webkit-touch-callout:none`, v2.14.0-2).
16. [ ] `cover_style`: was das Cover macht, wenn Now Playing mit fester Höhe nicht Platz hat. Eine Variante nach der anderen, alle im Editor-Dropdown „Cover auf „Läuft gerade““ (Abschnitt „Layout und Cover“, nur mit fester Höhe sichtbar):
    - [x] `shrink` (Standard): Cover wird kleiner (`_artFit()`).
    - [x] `overlap`: Info-Teil schiebt sich mit Milchglas über das Cover, mindestens 45 % bleiben sichtbar; nur wenn Cover und Info untereinander stehen (v2.14.0-3). Mittig und Senderlogo im sichtbaren Teil des Covers (v2.14.0-4).
    - [x] `background`: Cover scharf als ganzer Hintergrund, Titel und Steuerung unten auf einem Verlauf; gilt mit fester Höhe immer, in jedem Layout (Klasse `bgc`, `--bgh`, v2.14.0-7). Knöpfe mit dunklem Milchglas, inaktive nur mit gedämpftem Symbol (v2.14.0-8).
    - [x] Pro Layout einstellbar: `cover_style_mobile` / `_medium` / `_wide` (`_coverStyle()`, v2.14.0-7).
    - [x] `drawer`: wie `background`, Steuerung in einer Milchglas-Schublade mit Griff; Griff oder Titel nach unten ziehen oder Griff antippen klappt sie bis auf Titel und Play/Pause zu (Klassen `drw` / `dshut`, `_drwSet()`, `_drwStart()`, localStorage `maep.drawer`; Cover-Wischen bleibt waagrecht, v2.14.0-9).
    - [x] `sticky`: Cover bleibt oben stehen (`position:sticky`, `.np` mit `overflow:clip`), der Rest gleitet beim Scrollen als Milchglas darüber; nur untereinander (Klasse `stk`, v2.14.0-10).
    - [x] Option `cover_fit` zu `background` / `drawer`: ganzes Cover als Quadrat oben über der unscharfen Kopie (`.wash`), Grösse aus `_artFit()` (`--fitw` / `--fitt`), wächst mit der zugeklappten Schublade (v2.14.0-10).
17. [x] Mit fester Höhe öffnet die Liste der Einzellautstärken (`.gvols`) als Panel nach oben über Now Playing statt nach unten (`_gvFit()`, Klasse `gvpop`, v2.14.0-4).
18. [x] Senderlogo als Quadrat mit runden Ecken; Panel der Einzellautstärken im 2-spaltigen Layout bündig; `getGridOptions()` mit fester Höhe `rows: 'auto'` (v2.14.0-5).
19. [x] Schmales Layout: − / Lautstärke / + auf eigener Zeile (`.vbr` in der Lautstärkezeile); Abstand unter dem Milchglas bei `overlap` (v2.14.0-6).
20. [x] Lautsprecherseite kompakter: runde Knöpfe + / × / Haken, „Nicht gruppierbar“ in der Statuszeile, Option `show_speaker_tips` (v2.14.0-6).
21. [x] `card_background` / `card_background_opacity`: Farbe hinter der ganzen Karte (`--maep-cardbg`, Klasse `cardbg`, `color-mix`) (v2.14.0-6).
22. [x] Einstellungen im visuellen Editor aufgeräumt (v2.14.0.13): Abschnitte Lautsprecher, Aussehen, Layout und Cover, Läuft gerade, Menütasten, Bibliothek, Wiedergabe, Lautstärke, Songtexte, Vollbild, Dieses Gerät, Erweitert; Skripte pro Lautsprecher in „Lautsprecher“ bzw. „Lautstärke“; Cover-Optionen nur mit fester Höhe, `cover_fit` nur mit `background` / `drawer`, die drei Layouts in „Cover: pro Layout anders“. Neue Option: im passenden Abschnitt von `_schema()` eintragen.
23. [x] Hauptmenü und Lautsprecherauswahl im schmalen Layout kompakter (v2.14.0-11; `.kbtn`, Klasse `kpick` auf `.main`, `.railstop`): brauchen oben viel Höhe. Entschieden: A + D. A: Lautsprecher über „Läuft auf … ▾“ auf Now Playing wählen, die eigene Lautsprecher-Zeile entfällt dort (auf den Bibliotheksseiten klein oben oder im Menü). D: Zeilen flacher (Menü-Knöpfe 44 statt 56 px, Lautsprecher-Knopf 40 px), „Alle Musik stoppen“ als rundes Symbol in der Menüzeile.
24. [x] Farbthema `cover`: Akzentfarbe aus dem laufenden Cover (`_coverTint()`, `artTint()`; graue oder nicht lesbare Cover behalten Grün; Song ohne Cover: Farbton des erzeugten Verlaufs).
25. [x] Release automatisch: `.github/workflows/release.yml` (Tag-Push `v*`, prüft `CCM_VERSION`, Text aus der Tag-Nachricht, Probelauf per „Run workflow“).
26. [x] Regressionstest im Testaufbau: `tools/harness/regress.py` mit `baseline.json` (41 Fälle, JS-Fehler, Überläufe, Scrollen, Positionen der Hauptteile).
27. ~~„Als Nächstes“ umsortieren~~ (gibt es schon aus dem Original: Song am Griff `.qgrip` ziehen oder Pfeiltasten, `_qDragStart()`, MA-Befehl `player_queues/move_item`).
28. [x] Fix vom Original übernommen (PR #19, `5d4ea12`, v2.14.0.15): Ein schärferes Song-Cover landete bei Radio im Senderlogo statt im grossen Cover (`_checkArt()`: `.art>img` statt `.art img`). Von Hand, ohne Merge.
29. [x] Editor-Prüfung im Regressionstest (Fall `editor` in `regress.py`): Jede Option kommt im Editor genau einmal vor, hat eine Beschriftung (`MAEP_ED_LABELS`) und eine deutsche Übersetzung; keine Option geht beim Umbau verloren.
30. [x] Wächter für das Original (`.github/workflows/upstream-watch.yml`, montags; braucht eingeschaltete Issues): GitHub Action prüft wöchentlich, ob `deejay4959/ma-easy-player-card` neue Commits hat, und legt im Fork ein Issue mit der Liste an.
31. [x] `card_background: cover`: dunkler Ton der Cover-Farbe hinter der Karte (`--maep-coverbg` aus `_coverApply()`, weicher Übergang), unabhängig von `color_theme`; im Editor als Schalter `maep_cardbg_cover` (wird in `_changed()` zu `card_background: cover`).
32. [x] `keep_awake` (`playing` / `true` / `always`): Bildschirm bleibt an, solange Musik läuft bzw. immer, auf jeder Seite der Karte (`_wakeSync()` in `_onHass()`, `setConfig()`, `visibilitychange`; Screen Wake Lock, nur über https; Home-Assistant-App von Hand ausprobieren).
33. [x] Sanfter Farbwechsel bei `color_theme: cover`: in JavaScript Bild für Bild über 0,7 s (`_tintFade()`, `_tintStop()`), nicht mit `CSS.registerProperty` (gälte für die ganze Seite und könnte gleichnamige Variablen anderer Karten stören); „Bewegung reduzieren“ springt. Der Testaufbau ruft vor dem Messen `_tintStop(true)` auf.
34. [x] Eigene Screenshots für die README: `tools/harness/screenshots.py` erzeugt `screenshot-fork-phone.jpg` und `screenshot-fork-medium.jpg` (Demo-Song und gezeichnetes Cover über `harness_demo`, Sprache Englisch).
35. [x] `ma_username` (v2.14.0.19): Favoriten, Bibliothek und Suche als MA-Benutzer. MA speichert Favoriten pro Benutzer; ohne `username` fragt HA bei `music_assistant.get_library` als `homeassistant_system` (die Suche nähme den angemeldeten HA-Benutzer, falls verknüpft). `_maUser()`; `_svc()` gibt `username` an `get_library` / `search`, `_ma()` gibt `user` an die MA-Befehle in `MA_AS_USER` (nur solche mit `allow_impersonation` in MA, sonst Fehler; `count`, `recommendations`, `recently_played_items` können es nicht). Testaufbau: `harness_calls` listet die Aufrufe.

## Release und Update
- Ablauf: Regressionstest laufen lassen, `CCM_VERSION` hochzählen (`2.14.0.N`) und committen, pushen. Den Release-Text (Englisch: `## Changes` …, `## Update` …) in eine Datei im Scratchpad schreiben, dann `git tag -a v2.14.0.N --cleanup=verbatim -F <datei>` und das Tag pushen. Ohne `--cleanup=verbatim` löscht git die Zeilen mit `#`.
- Die GitHub Action `.github/workflows/release.yml` erstellt dann das Release: Sie prüft, dass `CCM_VERSION` zum Tag passt und `node --check` durchgeht, und nimmt die Tag-Nachricht als Text (ohne Nachricht schreibt GitHub einen aus den Commits). Schlägt sie fehl (Actions-Tab auf GitHub): Ursache beheben, Tag lokal und auf GitHub löschen (`git tag -d`, `git push origin :refs/tags/…`) und neu setzen. Probelauf ohne Release: Actions → Release → Run workflow mit einem bestehenden Tag. Die `gh`-CLI ist lokal nicht installiert.
- Reine Änderungen an Doku oder `tools/` brauchen kein Release.
- In HACS als benutzerdefiniertes Repository, Kategorie Dashboard. HACS lädt nur `ma-easy-player-card.js` (`hacs.json`).
- Wächter: `.github/workflows/upstream-watch.yml` legt montags ein Issue (Label `upstream`) an, wenn das Original neue Commits hat; jedes Issue merkt sich den zuletzt gemeldeten Stand (`upstream-head`). Nach dem Prüfen bzw. Übernehmen das Issue schliessen.
- Kein „Sync fork“ auf GitHub: Er würde Änderungen vom Original ungeprüft über unsere legen. Übernahmen aus dem Original nur lokal per Merge (siehe Ziel) oder gezielt von Hand.
