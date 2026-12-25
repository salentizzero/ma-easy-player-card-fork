# MA Easy Player

A simple, touch-friendly [Music Assistant](https://www.music-assistant.io/) player card for Home Assistant dashboards. It's built for wall tablets, desktop and mobile dashboards: big album art, large buttons, and navigation that doesn't make you dig.

> **This is a fork** of [MA Easy Player](https://github.com/deejay4959/ma-easy-player-card) by deejay4959 (Doug Middlebrooks), based on v2.14.0 and developed on its own. All credit for the card goes to the original author. Differences from the original:
>
> - **Group volume follows Music Assistant.** A group's volume is the level of its loudest speaker, the same value Music Assistant shows. − / + and the volume bar scale every speaker toward 0 or 100 and keep their balance, as Music Assistant does. This also fixes + lowering the group volume or doing nothing.
> - **`show_group_members`** (off by default): also list the speakers of a Music Assistant sync group on their own, next to the group. Switch in the visual editor under **Speakers**.
> - **Colors from Home Assistant:** `color_theme: ha` uses the accent color of your Home Assistant profile or theme, `ha_primary` its primary color. They follow a theme change by themselves. `color_theme: cover` takes the strongest color of the song's cover, and blends to the next one with each song (grey or black-and-white covers keep green).
> - **`fixed_height` and `fixed_height_mobile`:** keep the card at one height (pixels, or `screen` for the visible screen below the top bar), and every page scrolls inside it. On Now Playing the cover shrinks until everything fits; in the phone layout the controls are a little smaller. Set them under **Layout and cover**. On a sections dashboard the card then takes as many rows as it needs, so it doesn't run into the next section.
> - Library pages load 50 items at a time instead of 120 (also the size of each part the A–Z lists load). `library_layout: list` from earlier fork versions still works; it is now called `library_view`.
> - **`cover_style`:** with a fixed height, what the cover does on Now Playing: get smaller (default), `overlap` (the song and controls slide over it on a frosted panel) `background` (the cover fills all of Now Playing, the song and controls lie on a gradient) `drawer` (the same, with the song and controls in a drawer that folds down to the title and play / pause) or `sticky` (the cover stays at the top and the rest scrolls over it). **`cover_fit`** shows the whole cover as a square over a blurred copy with `background` and `drawer`. **`cover_style_mobile`**, **`cover_style_medium`** and **`cover_style_wide`** set it differently for each layout, so one card can look different on a phone, a desktop and a panel view.
> - **Each speaker's volume opens upward** with a fixed height: the list for a group opens as a panel over Now Playing, above the volume row, instead of making the page longer.
> - **Phone layout: volume on a row of its own.** With the sleep timer, sound or group buttons, − / volume bar / + get the full width on a second row, so the bar is easier to use. With `cover_style: overlap` the frosted panel keeps a gap to the Lyrics / Up next buttons.
> - **A more compact Speakers page:** round buttons on each speaker's name row (+ to add, × to remove, a check for the selected one) instead of a row of words, "Can't group" in the status line, and "Playing on" on one line with the speakers. **`show_speaker_tips: false`** hides the tips there.
> - **`card_background` and `card_background_opacity`:** a color behind the whole card, with an opacity, instead of leaving it see-through; `card_background: cover` takes a dark shade of the song's cover color and fades to the next one with each song. Set them under **Look**.
> - **Station logo** on a radio song's cover is a rounded square.
> - **More room in the phone layout:** tap "Playing on …" above the song to pick a speaker, so Now Playing needs no speaker row (it stays with `show_playing_on: false`); the menu row is flatter, with **Stop all music** as a red button at its end; the speaker button on the other pages is a little lower.
> - **Podcasts as a list too:** the tiles / list button on the Podcasts page also works for podcasts, not only for audiobooks.
> - **`keep_awake`:** keeps the screen on while music plays (`playing`) or always (`always`), for wall tablets. Set it under **Now Playing**.
> - **`ma_username`:** favorites, library pages and search as your Music Assistant user. Music Assistant keeps favorites per user, and without this Home Assistant asks as its own account (`homeassistant_system`), so the card's Favorites differ from the Music Assistant app. Set it under **Library**.
> - **A tidier visual editor:** the settings are grouped by topic (Speakers, Look, Layout and cover, Now Playing, Menu buttons, Library, Playback, Volume, Lyrics, Full screen, This device, Advanced), the per-speaker scripts sit in the section they belong to, and the cover options only show with a fixed height. The YAML options are unchanged.
> - Versions are tagged `v2.14.0.N` (four numbers, so Home Assistant's update check sees each new version; up to v2.14.0-12 they were tagged `v2.14.0-N`, and from v2.14.0-10 on HACS didn't offer those as an update).
>
> The rest of this README is the original documentation, with the install link and options updated for this fork.

**The fork at a glance** (made with the test setup in `tools/harness`, a made-up song and cover):

![Phone layout: the cover as the background, the controls in a drawer, the drawer folded with the whole cover, and colors from the cover](screenshot-fork-phone.jpg)

![Two-column layout with the accent color and card background taken from the cover](screenshot-fork-medium.jpg)

*The pictures below are from the original.*

![Now Playing](screenshot.jpg)

| Discover | Search | Artists |
|---|---|---|
| ![Discover](screenshot-discover.jpg) | ![Search](screenshot-search.jpg) | ![Artists](screenshot-artists.jpg) |

**On a phone:**

<img src="screenshot-phone.jpg" alt="Phone layout" width="300">

**Lyrics View:**
![Lyrics](screenshot-lyrics.png)

**Queue Save View:**
![Queue Save](screenshot-queue-save.png)

---

## ⚠️ Please read first: I'm not a developer

I'm a Home Assistant hobbyist, not a programmer. I built this card with a lot of help from Claude (Anthropic's AI assistant) because I couldn't find a music card that was truly easy to use, especially for stopping music, clearing the queue and grouping speakers.

What that means for you:

- **Provided as-is.** It works well in my house, but I can't promise it will work in yours.
- **Support is limited.** I'll read issues when I can, but I can't fix every bug or build every feature request myself.
- **Enhancements are welcome from the community.** If you can code and want to improve it, please open a pull request, or fork it and make it your own. That's the best way this card will get better.

---

## What's new in 2.14.0

A big one again, with a lot of it from @Schlichi83. Thank you!

- **Fix: the long-press menu on touch screens.** Lifting your finger could close the menu right away or pick the entry under it. Thanks to @Schlichi83 (#18).
- **Move through long lists quickly.** Artists, Albums, Playlists, Radio and Audiobooks (sorted A–Z) get a slider on the right edge: grab it and a box shows the letter you're at. Prefer letters? Choose a # A–Z bar instead under Layout and buttons → Long lists. The card only loads the part you jump to, so it works with big libraries, and there's no more "Load more" on these lists.
- **Tiles or a list.** A button at the top of Artists, Albums, Playlists, Radio and Audiobooks switches between big tiles and a compact list.
- **Speakers page.** Speakers with music show their cover, play/pause and volume, so you can change them without selecting them first. Tap a speaker to select it. Thanks to @Schlichi83 (#18).
- **Up next:** drag a song by its grip to move it, swipe it left and tap **Remove** to take it out (or set `swipe_remove: instant` to skip the tap). Thanks to @Schlichi83 (#18).
- **Add to a playlist.** The list icon beside the heart puts the current song into one of your playlists, or a new one. Thanks to @Schlichi83 (#18).
- **Collect songs for later.** With nothing playing, Add to queue and Play next put songs into Up next without starting them; press Play when you're ready. Thanks to @Schlichi83 (#18).
- **Audiobooks** have their own page to continue listening or start over, and the ones you started are at the top. Thanks to @Schlichi83 (#18).
- **Covers over https.** Playlist and local-file covers that stayed colored tiles on an https dashboard now show, through Home Assistant (needs `mass_queue`). Thanks to @Schlichi83 (#18).
- **The menu stays in view.** On phones the menu row stays at the top while you scroll, and tapping a menu button takes you to the top of that page. On dashboards that let the card grow, long lists now scroll inside the card.
- **Back keeps your place.** Going back from an artist or album page returns to the same spot in the list.
- **TV and wall views (`display_only`):** the album art is back to its full size (it had shrunk since 2.12.1), and the song title and progress bar sit at the bottom beside it.
- **Long song titles** get the full width on Now Playing, and one that doesn't fit on two lines scrolls by slowly; the heart and add-to-playlist buttons moved to the artist's line.
- **Fix: Up next could show an old list.** After starting the same playlist again, a shuffle or a move, tapping a song could answer "Couldn't play that". The card now checks the list against Music Assistant and reads it again when it's out of date.
- **Fix: one-tap groups can be deleted on wall tablets.** Long-press a saved group; the question now shows inside the card, because kiosk browsers don't always show the browser's own box.
- **Also:** a clear notice when Music Assistant can't be reached, and square playlist tiles (`playlist_tiles: square`). Thanks to @Schlichi83 (#18).

## What's new in 2.13.0

A big release, mostly from @Schlichi83. Thank you!

- **Color themes.** Pick the card's accent color under Layout and buttons → Color: green (as before), pink, blue, purple, orange or teal. Radio covers can also show the station's logo as a small badge. Thanks to @Schlichi83 (#12).
- **Artist and album pages.** Tapping an artist shows all their albums, and tapping an album or playlist opens its song list. Each page has its own Play button, and the play button on a tile still plays right away. You can switch back to "tap plays it" under Advanced. Thanks to @Schlichi83 (#15, #17).
- **Long-press menu.** Long-press (or right-click) a song, album, playlist, artist or station for Play, Shuffle, Play next, Add to queue and Add to favorites.
- **Recently heard.** When nothing is playing, Now Playing shows the artists, albums and playlists you played last, one tap away. Thanks to @Schlichi83 (#17).
- **Swipe the cover** left for the next song, right for the previous one. Thanks to @Schlichi83 (#17).
- **Back to Now Playing.** On wall tablets, the card can return to Now Playing after a set time without a touch (Advanced → Back to Now Playing). Thanks to @Schlichi83 (#17).
- **Seek like the Music Assistant app.** Drag the song's progress bar to jump anywhere in it. Thanks to @Schlichi83 (#11).
- **Radio:** song titles in RDS style are read correctly, "***" lines count as talk, and a station that stops updating falls back to its own name and logo. Thanks to @Schlichi83 (#13, #17).
- **Podcasts pick up where you left off.** Thanks to @Schlichi83 (#14).
- **Fixes:** the middle layout no longer flickers at some heights (thanks to @Schlichi83, #16); the volume bar has full room while nothing plays; and on narrow phones Lyrics, Instant mix and Up next stay on one line.

## What's new in 2.12.1

- **German, and a language option.** The card now speaks German: menus, buttons, messages and the visual editor. It follows the language of your Home Assistant profile, or you can pick one per card under Advanced → Language. Other languages can be added the same way. Thanks to @Schlichi83 (#8).
- **The layout follows the card's own width.** A card in a narrower column, for example next to a sidebar, now gets a layout made for that width instead of a cramped desktop one. On cards that are about 700–1100 px wide and tall enough, the cover and song sit side by side on top, with the controls and volume across the full width below. Thanks to @Schlichi83 (#6).
- **Better on tablets and smaller screens:**
  - Full screen leaves room for the controls, so the buttons stay round and the volume bar is usable.
  - With each speaker's volume open, the song title no longer slides under the Lyrics / Up next buttons.
  - On a tablet held upright, the cover shrinks just enough for the volume row to fit on screen. Phones are unchanged.
- **Group volume touch-ups.** Going full screen closes each speaker's volume list (the two-speaker button opens it again), and long speaker names use two lines instead of being cut off.
- **Tidier visual editor.** Every section starts collapsed.

## What's new in 2.12.0

- **Group volume.** When you play to a group, the volume bar and mute control the whole group, using Music Assistant's own group volume (with Music Assistant Queue Actions; without it, the card moves every speaker by the same amount). A new two-speaker button next to mute shows each speaker's own volume and mute, and hides them again. Set `group_volume: false` to control only the selected speaker, as before. Thanks to @badgerspoke for the idea and the first version (#4).
- **Drag the volume bar.** Besides tapping and − / +, you can now drag any volume bar, and a small bubble shows the level as you drag. Thanks to @Schlichi83 (#7).
- **− / + land on whole steps.** With a step of 5, a speaker at 48 goes to 50 or 45, so grouped speakers are easy to line up.
- **Clear in Up next works again** with the current Music Assistant Queue Actions, which had started refusing it or clearing only part of the list. Thanks to @Schlichi83 (#10).
- **More search results.** The new `search_limit` option (also in the visual editor) sets how many songs, artists, albums and so on Search shows per kind: 12 by default, up to 200. Thanks to @Schlichi83 (#9).
- **Album art over https.** When Home Assistant is opened through https, Music Assistant's covers were blocked by the browser. The card now uses Home Assistant's own image proxy in that case. Thanks to @Schlichi83 (#5).
- **Long speaker names** on the Speakers screen now wrap onto a second line instead of hiding under the buttons. Thanks to @badgerspoke.

## What's new in 2.11.0

- **Podcasts and audiobooks.** A new **Podcasts** menu button shows the shows in your Music Assistant library. Tap a show for its episodes, newest first, with how much is left on ones you started, or tap **Play the latest episode**. Audiobooks get their own tab, with a bar showing how far you got. The button appears by itself once Music Assistant has podcasts or audiobooks (`show_podcasts: false` hides it). Search has a **Podcasts** filter too, so you can find a new show and open it straight from the results.
- **Back 10 / Ahead 30** in place of shuffle and repeat while an episode or audiobook plays. Lyrics and Instant mix are hidden for them.
- **Transcripts.** Episodes that publish a transcript get a **Transcript** button in place of Lyrics. It follows along like lyrics, shows who is speaking, and you can tap a line to jump there (`transcripts: false` hides it).
- **Favorites.** A heart beside the song title on Now Playing marks the song (or the station) as a Music Assistant favorite. Playlists, Artists, Albums and Radio have a **Favorites** button that shows only your favorites (`favorites: false` hides both).
- **Power buttons.** On the Speakers screen, speakers that Music Assistant can switch on and off (a power control set in Music Assistant, such as a receiver or TV through Home Assistant) get a power button, and show "Off" when they're off (`power_buttons: false` hides them).
- **Clearer messages when something won't play.** Instead of a short pop-up, a box explains what happened in plain words, for example that a station needs adding to the library again (SiriusXM changed its station IDs in Music Assistant 2.11) or that a speaker didn't switch on, with Music Assistant's own message below.
- **Tidier radio.** Some stations (iHeart's, for example) send coded lines like `text="Song" song_spot="M"…`. The card now shows just the artist and song. Talk stations that send only the show's name show the show as the title with the station under it. Stations with no logo show a radio picture, and shuffle and repeat are faded on live radio, where they don't do anything.
- **Better search.** Your own library's matches come first in each row. If nothing in your library matches (a typo, or a different spelling), close matches from your library show on top under "did you mean" ("beetles" finds the Beatles). The search box remembers your last 8 searches: they show when the box is empty, and tapping one searches it again.
- **Pause on a speaker group stays paused.** Music Assistant reports a paused group as stopped, so the card used to jump to another playing speaker and leave the Pause button up. Now a pause made in the card keeps the song on screen as "Paused on …" with a Play button, until it plays again, you press Stop or pick another speaker. The play/pause button also switches the moment you tap it instead of after 2–3 seconds, and Stop shows "Nothing playing" straight away.

Favorites, power buttons, podcasts, audiobooks and transcripts need Music Assistant Queue Actions (`mass_queue`).

## What's new in 2.10.1

- **Works with Music Assistant Queue Actions (`mass_queue`) 1.0.0 and Music Assistant 2.11.** `mass_queue` 1.0.0 changed how it hands Music Assistant's answers back to the card, so after updating it the card got empty answers: Up next (when read straight from Music Assistant), sync groups on the Speakers screen, the Sound button's on/off state, Discover, Instant mix, the sleep timer, the Smart fades/Autoplay switches, Save queue and This device stopped working. The card now reads both the old and the new format, so it works with any `mass_queue` version.
- **No more errors when Music Assistant answers with nothing.** With `mass_queue` 1.0.0, a command that has nothing to send back (no sleep timer set, turning Smart fades on or off, clearing the timer) showed up as an error even though it worked. The card now treats that as a normal, empty answer.

**Tip for SiriusXM users on Music Assistant 2.11:** SiriusXM channels have new IDs in 2.11. Most saved stations pick up the new ID by themselves, but if one now says "The requested media item could not be found", search for the station in Music Assistant and add it to your library again. It joins the saved station and stays a favorite.

## What's new in 2.10.0

- **LIVE on radio.** Radio stations have no song length, so in place of a progress bar stuck at 0:00, Now Playing shows a red dot and **LIVE**.
- **Reorder Up next.** Each song in the Up next tray has small ▲ / ▼ buttons to move it up or down one place.
- **Play next.** Songs in Search have a new Play next button beside **+**. Play next puts the song right after the one playing; **+** still adds it to the end.
- **Smart fades and Autoplay switches** at the top of the Up next tray, with an ⓘ that explains each one. Smart fades blends songs into each other; Autoplay keeps adding songs when the queue runs out. Both are Music Assistant's own settings for that speaker. Set `queue_settings: false` to hide them.
- **Sleep timer.** A moon button left of the Sound button sets Music Assistant's own sleep timer (15, 30, 45, 60 or 90 minutes), so the speaker stops by itself even with no screen open. While a timer runs the moon lights up and shows the minutes left; tap it to change the time or turn it off. Set `sleep_timer: false` to hide it.
- **Speakers hidden in Music Assistant stay hidden.** A speaker set to "Hide in UI" in Music Assistant no longer shows on the Speakers screen, unless you list it in `include`.
- **No more stretched YouTube Music covers.** Some YouTube Music tracks come with a widescreen video thumbnail of the cover stretched to fit. The card now treats much-wider-than-tall art like low-resolution art and looks up the proper square cover (when the artist matches). It also tries an album with that name, for tracks like "December (Full Album)".
- **Full screen goes back to normal when the music stops.** Pause still keeps full screen; when music is stopped for 3 seconds the regular view comes back, and the next song goes full screen again after the usual short wait.

All of these need Music Assistant Queue Actions (`mass_queue`), except LIVE, Play next and full screen.

## What's new in 2.9.1

- **Album art fix.** If Music Assistant sends a plain grey "no cover" picture (YouTube Music's default disc), sends no picture at all, or the picture fails to load, the card now looks the song up the same way as Sharper album art and shows the real cover when the artist and title match. `min_art_width: 0` turns this off too.

## What's new in 2.9.0

- **Sound (equalizer).** A new Sound button sits just left of the volume icon on Now Playing. It opens a small panel with an on/off switch, four presets (Flat, Bass boost, Vocals, Bright) and Bass / Mid / Treble sliders (±12 dB). It uses Music Assistant's own tone controls, so the settings are saved in Music Assistant per speaker and every screen (and the Music Assistant app) uses the same sound. For a sync group, the same settings go to each speaker in the group. Any other sound settings you've set up in Music Assistant are kept. The button is grey when the equalizer is off and lights up cyan when it's on. Needs `mass_queue`. Set `equalizer: false` to hide it.
- **This device:** the phone's lock screen and car Bluetooth displays now get the song's length and position, so they show the right running time.

## What's new in 2.8.1

- Sharper art now prefers the song's original album over greatest-hits, live and soundtrack albums.

## What's new in 2.8.0

- **Sharper album art.** Live radio like SiriusXM often sends tiny thumbnail art. When the art is narrower than `min_art_width` (400 px by default) and the song has an artist and title, the card looks it up on Apple's iTunes Search, then MusicBrainz / Cover Art Archive, and shows the sharper copy (up to 1200 px). The swap happens as the song starts, with a quick fade. No account or key needed. It's only used when the artist matches; otherwise the original art stays, so talk shows, sports and ads keep their station art. Set `min_art_width: 0` to turn it off. The browser console lists each song whose art was replaced or couldn't be improved.

## What's new in 2.7.2

- **Fix (phones):** the now-playing bar at the bottom no longer covers the last item on a screen. On the Speakers list the bottom speaker's buttons were hidden behind it and couldn't be scrolled clear (issue #2).

## What's new in 2.7.1

- **Experimental: this device as a speaker** (`this_device`, off unless you add it). See [This device as a speaker (experimental)](#this-device-as-a-speaker-experimental). On phones it needs Chrome: the Home Assistant app stops the music a few seconds after the screen locks, and the card now says so in that case.
- New companion file **`ma-easy-player-sendspin.js`**, loaded only when this is turned on.

## What's new in 2.6.2

- **Up next tray works with Tidal** ([#1](https://github.com/deejay4959/ma-easy-player-card/issues/1)): some Tidal songs made the Queue Actions integration (`mass_queue`) reject the whole queue ("expected bool at 'favorite'"), so the tray stayed empty. When that happens, the card now reads the upcoming songs straight from Music Assistant instead.

## What's new in 2.6.1

- **Up next tray with more setups:** if a speaker is playing from a queue that belongs to another player (for example a group it's part of), the tray now shows that queue instead of "empty", and tapping, removing or clearing songs acts on it.
- **Clearer errors:** if the queue can't be loaded, the tray says why instead of showing "Queue is empty", and the reason is logged in the browser console.

## What's new in 2.6.0

- **Choose which menu buttons show:** turn off any of **Discover**, **Playlists**, **Artists**, **Albums**, **Radio** or **Search** that you don't use (`show_discover`, `show_playlists`, `show_artists`, `show_albums`, `show_radio`, `show_search`, all `true` by default). Now Playing always shows. In the visual editor they're in the new **Menu buttons** section. Thanks to the community member who suggested it!
- **Instant mix works with streaming services** ([#1](https://github.com/deejay4959/ma-easy-player-card/issues/1)): if the playing song isn't in your `mix_provider` library (Plex by default), for example a song from Tidal or Spotify, the mix now comes from the service the song is playing from, like Music Assistant's own "endless" mix. Plex users see no change.

## What's new in 2.5.0

- **Volume for IR soundbars and other devices that can't report their level:** a speaker's volume (`volume_entities`) can now point to a number helper (`input_number`) instead of a media player. The volume slider and its − / + buttons show and set that number, using the helper's min to max as 0–100%. An automation then turns each change into volume up or down presses, for example through an IR blaster.
- **Mute icon from a helper** (`mute_states`): map a speaker to an `input_boolean` and the mute icon follows it. Pair it with a `mute_scripts` script that presses mute and toggles the helper, so the icon is right even when the device itself can't say whether it's muted.
- Both options are in the visual editor under the per-speaker sections.

## What's new in 2.4.0

- **Visual editor:** set the card up with Home Assistant's own form instead of YAML. Pick speakers, scripts and switches from dropdowns, flip features on and off, and use number boxes and sliders for timings. Settings are grouped into sections (Speakers, Layout and buttons, Full screen, Lyrics, Playback features, per-speaker scripts and receivers, Advanced), and fields only appear when they apply. Settings left at their defaults stay out of your YAML. Top buttons (`chips`) and one-tap groups (`presets`) are kept exactly as they are and edited with **Show code editor**. Your existing YAML keeps working.
- **Easier to add:** picking the card from the card picker now starts it on your first available Music Assistant speaker.
- **Better editor preview:** in the card editor, the preview shrinks the whole card to fit instead of squeezing its layout.
- **Background blur** (`background_blur`): how soft the album-art background is, from `0` (sharp) to `150`. The default is `70`, the same look as before.
- **Hide "Playing on …"** (`show_playing_on: false`): removes the small line above the song title for a cleaner look.

![Visual editor](screenshot-editor.jpg)

## What's new in 2.3.0

- **Lyrics** (`lyrics: true`): a **Lyrics** button on Now Playing swaps the album art for scrolling, time-synced lyrics. The current line is highlighted and kept in the middle, upcoming lines are dimmed, and lines already sung are dimmer still. Lyrics stay up in full-screen mode. Tap a line to jump the song to that spot. Songs that only have plain (unsynced) lyrics show them as a list you can scroll. Lyrics come from [LRCLIB](https://lrclib.net), a free public lyrics database (the same one Music Assistant uses), so there's nothing to install or sign up for; the screen showing the card just needs internet access. Each screen remembers whether you left lyrics on, or point every card at one `input_boolean` with `lyrics_entity` so lyrics turn on and off everywhere at once, including TV views. With `display_only: true` plus `lyrics: true`, a TV or wall screen shows the lyrics in place of the album art whenever that switch is on. If the highlight runs a little ahead of or behind the singing on your speaker, nudge it with `lyrics_offset` (seconds).
- **Save the queue as a playlist** (`save_playlist: true`): a green **Save** button in the Up next tray saves the current song plus everything up next as a new playlist in your Music Assistant library (needs `mass_queue`). After an Instant mix, the playlist starts at the song the mix was built from, so it includes the mix songs that already played. Otherwise, if songs already played, the card asks whether to include them.
- **Progress and lyrics stay in step on every screen:** the card now corrects for a screen whose clock is a few seconds off from Home Assistant's, so the progress bar and lyrics highlight match across tablets, phones and TVs.
- **Speakers that wake up when you play:** a speaker listed in `before_play_scripts` now stays on the Speakers screen while it's offline (shown as "Asleep · wakes when you play"). Pick it and press play, and its script runs first, for example to start a TV's kiosk app over ADB before the music begins.
- **Name boxes inside the card:** naming a playlist or a one-tap group now uses a box inside the card instead of the browser's pop-up, which could leave a tablet's on-screen keyboard stuck open.

## What's new in 2.2.0

- **Full-screen mode:** on Now Playing, hide the navigation rail and the top buttons so the album art and song fill the screen. Playback controls and volume stay. Tap the expand button to go full screen (on phones it's a **Full screen** button under the volume slider); tap the collapse icon in the top-right corner, or anywhere that isn't a control, to bring the menus back. It's off by default: turn it on with `fullscreen: true`.
- **Auto full screen:** while music is playing on Now Playing, the card goes full screen after 15 seconds without a touch (`fullscreen_idle`). If you leave full screen by hand, it waits 2 minutes before going back (`fullscreen_return`), and new music starting after a pause or stop goes back to the short wait. Set `fullscreen_idle: 0` for manual only (nice on phones).
- **Display-only mode** (`display_only: true`): a view for a TV or a wall screen with just the album art, song info and progress bar. No menus or buttons.
- **Run a script before playing** (`before_play_scripts`): for a speaker that needs a step first, such as switching a receiver to its network input so it accepts AirPlay. The card runs the script and waits for it before starting music on that speaker (play, queue jumps, Move music here, and genre shuffles).
- **Fix: playlists that "could not be found".** Some library items (seen with some YouTube Music playlists) failed to play from the library. The card now retries straight from the streaming service the item came from (needs `mass_queue`).
- **Album art stays square** at any panel size on desktop and tablet, as big as the panel's height allows, with no stretching or cropping.

## What's new in 2.1.2

- **Sync groups follow changes you make in Music Assistant.** If you swap or add a speaker in a Music Assistant sync group, the card picks it up right away. Before, the card remembered a group's speakers the first time it saw the group, so after a swap it could show the group as "+1" or "2 speakers" and treat the group's own speaker as an extra one you had added.
- The card now reads each group's speakers from the group's settings in Music Assistant, because newer Music Assistant versions can report that list as empty elsewhere. The speakers it hides because they belong to a sync group follow the same list.

## What's new in 2.1.1

- **No more duplicate speakers:** newer Music Assistant versions add a second "dashboard" copy of some players (for example two "Family Room TV" entries, one marked "Can't group"). The card now hides those copies. You can still show one by listing it under `include`.

## What's new in 2.1

- **Discover page:** browse your library by genre (tap a genre for its albums, or its shuffle icon to play a random mix of that genre), plus Music Assistant's own suggestion rows such as recently added and favorites.
- **Mute button:** tap the speaker icon beside the volume slider to mute or unmute. It shows a speaker with a line through it while muted, and works even with speakers that don't report their mute state.
- **Volume through another device:** send a speaker's volume to a receiver when the streamer's own volume is fixed (`volume_entities`).
- **IR soundbars and other volume you can't read back:** point a speaker's volume at a number helper and its mute icon at an on/off helper, then let an automation turn changes into IR button presses (`volume_entities` with an `input_number`, `mute_states`).
- **Keep a speaker out of groups** (`no_group`), and the grey "Can't group" label is hidden for those speakers.
- **Hide Stop all music** on a dashboard (`show_stop_all: false`), handy for a simple dashboard for a family member.
- **Small-tablet options:** `compact` (smaller buttons on one row) and `min_height`.
- **Smarter speaker memory:** each dashboard only reuses the last speaker you picked if that dashboard offers it.
- **Fixes:** the Search filter buttons and the one-tap group buttons no longer float in a tall empty box; ignores a speaker that wrongly says it's still playing after a group breaks up; an empty queue no longer causes an error; sync group members are only hidden when the dashboard actually shows that group.

---

## Features

**Now Playing**

- Large album art with a blurred-art colour background that changes with every song
- Big play/pause, previous/next, shuffle, repeat and a dedicated **stop** button
- Tap the progress bar to jump within a song; tap or use − / + to set volume
- Tap the speaker icon beside the volume slider to **mute / unmute**
- **Up next** slide-out tray: tap a song to jump to it, drag it by its grip to move it, swipe it left and tap **Remove** (or tap ✕) to remove it, **Clear** to empty the rest of the queue, plus **Smart fades** and **Autoplay** switches
- **Collect songs for later:** with nothing playing, **Add to queue** and **Play next** put songs into Up next without starting them (whole albums, playlists and stations too, from the long-press menu); press **Play** when you're ready. If songs are left from last time, it asks whether to keep them. Needs `mass_queue`
- **Sleep timer:** the moon button stops the music after 15–90 minutes, using Music Assistant's own timer
- **LIVE** in place of the progress bar on radio stations
- **Lyrics:** optional time-synced lyrics in place of the album art, with the current line highlighted (tap a line to jump there)
- **Save as playlist:** optional button that saves what's playing and up next as a Music Assistant playlist
- **Favorites:** a heart beside the title marks the song or station as a Music Assistant favorite
- **Add to a playlist:** the list icon beside the heart puts the current song into one of your playlists, or a new one
- **Tells you when Music Assistant is down:** a notice replaces the page, and the card comes back by itself
- **Podcasts and audiobooks:** Back 10 / Ahead 30 buttons, and a **Transcript** for episodes that publish one
- **Instant mix:** one tap replaces everything after the current song with up to 50 sonically similar songs **from your own library** (see [Instant mix](#instant-mix))
- **Follows the music:** when a speaker starts playing music from Music Assistant, the card switches to it automatically (unless you picked a speaker yourself in the last 2 minutes)

**Browse and play** (one tap plays on the current speaker)

- **Discover:** genre tiles (tap for albums, or the shuffle icon to play the genre) and Music Assistant's suggestion rows, scrolling sideways
- Playlists, Artists, Albums and Radio from your Music Assistant library
- Sort A–Z, Recently played or Most played, or show only your **Favorites**
- **Long lists made easy:** a slider with a letter box, or a # A–Z bar, on Artists, Albums, Playlists, Radio and Audiobooks. It only loads the part you jump to
- **Tiles or a list** on Artists, Albums, Playlists, Radio and Audiobooks; each screen remembers its choice
- **Podcasts:** your shows and their episodes (newest first, with time left on ones you started), plus an **Audiobooks** tab when you have some. The ones you started are at the top with the time left; tap a book for its page (cover, narrator, length) to **Continue listening** or **Start from the beginning**, or tap its play button to play it right away
- Search across your library and providers, with filters; your library comes first, close matches catch typos, and recent searches are one tap away. Songs have **Play next** and **+** to add to the end of the queue

**Speakers and grouping**

- Tap the speaker name at the top to open the Speakers screen, then tap a speaker to control it
- Speakers with music show its cover, play/pause and their volume, so you can change them without selecting them first
- **+ / ×** add and remove speakers to build a group; only speakers Music Assistant says can group together are offered, the rest show "Can't group" in their status line
- **Move music here** transfers the queue to another speaker
- **Power button** for speakers Music Assistant can switch on and off
- **Ungroup all** in one tap
- **One-tap groups:** group some speakers, tap "Save as one-tap group", and it becomes a button (long-press to delete). You can also define groups in the card config.
- **Stop all music** button on every screen (can be hidden)
- Optional **toggle buttons** next to Stop all music, for things like turning on an amplifier. They can be set to show only when a particular speaker is selected.
- Speakers you mark with `no_group` can still be selected or receive music, but are never offered for grouping

**Layout**

- Left navigation rail with big buttons; a mini player shows on every other screen
- Automatically compacts at tablet width; `compact` and `min_height` options for small tablets
- **Full-screen mode** on Now Playing (button or automatic after a short idle), and a **display-only** mode for TVs and wall screens
- **Phone layout:** a slim row of icon-only section buttons, the player first, and Stop all music and your toggle buttons below the player
- Optional **Home** button at the top of the rail for wall tablets that hide the sidebar

---

## Requirements

| Requirement | Needed for |
|---|---|
| Home Assistant with the **Music Assistant** integration | Everything (required) |
| **Music Assistant Queue Actions** (`mass_queue`) custom integration | The Up next tray, Instant mix, the Discover page, favorites, power buttons, podcasts and audiobooks, and accurate "can this speaker group?" checks. Optional: the rest of the card works without it. |
| A music provider in Music Assistant that offers **similar tracks** (Plex by default) | Instant mix only |
| Music Assistant 2.7 or newer, a Music Assistant **access token**, and `mass_queue` | This device as a speaker (experimental) only |

---

## Installation

### Through the Marketplace (recommended)

1. Go to **Settings → Marketplace** and select **Add from link** (top right).
2. Enter `https://github.com/salentizzero/ma-easy-player-card-fork` and select **Add**. If asked for a type, choose **Dashboard**.
3. Open **MA Easy Player**, select **Install**, then refresh your browser.

On Home Assistant older than 2026.11, use **HACS** instead: add the same link as a custom repository (category **Dashboard / Lovelace**) and install it.

**Trying a beta:** new versions are sometimes published as pre-releases first. To get them, go to **Settings → Devices & services → Marketplace**, open the **MA Easy Player** device, enable its **Pre-release** entity and turn the switch on.

### Manual

1. Download `ma-easy-player-card.js` and copy it to `/config/www/`.
2. Go to **Settings → Dashboards → Resources** and add `/local/ma-easy-player-card.js?v=1` as a **JavaScript module**. After each update raise the number (`?v=2`, …), so browsers load the new file.
   If you use **This device as a speaker**, also copy `ma-easy-player-sendspin.js` into the same folder (no resource needed for it).
3. Refresh your browser (Ctrl+Shift+R).

---

## Configuration

The easiest way: add the card from the card picker (search for **MA Easy Player**) and use the visual editor. Everything below can also be set in YAML with **Show code editor**.

Minimal:

```yaml
type: custom:ma-easy-player-card
entity: media_player.living_room
```

Full example:

```yaml
type: custom:ma-easy-player-card
entity: media_player.living_room          # speaker selected the first time the card loads
stop_all_script: script.stop_all_music    # optional; without it, "Stop all music" stops every playing speaker
volume_step: 5                            # % per − / + press
pinned:                                   # shown first on the Speakers screen
  - media_player.living_room
  - media_player.kitchen
presets:                                  # one-tap groups
  - name: Downstairs
    leader: media_player.living_room
    members:
      - media_player.kitchen
      - media_player.dining_room
exclude:                                  # hide these from the Speakers screen
  - media_player.some_tv
chips:                                    # optional toggle buttons beside "Stop all music"
  - name: Patio amp
    icon: mdi:speaker-wireless
    entity: switch.patio_amp              # on/off state shown on the button; tapped = toggled
    show_for:                             # optional: only show when one of these speakers is selected
      - media_player.living_room
volume_entities:                          # this speaker's volume slider controls the receiver instead
  media_player.living_room_tv: media_player.receiver
no_group:                                 # can be selected / moved to, never grouped
  - media_player.flaky_speaker
home_path: /my-tablet/home                # optional Home button at the top of the rail
fullscreen: true                          # expand button on Now Playing, plus auto full screen
fullscreen_idle: 15                       # seconds with no touches before auto full screen (0 = manual only)
fullscreen_return: 120                    # wait after you leave full screen by hand
lyrics: true                              # Lyrics button on Now Playing (time-synced, from LRCLIB)
lyrics_entity: input_boolean.music_lyrics # optional: one switch for lyrics on every screen
save_playlist: true                       # Save button in the Up next tray
sleep_timer: true                         # moon button: Music Assistant sleep timer (default true)
queue_settings: true                      # Smart fades / Autoplay switches in Up next (default true)
background_blur: 40                       # softer or sharper album-art background (0-150, default 70)
min_art_width: 400                        # find sharper art when it's narrower than this (0 = off)
show_playing_on: true                     # the "Playing on …" line above the song title
show_radio: false                         # hide menu buttons you don't use (show_discover, show_playlists,
show_albums: false                        #   show_artists, show_albums, show_radio, show_search)
before_play_scripts:                      # run a script (and wait for it) before music starts on a speaker
  media_player.receiver_airplay: script.receiver_to_network
```

TV or wall display (no menus or buttons):

```yaml
type: custom:ma-easy-player-card
entity: media_player.living_room
display_only: true
lyrics: true                              # optional: show lyrics here when the switch is on
lyrics_entity: input_boolean.music_lyrics
include:
  - media_player.living_room
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | first Music Assistant player | Speaker to control on first load. After that, each browser remembers the last speaker you picked, as long as this dashboard offers that speaker. |
| `stop_all_script` | string | none | Script to run for **Stop all music**. |
| `show_stop_all` | boolean | `true` | Set to `false` to hide the **Stop all music** button. |
| `volume_step` | number | `5` | Volume change per − / + press. |
| `group_volume` | boolean | `true` | When the selected speaker plays to a group, the volume bar and mute work on the whole group, and a two-speaker button shows each speaker's own volume and mute. Uses Music Assistant's own group volume when Music Assistant Queue Actions is installed. As in Music Assistant, the group's volume is the level of its loudest speaker, and − / + scale every speaker toward 0 or 100. Set to `false` to control only the selected speaker. |
| `pinned` | list | `[]` | Speakers listed first on the Speakers screen. |
| `presets` | list | `[]` | One-tap groups (`name`, `leader`, `members`). |
| `exclude` | list | `[]` | Speakers hidden from the Speakers screen. |
| `include` | list | none | If set, **only** these speakers appear on the Speakers screen. |
| `show_group_members` | boolean | `false` | Also list the speakers of a Music Assistant sync group on their own, next to the group. By default they are hidden while the card offers the group. |
| `show_speaker_tips` | boolean | `true` | `false` hides the tips on the Speakers page (how to save a group, the line above the speaker list). |
| `volume_entities` | map | none | Send a speaker's main volume slider to a different device, e.g. `media_player.living_room_tv: media_player.receiver` when the TV streamer's own volume is fixed and the receiver does the volume. The target can also be an `input_number` (its min to max is the slider's 0–100%), for a device you can only step by IR: an automation watches the number and presses volume up or down by the change. |
| `mute_scripts` | map | none | Tapping the speaker icon next to the volume slider mutes/unmutes the speaker (or its `volume_entities` device). To do more, map a speaker to a script, e.g. one that mutes a receiver and another speaker together. |
| `mute_states` | map | none | Show a speaker's mute icon from an `input_boolean`, e.g. for a soundbar muted by IR, where nothing reports whether it's muted. Pair it with a `mute_scripts` script that presses mute and toggles the helper. |
| `no_group` | list | `[]` | Speakers that can be selected or receive music with **Move music here**, but are never offered for grouping (handy for a speaker that drops out of groups). |
| `chips` | list | `[]` | Toggle buttons beside Stop all music. Each has `name`, `icon`, `entity` (whose state lights the button), and optionally `script` (run instead of toggling `entity`), `active_states` (states that count as on, default `[on]`), `show_for` (speakers that must be selected for the button to appear), and `volume_entity` / `volume_label` (adds a second volume slider while the button is on). |
| `home_path` | string | none | Adds a Home button that goes to this dashboard path. |
| `follow_playing` | boolean | `true` | Switch automatically to the speaker that starts playing. |
| `instant_mix` | boolean | `true` | Set to `false` to hide the Instant mix button. |
| `mix_provider` | string | `plex` | Music Assistant provider whose "similar tracks" feature builds the mix. |
| `mix_size` | number | `50` | Maximum number of songs in an instant mix. |
| `genre_min_tracks` | number | `15` | Discover: genres with fewer songs than this are hidden. |
| `genre_limit` | number | `24` | Discover: most genre tiles to show (biggest first). |
| `genre_shuffle_size` | number | `100` | Discover: songs queued when you shuffle a genre. |
| `search_limit` | number | `12` | Search: results shown per kind (songs, artists, albums, …), up to 200. |
| `language` | string | automatic | Language of the card's text: follows your Home Assistant profile, or set `en` or `de`. Anything not yet translated stays in English. |
| `color_theme` | string | green | Accent color: `pink` (pink-red), `blue`, `purple`, `orange`, `teal`, `ha` (the accent color from your Home Assistant profile or theme), `ha_primary` (its primary color) or `cover` (the strongest color of the song's cover, blending to the next one with each song; grey covers, and covers from another site that the browser won't let the card read, keep green). |
| `card_background` | color | none | A color behind the whole card instead of leaving it see-through: a CSS color such as `"#1c2340"`, `[28, 35, 64]` (what the editor's color picker saves), `theme` for your theme's card color, or `cover` for a dark shade of the strongest color of the song's cover (changes with each song; grey covers use the theme's card color). In the editor: **Card background from the song's cover**. |
| `card_background_opacity` | number | `100` | Opacity of `card_background` in percent (0 = see-through). Set alone, it uses your theme's card color. |
| `station_badge` | boolean | `true` | Radio: shows the station logo as a small badge (a rounded square) on the song's cover. |
| `artist_tap` | string | albums | Tapping an artist (Search, Artists, Discover) opens a page with all their albums; `play` starts the artist right away instead. |
| `album_tap` | string | songs | Tapping an album opens its song list (tap a song to play the album from there); `play` starts the album right away instead. |
| `playlist_tap` | string | songs | Tapping a playlist opens its song list (tap a song to play from there); `play` starts it right away instead. The play button on album, playlist and artist tiles always plays right away. |
| `playlist_tiles` | string | wide | Shape of the playlist tiles. `square` shows the whole cover, like albums; wide cuts off its top and bottom. |
| `return_to_now` | number | `0` | Seconds without a touch after which any other page (and Up next) goes back to Now Playing. `0` = off. Handy on wall tablets. |
| `keep_awake` | string | off | Keep the screen on: `playing` (or `true`) while the card's speaker plays, `always` while the card is open. Uses the browser's Screen Wake Lock, so it only works when the dashboard is opened through a secure (https) address; the Home Assistant app or a browser may not allow it, then nothing happens. |
| `radio_stale` | number | `420` | Radio: some stations keep the last song title through ads and news. After this many seconds with the same song the station shows again. `0` = off. |
| `library_view` | string | tiles | What Artists, Albums, Playlists, Radio and Audiobooks start as: `tiles` or `list`. The button on those pages switches, and each screen remembers it. |
| `list_nav` | string | slider | Long A–Z lists (40 items or more): `slider` on the right edge, `letters` for a # A–Z bar, or `off` for the Load more button. |
| `ma_username` | string | (empty) | Your username in Music Assistant (Settings → Users). Favorites, library pages, search and the favorite heart then act as that user, so they match the Music Assistant app. Empty: the account of the Home Assistant integration. Needs a Home Assistant version whose `music_assistant.get_library` action has `username`. |
| `cover_swipe` | boolean | `true` | Now Playing: swipe the cover left for the next track, right for the previous one. |
| `recent_count` | number | `6` | While nothing plays, Now Playing shows "Recently heard" from Music Assistant's play log (this speaker first, then the rest; songs left out). 0 = off. Needs mass_queue. |
| `discover_rows` | number | `12` | Discover: most Music Assistant suggestion rows to show. |
| `discover_exclude` | list | `[]` | Discover: suggestion rows to hide, by name or id. |
| `ma_url` | string | this host, port 8095 | Discover: address of your Music Assistant server, used for artwork. |
| `compact` | boolean | `false` | Smaller buttons on one row, for small tablets. |
| `min_height` | number | `640` | Minimum card height in pixels; lower it for small screens. Only used in the wide layout, and not with `fixed_height`. |
| `fixed_height` | number or `screen` | none | Keeps the card at one height, and every page scrolls inside it. A number is pixels; `screen` fits the visible screen below the Home Assistant top bar. Without it, the card grows with its content. |
| `fixed_height_mobile` | number or `screen` | `fixed_height` | The same for a card 700 px wide or narrower (the phone layout), e.g. `fixed_height: 800` with `fixed_height_mobile: screen`. |
| `cover_style` | string | `shrink` | With `fixed_height`, what the cover does on Now Playing. `shrink`: it gets smaller when Now Playing doesn't fit. `overlap`: the song and controls slide up over the cover on a frosted panel, so the cover stays big (phone layout; at least about half of the cover stays in view). `background`: the cover always fills all of Now Playing, and the song and controls lie on a dark gradient at the bottom (every layout; not with lyrics). `drawer`: the same, with the song and controls in a frosted drawer; drag its grip or the title down, or tap the grip, to fold it to the title and play / pause and see the whole cover (remembered in each browser). `sticky`: the cover stays at the top of Now Playing and the song and controls scroll up over it on a frosted panel (phone layout; elsewhere the cover gets smaller). |
| `cover_fit` | boolean | `false` | With `cover_style: background` or `drawer`: the whole cover sits as a square at the top, over a blurred copy of itself that fills the rest, instead of the cover filling Now Playing. |
| `cover_style_mobile` | string | `cover_style` | The same for a card 700 px wide or narrower (the phone layout). |
| `cover_style_medium` | string | `cover_style` | The same for the two-column layout (cover beside the song, buttons below; cards about 700–1100 px wide). |
| `cover_style_wide` | string | `cover_style` | The same for wider cards, e.g. in a panel view. |
| `fullscreen` | boolean | `false` | Adds an expand button on Now Playing that hides the menus and top buttons (controls and volume stay). |
| `fullscreen_idle` | number | `15` | Seconds with no touches, while music plays on Now Playing, before the card goes full screen by itself. `0` = manual only. |
| `fullscreen_return` | number | `120` | After you leave full screen by hand, seconds to wait before it goes back on its own. |
| `display_only` | boolean | `false` | TV / wall view: only album art, song info and the progress bar. No menus, buttons or touch controls. |
| `before_play_scripts` | map | none | Speaker → script to run (and wait for) before music starts on that speaker, e.g. switching a receiver's input. |
| `lyrics` | boolean | `false` | Adds a **Lyrics** button on Now Playing that shows time-synced lyrics from LRCLIB in place of the album art. Needs internet access on the screen. Also works with `display_only` (shown whenever lyrics are switched on). |
| `lyrics_entity` | string | none | An `input_boolean` that turns lyrics on and off for every card that uses it (tablets, phones and TV views together). The Lyrics button toggles it. Without it, each screen remembers its own choice. |
| `lyrics_offset` | number | `0` | Seconds to shift the lyrics highlight. Positive if the lyrics lag behind the singing, negative if they run ahead. |
| `save_playlist` | boolean | `false` | Adds a **Save** button in the Up next tray that saves the queue as a new Music Assistant playlist. Needs `mass_queue`. |
| `sleep_timer` | boolean | `true` | Shows the **sleep timer** (moon) button left of the Sound button. Uses Music Assistant's own timer, so the speaker stops even with no screen open. Needs `mass_queue`. Hidden on `display_only` views. |
| `swipe_remove` | string | ask | Up next: swiping a song left shows a **Remove** button to tap; `instant` removes it right away. |
| `queue_settings` | boolean | `true` | Shows the **Smart fades** and **Autoplay** switches at the top of the Up next tray (Music Assistant's own settings for that speaker). Needs `mass_queue`. |
| `equalizer` | boolean | `true` | Shows the **Sound** button left of the volume icon (bass, mid, treble and presets from Music Assistant's tone controls). Needs `mass_queue`. Hidden on `display_only` views. |
| `background_blur` | number | `70` | How soft the album-art background behind Now Playing is, in pixels. `0` shows the art sharp (it stays dimmed so text is readable); up to `150`. |
| `min_art_width` | number | `400` | Album art narrower than this (in pixels) is swapped for a sharper copy from iTunes or MusicBrainz / Cover Art Archive when the artist matches. Mainly helps SiriusXM and other live radio. `0` turns it off. |
| `show_playing_on` | boolean | `true` | Set to `false` to hide the "Playing on …" line above the song title (Now Playing, full screen and display-only views). Tapping the line opens the speakers; in the phone layout it replaces the speaker button on Now Playing. |
| `show_discover`, `show_playlists`, `show_artists`, `show_albums`, `show_radio`, `show_search` | boolean | `true` | Set any to `false` to hide that button from the menu. Now Playing always shows. |
| `favorites` | boolean | `true` | Shows the heart beside the title on Now Playing and the **Favorites** button on the library pages. Needs `mass_queue`. |
| `add_to_playlist` | boolean | `true` | Shows the list icon beside the heart on Now Playing that adds the current song to one of your playlists (those Music Assistant can edit) or a new one. Needs `mass_queue`. |
| `power_buttons` | boolean | `true` | Shows a power button on the Speakers screen for speakers with a power control in Music Assistant. Needs `mass_queue`. |
| `show_podcasts` | boolean | auto | The **Podcasts** menu button shows by itself once Music Assistant has podcasts or audiobooks. `false` hides it; `true` shows it even before. Needs `mass_queue`. |
| `transcripts` | boolean | `true` | Shows the **Transcript** button for podcast episodes that publish one. On `display_only` views a transcript shows while `lyrics_entity` is on. |
| `config_entry_id` | string | auto-detected | Only needed if you run more than one Music Assistant instance. |
| `this_device` | boolean | `false` | **Experimental.** Adds a **This phone / This browser** row to the Speakers screen, to use the device showing the card as a speaker. See [This device as a speaker (experimental)](#this-device-as-a-speaker-experimental). |
| `ma_token` | string | none | Music Assistant access token for `this_device`. Leave it out and each device asks once and keeps the token to itself (recommended: a token in the card config can be read by anyone who can edit the dashboard). |
| `this_device_url` | string | `ma_url` | Music Assistant address the device connects to. Only needed if it differs from `ma_url`, for example an `https` address. |
| `sendspin_library` | string | auto | Where to load `ma-easy-player-sendspin.js` from. By default: next to the card file, then the matching GitHub release on jsDelivr. |

**Tip:** the card is designed to fill a large area. It works best in a **panel** view or a large grid area on a wall-tablet dashboard.

---

## Instant mix

Instant mix asks Music Assistant for songs that are similar to the one playing, using a provider's **similar tracks** feature. It then replaces everything after the current song with that mix.

- It needs `mass_queue` installed.
- By default it uses **Plex** (Plex's sonic analysis gives great results). If your library is on another provider that supports similar tracks, set `mix_provider` to that provider's name. I've only tested Plex.
- If the playing song isn't in that provider's library (for example a song from Tidal or Spotify), the mix comes from the service the song is playing from instead, the same way Music Assistant's own "endless" mix works. Those songs stream from that service.
- If no service can find similar songs, the card tells you instead of guessing.

---

## This device as a speaker (experimental)

With `this_device: true`, the Speakers screen gets a **This phone** (or **This browser**) row. **Turn on** makes the device showing the card a Music Assistant speaker (Sendspin, the same way Music Assistant's own web player works), and it shows up in Home Assistant so you can play to it and group it like any other speaker.

**Before you try it on a phone:** the Home Assistant app pauses its page when the screen locks, so the music stops a few seconds later. In **Chrome** it keeps playing with the screen off and shows lock-screen controls. Open your dashboard in Chrome and use **Add to home screen** for a one-tap shortcut. For screen-off listening in the Home Assistant app itself, a native app such as MassDroid works better.

Other things to know:

- The first time on each device it asks for a **Music Assistant access token** (Music Assistant → your profile → Long-lived access tokens → Create) and a name. The token stays on that device. Each browser or app on a phone is its own speaker.
- It connects straight to Music Assistant (`ma_url`, usually `http://…:8095`), so it works from Home Assistant's local address at home. Over an `https` address (for example Nabu Casa) the browser blocks it unless `this_device_url` is also `https`.
- Browsers only allow sound after you touch the page, so after a reload, tap the card once.
- Needs `mass_queue`. When turned off, Music Assistant removes the speaker until you turn it on again.

---

## Known limitations

- **Library, search and Discover artwork over HTTPS.** Artwork comes straight from your Music Assistant server (usually `http://…:8095`, or whatever you set in `ma_url`). If you open your dashboard over HTTPS (for example through Nabu Casa), the browser blocks those images. With Music Assistant Queue Actions (`mass_queue`) installed, the card then gets them through Home Assistant and keeps a small copy in the browser (the first time can take a minute for a long list); without it you'll see coloured tiles instead. Now Playing artwork always works because it goes through Home Assistant.
- **Mute on speakers that don't report it:** some players (for example Music Assistant sync groups) never tell Home Assistant whether they're muted. The card remembers what it set, but each screen remembers separately, so a speaker muted from one screen won't show as muted on another.
- **One-tap groups saved from the card live in that browser only.** Put groups you want everywhere in `presets`.
- **Sync groups:** speakers that belong to a Music Assistant sync group are hidden individually and shown as the group (unless `show_group_members` is on). The card reads a group's speakers through Music Assistant Queue Actions (`mass_queue`). Without it, the card remembers a group's speakers in each browser, so after you change a group's speakers in Music Assistant, close and reopen the app (or clear that site's data) if the group shows an extra speaker.
- Grouping only works between speakers Music Assistant itself can sync.
- **Lyrics** depend on LRCLIB having the song. Live versions, remasters and less-known tracks sometimes have only plain lyrics, or none. Timing follows the position your speaker reports, so it can drift a little on some speakers and groups (see `lyrics_offset`).
- **Sound (equalizer):** Music Assistant restarts the music for a second when sound settings change, so the card saves about a second after you stop moving a slider. When speakers play as a group, Music Assistant uses each speaker's sound settings only in Universal groups or when the speakers play over AirPlay, Squeezelite or Sendspin. Groups over other protocols (for example Chromecast or Sonos) play without them.
- **Sleep timer** follows the speaker you set it on. For a group, set it on the group. The minutes shown are checked with Music Assistant about once a minute, so a timer set from another app can take a minute to show.
- **Favorites** are Music Assistant's. A song playing from a streaming service is marked on that service's copy, so it can take a moment to show under Favorites on the library pages.
- **Transcripts** only show for episodes whose show publishes one. Many shows don't.
- **Episodes and audiobooks** pick up where you stopped because Music Assistant remembers the spot. The time left shown on the Podcasts page is as of when the page loaded. A book you started in the service's own app may only show its progress here after you've played it through Music Assistant.
- **Saved playlists** live in Music Assistant only. They aren't copied to Spotify, YouTube Music or other providers, and the card can't delete them (remove extras in the Music Assistant app).

---

## Contributing

Pull requests are very welcome, and so are forks. Please keep the spirit of the card: **simple, big, obvious controls.** If you open an issue, include your Home Assistant and Music Assistant versions, and any errors from your browser console.

## Credits

- Built by a Home Assistant hobbyist with help from Claude (Anthropic)
- Inspired by the Music Assistant community's "Custom Lovelace UI" discussion (#2601) and other community player cards
- Uses the Music Assistant integration and the Music Assistant Queue Actions (`mass_queue`) integration
- **This device as a speaker** bundles [sendspin-js](https://github.com/Sendspin/sendspin-js) 5.0.0 (Apache License 2.0, Open Home Foundation) and the noble cryptography libraries (MIT, Paul Miller) in `ma-easy-player-sendspin.js`

## License

MIT, see [LICENSE](LICENSE).
