# Layout harness

Loads `ma-easy-player-card.js` from the repository in headless Chrome, with a mock Home Assistant that has one Music Assistant speaker playing a song, and 60 items on each library page (Playlists, Artists, Albums, Radio), so **Load more** shows after the first 50. It saves a screenshot and prints the position and size of the card's main parts (cover, controls, volume row, buttons) and whether a page scrolls.

It checks layout only. Music Assistant, services and real speakers are not involved, so test everything else in Home Assistant.

```sh
tools/harness/run.sh <width> <height> '<cfg-json>' <name> [view]

tools/harness/run.sh 390 844 '{"fixed_height_mobile":"screen"}' phone          # Now Playing, phone
tools/harness/run.sh 1200 900 '{"fixed_height":700}' search search             # Search page, desktop
tools/harness/run.sh 390 844 '{"library_view":"list"}' albums albums           # Albums as a list, phone
```

- `width` and `height` are the browser window in pixels; the card fills the width minus 16 px, below a 56 px stand-in for the Home Assistant top bar.
- `cfg-json` is added to the card config (`type` and `entity` are set already). Add `"harness_mq": true` to have Music Assistant Queue Actions (`mass_queue`) answer too, with 12 podcasts (use it with `"show_podcasts": true` and the view `podcasts`).
- `"harness_group": true` makes the speaker play as a group with two more (Kitchen, Bathroom), and adds a fourth speaker outside the group (Office); `"harness_ls": {"maep.drawer": true}` puts values in localStorage before the card loads (here: a shut drawer; every run starts with an empty localStorage); `"harness_scroll": 200` scrolls the card's page by 200 px once loaded; `"harness_pic": true` gives the song a cover picture (a square test pattern with TOP / BOTTOM), so cropping shows; `"harness_click": "<selector>"` clicks that element once the card is loaded, e.g. `"[data-a=gvols]"` to open each speaker's volume.
- `"harness_calls": true` lists every service call after the RESULT line (`CALL get_library {"username":…}`, `CALL send_command music/… {"user":…}`), e.g. to see that `ma_username` goes along: `tools/harness/run.sh 1000 900 '{"harness_calls":true,"harness_mq":true,"ma_username":"testuser"}' calls playlists`.
- The sizes are printed from a second Chrome run that doesn't paint, so after `harness_click` they can show the state before the card's last fit (`_artFit`, `_gvFit`). The screenshot always shows the final state.
- `view` opens a menu page: `discover`, `playlists`, `artists`, `albums`, `radio`, `podcasts`, `search`, `speakers`.
- Screenshot and page go to `tools/harness/out/<name>.png` / `.html`; the folder is not committed.
- Needs Python 3 and Google Chrome. On macOS Chrome is found by itself; elsewhere set `CHROME=/path/to/chrome`.

## Regression test

`regress.py` renders a fixed list of 44 cases and compares them with `baseline.json`: Now Playing without and with a fixed height in every `cover_style` (also `cover_fit` and a shut drawer), each speaker's volume panel open, the Speakers page and the Albums page as tiles and as a list, each in the phone (390 × 844), medium (1000 × 900, two columns) and wide (1400 × 900) layout, plus a few single options (among them `color_theme: cover` with and without a cover picture, and `card_background: cover`). It takes about 35 seconds.

```sh
python3 -I tools/harness/regress.py            # compare with baseline.json
python3 -I tools/harness/regress.py drawer     # only the cases whose name contains "drawer"
python3 -I tools/harness/regress.py --shots    # also a screenshot per case in tools/harness/out/regress/
python3 -I tools/harness/regress.py --update   # write baseline.json from this run
```

- Always reported: JavaScript errors, and parts that stick out of the card.
- The case `editor` checks the visual editor (`_schema()`, built in English for a few configs that together show every option): no option twice, every option with a label in `MAEP_ED_LABELS`, every label, help text, section title and dropdown choice with a German translation in `MAEP_STRINGS.de`, and no option gone against the baseline. A new option shows as "new in the editor": check it, then `--update`. `python3 -I tools/harness/regress.py editor` runs only this check (a few seconds).
- Compared with the baseline: the card's classes, its accent color (`--g`) and background, which parts scroll, and the position of the main parts (cover, title, controls, volume row, drawer grip, …), with 2 px tolerance. A finding names the part and its old and new box (top, bottom, left, right, in px from the card's top left corner).
- A finding is not always a bug: after an intended layout change, check the screenshots (`--shots`), then `--update` and commit `baseline.json` with the change.
- Before a merge from the original: run it on the old state (all ok), merge, run it again; every finding is something the merge moved.
- The baseline depends on Chrome's version and fonts. After a Chrome update a run on an unchanged card can find small shifts: check them once, then `--update`.
- Before measuring, the test runs the card's `_alignEnds()` once (cover and panel fit), as a browser does after a redraw, and ends a color blend in progress (`_tintStop(true)`, `color_theme: cover`): Chrome's `--dump-dom` doesn't always draw frames, so neither would run by itself.

## README screenshots

`screenshots.py` makes the fork's pictures in the README: `screenshot-fork-phone.jpg` (four phone views side by side) and `screenshot-fork-medium.jpg` (the two-column layout), at twice the resolution, with the harness's top bar cut off.

```sh
python3 -I tools/harness/screenshots.py
```

- They use `"harness_demo": true`: a made-up song (Evening Glow, Sample Artist) with an abstract cover drawn in `test.js`, and a speaker called Living Room. No real album art, no private names.
- The card is set to `language: en`. Which views it shows is set at the top of `screenshots.py`.
- Needs macOS's `sips` to turn the PNGs into JPEGs; the single shots stay in `tools/harness/out/shots/`.
