# CLAUDE.md – Fork von ma-easy-player-card

Fork von `deejay4959/ma-easy-player-card` (Home-Assistant-Karte für Music Assistant, eine einzige JS-Datei, MIT-Lizenz).
Der Fork gehört `salentizzero` und ist öffentlich. Hier dürfen keine privaten Daten stehen (keine IPs, Tokens, Domains).

## Zusammenarbeit
- Antworte auf Deutsch. Commit-Nachrichten kurz und auf Englisch.
- Gib fertige, direkt verwendbare Änderungen aus, keine losen Schnipsel.
- Wenn ich dich korrigiere, übernimm die Korrektur sofort.
- Bevor du etwas behauptest, schau im Code nach. Sag klar, was du geprüft hast und was nur eine Vermutung ist.

## Ziel
So wenige Änderungen wie möglich gegenüber dem Original, damit sich Updates vom Original leicht übernehmen lassen.
Neue Optionen sind standardmässig aus, damit sich die Karte ohne Option wie das Original verhält.

## Regeln
- `CCM_VERSION` (Zeile 7, aktuell `'2.13.0'`) nicht ändern. Der Wert steckt in der jsDelivr-Adresse der Sendspin-Datei (rund Zeile 357) und zeigt auf das Original-Repo. Unser Stand wird nur über das Git-Tag unterschieden.
- Vor jedem Commit: `node --check ma-easy-player-card.js`.
- Ein Commit pro Änderung.
- Neue Config-Optionen in snake_case. Soll eine Option im visuellen Editor erscheinen, braucht sie einen Eintrag in `MAEP_ED_DEFAULTS` (rund Zeile 3545), im Schema (rund Zeile 3736) und im Beschriftungsblock (rund Zeile 3590). Ein Boolean mit Wert `true` bleibt beim Speichern im Editor auch ohne diese Einträge erhalten.
- Es gibt keine automatischen Tests. Geprüft wird von Hand in Home Assistant.

## Wichtige Stellen (Zeilen von v2.13.0, können sich verschieben)
- `_speakers()` rund Zeile 882–903: baut die Lautsprecherliste. Zeile 890 versteckt die Mitglieder einer MA-Sync-Gruppe, sobald die Gruppe angeboten wird.
- Gruppen-Lautstärke und Gruppen-Mute rund Zeile 1136–1200. Mit `group_volume: false` ausschaltbar.
- Visueller Editor rund Zeile 3540–3830, Speichern in `_changed()`.

## Aufgaben
1. [ ] Option `show_group_members` (Standard aus): Mitglieder einer Sync-Gruppe zusätzlich zur Gruppe anzeigen. Änderung: in Zeile 890 die Bedingung um `&& !this._config.show_group_members` ergänzen.
2. [ ] Schalter für `show_group_members` im visuellen Editor (Default, Schema, Beschriftung).
3. [ ] Release anlegen (siehe unten) und in HACS testen.
4. [ ] Testen: Was passiert, wenn man ein Mitglied wählt, während die Gruppe ebenfalls sichtbar ist?
5. [ ] Optional: beim Entwickler ein Issue oder einen Pull Request für die Option anlegen.

## Release und Update
- Release auf GitHub mit Tag `v2.13.0-N` (N hochzählen), Ziel `main`.
- In HACS als benutzerdefiniertes Repository, Kategorie Dashboard.
- Änderungen vom Original holen: auf GitHub „Sync fork“. Konflikte sind vor allem an Zeile 890 zu erwarten.
