# CLAUDE.md – Fork von ma-easy-player-card

Fork von `deejay4959/ma-easy-player-card` (Home-Assistant-Karte für Music Assistant, eine einzige JS-Datei, MIT-Lizenz).
Der Fork gehört `salentizzero` und ist öffentlich. Hier dürfen keine privaten Daten stehen (keine IPs, Tokens, Domains).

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
- `CCM_VERSION` (Zeile 7, aktuell `'2.13.0-2'`) ist die Versionsnummer der Karte und muss zum Release-Tag passen: Tag = `v` + `CCM_VERSION` (Tag `v2.13.0-2` → `'2.13.0-2'`). Vor jedem Release zuerst `CCM_VERSION` hochzählen und committen, dann das Tag setzen. Der Wert steckt in der jsDelivr-Adresse der Sendspin-Datei (rund Zeile 357), die auf diesen Fork zeigt; ohne passendes Tag findet sie die Datei dort nicht.
- Vor jedem Commit: `node --check ma-easy-player-card.js`.
- Ein Commit pro Änderung.
- Neue Config-Optionen in snake_case. Soll eine Option im visuellen Editor erscheinen, braucht sie einen Eintrag in `MAEP_ED_DEFAULTS` (rund Zeile 3545), im Schema (rund Zeile 3736) und im Beschriftungsblock (rund Zeile 3590). Ein Boolean mit Wert `true` bleibt beim Speichern im Editor auch ohne diese Einträge erhalten.
- Es gibt keine automatischen Tests. Geprüft wird von Hand in Home Assistant.

## Wichtige Stellen (Zeilen von v2.13.0, können sich verschieben)
- `_speakers()` rund Zeile 882–903: baut die Lautsprecherliste. Zeile 890 versteckt die Mitglieder einer MA-Sync-Gruppe, sobald die Gruppe angeboten wird.
- Gruppen-Lautstärke und Gruppen-Mute rund Zeile 1136–1200. Mit `group_volume: false` ausschaltbar. Gruppenwert wie in MA = lautester Lautsprecher (`_groupLevel`); ohne MA-Gruppenbefehl skaliert `_groupVolSpread` die Lautsprecher wie MA (`set_group_volume`).
- Visueller Editor rund Zeile 3540–3830, Speichern in `_changed()`.

## Aufgaben
1. [x] Option `show_group_members` (Standard aus): Mitglieder einer Sync-Gruppe zusätzlich zur Gruppe anzeigen. Änderung: in Zeile 890 die Bedingung um `&& !this._config.show_group_members` ergänzen.
2. [x] Schalter für `show_group_members` im visuellen Editor (Default, Schema, Beschriftung).
3. [x] Release anlegen (siehe unten) und in HACS testen.
4. [x] Testen: Was passiert, wenn man ein Mitglied wählt, während die Gruppe ebenfalls sichtbar ist?

## Release und Update
- Release auf GitHub mit Tag `v2.13.0-N` (N hochzählen, gleich wie `CCM_VERSION`), Ziel `main`.
- In HACS als benutzerdefiniertes Repository, Kategorie Dashboard.
- Kein „Sync fork“ mehr: Er würde Änderungen vom Original über unsere legen und Konflikte erzeugen. Einzelne Verbesserungen aus dem Original nur gezielt und von Hand übernehmen.
