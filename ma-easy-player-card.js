/* MA Easy Player — custom:ma-easy-player-card
 * A simple, touch-friendly Music Assistant player for Home Assistant dashboards.
 * Uses: music_assistant (play / search / library), media_player services,
 * and optionally mass_queue (Music Assistant Queue Actions) for the queue tray and grouping checks.
 * Built by a non-developer with help from Claude (Anthropic). Provided as-is under the MIT license.
 */
const CCM_VERSION = '2.14.0.18';

/* Languages. The card follows the language of the Home Assistant user's profile; `language: en` (or de, …)
   in the card config picks one. Texts are looked up by their English wording in MAEP_STRINGS (end of this file);
   anything without a translation stays English. {0}, {1}, … are filled in with the values passed to T_(). */
let MAEP_LANG = 'en';
const maepSetLang = (hass, config) => {
  const want = String((config && config.language) || (hass && ((hass.locale && hass.locale.language) || hass.language)) || 'en').toLowerCase();
  const strings = typeof MAEP_STRINGS === 'undefined' ? {} : MAEP_STRINGS;
  const base = want.split(/[-_]/)[0], lang = strings[want] ? want : strings[base] ? base : 'en';
  const changed = lang !== MAEP_LANG; MAEP_LANG = lang; return changed;
};
const T_ = (txt, ...a) => {
  const tr = typeof MAEP_STRINGS === 'undefined' ? null : (MAEP_STRINGS[MAEP_LANG] || {})[txt];
  const out = tr == null ? txt : tr;
  return a.length ? out.replace(/\{(\d+)\}/g, (m, i) => (a[i] == null ? '' : String(a[i]))) : out;
};

const I = {
  disc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/></svg>',
  playlists: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h11M4 11h11M4 16h7"/><circle cx="17.5" cy="17" r="2.5"/><path d="M20 17V6"/></svg>',
  artists: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  albums: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="12" cy="12" r="3"/></svg>',
  radio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="12" rx="2.5"/><path d="M7 8l10-4"/><circle cx="15.5" cy="14" r="2.5"/><path d="M6 13h4M6 16h4"/></svg>',
  compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>',
  shuffleBig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h3l10 10h3M4 17h3l3-3M14 10l3-3h3M18 5l2 2-2 2M18 15l2 2-2 2"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
  volume: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5h3.5L11 5.5v13l-4.5-4H3z" fill="currentColor"/><path d="M14.5 9.2a4 4 0 0 1 0 5.6M17.2 6.8a7.6 7.6 0 0 1 0 10.4M19.9 4.4a11 11 0 0 1 0 15.2"/></svg>',
  group: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10 5.2V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h5"/><circle cx="6.5" cy="12.2" r="1.7"/><rect x="10.5" y="6" width="10.5" height="15" rx="2.2"/><circle cx="15.75" cy="10" r="1.1"/><circle cx="15.75" cy="15.8" r="2.7"/></svg>',
  volumeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5h3.5L11 5.5v13l-4.5-4H3z" fill="currentColor"/><path d="M14.5 9.2a4 4 0 0 1 0 5.6M17.2 6.8a7.6 7.6 0 0 1 0 10.4" opacity=".55"/><path d="M3 3l18 18" stroke-width="2.4"/></svg>',
  speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="3" width="12" height="18" rx="3"/><circle cx="12" cy="14" r="3"/><circle cx="12" cy="7.5" r="1"/></svg>',
  chevDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  chevRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  restart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5L4.5 8.8"/><path d="M4.5 4.3v4.5H9"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8.5 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/></svg>',
  stop: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3" fill="#F87171"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6v12L9 12z" fill="currentColor"/><path d="M6 6v12"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6v12l9-6z" fill="currentColor"/><path d="M18 6v12"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h3l10 10h3M4 17h3l3-3M14 10l3-3h3M18 5l2 2-2 2M18 15l2 2-2 2"/></svg>',
  repeat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11V9a3 3 0 0 1 3-3h11M16 3l3 3-3 3M19 13v2a3 3 0 0 1-3 3H5M8 21l-3-3 3-3"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  note: '<svg viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/></svg>',
  mix: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20L15 9"/><path d="M14 3l1.2 2.3L17.5 6.5l-2.3 1.2L14 10l-1.2-2.3L10.5 6.5l2.3-1.2z"/><path d="M19.5 11.5l.7 1.3 1.3.7-1.3.7-.7 1.3-.7-1.3-1.3-.7 1.3-.7z"/></svg>',
  expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  collapse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
  save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h11M4 11h11M4 16h7"/><path d="M18 13v8M14 17h8"/></svg>',
  queue: '<svg viewBox="0 0 24 24" fill="none" style="stroke:var(--c)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h11M4 11h11M4 16h7"/><circle cx="17.5" cy="17" r="2.5"/><path d="M20 17V6"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>',
  eq: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M6 4v2.7M6 11.3V20M12 4v8.2M12 16.8V20M18 4v1.7M18 10.3V20"/><circle cx="6" cy="9" r="2.3"/><circle cx="12" cy="14.5" r="2.3"/><circle cx="18" cy="8" r="2.3"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
  playnext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h10M4 11h10M4 16h6"/><path d="M15 14l5 3-5 3z" fill="currentColor"/></svg>',
  rows: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="5" height="5" rx="1.2"/><rect x="3.5" y="14.5" width="5" height="5" rx="1.2"/><path d="M12.5 7h8M12.5 17h8"/></svg>',
  tiles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/></svg>',
  listadd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 6.5h12M3.5 11.5h12M3.5 16.5h7M17.5 13.5v7M14 17h7"/></svg>',
  grip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 8.5h14M5 15.5h14"/></svg>',
  bin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/></svg>',
  offline: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M8.6 15.4a5 5 0 0 1 6.8 0M5.2 12a10 10 0 0 1 4.6-2.6M14.4 9.5a10 10 0 0 1 4.4 2.5M2 8.6A15 15 0 0 1 6 6M10.5 4.6A15 15 0 0 1 22 8.6M12 19h.01"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.6" r=".6" fill="currentColor"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/></svg>',
  heartOn: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/></svg>',
  power: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 3.5v8"/><path d="M7.2 6.6a7.5 7.5 0 1 0 9.6 0"/></svg>',
  podcast: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="2.3"/><path d="M8.3 13.7a5.2 5.2 0 0 1 0-7.4M15.7 6.3a5.2 5.2 0 0 1 0 7.4M5.5 16.5a9.2 9.2 0 0 1 0-13M18.5 3.5a9.2 9.2 0 0 1 0 13M12 12.3V21"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>',
  back10: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4 3.5v4h4"/><text x="12.3" y="15.6" text-anchor="middle" font-size="7.6" font-weight="700" fill="currentColor" stroke="none" font-family="Outfit,system-ui,sans-serif">10</text></svg>',
  fwd30: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M20 3.5v4h-4"/><text x="11.7" y="15.6" text-anchor="middle" font-size="7.6" font-weight="700" fill="currentColor" stroke="none" font-family="Outfit,system-ui,sans-serif">30</text></svg>',
  transcript: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12.5h5"/></svg>',
  history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 3.5V7h3.5"/><path d="M12 8v4.5l3 1.8"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  lyrics: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="15.5" cy="8.5" r="4.5"/><path d="M12.3 11.7L4 20l1.5 1.5 8.3-8.3"/><path d="M13 6l5 5"/></svg>',
};

/* Sharper album art. Live radio (SiriusXM and others) often sends tiny thumbnails. When the art is narrower
   than min_art_width (default 400 px; 0 = off) and the song has an artist and title, look the song up on
   Apple's iTunes Search (no key), then MusicBrainz / Cover Art Archive, and show that copy instead.
   Only used when the artist matches; otherwise the original art stays. Results are kept per song.
   2.9.1: also used when there is no art, when it fails to load, or when it is a plain grey placeholder
   (YouTube Music's "no cover" disc, which Music Assistant can pass along for every song). */
const MAEP_ART = new Map();
/* The song's picture as the page can load it. Music Assistant hands Home Assistant its own address for the art
   (http://<server>:8095/imageproxy/…). On a dashboard opened over https the browser blocks that http image as
   mixed content, so the card would fall back to the iTunes / MusicBrainz lookup, which often has nothing for new
   songs. In that case use Home Assistant's own image proxy (entity_picture_local), which is served over the
   dashboard's address. Everywhere else the original address is kept. */
const artSrc = (a) => {
  const pic = a && a.entity_picture;
  if (pic && a.entity_picture_local && location.protocol === 'https:' && /^http:/i.test(pic)) return a.entity_picture_local;
  return pic;
};
const artNorm = (x) => String(x || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/\s*[([][^)\]]*[)\]]/g, '').replace(/\s+-\s+.*$/, '').replace(/&/g, 'and').replace(/^the\s+/, '').replace(/[^a-z0-9]+/g, ' ').trim();
const artFirst = (a) => String(a || '').split(/,|&|\/|\s+feat\.?\s+|\s+ft\.?\s+|\s+featuring\s+|\s+with\s+|\s+x\s+/i)[0].trim();
/* Artists who released under other names; each group counts as the same artist, and the lookup tries every name. */
const ART_ALIASES = [['john mellencamp', 'john cougar mellencamp', 'john cougar']];
const artAliases = (a) => { const n = artNorm(a); const g = ART_ALIASES.find((x) => x.includes(n)); return g ? g.filter((x) => x !== n) : []; };
const artSame = (a, b) => {
  a = artNorm(a); b = artNorm(b);
  if (!a || !b) return false;
  if (a === b || a.startsWith(b + ' ') || b.startsWith(a + ' ')) return true;
  if (ART_ALIASES.some((g) => g.includes(a) && g.includes(b))) return true;
  /* "John Mellencamp" vs "John Cougar Mellencamp": every word of the shorter name, in order, inside the longer one (two words or more). */
  const [s, l] = a.length <= b.length ? [a.split(' '), b.split(' ')] : [b.split(' '), a.split(' ')];
  if (s.length < 2) return false;
  let i = 0; for (const w of l) if (w === s[i]) i++;
  return i === s.length;
};
const artSize = (url) => new Promise((res) => {
  const im = new Image(); let done = false;
  const fin = (w) => { if (!done) { done = true; res(w); } };
  im.onload = () => fin(im.naturalWidth || 0); im.onerror = () => fin(-1);
  setTimeout(() => fin(-1), 8000); im.src = url;
});
/* Width of an image plus whether it is a plain grey placeholder (every sampled pixel grey). -1 = failed to load. */
const artProbe = (url) => new Promise((res) => {
  const im = new Image(); let done = false;
  const fin = (w, grey, h) => { if (!done) { done = true; res({ w, grey: !!grey, h: h || 0 }); } };
  im.onload = () => {
    let grey = false;
    try {
      const c = document.createElement('canvas'); c.width = 24; c.height = 24;
      const x = c.getContext('2d'); x.drawImage(im, 0, 0, 24, 24);
      const d = x.getImageData(0, 0, 24, 24).data; let spread = 0;
      for (let i = 0; i < d.length; i += 4) spread = Math.max(spread, Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]));
      grey = spread <= 12;
    } catch (e) { /* art from another site can't be read; treat it as real art */ }
    fin(im.naturalWidth || 0, grey, im.naturalHeight || 0);
  };
  im.onerror = () => fin(-1, false);
  setTimeout(() => fin(-1, false), 8000); im.src = url;
});
/* color_theme: cover (the fork) — the strongest color of a picture, as [r, g, b], or null when it has none (grey or
   black-and-white art) or the browser won't let the page read it (art from another site that doesn't allow it).
   Tries each address in turn, first plainly (same site), then asking the other site for permission (CORS). */
const MAEP_TINT = new Map();
const artTint = async (urls) => {
  const read = (url, cors) => new Promise((res) => {
    const im = new Image(); let done = false;
    const fin = (v) => { if (!done) { done = true; res(v); } };
    if (cors) im.crossOrigin = 'anonymous';
    im.onload = () => {
      try {
        const N = 32, c = document.createElement('canvas'); c.width = N; c.height = N;
        const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, N, N);
        fin(x.getImageData(0, 0, N, N).data);
      } catch (e) { fin(undefined); }  /* tainted: not allowed to read */
    };
    im.onerror = () => fin(undefined);
    setTimeout(() => fin(undefined), 8000); im.src = url;
  });
  for (const u of urls.filter(Boolean)) {
    const url = new URL(u, location.href).href;
    let d = await read(url, false);
    if (d === undefined && new URL(url).origin !== location.origin && !url.startsWith('data:')) d = await read(url, true);
    if (d === undefined) continue;
    /* Twelve hue families; a pixel counts by how colorful it is, very dark, very light and grey pixels not at all. */
    const B = Array.from({ length: 12 }, () => ({ w: 0, r: 0, g: 0, b: 0 }));
    for (let i = 0; i < d.length; i += 4) {
      const R = d[i], G = d[i + 1], Bl = d[i + 2], mx = Math.max(R, G, Bl), mn = Math.min(R, G, Bl), ch = mx - mn;
      if (d[i + 3] < 128 || mx < 40 || mn > 235 || ch < 40) continue;
      let h = mx === R ? ((G - Bl) / ch) % 6 : mx === G ? (Bl - R) / ch + 2 : (R - G) / ch + 4; h = (h * 60 + 360) % 360;
      const w = (ch / 255) * (ch / 255), k = B[Math.floor(h / 30) % 12];
      k.w += w; k.r += R * w; k.g += G * w; k.b += Bl * w;
    }
    /* A family and its two neighbours together, so a color right on a border isn't split in two. */
    let best = -1, bw = 0;
    B.forEach((k, i) => { const w = k.w + 0.5 * (B[(i + 11) % 12].w + B[(i + 1) % 12].w); if (w > bw) { bw = w; best = i; } });
    if (best < 0 || bw < 3) return null;  /* hardly any color: grey or black-and-white art */
    const k = B[best];
    return tintFix([k.r / k.w, k.g / k.w, k.b / k.w]);
  }
  return null;
};
/* Make a picked color work as the card's accent on its dark background: saturated enough, neither too dark nor too light. */
const tintFix = (c) => { const [h, sat, l] = rgbHsl(c); return hslRgb(h, Math.max(0.55, Math.min(0.9, sat)), Math.max(0.5, Math.min(0.62, l))); };
const rgbHsl = (c) => {
  const [r, g, b] = c.map((v) => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, dl = mx - mn;
  let h = 0, sat = 0;
  if (dl) { sat = dl / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / dl) % 6 : mx === g ? (b - r) / dl + 2 : (r - g) / dl + 4; h = (h * 60 + 360) % 360; }
  return [h, sat, l];
};
const hslRgb = (h, s, l) => {
  const a = s * Math.min(l, 1 - l), f = (n) => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return [f(0), f(8), f(4)].map((v) => Math.round(v * 255));
};
const artItunes = async (artist, title) => {
  const r = await fetch('https://itunes.apple.com/search?media=music&entity=song&limit=25&term=' + encodeURIComponent(artFirst(artist) + ' ' + artNorm(title)));
  if (!r.ok) return null;
  const list = ((await r.json()) || {}).results || [];
  const t = artNorm(title);
  const ok = list.filter((x) => x.artworkUrl100 && artSame(x.artistName, artFirst(artist)));
  const exact = ok.filter((x) => artNorm(x.trackName) === t);
  const cands = exact.length ? exact : ok.filter((x) => artNorm(x.trackName).startsWith(t) || t.startsWith(artNorm(x.trackName)));
  /* Prefer the original album: skip greatest-hits, live and soundtrack albums when another copy exists, then take the earliest release. */
  const comp = (x) => /\b(greatest|essential|best of|hits|collection|anthology|gold|definitive|ultimate|live|soundtrack|karaoke|tribute|now that|playlist|years|edition 2)\b/i.test(x.collectionName || '') || x.collectionArtistName === 'Various Artists' ? 1 : 0;
  cands.sort((a, b) => comp(a) - comp(b) || String(a.releaseDate || '9').localeCompare(String(b.releaseDate || '9')));
  let hit = cands[0];
  /* No song by that name (e.g. "December (Full Album)" on YouTube Music): try an album with that name. */
  if (!hit) {
    const ra = await fetch('https://itunes.apple.com/search?media=music&entity=album&limit=15&term=' + encodeURIComponent(artFirst(artist) + ' ' + t));
    if (ra.ok) {
      const al = (((await ra.json()) || {}).results || []).filter((x) => x.artworkUrl100 && artSame(x.artistName, artFirst(artist)) && artNorm(x.collectionName) === t);
      al.sort((a, b) => String(a.releaseDate || '9').localeCompare(String(b.releaseDate || '9')));
      hit = al[0];
    }
  }
  return hit ? hit.artworkUrl100.replace(/\/\d+x\d+(bb)?\.(jpg|png)$/i, '/1200x1200bb.jpg') : null;
};
const artMusicBrainz = async (artist, title) => {
  const q = 'recording:"' + artNorm(title).replace(/"/g, '') + '" AND artist:"' + artFirst(artist).replace(/"/g, '') + '"';
  const r = await fetch('https://musicbrainz.org/ws/2/recording?fmt=json&limit=5&query=' + encodeURIComponent(q));
  if (!r.ok) return null;
  const recs = ((await r.json()) || {}).recordings || [];
  for (const rec of recs) {
    const who = (rec['artist-credit'] || []).map((c) => c.name).join(' ');
    if (!artSame(who, artFirst(artist)) && !artSame(artFirst(who), artFirst(artist))) continue;
    const rels = (rec.releases || []).filter((x) => x.status !== 'Bootleg' && !(((x['release-group'] || {})['secondary-types']) || []).some((y) => /compilation|live|soundtrack/i.test(y)));
    rels.sort((a, b) => (((b['release-group'] || {})['primary-type'] === 'Album') - ((a['release-group'] || {})['primary-type'] === 'Album')));
    for (const rel of rels.slice(0, 3)) {
      const url = 'https://coverartarchive.org/release/' + rel.id + '/front-1200';
      if ((await artSize(url)) > 0) return url;
    }
  }
  return null;
};
/* Lyrics come from LRCLIB (lrclib.net), the free public lyrics database Music Assistant also uses. */
const parseLrc = (txt) => {
  const out = [];
  String(txt || '').split(/\r?\n/).forEach((ln) => {
    const tags = [...ln.matchAll(/\[(\d+):(\d+(?:[.:]\d+)?)\]/g)];
    if (!tags.length) return;
    const text = ln.replace(/\[[^\]]*\]/g, '').trim();
    tags.forEach((t) => out.push({ t: (+t[1]) * 60 + parseFloat(t[2].replace(':', '.')), text }));
  });
  return out.sort((a, b) => a.t - b.t);
};

/* Tidy what a radio station says is on air. Some stations (iHeart's, e.g. KIIS FM) send a coded line such as
   'Artist - text="Song" song_spot="M" …'; others send the show's name as both title and artist.
   Returns { artist, title } (artist may be ''), or null when nothing readable is left. */
const radioCase = (x) => (x.length > 3 && x === x.toUpperCase() && /\p{Lu}{2}/u.test(x) ? x.toLowerCase().replace(/(^|[\s,(&/-])(\p{L})/gu, (m, p, c) => p + c.toUpperCase()) : x);
const radioClean = (title, artist) => {
  let t = String(title || '').trim(), a = String(artist || '').trim();
  /* Some stations (e.g. RDS) send "Song*TITLE*ARTIST*YEAR*id", in capitals. */
  const rds = /^(?:song|music)\*([^*]+)\*([^*]*)\*/i.exec(t);
  if (rds) { t = radioCase(rds[1].trim()); if (!a) a = radioCase(rds[2].trim()); }
  /* "*** Beitrag" and the like: a talk segment, not a song. */
  if (/^\*{2,}/.test(t)) return null;
  const codes = /\s+\w+\s*=\s*\\?".*$/;
  if (/\w+\s*=\s*\\?"/.test(t)) {
    const i = t.indexOf('text=');
    const before = i >= 0 ? t.slice(0, i).trim().replace(/-$/, '').trim() : '';
    const m = t.match(/text\s*=\s*\\?"([^"\\]*)/);
    const song = m ? m[1].trim() : '';
    if (song) { t = song; if (!a && before) a = before; }
    else { t = t.replace(codes, '').trim(); if (t.includes('=')) t = ''; }
  }
  a = a.replace(codes, '').trim();
  if (a.includes('="') || a.includes('=\\')) a = '';
  if (/^\w+\s*=\s*\\*"?$/.test(t)) return null;
  if (!t || !/[\p{L}\p{N}]/u.test(t)) return null;
  if (a && a.toLowerCase() === t.toLowerCase()) a = '';
  return { artist: a, title: t };
};

/* Search that forgives typos: "beetles" finds the Beatles, "bonny rait" finds Bonnie Raitt. */
const fzWords = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').filter(Boolean);
const fzDist = (a, b, cap) => {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let rowMin = i;
    for (let j = 1; j <= b.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (cur[j] < rowMin) rowMin = cur[j]; }
    if (rowMin > cap) return cap + 1;
    prev = cur;
  }
  return prev[b.length];
};
const fzClose = (q, w) => {
  const allowed = q.length >= 5 ? 2 : 1;
  if (w.length < q.length - allowed) return false;
  return fzDist(q, w, allowed) <= allowed || (w.length > q.length && fzDist(q, w.slice(0, q.length), allowed) <= allowed);
};
/* 3 = exact phrase, 2 = words start with what was typed, 1 = near miss, 0 = no match. Every typed word must match. */
const fzScore = (qw, phrase, words, joined) => {
  if (joined.includes(phrase)) return 3;
  let total = 3;
  for (const q of qw) {
    let best = 0;
    for (const w of words) {
      const sc = w === q ? 3 : w.startsWith(q) ? 2 : (q.length >= 4 && w[0] === q[0] && fzClose(q, w)) ? 1 : 0;
      if (sc > best) best = sc;
      if (best === 3) break;
    }
    if (!best) return 0;
    total = Math.min(total, best);
  }
  return total;
};

/* Podcasts with no picture in Music Assistant: Apple's podcast directory cover, matched by name. */
const MAEP_POD = new Map();
/* Covers fetched through Home Assistant (see _coverVia): item uri and picture id -> a promise of a small local copy, or ''
   when there is none. The copies are also kept in the browser (IndexedDB), so each device fetches a cover only once. */
const MAEP_COVER = new Map();
let maepCoverBusy = 0; const maepCoverWait = [];
const COVER_DAYS = 7, COVER_MAX = 500;
const coverId = (url) => (/\/imageproxy\/([^/?]+)/.exec(url || '') || [])[1] || '';
/* Addresses whose pictures this browser can't load itself: http pictures on an https page, and servers that failed lately. */
const coverHost = (url) => { try { return new URL(url).origin; } catch (e) { return ''; } };
const maepCoverOk = new Set();
const coverBlocked = (url) => (location.protocol === 'https:' && /^http:/i.test(url)) || Date.now() - (lsGet('maep.viaha', {})[coverHost(url)] || 0) < COVER_DAYS * 864e5;
const coverMark = (url, bad) => {
  const h = coverHost(url), m = lsGet('maep.viaha', {});
  if (!bad) { maepCoverOk.add(h); if (m[h]) { delete m[h]; lsSet('maep.viaha', m); } }
  else if (h && !maepCoverOk.has(h)) { m[h] = Date.now(); lsSet('maep.viaha', m); }
};
let maepCoverDb;
const coverDb = () => maepCoverDb || (maepCoverDb = new Promise((res, rej) => {
  const q = indexedDB.open('maep-covers', 1);
  q.onupgradeneeded = () => q.result.createObjectStore('covers', { keyPath: 'uri' }).createIndex('at', 'at');
  q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
}));
const coverReq = (q) => new Promise((res, rej) => { q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
const coverSaved = async (uri, id) => {
  try {
    const c = await coverReq((await coverDb()).transaction('covers').objectStore('covers').get(uri));
    return c && c.id === id ? { url: c.url, old: Date.now() - c.at > COVER_DAYS * 864e5 } : null;
  } catch (e) { return null; }
};
const coverSave = async (uri, id, url) => {
  try {
    const st = (await coverDb()).transaction('covers', 'readwrite').objectStore('covers');
    st.put({ uri, id, url, at: Date.now() });
    if ((await coverReq(st.count())) > COVER_MAX) { const k = await coverReq(st.index('at').getKey(IDBKeyRange.lowerBound(0))); if (k) st.delete(k); }
  } catch (e) { /* storage full or switched off: it's fetched again next time */ }
};
const podItunes = async (name) => {
  const r = await fetch('https://itunes.apple.com/search?media=podcast&entity=podcast&limit=10&term=' + encodeURIComponent(name));
  if (!r.ok) return null;
  const list = (((await r.json()) || {}).results || []).filter((x) => x.artworkUrl600 || x.artworkUrl100);
  const n = artNorm(name);
  const hit = list.find((x) => artNorm(x.collectionName) === n) || list.find((x) => artNorm(x.collectionName).startsWith(n) || n.startsWith(artNorm(x.collectionName)));
  return hit ? (hit.artworkUrl600 || hit.artworkUrl100) : null;
};
const ageLabel = (iso) => {
  const t = Date.parse(iso || ''); if (!t) return '';
  const d = new Date(t), now = new Date();
  return d.toLocaleDateString(undefined, d.getFullYear() === now.getFullYear() ? { month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' });
};
const lenLabel = (sec) => { sec = Math.round(+sec || 0); if (!sec) return ''; const h = Math.floor(sec / 3600), m = Math.round((sec % 3600) / 60); return h ? h + ' h' + (m ? ' ' + m + ' min' : '') : Math.max(1, m) + ' min'; };
/* What a play problem is about, in plain words. */
const WHAT = { track: 'song', album: 'album', playlist: 'playlist', artist: 'artist', radio: 'station', podcast: 'podcast', podcast_episode: 'episode', audiobook: 'audiobook' };

const NAV = [
  ['now', 'Now Playing', 'disc'],
  ['discover', 'Discover', 'compass'],
  ['playlists', 'Playlists', 'playlists'],
  ['artists', 'Artists', 'artists'],
  ['albums', 'Albums', 'albums'],
  ['radio', 'Radio', 'radio'],
  ['podcasts', 'Podcasts', 'podcast'],
  ['search', 'Search', 'search'],
];
/* Menu items that can be hidden with show_<id>: false (Now Playing always shows). */
const MENU_OPTIONAL = ['discover', 'playlists', 'artists', 'albums', 'radio', 'podcasts', 'search'];
const LIB_TYPE = { playlists: 'playlist', artists: 'artist', albums: 'album', radio: 'radio' };
const LIB_TITLE = { playlists: 'Playlists', artists: 'Artists', albums: 'Albums', radio: 'Radio stations' };
const PAGE = 50;
/* Long A–Z lists: a slider or a # A–Z bar (list_nav), from this many items on. */
const NAV_MIN = 40;
/* ma_username: Music Assistant commands that may run as another user (MA keeps favorites per user). */
const MA_AS_USER = /^music\/(\w+\/(library_items|get)|item_by_uri|item|get_library_item|search|favorites\/\w+)$/;
/* Up next: width of the Remove button behind a swiped song. */
const QBIN_W = 116;
const NAV_LETTERS = ['#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
/* Where a name files in Music Assistant's A–Z order: symbols are skipped and a leading article moves to the end
   ("(What's the Story)" → W, "The Beatles" → B, "DJ Khaled" → K). 0 = numbers, 1–26 = A–Z, null = can't tell (e.g. "÷"). */
const navRank = (name) => {
  const n = String(name || '').normalize('NFD').toLowerCase().replace(/^[^\p{L}\p{N}]+/u, '').replace(/^(the|de|les|dj|las|los|le|la|el|a|an)\s+(?=\S)/, '').replace(/^[^\p{L}\p{N}]+/u, '');
  const c = n.charCodeAt(0);
  return c >= 97 && c <= 122 ? c - 96 : c >= 48 && c <= 57 ? 0 : null;
};
const MAEP_INFO = {
  fades: ['Smart fades', 'Songs blend into each other instead of stopping between tracks. Where Music Assistant has analysed the songs, it matches the beats. Set per speaker.'],
  auto: ['Autoplay', 'When Up next runs out, Music Assistant keeps adding songs so the music doesn’t stop. Choose how it picks them (similar songs, your library or a playlist) in Music Assistant’s settings.'],
};

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (sec) => { sec = Math.max(0, Math.floor(sec || 0)); const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0'); };
const hash = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
const gradFor = (name) => { const h = hash(name) % 360; return `linear-gradient(135deg, hsl(${h} 70% 55%) 0%, hsl(${(h + 50) % 360} 65% 32%) 100%)`; };
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } };

/* ---------------- This device: play music on the phone or tablet showing the card ----------------
 * Uses Sendspin, Music Assistant's own protocol for its built-in web player. The player code lives in
 * the companion file ma-easy-player-sendspin.js, loaded only when "This device" is turned on.
 * The browser connects straight to Music Assistant (ma_url + /sendspin) with a Music Assistant access token,
 * then the card asks Music Assistant to show the new player in Home Assistant so it works like any other speaker. */
const MAEP_SRC = (() => {
  try { throw new Error('maep'); } catch (e) {
    const m = String(e.stack || '').match(/(https?:\/\/[^\s()'"]+?ma-easy-player-card\.js[^\s()'":]*)/);
    return m ? m[1] : '';
  }
})();
const TD_HOST = 'maep-sendspin.invalid';
const TD_IS_MOBILE = /android|iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
/* The Home Assistant phone app pauses its page when the screen locks, so the music stops after a few seconds there. */
const TD_IN_HA_APP = /Home ?Assistant\//i.test(navigator.userAgent) && TD_IS_MOBILE;
const tdSleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* A WebSocket stand-in for the Sendspin library: opens the real socket to Music Assistant, sends the
 * access token first (the way Music Assistant's own web player does), then passes everything through. */
class MaepAuthSocket {
  constructor(td) {
    this.binaryType = 'arraybuffer'; this.bufferedAmount = 0; this.protocol = ''; this.extensions = ''; this.url = td.wsUrl;
    this.onopen = null; this.onmessage = null; this.onerror = null; this.onclose = null;
    this._ready = false; this._closed = false;
    const Orig = window.__maepOrigWS || window.WebSocket;
    let ws;
    try { ws = new Orig(td.wsUrl); } catch (e) { setTimeout(() => this._end({ code: 1006, reason: String(e && e.message || e) }), 0); td._authFail(1006, T_('Could not reach Music Assistant')); return; }
    this._ws = ws; ws.binaryType = 'arraybuffer';
    const to = setTimeout(() => { if (!this._ready) { td._authFail(1006, T_('Music Assistant did not answer')); try { ws.close(); } catch (e) { /* ignore */ } } }, 10000);
    ws.onopen = () => { try { ws.send(JSON.stringify({ type: 'auth', token: td.token, client_id: td.clientId || '' })); } catch (e) { /* closes below */ } };
    ws.onmessage = (ev) => {
      if (!this._ready) { this._ready = true; clearTimeout(to); td._authOk(); if (this.onopen) this.onopen(new Event('open')); return; }
      if (this.onmessage) this.onmessage(ev);
    };
    ws.onerror = (ev) => { if (this._ready && this.onerror) this.onerror(ev); };
    ws.onclose = (ev) => { clearTimeout(to); if (!this._ready) td._authFail(ev.code, ev.reason); this._end(ev); };
  }
  _end(ev) { if (this._closed) return; this._closed = true; if (this.onclose) this.onclose(ev instanceof Event ? ev : new CloseEvent('close', { code: ev.code || 1006, reason: ev.reason || '' })); }
  get readyState() { if (!this._ws || this._closed) return 3; if (!this._ready) return this._ws.readyState >= 2 ? 3 : 0; return this._ws.readyState; }
  send(d) { if (this._ready && this._ws && this._ws.readyState === 1) this._ws.send(d); }
  close(code, reason) { try { if (this._ws) this._ws.close(code, reason); } catch (e) { /* ignore */ } }
  addEventListener() { /* the Sendspin library only uses the on* handlers */ }
  removeEventListener() { /* see above */ }
}

/* One "This device" player per browser, shared by every MA Easy Player card on the page. */
class MaepThisDevice {
  constructor() {
    this.status = 'off'; /* off | loading | connecting | connected | error | needtoken */
    this.err = ''; this.player = null; this.clientId = ''; this.listeners = new Set(); this._card = null;
  }
  get wanted() { return !!lsGet('maep.td.on', false); }
  get name() { return lsGet('maep.td.name', '') || ''; }
  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  _emit() { this.listeners.forEach((f) => { try { f(); } catch (e) { /* ignore */ } }); }
  _set(status, err) { this.status = status; this.err = err || ''; this._emit(); }

  /* Find the companion file: sendspin_library if set, else next to this card file, else the matching GitHub release on jsDelivr. */
  _libUrls(cfg) {
    const out = [];
    if (cfg && cfg.sendspin_library) out.push(cfg.sendspin_library);
    if (MAEP_SRC) { try { out.push(new URL('ma-easy-player-sendspin.js?v=' + CCM_VERSION, MAEP_SRC).href); } catch (e) { /* ignore */ } }
    out.push('https://cdn.jsdelivr.net/gh/salentizzero/ma-easy-player-card-fork@v' + CCM_VERSION + '/ma-easy-player-sendspin.js');
    return out;
  }
  loadLib(cfg) {
    if (this._libP) return this._libP;
    this._libP = (async () => {
      let last;
      for (const u of this._libUrls(cfg)) {
        try { const m = await import(u); if (m && m.SendspinPlayer) { this._lib = m; return m; } } catch (e) { last = e; console.warn('MA Easy Player: could not load ' + u, e); }
      }
      this._libP = null;
      throw new Error('Couldn’t load ma-easy-player-sendspin.js' + (last ? ' (' + (last.message || last) + ')' : ''));
    })();
    return this._libP;
  }

  /* Route the Sendspin library's socket (to a placeholder host) through MaepAuthSocket. Every other WebSocket is untouched. */
  _hook() {
    if (window.__maepOrigWS) return;
    const Orig = window.WebSocket, td = this;
    window.__maepOrigWS = Orig;
    window.WebSocket = new Proxy(Orig, {
      construct(t, args, nt) { return String(args[0] || '').includes(TD_HOST) ? new MaepAuthSocket(td) : Reflect.construct(t, args, nt); },
    });
  }

  /* gesture: called from a tap, so audio can be unlocked right away (keep this the first thing that runs). */
  start(card, gesture) {
    this._card = card;
    const cfg = card._config || {};
    const base = String(cfg.this_device_url || card._maUrl()).replace(/\/$/, '');
    this.token = cfg.ma_token || lsGet('maep.td.token', '');
    if (/^https:/i.test(location.protocol) && /^http:/i.test(base)) { this._set('error', T_('This dashboard is open through a secure (https) address, so the browser won’t connect to Music Assistant at {0}. Open Home Assistant with its local http address at home, or set this_device_url to an https address for Music Assistant.', base)); return; }
    if (!this.token) { this._set('needtoken'); return; }
    this.wsUrl = base.replace(/^http/i, 'ws') + '/sendspin';
    if (this.player) {
      if (gesture) this.player.unlock().catch(() => {});
      if (this.status === 'connected' || this.status === 'connecting') return;
      this._connect();
      return;
    }
    if (this._lib) { this._make(); if (gesture) this.player.unlock().catch(() => {}); this._connect(); return; }
    this._set('loading');
    this.loadLib(cfg).then(() => { if (!this.player) this._make(); this.player.unlock().catch(() => {}); this._connect(); })
      .catch((e) => this._set('error', e.message || String(e)));
  }

  _make() {
    const lib = this._lib;
    try { this.clientId = lib.loadSendspinClientIdentity().clientId || ''; } catch (e) { this.clientId = ''; }
    this._hook();
    let el;
    if (this._el) { this._el.remove(); this._el = null; }
    if (TD_IS_MOBILE) {
      /* On phones the sound goes through a normal audio element, so it keeps playing with the screen off. */
      el = document.createElement('audio'); el.setAttribute('playsinline', ''); el.style.display = 'none';
      document.body.appendChild(el); this._el = el;
    }
    const native = window.isSecureContext && 'AudioDecoder' in window;
    this.player = new lib.SendspinPlayer({
      baseUrl: 'http://' + TD_HOST,
      audioElement: el,
      clientName: this.name || (TD_IS_MOBILE ? T_('My phone') : T_('This browser')),
      /* Music Assistant recognizes "Web Player" as a browser player and pairs it without extra steps. */
      productName: 'Web Player',
      codecs: native ? ['opus', 'flac'] : ['flac', 'pcm'],
      requiredLeadTimeMs: 250,
      minBufferMs: 500,
      correctionMode: 'quality-local',
      reconnect: {
        baseDelayMs: 1000, maxDelayMs: 30000,
        onReconnecting: () => { if (this.status === 'connected') this._set('connecting'); },
        onReconnected: () => { this._set('connected'); this._afterConnect(); },
      },
      onStateChange: () => this._emit(),
    });
    if (!this.clientId) { try { this.clientId = this.player.clientId; } catch (e) { /* ignore */ } }
  }

  async _connect() {
    this._authErr = null;
    this._set('connecting');
    try {
      await this.player.connect();
      if (this._authErr) return;
      this.clientId = this.player.clientId || this.clientId;
      lsSet('maep.td.on', true);
      this._set('connected');
      this._afterConnect();
    } catch (e) {
      if (!this._authErr) this._set('error', T_('Couldn’t connect: {0}', (e && e.message) || e));
    }
  }
  _authOk() { this._authErr = null; }
  _authFail(code, reason) {
    if (code === 4001) {
      /* Wrong or revoked token: stop retrying and ask for a new one. */
      this._authErr = reason || 'token rejected';
      try { this.player && this.player.disconnect('user_request'); } catch (e) { /* ignore */ }
      if (!this._card || !this._card._config.ma_token) lsSet('maep.td.token', '');
      this._set('needtoken', T_('Music Assistant didn’t accept the access token') + (reason ? ' (' + reason + ')' : '') + '.');
    } else if (this.status !== 'connected') {
      this._set('connecting', T_('Can’t reach Music Assistant at {0} — retrying…', this.wsUrl.replace(/^ws/, 'http').replace(/\/sendspin$/, '')));
    }
  }

  stop() {
    lsSet('maep.td.on', false);
    try { if (this.player) this.player.disconnect('user_request'); } catch (e) { /* ignore */ }
    this._set('off');
  }

  /* Once connected: pair it (the way Music Assistant's own web player does) and make sure it's shown in Home Assistant. */
  async _afterConnect() {
    const c = this._card; if (!c || !c._mqEntry || !this.clientId) return;
    const send = (command, data) => c._ma(command, data);
    try { const tok = this.player && this.player.pairingToken; if (tok) await send('sendspin/pair_web_player', { pairing_token: tok }); }
    catch (e) { console.debug('MA Easy Player: pairing skipped', e); }
    for (let i = 0; i < 8; i++) {
      try {
        const cfg = await send('config/players/get', { player_id: this.clientId });
        if (cfg) {
          const v = cfg.values && cfg.values.expose_player_to_ha;
          if (!v || v.value !== true) await send('config/players/save', { player_id: this.clientId, values: { expose_player_to_ha: true } });
          break;
        }
      } catch (e) { /* the player can take a moment to register */ }
      await tdSleep(1500);
    }
    this._emit();
  }
}
const maepTD = () => (window.__maepTD = window.__maepTD || new MaepThisDevice());
/* For troubleshooting from the browser console: maepThisDevice().status, .err, .clientId */
window.maepThisDevice = maepTD;
window.__maepSrc = MAEP_SRC;

class MAEasyPlayerCard extends HTMLElement {
  /* Visual editor in the card dialog (YAML still works through "Show code editor"). */
  static getConfigElement() { return document.createElement('ma-easy-player-card-editor'); }
  static getStubConfig(hass) {
    const e = hass && Object.keys(hass.entities || {}).find((k) => hass.entities[k].platform === 'music_assistant' && k.startsWith('media_player.'));
    return { entity: e || '' };
  }

  /* Is this menu item turned on? Only the optional items can be hidden. */
  _menuOn(id) {
    const c = this._config || {};
    /* Podcasts shows by itself once Music Assistant has podcasts or audiobooks (show_podcasts: true shows it always). */
    if (id === 'podcasts') return c.show_podcasts === true || (c.show_podcasts !== false && !!this._podHave);
    return !MENU_OPTIONAL.includes(id) || c['show_' + id] !== false;
  }

  setConfig(config) {
    this._config = Object.assign({ stop_all_script: null, exclude: [], presets: [], volume_step: 5 }, config || {});
    maepSetLang(this._hass, this._config);
    const th = String(this._config.color_theme || '').toLowerCase();
    if (['pink', 'blue', 'purple', 'orange', 'teal'].includes(th)) this.dataset.maepTheme = th; else delete this.dataset.maepTheme;
    this._haColor();
    /* min_height: lower the card's minimum height for small screens (default 640). */
    if (this._config.min_height != null) { const mh = Number(this._config.min_height) || 0; this.style.setProperty('--maep-minh', mh + 'px'); this.style.setProperty('--maep-npminh', Math.max(0, mh - 80) + 'px'); }
    else { this.style.removeProperty('--maep-minh'); this.style.removeProperty('--maep-npminh'); }
    /* fixed_height / fixed_height_mobile: keep the card at one height, in pixels or "screen" (the visible screen below
       Home Assistant's top bar); every page then scrolls inside the card. The mobile value counts when the card is
       700px or narrower (the phone layout) and falls back to fixed_height. */
    /* Accept 700, "700px", "700 px", screen and "screen". */
    const fh = (x) => { const s = String(x == null ? '' : x).replace(/["'“”„]/g, '').trim().toLowerCase();
      return !s ? null : s === 'screen' ? 'calc(100dvh - var(--header-height, 56px) - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 16px)' : parseFloat(s) > 0 ? parseFloat(s) + 'px' : null; };
    const fhD = fh(this._config.fixed_height), fhM = fh(this._config.fixed_height_mobile) || fhD;
    this.classList.toggle('fixh', !!fhD); this.classList.toggle('fixhm', !!fhM);
    if (fhD) this.style.setProperty('--maep-fh', fhD); else this.style.removeProperty('--maep-fh');
    if (fhM) this.style.setProperty('--maep-fhm', fhM); else this.style.removeProperty('--maep-fhm');
    /* card_background / card_background_opacity (the fork): a background color behind the whole card instead of
       leaving it see-through. A CSS color, [r, g, b] from the editor's color picker, theme (the theme's card color,
       also used when only the opacity is set) or cover (a dark shade of the song's cover color, --maep-coverbg from
       _coverTint; the theme's card color until there is one); opacity 0–100 %, default 100. */
    const cb = this._config.card_background, co = this._config.card_background_opacity, cbS = Array.isArray(cb) ? '' : String(cb == null ? '' : cb).trim().toLowerCase();
    if (cbS !== 'cover') this.style.removeProperty('--maep-coverbg');
    if ((cb != null && cb !== '') || (co != null && co !== '')) {
      const col = Array.isArray(cb) && cb.length === 3 ? 'rgb(' + cb.map((x) => Number(x) || 0).join(',') + ')'
        : cbS === 'cover' ? 'var(--maep-coverbg, var(--ha-card-background, var(--card-background-color, #1c1c1c)))'
        : cb && !Array.isArray(cb) && cbS !== 'theme' ? String(cb).trim().replace(/[;{}]/g, '')
        : 'var(--ha-card-background, var(--card-background-color, #1c1c1c))';
      const op = co == null || co === '' ? 100 : Math.max(0, Math.min(100, Number(co) || 0));
      this.style.setProperty('--maep-cardbg', 'color-mix(in srgb, ' + col + ' ' + op + '%, transparent)');
      this.classList.add('cardbg');
    } else { this.style.removeProperty('--maep-cardbg'); this.classList.remove('cardbg'); }
    if (cbS === 'cover') { this._tintWant = null; this._coverTint(); }
    /* compact: smaller transport buttons on one row, for small tablets. */
    this.classList.toggle('compact', !!this._config.compact);
    /* background_blur: how soft the album-art background is, in px (default 70; 0 = sharp). */
    if (this._config.background_blur != null) this.style.setProperty('--maep-blur', Math.max(0, Number(this._config.background_blur) || 0) + 'px'); else this.style.removeProperty('--maep-blur');
    /* display_only: a TV / wall view with just art, song info and progress (no menus or buttons). */
    this.classList.toggle('display', !!this._config.display_only);
    if (this._config.display_only) { this._view = 'now'; this._queueOpen = false; }
    /* fullscreen: hide the menu rail and top buttons on Now Playing (expand button, plus auto after fullscreen_idle seconds). */
    if (!this._fsOn()) { this._fs = false; this.classList.remove('fs'); }
    this._view = this._view || 'now';
    /* show_discover / show_playlists / show_artists / show_albums / show_radio / show_search: false hides that menu button. */
    if (!this._menuOn(this._view)) this._view = 'now';
    if (this._built) this._renderAll();
    this._wakeSync();
  }

  getCardSize() { return 14; }
  /* The fork: with fixed_height the card sets its own height, so a sections dashboard sizes the cell to the card
     (rows: auto) instead of 10 rows; otherwise a taller card runs into the next section. */
  getGridOptions() { return { columns: 'full', rows: this.classList.contains('fixhm') ? 'auto' : 10, min_rows: 8 }; }  /* fixhm: set whenever either value is */

  /* color_theme: ha / ha_primary — take the accent or primary color from the Home Assistant profile or theme
     (--accent-color / --primary-color) and derive the card's lighter and darker shades from it. cover: from the song's
     cover (_coverTint). */
  _haColor() {
    const th = String((this._config || {}).color_theme || '').toLowerCase();
    if (th === 'cover') { if (this._tintKey && !this._tintKey.startsWith('cover|')) this._setTint(null); this._tintWant = null; this._coverTint(); return; }
    const name = { ha: '--accent-color', ha_primary: '--primary-color' }[th];
    if (!name) { this._setTint(null); return; }
    const raw = this.isConnected ? getComputedStyle(this).getPropertyValue(name).trim() : '';
    if (!raw || name + raw === this._tintKey) return;
    this._setTint(this._cssRgb(raw), name + raw);
  }
  /* Any CSS color (hex, rgb(), name) as [r, g, b], by letting the browser read it. */
  _cssRgb(raw) {
    const cx = MAEasyPlayerCard._cx || (MAEasyPlayerCard._cx = document.createElement('canvas').getContext('2d'));
    cx.fillStyle = '#000'; cx.fillStyle = String(raw || '').trim() || '#000';
    const f = cx.fillStyle, h = /^#([0-9a-f]{6})$/i.exec(f);
    return h ? [0, 2, 4].map((i) => parseInt(h[1].substr(i, 2), 16)) : (f.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
  }
  /* Set the card's accent color and its lighter and darker shades from one color [r, g, b]; null = the theme's own.
     fade (color_theme: cover): blend from the color shown now to the new one over 0.7 s, frame by frame, instead of
     jumping. Done in JavaScript: a CSS transition of these variables would need CSS.registerProperty, which applies
     to the whole page, not just the card. */
  _setTint(c, key, fade) {
    const P = ['--g', '--gx', '--gl', '--gl2', '--gd', '--gink', '--grgb', '--c', '--crgb'], off = () => P.forEach((p) => this.style.removeProperty(p));
    if (!c) {
      if (!this._tintKey) return;
      const from = fade && this._tintNow();
      this._tintStop(false); off(); this._tintKey = null; this._tintRGB = null;
      /* Back to the theme's own colors: blend to its accent, then hand the shades back to the theme. */
      if (from) { const to = this._cssRgb(getComputedStyle(this).getPropertyValue('--g')); this._tintFade(from, to, off); }
      return;
    }
    if (key && key === this._tintKey) return;
    const from = fade && this._tintNow();
    this._tintStop(false);
    this._tintKey = key || 'x'; this._tintRGB = c;
    if (from && from.join() !== c.join()) this._tintFade(from, c); else this._tintVars(c);
  }
  /* The accent color on screen now (also partway through a blend). */
  _tintNow() { return this.isConnected ? this._cssRgb(getComputedStyle(this).getPropertyValue('--g')) : null; }
  _tintFade(from, to, done) {
    const end = () => { this._tintVars(to); if (done) done(); };
    if (!window.requestAnimationFrame || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { end(); return; }
    const t0 = performance.now(), D = 700;
    this._tintEnd = end;
    const step = (now) => {
      const t = Math.max(0, Math.min(1, (now - t0) / D)), e = t * (2 - t);  /* a frame's time can lie just before t0 */
      if (t >= 1) { this._tintAnim = null; this._tintEnd = null; end(); return; }
      this._tintVars(from.map((v, i) => Math.round(v + (to[i] - v) * e)));
      this._tintAnim = requestAnimationFrame(step);
    };
    this._tintAnim = requestAnimationFrame(step);
  }
  /* Stop a blend; finish = jump to where it was going. */
  _tintStop(finish) {
    if (this._tintAnim) cancelAnimationFrame(this._tintAnim);
    const end = this._tintEnd; this._tintAnim = null; this._tintEnd = null;
    if (finish && end) end();
  }
  _tintVars(c) {
    const mix = (to, t) => c.map((v) => Math.round(v + (to - v) * t)), rgb = (a) => `rgb(${a.join(',')})`;
    const light = (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255 > 0.5;
    const v = { '--g': rgb(c), '--gx': rgb(mix(0, 0.55)), '--gl': rgb(mix(255, 0.8)), '--gl2': rgb(mix(255, 0.45)), '--gd': rgb(mix(0, 0.3)),
      '--gink': light ? rgb(mix(0, 0.88)) : '#FFFFFF', '--grgb': c.join(','), '--c': rgb(mix(255, 0.45)), '--crgb': mix(255, 0.45).join(',') };
    Object.keys(v).forEach((k) => this.style.setProperty(k, v[k]));
  }
  /* color_theme: cover — the accent color follows the song's cover; card_background: cover — a dark shade of it
     behind the card. A song without a cover takes the hue of its generated background; grey or unreadable art, or
     nothing playing at first, keeps the theme's green and card color. Each cover is read once (MAEP_TINT). Called
     when the song or its art changes. */
  _coverOn() {
    const c = this._config || {};
    return String(c.color_theme || '').toLowerCase() === 'cover' || (!Array.isArray(c.card_background) && String(c.card_background || '').trim().toLowerCase() === 'cover');
  }
  _coverApply(c, key) {
    const cf = this._config || {};
    if (String(cf.color_theme || '').toLowerCase() === 'cover') this._setTint(c, key, true);
    if (!Array.isArray(cf.card_background) && String(cf.card_background || '').trim().toLowerCase() === 'cover') {
      if (c) { const [h, sat] = rgbHsl(c); this.style.setProperty('--maep-coverbg', 'rgb(' + hslRgb(h, Math.min(sat, 0.45), 0.15).join(',') + ')'); }
      else this.style.removeProperty('--maep-coverbg');
    }
  }
  _coverTint() {
    if (!this._coverOn() || !this._hass) return;
    const s = this._st(this._player), m = s && this._nowMeta(s);
    if (!m) return;  /* nothing playing: keep the last color */
    const pic = m.pic, key = 'cover|' + (pic || '#' + (s.attributes.media_title || 'x'));
    if (key === this._tintWant) return;
    this._tintWant = key;
    if (!pic) { this._coverApply(tintFix(hslRgb(hash(s.attributes.media_title || 'x') % 360, 0.7, 0.5)), key); return; }
    const apply = (c) => { if (this._tintWant === key) this._coverApply(c, key); };
    if (MAEP_TINT.has(pic)) { apply(MAEP_TINT.get(pic)); return; }
    /* Home Assistant's own copy of the art (same address as the dashboard) can always be read: the fallback. */
    const local = s.attributes.entity_picture_local;
    artTint([pic, local && local !== pic ? local : null]).then((c) => { MAEP_TINT.set(pic, c); apply(c); });
  }

  set hass(hass) {
    this._hass = hass;
    /* color_theme: ha / ha_primary — follow a change of the profile or theme colors, once HA has applied them. */
    if (hass.themes !== this._thSeen || hass.selectedTheme !== this._selSeen) { this._thSeen = hass.themes; this._selSeen = hass.selectedTheme; requestAnimationFrame(() => this._haColor()); }
    if (maepSetLang(hass, this._config) && this._built) { this._sig = null; this._topSig = null; this._renderAll(); }
    if (!this._built) { this._build(); this._ready = this._init(); }
    this._onHass();
    if (this._preview && !this._pvHost) this._pvFit();
  }

  /* HA sets preview = true in the card editor. There the card shrinks to fit the narrow
   * preview pane (like a thumbnail of the dashboard) instead of squeezing its layout. */
  set preview(v) { this._preview = !!v; this._pvFit(); }
  get preview() { return !!this._preview; }
  _pvFit() {
    if (!this._preview) { if (this._pvZ) { this.style.zoom = ''; this._pvZ = 0; } return; }
    const host = this.parentElement || (this.getRootNode() && this.getRootNode().host);
    if (window.ResizeObserver && host && this._pvHost !== host) {
      if (this._pvRo) this._pvRo.disconnect();
      this._pvHost = host; this._pvRo = new ResizeObserver(() => this._pvFit()); this._pvRo.observe(host);
    }
    const w = host ? host.clientWidth : 0, design = Math.min(window.innerWidth, 1280);
    const z = w && window.innerWidth > 900 && w < design ? Math.max(0.35, Math.round((w / design) * 100) / 100) : 1;
    if (z !== (this._pvZ || 1)) { this._pvZ = z; this.style.zoom = z === 1 ? '' : String(z); }
  }

  connectedCallback() {
    if (this._preview) this._pvFit();
    this._haColor();
    this._lastTouch = Date.now();
    /* On phones the page scrolls, not the card: follow that too (long lists). */
    if (!this._lzWin) { this._lzWin = () => this._lzScroll(); window.addEventListener('scroll', this._lzWin, { capture: true, passive: true }); }
    if (!this._tick) this._tick = setInterval(() => { this._maWatch(); this._tickProgress(); this._checkIdle(); this._radioStaleTick(); if (this._opt && Date.now() - this._opt.at >= 8000) { this._opt = null; this._sig = null; this._onHass(); } if (this._sleepLeft() !== this._sleepShown) { this._sleepShown = this._sleepLeft(); this._onHass(); } }, 1000);
    if (!this._lyrTick) this._lyrTick = setInterval(() => this._tickLyrics(), 250);
    if (!this._wakeVis) { this._wakeVis = () => this._wakeSync(); document.addEventListener('visibilitychange', this._wakeVis); }
    this._wakeSync();
  }

  /* keep_awake (the fork): keep the screen on — playing (or true) while the card's speaker plays, always while the
     card is open. Screen Wake Lock API: only on a secure page (https or localhost), elsewhere nothing happens. The
     browser drops the lock when the page is hidden; it's asked for again once the page shows. */
  _wakeMode() {
    const v = (this._config || {}).keep_awake, t = String(v == null ? '' : v).toLowerCase();
    return v === true ? 'playing' : t === 'playing' || t === 'always' ? t : '';
  }
  _wakeSync() {
    const mode = this._wakeMode(), wl = navigator.wakeLock;
    const want = !!mode && !!wl && this.isConnected && document.visibilityState === 'visible'
      && (mode === 'always' || (!!this._hass && this._isPlaying(this._st(this._player))));
    if (!want) { if (this._wake) { const l = this._wake; this._wake = null; l.release().catch(() => {}); } return; }
    /* After a refusal (e.g. the app doesn't allow it) wait a minute before asking again. */
    if (this._wake || this._wakeAsk || Date.now() - (this._wakeNo || 0) < 60000) return;
    this._wakeAsk = true;
    wl.request('screen').then((l) => {
      this._wakeAsk = false; this._wake = l;
      l.addEventListener('release', () => { if (this._wake === l) this._wake = null; });
      this._wakeSync();  /* the music may have stopped meanwhile */
    }).catch((e) => {
      this._wakeAsk = false; this._wakeNo = Date.now();
      if (!this._wakeSaid) { this._wakeSaid = true; console.info('MA Easy Player: keep_awake: the browser did not keep the screen on (' + ((e && e.message) || e) + ')'); }
    });
  }

  /* ---------------- full screen ---------------- */
  _fsOn() { return !!(this._config && this._config.fullscreen && !this._config.display_only); }
  _fsIdle() { const v = this._config.fullscreen_idle; return v == null ? 15 : Math.max(0, Number(v) || 0); }
  /* After leaving full screen by hand, wait longer before going back (fullscreen_return, default 120 seconds). */
  _fsReturn() { const v = this._config.fullscreen_return; return v == null ? 120 : Math.max(0, Number(v) || 0); }
  _setFs(on) {
    on = !!on && this._fsOn() && this._view === 'now';
    this._lastTouch = Date.now();
    if (!!this._fs === on) return;
    this._fsLong = !on;
    this._fs = on; this.classList.toggle('fs', on);
    if (on && this._queueOpen) { this._queueOpen = false; this._renderTray(); }
    /* Full screen closes each speaker's volume list (it can push the cover off a phone screen); the button reopens it. */
    if (on && this._gvKey) { this._gvKey = null; this._sig = null; if (this._view === 'now') this._renderView(); }
    requestAnimationFrame(() => this._alignEnds());
  }
  /* Go full screen after a stretch with no touches, only on Now Playing while music is playing. */
  _checkIdle() {
    /* return_to_now: after this many seconds without a touch, go back from any other page (and close Up next)
       to Now Playing. Meant for wall tablets; off by default. */
    const rt = Math.max(0, Number(this._config && this._config.return_to_now) || 0);
    if (this._built && rt && (this._view !== 'now' || this._queueOpen) && Date.now() - (this._lastTouch || 0) >= rt * 1000) {
      this._lastTouch = Date.now();
      const tray = this._queueOpen; this._queueOpen = false;
      if (this._view !== 'now') { this._view = 'now'; this._renderAll(); } else if (tray) this._renderTray();
    }
    /* Music stopped (not paused) for 3 seconds: leave full screen. Not a hand exit, so the next song uses the short wait. */
    if (this._built && this._fs) {
      const cur = this._st(this._player), stopped = (!cur || ['idle', 'off', 'unavailable', 'standby'].includes(cur.state) || this._stoppedHere(this._player)) && !this._isPausedHere(this._player);
      if (!stopped) this._fsStopAt = 0;
      else if (!this._fsStopAt) this._fsStopAt = Date.now();
      else if (Date.now() - this._fsStopAt >= 3000) { this._fsStopAt = 0; this._setFs(false); this._fsLong = false; this._wasPlaying = false; }
    }
    if (!this._built || !this._fsOn() || this._fs || this._view !== 'now' || this._queueOpen) return;
    const idle = this._fsIdle(); if (!idle) return;
    const s = this._st(this._player), playing = !!s && s.state === 'playing';
    /* New music starting (after a pause/stop) goes back to the short wait. */
    if (playing && !this._wasPlaying) this._fsLong = false;
    this._wasPlaying = playing;
    if (!playing) return;
    const wait = this._fsLong ? Math.max(idle, this._fsReturn()) : idle;
    if (Date.now() - (this._lastTouch || 0) >= wait * 1000) this._setFs(true);
  }
  disconnectedCallback() {
    if (this._wakeVis) { document.removeEventListener('visibilitychange', this._wakeVis); this._wakeVis = null; }
    if (this._wake) { const l = this._wake; this._wake = null; l.release().catch(() => {}); }
    if (this._pvRo) { this._pvRo.disconnect(); this._pvRo = null; this._pvHost = null; }
    clearInterval(this._tick); this._tick = null;
    if (this._lzWin) { window.removeEventListener('scroll', this._lzWin, { capture: true }); this._lzWin = null; }
    if (this._lzOff) { this._lzOff(); this._lzOff = null; }
    clearInterval(this._lyrTick); this._lyrTick = null;
  }

  /* ---------------- setup ---------------- */
  _build() {
    this._built = true;
    this._lib = {}; this._libSort = {}; this._libMore = {}; this._lz = {};
    this._queue = []; this._queueOpen = false;
    this._lyricsOn = lsGet('maep.lyrics', false); this._lyrCache = {}; this._lyrIdx = -2;
    /* Pause made here (per speaker), the play/pause button's answer until Home Assistant agrees, Stop made here. */
    this._pz = {}; this._pzPos = {}; this._opt = null; this._stopAt = {};
    /* Favorite and transcript info per item address; library favorites filter; speaker power set here. */
    this._item = {}; this._libFav = {}; this._pwr = {};
    this._trOn = lsGet('maep.transcript', true); this._pod = { tab: 'podcasts' };
    this._search = { q: '', type: 'all', results: null, busy: false };
    this._searchSeq = 0;
    /* Use the last-picked speaker only if this card offers it; otherwise start on the card's own entity. */
    const saved = lsGet('maep.player', null), inc0 = this._config.include || [], ex0 = this._config.exclude || [];
    const okSaved = saved && !ex0.includes(saved) && (!inc0.length || inc0.includes(saved));
    this._player = (okSaved ? saved : null) || this._config.entity || null;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}</style>
      <div class="box"><div class="wrap">
        <nav class="rail" aria-label="${T_('Music sections')}"></nav>
        <div class="main">
          <div class="top"></div>
          <div class="view"></div>
          <div class="mini"></div>
        </div>
      </div></div>
      <div class="lnav" role="slider" tabindex="0" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-label="${T_('Jump through the list')}" hidden></div><div class="lnbub" aria-hidden="true"></div>
      <div class="toast" role="status"></div>`;
    this._$ = (s) => root.querySelector(s);
    this._$('.lnav').addEventListener('pointerdown', (e) => this._lnDown(e));
    this._$('.lnav').addEventListener('keydown', (e) => this._lnKey(e));
    this._$('.view').addEventListener('scroll', () => this._lzScroll(), { passive: true });
    if (this._config.this_device) maepTD().on(() => this._onTd());
    root.addEventListener('click', (e) => this._onClick(e));
    root.addEventListener('input', (e) => this._onInput(e));
    root.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || !e.target || e.target.id !== 'maep-q') return;
      e.preventDefault(); clearTimeout(this._searchT); this._remember(e.target.value); e.target.blur(); this._runSearch();
    });
    root.addEventListener('pointerdown', (e) => this._onPress(e));
    /* Right-click (and a browser's own long-press menu) opens the same menu. */
    root.addEventListener('contextmenu', (e) => {
      const t = e.target.closest && e.target.closest('[data-a="playitem"]'); if (!t) return;
      e.preventDefault();
      if (Date.now() - (this._menuAt || 0) > 1000) { clearTimeout(this._pressT); this._itemMenu(t); }
    });
    root.addEventListener('pointerdown', (e) => this._volDragStart(e));
    root.addEventListener('pointerdown', (e) => this._seekDragStart(e));
    root.addEventListener('pointerdown', (e) => this._swipeStart(e));
    root.addEventListener('pointerdown', (e) => this._drwStart(e));
    root.addEventListener('pointerdown', (e) => this._qDragStart(e));
    root.addEventListener('pointerdown', (e) => this._qSwipeStart(e));
    root.addEventListener('keydown', (e) => {
      /* The grip in Up next also works from a keyboard. */
      const g = (e.key === 'ArrowUp' || e.key === 'ArrowDown') && e.target.closest && e.target.closest('.qgrip');
      if (!g) return;
      e.preventDefault();
      const id = g.dataset.id, i = this._queue.findIndex((x) => x.queue_item_id === id);
      this._qMove(id, e.key === 'ArrowUp' ? i - 1 : i + 1);
      const n = [...this.shadowRoot.querySelectorAll('.qgrip')].find((x) => x.dataset.id === id); if (n) n.focus();
    });
    root.addEventListener('pointerdown', () => { this._lastTouch = Date.now(); }, true);
    root.addEventListener('keydown', () => { this._lastTouch = Date.now(); }, true);
    root.addEventListener('pointerup', () => clearTimeout(this._pressT));
    root.addEventListener('pointerleave', () => clearTimeout(this._pressT));
    if (window.ResizeObserver) { this._ro = new ResizeObserver(() => { this._alignEnds(); this._lzSync(); }); this._ro.observe(this); }
    root.addEventListener('load', (e) => { const u = e.target && e.target.currentSrc; if (u && coverId(u)) coverMark(u, false); }, true);
    root.addEventListener('error', (e) => {
      const im = e.target; if (!im || im.tagName !== 'IMG') return;
      im.classList.add('broken');
      if (!(im.dataset && im.dataset.pod) && this._coverVia(im)) return;
      /* A podcast picture that won't load (YouTube's show thumbnails often don't): use Apple's cover for the show. */
      const n = im.dataset && im.dataset.pod;
      if (n && !im.dataset.tried) {
        im.dataset.tried = '1';
        const c = MAEP_POD.get(n);
        const use = (u) => { if (u && im.isConnected) { im.classList.remove('broken'); im.src = u; } };
        if (c && c.url) use(c.url);
        else podItunes(n).then((u) => { MAEP_POD.set(n, { url: u || '' }); use(u); }).catch(() => {});
      }
    }, true);
  }

  /* Music Assistant's own picture address (http://<server>:8095/imageproxy/…, used for playlist collages and local
     files) is blocked on a dashboard opened over https. Music Assistant Queue Actions can hand over the same picture
     through Home Assistant. It comes in full size, so a small copy is kept. True when a copy is on its way. */
  _coverVia(im) {
    const src = im.dataset.cover || im.currentSrc || im.src || '', el = im.closest('[data-uri]'), uri = im.dataset.uri || (el && el.dataset.uri);
    if (!uri || im.dataset.via || !coverId(src)) return false;
    im.dataset.via = '1';
    const go = () => this._cover(uri, src).then((u) => {
      if (!u && im.dataset.cover && !(location.protocol === 'https:' && /^http:/i.test(src))) u = src; /* worth a try after all */
      if (u && im.isConnected) { im.classList.remove('broken'); im.src = u; }
    });
    if (!im.dataset.cover) { coverMark(src, true); go(); return true; }
    /* Never asked for from the server itself: fetched when its place comes near the visible part. */
    if (!this._coverIo) {
      this._coverIo = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { this._coverIo.unobserve(e.target); if (e.target._cover) e.target._cover(); } }), { rootMargin: '500px' });
    }
    im.parentNode._cover = go; this._coverIo.observe(im.parentNode);
    return true;
  }
  _cover(uri, src) {
    const id = coverId(src), key = uri + ' ' + id;
    if (MAEP_COVER.has(key)) return MAEP_COVER.get(key);
    const p = coverSaved(uri, id).then((c) => {
      if (!c) return this._coverLoad(uri, id);
      /* A picture can change under the same address: after a week the copy still shows, and a new one is fetched for next time. */
      if (c.old) this._coverLoad(uri, id);
      return c.url;
    });
    MAEP_COVER.set(key, p);
    p.then((u) => { if (u) p.url = u; else setTimeout(() => MAEP_COVER.delete(key), 300000); }); /* no luck: try again in five minutes at the earliest */
    if (MAEP_COVER.size > 500) MAEP_COVER.delete(MAEP_COVER.keys().next().value);
    return p;
  }
  /* Three at a time; the picture comes in full size, so it's made smaller first. */
  async _coverLoad(uri, id) {
    if (!this._mqEntry) await this._ready; /* a page can be drawn before the integrations are known */
    if (!this._mqEntry) return '';
    if (maepCoverBusy >= 3) await new Promise((go) => maepCoverWait.push(go)); else maepCoverBusy++;
    try {
      const r = await this._hass.callWS({ type: 'mass_queue/get_image', config_entry_id: this._mqEntry, media_uri: uri, force_download: true });
      if (!r || !r.status || !r.image) return '';
      const im = new Image(); im.src = r.image; await im.decode();
      const k = Math.min(1, 480 / Math.max(im.naturalWidth, im.naturalHeight));
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
      const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
      const url = c.toDataURL('image/webp', 0.85);
      coverSave(uri, id, url);
      return url;
    } catch (e) { return ''; } /* an older Queue Actions, or no picture: the colored tile stays */
    finally { const go = maepCoverWait.shift(); if (go) go(); else maepCoverBusy--; }
  }
  /* The picture's src: the local copy once there is one, or nothing yet when the browser can't load the address
     itself (the error handler above then fetches it), so the page never waits for a blocked server. */
  _src(url, uri) {
    const id = coverId(url), c = id && MAEP_COVER.get(uri + ' ' + id);
    if (c && c.url) return `src="${esc(c.url)}"`;
    return id && uri && this._mqEntry !== null && coverBlocked(url) ? `src="data:," data-cover="${esc(url)}"` : `src="${esc(url)}"`;
  }
  _imgUrl(el) { const im = el.querySelector('img'); return im && (im.src === 'data:,' ? im.dataset.cover : im.src); }

  async _init() {
    try {
      const ma = await this._hass.callWS({ type: 'config_entries/get', domain: 'music_assistant' });
      this._maEntry = this._config.config_entry_id || (ma.find((e) => e.state === 'loaded') || ma[0] || {}).entry_id;
      const me = ma.find((e) => e.entry_id === this._maEntry);
      this._maDown = !!me && me.state !== 'loaded' && !me.disabled_by;
    } catch (e) { /* ignore */ }
    try {
      const mq = await this._hass.callWS({ type: 'config_entries/get', domain: 'mass_queue' });
      this._mqEntry = (mq.find((e) => e.state === 'loaded') || {}).entry_id || null;
    } catch (e) { this._mqEntry = null; }
    await this._refreshReg();
    await this._loadPlayers();
    this._podCheck();
    /* this_device: reconnect this phone/tablet as a speaker if it was turned on here before. */
    if (this._config.this_device && maepTD().wanted && maepTD().status === 'off') {
      /* If this device's own speaker was the one picked last time, pick it again once it's back. */
      if (lsGet('maep.player', null) && lsGet('maep.player', null) === lsGet('maep.td.ent', null)) this._tdPick = true;
      maepTD().start(this, false);
      /* Browsers only let sound start after a tap: unlock on the first touch anywhere. */
      const un = () => { document.removeEventListener('pointerdown', un, true); const td = maepTD(); if (td.player) td.player.unlock().catch(() => {}); };
      document.addEventListener('pointerdown', un, true);
    }
    if (!this._player || !this._hass.states[this._player]) {
      const first = this._speakers()[0];
      this._player = first ? first.entity_id : null;
    }
    this._renderAll();
  }

  /* ---------------- Music Assistant unreachable ---------------- */
  /* All of Music Assistant's speakers unavailable at once: most likely the server is down or restarting. */
  _maAllGone() {
    const H = this._hass, ids = Object.keys(H.entities || {}).filter((e) => H.entities[e].platform === 'music_assistant' && e.startsWith('media_player.'));
    return ids.length > 0 && ids.every((e) => !H.states[e] || H.states[e].state === 'unavailable');
  }
  /* Runs every second, but only asks Home Assistant when something looks wrong (after 5 s, so a quick reload
     doesn't flash the notice) and every 10 s while Music Assistant is down. */
  _maWatch() {
    if (!this._hass || !this._built || this._maBusy) return;
    const now = Date.now();
    if (!this._maDown) {
      if (!this._maAllGone()) { this._goneAt = 0; return; }
      if (!this._goneAt) this._goneAt = now;
      if (now - this._goneAt < 5000) return;
    }
    if (now - (this._maAskAt || 0) >= 10000) this._maCheck();
  }
  async _maCheck() {
    if (this._maBusy) return;
    this._maBusy = true; this._maAskAt = Date.now();
    let down = this._maDown;
    try {
      const l = await this._hass.callWS({ type: 'config_entries/get', domain: 'music_assistant' });
      const me = l.find((e) => e.entry_id === this._maEntry) || l.find((e) => e.state === 'loaded') || l[0];
      down = !!me && me.state !== 'loaded' && !me.disabled_by;
    } catch (e) { down = this._maAllGone(); }
    if (down !== !!this._maDown) {
      this._maDown = down; this._goneAt = 0;
      if (down) this._setFs(false);
      else {
        /* It's back: players, library and queue may have changed meanwhile. */
        await this._refreshReg(); await this._loadPlayers();
        this._lib = {}; this._lz = {}; this._lzFail = false; this._fz = null;
        if (this._disc) this._disc = null;
        if (!this._player || !this._st(this._player)) { const f = this._speakers()[0]; this._player = f ? f.entity_id : this._player; }
      }
      this._sig = null; this._spSig = null; this._renderAll();
      if (!down) this._loadQueue();
    }
    this._maBusy = false;
  }
  _htmlDown() {
    return `<section class="np down"><div class="empty">${I.offline}<h3>${T_('Music Assistant can’t be reached')}</h3><p>${T_('The card keeps checking and comes back by itself as soon as Music Assistant is running again.')}</p><button class="pill green" data-a="macheck">${T_('Check now')}</button></div></section>`;
  }

  async _refreshReg() {
    try {
      const reg = await this._hass.callWS({ type: 'config/entity_registry/list' });
      this._pidToEnt = {}; this._entToPid = {};
      reg.filter((r) => r.platform === 'music_assistant' && r.entity_id.startsWith('media_player.')).forEach((r) => {
        this._pidToEnt[r.unique_id] = r.entity_id; this._entToPid[r.entity_id] = r.unique_id;
      });
      this._regAt = Date.now();
    } catch (e) { /* ignore */ }
  }

  /* ---------------- this device ---------------- */
  /* The Home Assistant entity of this browser's own player, once Music Assistant has shown it there. */
  _tdEnt() {
    if (!this._config.this_device) return null;
    const td = maepTD(), id = td.clientId;
    const e = id && this._pidToEnt && this._pidToEnt[id];
    return e && this._hass.states[e] ? e : null;
  }
  _onTd() {
    if (!this.isConnected || !this._built) return;
    const td = maepTD();
    /* Waiting for the new player to show up in Home Assistant: look it up again every few seconds. */
    if (td.status === 'connected' && !this._tdEnt() && !this._tdRegT && (this._tdRegN || 0) < 60) {
      this._tdRegT = setTimeout(() => { this._tdRegN = (this._tdRegN || 0) + 1; this._refreshReg().then(() => { this._tdRegT = null; this._onTd(); }); }, 2500);
    }
    if (this._tdEnt()) this._tdRegN = 0;
    const e = this._tdEnt();
    if (e) lsSet('maep.td.ent', e);
    if (e && this._tdPick) { this._tdPick = false; this._manualAt = Date.now(); this._player = e; lsSet('maep.player', e); this._sig = null; this._queue = []; this._renderAll(); this._loadQueue(); return; }
    const k = td.status + '|' + td.err + '|' + (e || '');
    if (k !== this._tdSig) { this._tdSig = k; if (this._view === 'speakers') this._renderView(); }
  }
  async _tdTurnOn() {
    const td = maepTD();
    /* Still inside the tap: unlock sound now if the player exists, otherwise start fetching it. */
    if (td.player) td.player.unlock().catch(() => {}); else td.loadLib(this._config).catch(() => {});
    if (!this._config.ma_token && (!lsGet('maep.td.token', '') || td.status === 'needtoken')) {
      const tok = await this._askName(T_('Music Assistant access token'), '', (td.err ? td.err + ' ' : '') + T_('In Music Assistant, open your profile → Long-lived access tokens → Create, then paste the token here. It’s kept on this device only.'));
      if (!tok) { if (td.status === 'needtoken') td._set('off'); return; }
      lsSet('maep.td.token', tok.trim());
    }
    if (!td.name) {
      const def = TD_IS_MOBILE ? T_('My phone') : T_('This browser');
      const nm = await this._askName(T_('Speaker name'), def, TD_IS_MOBILE ? T_('How this phone shows in Music Assistant and Home Assistant.') : T_('How this browser shows in Music Assistant and Home Assistant.'));
      lsSet('maep.td.name', (nm || def).trim());
    }
    this._tdPick = true;
    td.start(this, true);
    this._onTd();
  }
  /* The name is sent when the player connects, so rename = reconnect with a fresh player (same identity). */
  _tdRename() {
    const td = maepTD();
    try { if (td.player) { td.player.disconnect('user_request'); td.player.destroy && td.player.destroy(); } } catch (e) { /* ignore */ }
    td.player = null; td.status = 'off';
    td.start(this, true);
  }
  _htmlThisDevice() {
    if (!this._config.this_device) return '';
    const td = maepTD(), e = this._tdEnt(), kind = TD_IS_MOBILE ? 'phone' : 'browser';
    const nm = td.name || (kind === 'phone' ? T_('This phone') : T_('This browser'));
    let status, btns;
    if (td.status === 'connected') {
      status = e ? (e === this._player ? T_('Connected · selected') : T_('Connected · ready to play')) : T_('Connected · adding it to Home Assistant…');
      btns = (e && e !== this._player ? `<button class="pill sm cyan" data-a="pick" data-e="${e}">${T_('Play here')}</button>` : '') + `<button class="pill sm red" data-a="tdoff">${T_('Turn off')}</button>`;
    } else if (td.status === 'loading' || td.status === 'connecting') {
      status = td.err || T_('Connecting…');
      btns = `<button class="pill sm red" data-a="tdoff">${T_('Turn off')}</button>`;
    } else if (td.status === 'error' || td.status === 'needtoken') {
      status = td.err || T_('Needs a Music Assistant access token');
      btns = `<button class="pill sm green" data-a="tdon">${T_('Try again')}</button>` + (this._config.ma_token ? '' : `<button class="pill sm" data-a="tdtoken">${T_('Change token')}</button>`);
    } else {
      status = kind === 'phone' ? T_('Off · turn on to play music on this phone') : T_('Off · turn on to play music on this browser');
      btns = `<button class="pill sm green" data-a="tdon">${T_('Turn on')}</button>`;
    }
    const note = TD_IN_HA_APP ? `<small class="tdnote">${T_('In the Home Assistant app, music stops a few seconds after the screen locks. To keep listening with the screen off, open this dashboard in Chrome.')}</small>` : '';
    return `<div class="scard tdcard ${td.status === 'connected' ? 'on' : ''}">
        <div class="spick"><span class="orb">${I.phone}</span><span class="stxt"><b>${kind === 'phone' ? T_('This phone') : T_('This browser')}${td.name ? ' · ' + esc(nm) : ''}</b><small>${esc(status)}</small>${note}</span></div>
        <div class="sbtns">${td.status === 'connected' ? `<button class="pill sm" data-a="tdname">${T_('Rename')}</button>` : ''}${btns}</div></div>`;
  }
  /* Lock screen / notification controls on the phone while its own speaker is playing. */
  _tdSession() {
    const e = this._tdEnt(); if (!e || !('mediaSession' in navigator)) return;
    const s = this._st(e), a = s.attributes, ms = navigator.mediaSession;
    const td = maepTD();
    if (td.player && td.player.setCorrectionMode) {
      const grouped = (a.group_members || []).length > 1;
      const mode = grouped ? 'sync' : 'quality-local';
      if (td.player.correctionMode !== mode) { try { td.player.setCorrectionMode(mode); } catch (err) { /* ignore */ } }
    }
    if (s.state !== 'playing' && s.state !== 'paused') return;
    const key = [a.media_title, a.media_artist, artSrc(a)].join('|');
    if (key !== this._tdMsKey && typeof MediaMetadata !== 'undefined') {
      this._tdMsKey = key;
      const big = this._artFor(artSrc(a), a.media_title, a.media_artist);
      const pic = big ? new URL(big, location.href).href : '';
      try { ms.metadata = new MediaMetadata({ title: a.media_title || '', artist: a.media_artist || '', album: a.media_album_name || '', artwork: pic ? [{ src: pic, sizes: '512x512' }] : [] }); } catch (err) { /* ignore */ }
      if (!this._tdMsSet) {
        this._tdMsSet = true;
        const call = (svc) => () => { const t = this._tdEnt(); if (t) this._svc('media_player', svc, {}, { entity_id: t }).catch(() => {}); };
        [['play', 'media_play'], ['pause', 'media_pause'], ['nexttrack', 'media_next_track'], ['previoustrack', 'media_previous_track']].forEach(([act, svc]) => { try { ms.setActionHandler(act, call(svc)); } catch (err) { /* ignore */ } });
      }
    }
    try { ms.playbackState = s.state === 'playing' ? 'playing' : 'paused'; } catch (err) { /* ignore */ }
    /* Song length and position for the phone's lock screen and a car's Bluetooth display (only sent when they change). */
    const dur = +a.media_duration || 0;
    if (dur > 0 && ms.setPositionState) {
      const upd = a.media_position_updated_at ? Date.parse(a.media_position_updated_at) : Date.now();
      let pos = (+a.media_position || 0) + (s.state === 'playing' ? Math.max(0, (Date.now() - upd) / 1000) : 0);
      pos = Math.min(dur, Math.max(0, pos));
      const pk = [dur, a.media_position, a.media_position_updated_at, s.state].join('|');
      if (pk !== this._tdPosKey) { this._tdPosKey = pk; try { ms.setPositionState({ duration: dur, playbackRate: 1, position: pos }); } catch (err) { /* ignore */ } }
    }
  }

  async _loadPlayers() {
    if (!this._mqEntry) return;
    try {
      const list = (await this._ma('players/all')) || [];
      this._maPlayers = {};
      list.forEach((p) => { this._maPlayers[p.player_id] = p; });
      /* A sync group's own members live in its saved config (static_group_members can come back empty). */
      const base = {};
      await Promise.all(list.filter((p) => p.type === 'group').map(async (g) => {
        try {
          const c = await this._ma('config/players/get', { player_id: g.player_id });
          const v = c && c.values && c.values.group_members;
          if (v && Array.isArray(v.value)) base[g.player_id] = v.value;
        } catch (e) { /* fall back to static_group_members / cache */ }
      }));
      this._maBase = base;
      this._playersAt = Date.now();
    } catch (e) { /* grouping info optional */ }
  }

  /* ---------------- HA helpers ---------------- */
  /* ma_username: library, favorites and search as this Music Assistant user, as in the MA app. Without it
     Home Assistant asks as its own MA account (homeassistant_system), whose favorites are its own. */
  _maUser() { const u = this._config && this._config.ma_username; return typeof u === 'string' ? u.trim() : ''; }
  async _svc(domain, service, data, target, returnResponse) {
    if (domain === 'music_assistant' && (service === 'get_library' || service === 'search') && this._maUser()) data = Object.assign({}, data, { username: this._maUser() });
    const msg = { type: 'call_service', domain, service, service_data: data || {} };
    if (target) msg.target = target;
    if (returnResponse) msg.return_response = true;
    let r;
    try { r = await this._hass.callWS(msg); } catch (e) {
      /* Integrations change their mind about responses between versions (mass_queue's clear_queue_from_here now
         requires one): ask again the other way round instead of failing. */
      const t = String((e && e.message) || e);
      if (!returnResponse && /requires responses|return_response=True/i.test(t)) { msg.return_response = true; r = await this._hass.callWS(msg); return r; }
      if (returnResponse && /does not support responses/i.test(t)) { delete msg.return_response; r = await this._hass.callWS(msg); return r && r.response; }
      throw e;
    }
    return returnResponse ? r.response : r;
  }
  /* before_play_scripts: { player: script } runs (and waits for) a script before starting music on that player,
     e.g. switch a receiver to its network input so AirPlay is accepted. */
  async _prep(p) {
    const sc = p && (this._config.before_play_scripts || {})[p];
    if (!sc) return;
    try { await this._svc('script', String(sc).replace(/^script\./, '')); } catch (e) { /* still try to play */ }
  }
  _do(p, okMsg) {
    return Promise.resolve(p).then(() => { if (okMsg) this._toast(okMsg); }).catch((e) => this._toast(T_('Couldn’t do that: {0}', (e && e.message) || e), true));
  }
  _toast(msg, bad) {
    const t = this._$('.toast');
    t.textContent = msg; t.className = 'toast show' + (bad ? ' bad' : '');
    clearTimeout(this._toastT); this._toastT = setTimeout(() => { t.className = 'toast'; }, 3200);
  }

  _st(e) { return e && this._hass.states[e]; }
  _name(e) { const s = this._st(e); return s ? (s.attributes.friendly_name || e) : e; }
  _isGroupEnt(e) { const s = this._st(e); return !!(s && s.attributes.mass_player_type === 'group'); }

  _speakers() {
    const H = this._hass, ex = new Set(this._config.exclude || []), inc = this._config.include || [];
    const all = Object.keys(H.entities || {}).filter((e) => {
      const r = H.entities[e];
      return r.platform === 'music_assistant' && e.startsWith('media_player.') && !r.hidden;
    });
    const children = new Set();
    /* Hide a group's members only when this card actually offers that group. */
    all.forEach((e) => { const s = H.states[e]; if (s && s.attributes.mass_player_type === 'group' && !ex.has(e) && (!inc.length || inc.includes(e)) && !this._config.show_group_members) (this._baseMembers(e) || []).forEach((m) => children.add(m)); });
    /* A speaker with a before_play_scripts entry stays listed while offline: its script wakes it when you play. */
    const wake = this._config.before_play_scripts || {};
    /* this_device: this browser's own player is always offered here, even with include / exclude lists. */
    const td = this._tdEnt();
    if (td && !all.includes(td)) all.push(td);
    /* Speakers set to "hide in UI" in Music Assistant are left out too, unless listed in include. */
    const maHidden = (e) => { const pid = this._entToPid && this._entToPid[e], mp = pid && this._maPlayers && this._maPlayers[pid]; return !!(mp && mp.hide_in_ui) && !inc.includes(e); };
    return all.map((e) => H.states[e]).filter((s) => s && (s.entity_id === td ? s.state !== 'unavailable' : (s.state !== 'unavailable' || !!wake[s.entity_id]) && !ex.has(s.entity_id) && !children.has(s.entity_id) && (!inc.length || inc.includes(s.entity_id)) && !maHidden(s.entity_id))
      && (((s.attributes.supported_features || 0) & 512) || s.state === 'unavailable')
      /* MA also makes "dashboard" copies of some players (no mass_player_type) — hide those unless listed in include. */
      && (s.attributes.mass_player_type || inc.includes(s.entity_id) || !!wake[s.entity_id]))
      .sort((a, b) => this._pinRank(a.entity_id) - this._pinRank(b.entity_id) || (a.attributes.friendly_name || '').localeCompare(b.attributes.friendly_name || ''));
  }

  _pinRank(e) {
    const i = (this._config.pinned || []).indexOf(e);
    return i < 0 ? 999 : i;
  }

  /* Sync groups have their own fixed members; remember them so we only treat extras as "added".
   * Music Assistant's saved group config (or static_group_members) wins whenever it's loaded, so swapping
   * a speaker in a sync group is picked up right away; the browser cache is only a fallback until then. */
  _baseMembers(e) {
    const s = this._st(e); if (!s || s.attributes.mass_player_type !== 'group') return [];
    const key = 'maep.base.' + e;
    const pid = this._entToPid && this._entToPid[e];
    const ma = pid && this._maPlayers && this._maPlayers[pid];
    const cfg = pid && this._maBase && this._maBase[pid];
    const src = cfg && cfg.length ? cfg : (ma && ma.static_group_members && ma.static_group_members.length ? ma.static_group_members : null);
    if (src) {
      const live = src.map((p) => this._pidToEnt[p]).filter(Boolean);
      if (JSON.stringify(live) !== JSON.stringify(lsGet(key, null))) lsSet(key, live);
      return live;
    }
    let base = lsGet(key, null);
    if (!base) {
      base = (s.attributes.group_members || []).slice();
      lsSet(key, base);
    }
    return base;
  }

  _addedMembers(leader) {
    const s = this._st(leader); if (!s) return [];
    const base = new Set(this._baseMembers(leader));
    return (s.attributes.group_members || []).filter((m) => m !== leader && !base.has(m));
  }

  _leaderOf(e) {
    const H = this._hass;
    for (const s of this._speakers()) {
      if (s.entity_id !== e && this._addedMembers(s.entity_id).includes(e)) return s.entity_id;
    }
    return null;
  }

  _canGroup(leader, member) {
    if (!this._maPlayers || !this._entToPid) return !this._isGroupEnt(member);
    const lp = this._maPlayers[this._entToPid[leader]], mp = this._entToPid[member];
    if (!lp || !mp) return false;
    return (lp.can_group_with || []).includes(mp);
  }

  /* ---------------- rendering ---------------- */
  _renderAll() {
    if (!this._built) return;
    this._renderRail(); this._renderTop(); this._renderView(); this._renderMini();
  }

  _renderRail() {
    const nav = NAV.filter(([id]) => this._menuOn(id)).map(([id, lbl, ic]) => [id, T_(lbl), ic]).map(([id, label, ic]) => `<button class="nav ${this._navOf() === id ? 'on' : ''}" data-a="view" data-v="${id}" aria-label="${label}" title="${label}">${I[ic]}<span>${label}</span></button>`).join('');
    const home = this._config.home_path ? `<button class="nav homebtn" data-a="home" aria-label="${T_('Home')}">${I.home}<span>${T_('Home')}</span></button><div class="raildiv"></div>` : '';
    /* The fork: in the phone layout "Stop all music" is a round red button at the end of the menu row (task 23). */
    const stop = this._config.show_stop_all === false ? '' : `<button class="nav railstop" data-a="stopall" aria-label="${T_('Stop all music')}" title="${T_('Stop all music')}">${I.stop}</button>`;
    this._$('.rail').innerHTML = home + nav + stop;
  }

  _groupLabel() {
    if (!this._player) return T_('Choose a speaker');
    const added = this._addedMembers(this._player);
    return this._name(this._player) + (added.length ? ' +' + added.length : '');
  }

  _renderTop() {
    const title = this._view === 'speakers' ? T_('Speakers') : this._view === 'artist' ? T_('Artist') : this._view === 'album' ? T_(this._album && this._album.kind === 'playlist' ? 'Playlist' : 'Album') : T_((NAV.find((n) => n[0] === this._view) || [])[1] || '');
    this._$('.top').innerHTML = `
      <h2 class="vtitle">${esc(title)}</h2>
      <div class="topbtns">
        <div class="acts">${(this._config.chips || []).map((c, i) => { if (!this._chipVis(c)) return ''; const on = this._chipOn(c); return `<button class="pill chip ${on ? 'lit' : ''}" data-a="chip" data-i="${i}"><ha-icon icon="${esc(c.icon || 'mdi:speaker-multiple')}"></ha-icon><span>${esc(c.name || '')} · ${on ? T_('On') : T_('Off')}</span></button>`; }).join('')}
        ${this._config.show_stop_all === false ? '' : `<button class="pill red" data-a="stopall">${I.stop}<span>${T_('Stop all music')}</span></button>`}</div>
        <button class="pill green" data-a="view" data-v="speakers">${I.speaker}<span>${esc(this._groupLabel())}</span>${I.chevDown}</button>
      </div>`;
    this._topSig = this._topKey();
    requestAnimationFrame(() => this._alignEnds());
  }

  /* Extra volume sliders: a chip with volume_entity adds one (e.g. "Main floor") while the chip is on and visible. */
  /* volume_entities: { player: entity } sends a player's main volume to another device (e.g. a TV streamer whose volume is fixed, to the receiver). */
  _volEnt(p) { return ((this._config.volume_entities || {})[p]) || p; }
  /* A volume entity can also be an input_number (e.g. one that an automation turns into IR volume presses). Levels are 0..1. */
  _volLevel(e, fb) {
    const v = this._st(e) || fb; if (!v) return 0;
    if (String(v.entity_id || e).startsWith('input_number.')) { const a = v.attributes, lo = +a.min || 0, hi = +a.max || 100; return Math.min(1, Math.max(0, ((+v.state || 0) - lo) / ((hi - lo) || 1))); }
    return v.attributes.volume_level || 0;
  }
  _volSet(e, nv) {
    nv = Math.min(1, Math.max(0, nv));
    if (e.startsWith('input_number.')) { const a = (this._st(e) || { attributes: {} }).attributes, lo = +a.min || 0, hi = +a.max || 100, st = +a.step || 1; return this._svc('input_number', 'set_value', { value: Math.round((lo + nv * (hi - lo)) / st) * st }, { entity_id: e }); }
    return this._svc('media_player', 'volume_set', { volume_level: Math.round(nv * 100) / 100 }, { entity_id: e });
  }
  /* Drag the volume bar: the fill follows the finger, the volume is sent while dragging (at most every 300 ms)
     and once more on release. The Now Playing view isn't redrawn during the drag, so the bar stays under the finger. */
  _volDragStart(e) {
    const b = e.target.closest && e.target.closest('[data-a="volset"]');
    const P = this._player;
    if (!b || !P || (e.button != null && e.button !== 0)) return;
    const ent = b.dataset.ve || this._volEnt(P) || P, fill = b.querySelector('.volfill');
    const rows = b.dataset.ve ? [] : this._groupRows();
    const setV = (x) => rows.length ? this._groupVolSet(rows, x) : this._volSet(ent, x);
    const at = (ev) => { const r = b.getBoundingClientRect(); return Math.min(1, Math.max(0, (ev.clientX - r.left) / (r.width || 1))); };
    const x0 = e.clientX;
    let moved = false, v = at(e), sentAt = 0, sentV = -1, timer = null, bub = null;
    const send = () => { clearTimeout(timer); timer = null; if (Math.abs(v - sentV) < 0.005) return; sentV = v; sentAt = Date.now(); Promise.resolve(setV(v)).catch(() => {}); };
    const move = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      if (!moved && Math.abs(ev.clientX - x0) < 4) return;
      if (!moved) {
        moved = true; this._volDrag = true; if (fill) fill.style.transition = 'none';
        bub = document.createElement('span'); bub.className = 'vbub'; (b.parentNode || b).appendChild(bub);
      }
      v = at(ev);
      const pct = Math.round(v * 100);
      if (fill) fill.style.width = pct + '%';
      /* Show the level under the finger while dragging (and in the speaker's number, if it has one). */
      if (bub) { bub.textContent = pct; bub.style.left = pct + '%'; }
      const num = b.closest('.volrow') && b.closest('.volrow').querySelector('.gpct'); if (num) num.textContent = pct;
      const wait = 150 - (Date.now() - sentAt);
      if (wait <= 0) send(); else if (!timer) timer = setTimeout(send, wait);
    };
    const end = (ev) => {
      if (ev && ev.pointerId !== e.pointerId) return;
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
      if (!moved) return; /* a plain tap: the click handler sets the volume */
      send();
      if (fill) fill.style.transition = '';
      if (bub) bub.remove();
      this._volDrag = false; this._volDragEnd = Date.now();
      setTimeout(() => { this._sig = null; this._onHass(); }, 800);
    };
    /* Listen on the window instead of capturing the pointer: Fully Kiosk's WebView sometimes kept a captured
       touch, so the first tap after a drag was lost and pages stopped scrolling until a reload. */
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }
  /* Drag the progress bar to scrub: the fill and the time follow the finger, and the jump is sent once on release
     (seeking on every move would make the speaker stutter). A plain tap seeks on release. */
  _seekDragStart(e) {
    const b = e.target.closest && e.target.closest('[data-a="seek"]');
    const P = this._player;
    if (!b || !P || (e.button != null && e.button !== 0)) return;
    const d = +this._st(P).attributes.media_duration || 0;
    if (!d) return;
    const fill = b.querySelector('.progfill'), t = this.shadowRoot.querySelector('.t-pos');
    const at = (ev) => { const r = b.getBoundingClientRect(); return Math.min(1, Math.max(0, (ev.clientX - r.left) / (r.width || 1))); };
    const x0 = e.clientX;
    let moved = false, v = at(e);
    const move = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      if (!moved && Math.abs(ev.clientX - x0) < 4) return;
      if (!moved) { moved = true; this._seekDrag = true; b.classList.add('drag'); if (fill) fill.style.transition = 'none'; }
      v = at(ev);
      if (fill) fill.style.width = (v * 100) + '%';
      if (t) t.textContent = fmt(v * d);
    };
    const end = (ev) => {
      if (ev && ev.pointerId !== e.pointerId) return;
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
      if (!moved) {
        /* a plain tap: seek here (not in the click handler, which the WebView sometimes doesn't send) */
        if (ev.type === 'pointerup') { this._seekDragEnd = Date.now(); this._do(this._seek(P, at(ev) * d)); }
        return;
      }
      b.classList.remove('drag');
      this._seekDragEnd = Date.now();
      if (ev.type !== 'pointerup') { this._seekDrag = false; if (fill) fill.style.transition = ''; return; }
      this._seek(P, v * d).catch(() => {}).finally(() => {
        /* keep the bar where it was let go until the speaker reports the new position */
        setTimeout(() => { this._seekDrag = false; if (fill) fill.style.transition = ''; this._sig = null; this._onHass(); }, 1200);
      });
    };
    /* Listen on the window instead of capturing the pointer: Fully Kiosk's WebView sometimes kept a captured
       touch, so the first tap after a drag was lost and pages stopped scrolling until a reload. */
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }
  /* cover_style: drawer — fold the drawer down (shut) or up, and slide it there. */
  _drwSet(shut) {
    shut = !!shut;
    if (shut === !!this._drwShut) return;
    this._drwShut = shut; lsSet('maep.drawer', shut);
    const np = this.shadowRoot.querySelector('.np.drw'), info = np && np.querySelector('.info'); if (!info) return;
    const t0 = info.getBoundingClientRect().top;
    np.classList.toggle('dshut', shut);
    const g = np.querySelector('.dgrip');
    if (g) { const l = shut ? T_('Show the controls') : T_('Show the whole cover'); g.setAttribute('aria-expanded', String(!shut)); g.setAttribute('aria-label', l); g.title = l; }
    const t1 = info.getBoundingClientRect().top;
    const art = np.classList.contains('fitc') && np.querySelector(':scope > .art'), a0 = art && art.getBoundingClientRect();
    if (art) this._artFit();  /* cover_fit: the square grows or shrinks with the drawer */
    const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, ease = { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' };
    if (info.animate && t0 !== t1 && !calm) info.animate([{ transform: `translateY(${t0 - t1}px)` }, { transform: 'none' }], ease);
    if (art && art.animate && !calm) {
      const a1 = art.getBoundingClientRect();
      if (a1.width && a0.width !== a1.width) art.animate([{ transformOrigin: 'top left', transform: `translate(${a0.left - a1.left}px, ${a0.top - a1.top}px) scale(${a0.width / a1.width})` }, { transformOrigin: 'top left', transform: 'none' }], ease);
    }
    this._gvFit();
  }
  /* Drag the drawer's grip or the song title down to fold it, up to open it (vertical only, so the cover swipe and
     the volume bar keep working). */
  _drwStart(e) {
    if (this._view !== 'now' || (e.button != null && e.button !== 0) || !e.target.closest) return;
    if (!e.target.closest('.np.drw .dgrip, .np.drw .titles') || e.target.closest('button:not(.dgrip):not(.kbtn)')) return;
    const x0 = e.clientX, y0 = e.clientY; let done = false;
    const move = (ev) => {
      if (ev.pointerId !== e.pointerId || done) return;
      const dx = ev.clientX - x0, dy = ev.clientY - y0;
      if (Math.abs(dy) > 30 && Math.abs(dy) > Math.abs(dx) * 1.5) { done = true; this._drwDragAt = Date.now(); this._drwSet(dy > 0); }
    };
    const end = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }
  /* Swipe the cover on Now Playing: left for the next track, right for the previous one (cover_swipe: false
     turns it off). The cover follows the finger; the jump happens on release past a quarter of its width. */
  _swipeStart(e) {
    if (this._view !== 'now' || this._config.cover_swipe === false || this._config.display_only) return;
    const art = e.target.closest && e.target.closest('.art');
    if (!art || art.classList.contains('lyr') || (e.button != null && e.button !== 0)) return;
    const P = this._player, m = this._lastMeta;
    if (!P || !m || m.live || m.player !== P) return;
    const x0 = e.clientX, y0 = e.clientY, w = art.getBoundingClientRect().width || 1;
    let mode = null, dx = 0;
    const move = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      dx = ev.clientX - x0; const dy = ev.clientY - y0;
      if (!mode) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        mode = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'x' : 'y';
        if (mode === 'x') { this._swiping = true; art.style.transition = 'none'; }
      }
      if (mode !== 'x') return;
      art.style.transform = `translateX(${dx}px) rotate(${(dx / w) * 6}deg)`;
      art.style.opacity = String(1 - Math.min(0.5, (Math.abs(dx) / w) * 0.6));
    };
    const end = (ev) => {
      if (ev && ev.pointerId !== e.pointerId) return;
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
      if (mode !== 'x') return;
      this._swipeEnd = Date.now();
      const go = ev.type === 'pointerup' && Math.abs(dx) > w * 0.25, left = dx < 0;
      art.style.transition = 'transform .25s ease, opacity .25s ease';
      if (!go) { art.style.transform = ''; art.style.opacity = ''; this._swiping = false; return; }
      art.style.transform = `translateX(${left ? -w * 1.2 : w * 1.2}px) rotate(${left ? -8 : 8}deg)`; art.style.opacity = '0';
      this._do(this._svc('media_player', left ? 'media_next_track' : 'media_previous_track', {}, { entity_id: P }));
      setTimeout(() => {
        /* the old cover slid out: bring the (next) one in from the other side */
        art.style.transition = 'none'; art.style.transform = `translateX(${left ? w * 0.35 : -w * 0.35}px)`;
        requestAnimationFrame(() => requestAnimationFrame(() => { art.style.transition = 'transform .3s ease, opacity .3s ease'; art.style.transform = ''; art.style.opacity = ''; }));
        this._swiping = false; this._sig = null; this._onHass();
      }, 260);
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }
  /* Up next: drag a song by its grip to another place. The other songs make room, the list scrolls along at its
     edges, and Music Assistant gets one move on release. */
  _qDragStart(e) {
    const g = e.target.closest && e.target.closest('.qgrip');
    if (!g || this._qBusy || (e.button != null && e.button !== 0)) return;
    const row = g.closest('.qrow'), list = row.parentNode, rows = [...list.querySelectorAll('.qrow')], from = rows.indexOf(row), id = g.dataset.id;
    if (rows.length < 2) return;
    const step = rows[1].offsetTop - rows[0].offsetTop, top0 = list.scrollTop, y0 = e.clientY;
    const z = row.getBoundingClientRect().width / (row.offsetWidth || 1) || 1; /* page zoom */
    let moved = false, y = y0, to = from, raf = 0;
    const place = () => {
      const dy = Math.max(-from * step, Math.min((rows.length - 1 - from) * step, (y - y0) / z + list.scrollTop - top0));
      to = from + Math.round(dy / step);
      row.style.transform = `translateY(${dy}px)`;
      rows.forEach((r, i) => { if (r !== row) r.style.transform = i > from && i <= to ? `translateY(${-step}px)` : i < from && i >= to ? `translateY(${step}px)` : ''; });
    };
    const edge = () => {
      const b = list.getBoundingClientRect(), pull = y < b.top + 44 ? y - b.top - 44 : y > b.bottom - 44 ? y - b.bottom + 44 : 0;
      if (pull) { list.scrollTop += Math.max(-14, Math.min(14, pull / 4)); place(); }
      raf = requestAnimationFrame(edge);
    };
    const move = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      y = ev.clientY;
      if (!moved) {
        if (Math.abs(y - y0) < 4) return;
        moved = true; this._qBusy = true; list.classList.add('sorting'); row.classList.add('held'); raf = requestAnimationFrame(edge);
      }
      place();
    };
    const end = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
      cancelAnimationFrame(raf);
      if (!moved) return;
      this._qBusy = false; this._swipeEnd = Date.now();
      if (ev.type === 'pointerup' && to !== from) this._qMove(id, to); else this._renderTray();
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }
  /* Up next: swipe a song to the left. It uncovers a Remove button to tap, so a stray swipe doesn't cost a song;
     swipe_remove: instant removes it right away instead. */
  _qAsk() { return this._config.swipe_remove !== 'instant'; }
  _qSwipeStart(e) {
    const it = e.target.closest && e.target.closest('.qitem');
    if (!it || this._qBusy || e.target.closest('.qgrip') || (e.button != null && e.button !== 0)) return;
    const row = it.parentNode, x0 = e.clientX, y0 = e.clientY, w = it.getBoundingClientRect().width || 1, z = w / (it.offsetWidth || w);
    const ask = this._qAsk(), wide = QBIN_W * z, open = row.classList.contains('open');
    let on = false, dx = 0;
    const stop = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); };
    const move = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      dx = ev.clientX - x0; const dy = ev.clientY - y0;
      if (!on) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        if (dx > 0 !== open || Math.abs(dx) < Math.abs(dy) * 1.2) { stop(); return; }
        on = true; this._qBusy = true; if (!open) row.classList.add('swiping');
        /* Only one song shows its button at a time. */
        row.parentNode.querySelectorAll('.qrow.open').forEach((o) => { if (o !== row) { o.classList.remove('open'); } });
      }
      if (open) return; /* swiping back to the right puts it back on release */
      let x = Math.min(0, dx);
      if (ask && x < -wide) x = -wide + (x + wide) * 0.25; /* a little give past the button */
      it.style.transform = `translateX(${x / z}px)`;
      row.classList.toggle('go', ask ? x < -wide * 0.5 : dx < -w * 0.35);
    };
    const end = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      stop();
      if (!on) return;
      this._swipeEnd = Date.now();
      const go = ev.type === 'pointerup' && (open ? dx < wide * 0.3 : ask ? dx < -wide * 0.5 : dx < -w * 0.35);
      it.style.transition = 'transform .2s ease'; it.style.transform = go && !ask ? 'translateX(-105%)' : '';
      /* The song's name stays in view beside the button, so it's clear what goes. */
      if (ask) row.classList.toggle('open', go);
      if (ask) this._qOpen = go ? it.dataset.id : null;
      setTimeout(() => { this._qBusy = false; if (go && !ask) this._qRemove(it.dataset.id); else this._renderTray(); }, 210);
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }
  _qRemove(id) {
    this._qOpen = null;
    const col = this._collecting(), P = this._player;
    if (col && this._queue[0].queue_item_id === id) {
      const l = this._queue.slice(1); this._queue = l; this._renderTray();
      this._do(this._colDo(P, (qid) => this._colSet(P, qid, l.map((x) => x.media_content_id))));
      return;
    }
    this._queue = this._queue.filter((x) => x.queue_item_id !== id); this._renderTray();
    this._do(this._svc('mass_queue', 'remove_queue_item', { entity: this._queueEnt || this._player, queue_item_id: id }).catch((err) => { this._loadQueue(); throw err; }));
  }
  /* Move a song in Up next to another place (0 = plays next). Music Assistant won't put anything before the song it
     has already lined up, so the list is read again afterwards and shows where the song really went. */
  _qMove(id, to) {
    const from = this._queue.findIndex((x) => x.queue_item_id === id);
    if (from < 0 || to < 0 || to >= this._queue.length || to === from) { this._renderTray(); return; }
    const q = this._queue.slice(); q.splice(to, 0, q.splice(from, 1)[0]);
    const col = this._collecting(), P = this._player;
    this._queue = q; this._renderTray();
    if (col && (to === 0 || from === 0)) { this._do(this._colDo(P, (qid) => this._colSet(P, qid, q.map((x) => x.media_content_id)))); return; }
    const s = this._st(this._queueEnt || this._player), qid = col ? this._colQid(P) : (s && s.attributes.active_queue) || this._qQid;
    this._do(this._ma('player_queues/move_item', { queue_id: qid, queue_item_id: id, pos_shift: to === 0 ? 0 : to - from }).finally(() => {
      clearTimeout(this._qMoveT); this._qMoveT = setTimeout(() => this._loadQueue(true), 900);
    }));
  }
  /* Some players (e.g. Music Assistant sync groups) never report is_volume_muted, so remember what we set for those. */
  _muted(p = this._player) {
    /* mute_states: { player: input_boolean } shows mute from a helper (e.g. a soundbar muted by IR). */
    const msE = (this._config.mute_states || {})[p], ms = msE && this._st(msE);
    if (ms) return ms.state === 'on';
    const e = this._volEnt(p), v = this._st(e);
    if (v && typeof v.attributes.is_volume_muted === 'boolean') return v.attributes.is_volume_muted;
    return !!(this._muteLocal || {})[e];
  }
  _extraVols() {
    return (this._config.chips || []).filter((c) => c.volume_entity && this._chipVis(c) && this._chipOn(c) && this._st(c.volume_entity))
      .map((c) => ({ entity: c.volume_entity, label: c.volume_label || c.name || T_('Zone'), vol: Math.round(this._volLevel(c.volume_entity) * 100) }));
  }
  /* Group volume (thanks to badgerspoke, #4). When the selected speaker plays to a group, the main volume bar
   * and mute work on the whole group, and a two-speaker button shows each speaker's own volume and mute.
   * The group uses Music Assistant's own group volume and group mute (through
   * Music Assistant Queue Actions). Without it, or when a speaker sends its volume or mute elsewhere
   * (volume_entities, mute_scripts), the card scales the speakers itself, the same way Music Assistant does.
   * group_volume: false turns all of this off. */
  _groupMembers() {
    const P = this._player, s = this._st(P);
    if (!s || this._config.group_volume === false) return [];
    const all = [...new Set([P, ...this._baseMembers(P), ...(s.attributes.group_members || [])])];
    return all.length > 1 ? all.filter((m) => !this._isGroupEnt(m)) : [];
  }
  _groupRows() {
    const rows = [], seen = new Set();
    for (const m of this._groupMembers()) {
      const ent = this._volEnt(m), st = this._st(ent);
      if (seen.has(ent) || !st || ['unavailable', 'unknown'].includes(st.state)) continue;
      const a = st.attributes;
      if (!ent.startsWith('input_number.') && !Number.isFinite(a.volume_level)) continue;
      seen.add(ent);
      const level = this._volLevel(ent);
      rows.push({ member: m, entity: ent, label: this._name(m), level, vol: Math.round(level * 100), muted: this._muted(m) });
    }
    return rows.length > 1 ? rows : [];
  }
  /* − / + land on whole steps (48 → 50 or 45 with a step of 5), so speakers can be lined up with each other. */
  _volStep(cur, d) {
    const k = Math.max(1, Number(this._config.volume_step) || 5), p = Math.round(cur * 100);
    const n = d > 0 ? (Math.floor(p / k) + 1) * k : (Math.ceil(p / k) - 1) * k;
    return Math.min(100, Math.max(0, n)) / 100;
  }
  _groupKey(rows) { return this._player + '|' + rows.map((x) => x.member).sort().join(','); }
  /* Like Music Assistant: a group's volume is the level of its loudest speaker. */
  _groupLevel(rows) { return Math.max(...rows.map((x) => x.level)); }
  _groupMuted(rows) { return rows.every((x) => x.muted); }
  /* Music Assistant can do the group itself when every speaker is a plain Music Assistant speaker. */
  _groupPid(rows) {
    const cfg = this._config, pid = this._entToPid && this._entToPid[this._player];
    if (!this._mqEntry || !pid) return null;
    if (rows.some((x) => x.entity !== x.member || (cfg.mute_scripts || {})[x.member] || (cfg.mute_states || {})[x.member])) return null;
    return pid;
  }
  _groupVolSet(rows, v) {
    v = Math.min(1, Math.max(0, v));
    const pid = this._groupPid(rows);
    if (pid) return this._ma('players/cmd/group_volume', { player_id: pid, volume_level: Math.round(v * 100) }).catch(() => this._groupVolSpread(rows, v));
    return this._groupVolSpread(rows, v);
  }
  /* Without Music Assistant's group volume, do what it does: from the loudest speaker, scale every speaker
     toward 100 (louder) or toward 0 (quieter), so their balance is kept. */
  _groupVolSpread(rows, v) {
    const top = this._groupLevel(rows);
    const lvl = (c) => (v >= top ? (top >= 1 ? c : c + (1 - c) * (v - top) / (1 - top)) : (top > 0 ? c * v / top : 0));
    return Promise.all(rows.map((x) => this._volSet(x.entity, Math.min(1, Math.max(0, lvl(x.level))))));
  }
  _groupMute(rows, want) {
    const pid = this._groupPid(rows);
    this._muteLocal = this._muteLocal || {};
    rows.forEach((x) => { this._muteLocal[x.entity] = want; });
    if (pid) return this._ma('players/cmd/group_volume_mute', { player_id: pid, muted: want }).catch(() => this._groupMuteEach(rows, want));
    return this._groupMuteEach(rows, want);
  }
  _groupMuteEach(rows, want) {
    return Promise.all(rows.filter((x) => x.muted !== want).map((x) => this._muteOne(x.member, want)));
  }
  /* Mute or unmute one speaker: its mute_scripts script (a toggle) or its volume device. */
  _muteOne(m, want) {
    const ms = (this._config.mute_scripts || {})[m];
    if (ms) return this._svc('script', 'turn_on', {}, { entity_id: ms });
    const ve = this._volEnt(m);
    this._muteLocal = this._muteLocal || {}; this._muteLocal[ve] = want;
    return this._svc('media_player', 'volume_mute', { is_volume_muted: want }, { entity_id: ve });
  }
  _chipOn(c) { const s = this._st(c.entity); return !!s && (c.active_states || ['on']).includes(s.state); }
  /* A chip with show_for only appears when the selected speaker (or a speaker grouped with it) is in that list. */
  _chipVis(c) {
    if (!c.show_for) return true;
    const want = [].concat(c.show_for); if (!this._player) return false;
    return [this._player, ...this._addedMembers(this._player)].some((e) => want.includes(e));
  }
  _topKey() { return this._player + '|' + this._groupLabel() + '|' + (this._config.chips || []).map((c) => this._chipVis(c) + ':' + this._chipOn(c)).join(','); }

  /* The middle layout (cover and title on top, controls across below) is only used when the card is
   * 701–1100 px wide and tall enough for it. Short, wide screens (e.g. a 960 × 600 tablet) keep the cover
   * beside the controls. Decided once per card size, so the layout change can't flip it back and forth. */
  _midFit() {
    /* A TV / wall view (display_only) always keeps the cover beside the song: no buttons to make room for. */
    if (this._config && this._config.display_only) { this.classList.remove('mid'); return; }
    const r = this.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height);
    /* The card's own height changes with the layout, so measuring it again after the switch can flip the
       layout back, again and again (flicker at some browser zoom levels). Decide once per card width and
       window size; only a real resize asks again. */
    const key = w + 'x' + window.innerWidth + 'x' + window.innerHeight;
    if (!w || this._midKey === key) return;
    const first = !this._midKey;
    this._midKey = key;
    const apply = () => {
      const r2 = this.getBoundingClientRect(), w2 = Math.round(r2.width), h2 = Math.round(r2.height);
      const on = w2 >= 701 && w2 <= 1100 && h2 >= 660 && h2 >= 0.75 * (w2 - 140);
      if (on !== this.classList.contains('mid')) this.classList.toggle('mid', on);
      this._midKey = Math.round(this.getBoundingClientRect().width) + 'x' + window.innerWidth + 'x' + window.innerHeight;
    };
    /* While the window is being resized, wait until it settles instead of switching on every step. */
    clearTimeout(this._midT);
    if (first) apply(); else this._midT = setTimeout(apply, 250);
  }
  /* A title that doesn't fit on two lines becomes one line that slowly scrolls: still for 2 seconds, then it glides
     by and starts over. Titles that fit never move. */
  _titleFit() {
    const el = this.shadowRoot.querySelector('.titles .title'); if (!el || this._view !== 'now') return;
    const w = el.clientWidth, key = el.dataset.full || el.textContent; if (!w) return;
    const fs = getComputedStyle(el).fontSize, sig = [w, fs, key].join('|');
    if (el._fit === sig) return;
    if (el.dataset.full) { el.textContent = el.dataset.full; delete el.dataset.full; el.classList.remove('mq'); }
    el._fit = sig;
    if (document.fonts && document.fonts.status === 'loading' && !el._fw) { el._fw = true; document.fonts.ready.then(() => { el._fit = ''; this._titleFit(); }); }
    const lh = parseFloat(getComputedStyle(el).lineHeight) || parseFloat(fs) * 1.05;
    el.classList.add('free'); const lines = Math.round(el.scrollHeight / lh); el.classList.remove('free');
    if (lines <= 2 || !el.animate || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    el.dataset.full = key; el.classList.add('mq'); el.setAttribute('aria-label', key);
    el.innerHTML = `<span class="mqrun" aria-hidden="true"><span>${esc(key)}</span><span>${esc(key)}</span></span>`;
    const run = el.firstElementChild, dist = run.children[1].offsetLeft - run.children[0].offsetLeft; if (dist <= 0) return;
    const ms = 2000 + (dist / 40) * 1000;
    const an = run.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(0)', offset: 2000 / ms }, { transform: `translateX(${-dist}px)` }], { duration: ms, iterations: Infinity });
    /* The page is redrawn when the volume or anything else changes: carry on from the same place. */
    if (!this._mqAt || this._mqAt.key !== key) this._mqAt = { key, at: performance.now() };
    an.currentTime = performance.now() - this._mqAt.at;
  }
  /* On a short screen the open speaker list can push the song title up under the Lyrics / Up next buttons:
   * shorten the list (it scrolls) until the title clears them. */
  /* fixed_height is in effect at the card's current width. */
  /* cover_style per layout (the fork): cover_style_mobile (card 700 px or narrower), cover_style_medium (the
     two-column layout, class mid) and cover_style_wide (wider) override cover_style; shrink is the default. */
  _coverStyle() {
    const c = this._config || {}, w = this.getBoundingClientRect().width;
    const v = c[w <= 700 ? 'cover_style_mobile' : this.classList.contains('mid') ? 'cover_style_medium' : 'cover_style_wide'] || c.cover_style || '';
    return v === 'shrink' ? '' : v;
  }
  _fixOn() { return this.classList.contains(this.getBoundingClientRect().width > 700 ? 'fixh' : 'fixhm'); }
  _gvFit() {
    const R = this.shadowRoot, gv = R.querySelector('.gvols'), t = R.querySelector('.titles'), nb = R.querySelector('.npbtns');
    if (!gv || !t || !nb || this._fs) return;
    gv.style.maxHeight = '';
    /* fixed_height: each speaker's volume opens upward over Now Playing, as a panel above the main volume row, instead
       of making the page longer. */
    if (gv.classList.contains('gvpop')) {
      /* In the two-column layout .np is a grid: grid-column/grid-row auto (CSS) make the panel measure from the edge
         of .np, like offsetParent, not from the grid area inside its padding. */
      const vr = R.querySelector('.np .volrow'), op = gv.offsetParent, view = gv.closest('.view'); if (!vr || !op) return;
      const o = op.getBoundingClientRect(), v = vr.getBoundingClientRect(), np = R.querySelector('.np').getBoundingClientRect();
      /* In the drawer (cover_style: drawer) as wide as the drawer, not its padded volume row. */
      const npE = R.querySelector('.np'), hz = npE.classList.contains('drw') && npE.querySelector('.info') ? npE.querySelector('.info').getBoundingClientRect() : v;
      gv.style.left = Math.round(hz.left - o.left) + 'px'; gv.style.width = Math.round(hz.width) + 'px';
      /* Room up to the top of Now Playing, or of the visible part when the page is scrolled. The height needed counts
         the border too (scrollHeight leaves it out), plus 1px for rounding: otherwise a short scroll bar shows. */
      const top = Math.max(np.top, view ? view.getBoundingClientRect().top : np.top);
      const room = Math.floor(v.top - top - 16), h = Math.min(gv.scrollHeight + gv.offsetHeight - gv.clientHeight + 1, room);
      gv.style.maxHeight = h + 'px'; gv.style.top = Math.round(v.top - o.top - h - 8) + 'px';
      gv.style.visibility = 'visible';
      return;
    }
    /* Only when the buttons sit above the title (on phones and upright tablets they come after the list). */
    if (nb.getBoundingClientRect().top > t.getBoundingClientRect().top) return;
    const over = nb.getBoundingClientRect().bottom + 10 - t.getBoundingClientRect().top;
    if (over > 0) gv.style.maxHeight = Math.max(70, gv.clientHeight - over) + 'px';
  }
  /* Phone layout on a tablet held upright (card 520–700 px wide): a full-width cover is so tall that the
   * volume row ends up below the screen. Shrink the cover just enough for everything to fit; phones keep it full width. */
  _artFit() {
    const art = this.shadowRoot.querySelector('.np > .art');
    if (!art) return;
    const r = this.getBoundingClientRect(), w = r.width;
    /* fixed_height: shrink the cover until all of Now Playing fits the card's height, down to the Lyrics / Up next
       buttons, in every layout (it only scrolls when even the smallest cover doesn't fit). */
    if (this._view === 'now' && this.classList.contains(w > 700 ? 'fixh' : 'fixhm')) {
      const view = this.shadowRoot.querySelector('.view'), vr = this.shadowRoot.querySelector('.volrow');
      if (!view || !vr) return;
      const np = art.parentNode, info = np.querySelector('.info');
      if (art.style.maxWidth) { art.style.maxWidth = ''; art.style.marginInline = ''; }
      if (info && info.style.marginTop) info.style.marginTop = '';
      np.style.removeProperty('--lap'); np.classList.remove('ovl');  /* measure without the panel's gap below */
      /* cover_style: background — nothing to fit; the gradient starts a little above the song title (--bgh). */
      const cs = this._coverStyle(), bgc = !!this._bgcOk && (cs === 'background' || cs === 'drawer');
      np.classList.toggle('bgc', bgc); np.classList.toggle('drw', bgc && cs === 'drawer'); np.classList.toggle('dshut', bgc && cs === 'drawer' && !!this._drwShut);
      const fit = bgc && !!this._config.cover_fit;
      np.classList.toggle('fitc', fit);
      if (bgc) {
        np.classList.remove('ovm', 'stk');
        const t = np.querySelector('.titles'), nr = np.getBoundingClientRect();
        if (t) { this._bgh = Math.round(nr.bottom - t.getBoundingClientRect().top); np.style.setProperty('--bgh', this._bgh + 'px'); }
        /* cover_fit: the square fills the room above the song (the drawer's top edge), with Now Playing's top
           padding above it (at least 20px) and 20px below. */
        if (fit && t) {
          const cs2 = getComputedStyle(np), top = Math.max(20, parseFloat(cs2.paddingTop) || 0), side = Math.max(16, parseFloat(cs2.paddingLeft) || 0);
          const ref = np.classList.contains('drw') && info ? info : t;
          this._fitT = Math.round(top);
          this._fitW = Math.floor(Math.max(100, Math.min(nr.width - 2 * side, ref.getBoundingClientRect().top - nr.top - top - 20)));
          np.style.setProperty('--fitt', this._fitT + 'px'); np.style.setProperty('--fitw', this._fitW + 'px');
        }
        return;
      }
      const nb = this.shadowRoot.querySelector('.np .npbtns'), nbB = nb && nb.offsetParent ? nb.getBoundingClientRect().bottom : 0;
      /* Room below the last row: Now Playing's own bottom padding (24px in the two-column layout), at least 16px. */
      const pb = Math.max(16, parseFloat(getComputedStyle(np).paddingBottom) || 0);
      let over = Math.max(art.getBoundingClientRect().bottom, vr.getBoundingClientRect().bottom, nbB) + view.scrollTop + pb - view.getBoundingClientRect().bottom;
      /* cover_style: sticky — the cover stays at the top of the page and the song and controls scroll over it; only
         where the info sits below the cover (side by side, the cover gets smaller). Stacked is told by the sides,
         which the sticky cover doesn't move. */
      const stk = cs === 'sticky' && info && getComputedStyle(info).display !== 'contents'
        && art.getBoundingClientRect().right > info.getBoundingClientRect().left + 1;
      np.classList.toggle('stk', !!stk);
      if (stk) { np.classList.remove('ovm', 'ovl'); np.style.setProperty('--stkt', (parseFloat(getComputedStyle(np).paddingTop) || 0) + 'px'); return; }
      /* cover_style: overlap — slide the song info and controls up over the cover instead of shrinking it. At least 45%
         of the cover stays in view; past that the cover also gets smaller. Only where the info sits below the cover. */
      const ovl = cs === 'overlap' && info && getComputedStyle(info).display !== 'contents'
        && art.getBoundingClientRect().bottom <= info.getBoundingClientRect().top + 1;
      np.classList.toggle('ovm', !!ovl); np.classList.toggle('ovl', !!ovl && over > 0);
      if (over <= 0) return;
      /* The frosted panel keeps a gap to the Lyrics / Up next buttons below it (.np.ovl .info margin-bottom). */
      if (ovl) over += parseFloat(getComputedStyle(np).getPropertyValue('--ovp')) || 0;
      const ah = art.getBoundingClientRect().height;
      let size = ah, lap = 0;
      if (ovl) { size = Math.min(ah, Math.max(120, (ah - over) / 0.45)); lap = Math.max(0, Math.min(Math.floor(size * 0.55), Math.floor(over - (ah - size)))); }
      else size = Math.max(120, Math.floor(ah - over));
      if (size < ah) { art.style.maxWidth = Math.floor(size) + 'px'; art.style.marginInline = 'auto'; }
      if (lap) { info.style.marginTop = 'calc(' + -lap + 'px - var(--ovp))'; np.style.setProperty('--lap', lap + 'px'); }
      return;
    }
    art.parentNode.classList.remove('bgc', 'drw', 'dshut', 'stk');  /* cover_style: background / drawer only with a fixed height */
    if (w < 520 || w > 700 || this._view !== 'now') { if (art.style.maxWidth) art.style.maxWidth = ''; return; }
    /* Fit down to the bottom of the main volume row (the buttons below it may scroll). */
    const vr = this.shadowRoot.querySelector('.volrow'); if (!vr) return;
    const ah = art.getBoundingClientRect().height, other = vr.getBoundingClientRect().bottom - r.top - ah;
    const top = Math.max(0, r.top + (window.scrollY || 0));
    const cap = Math.max(240, Math.floor(window.innerHeight - top - other - 16));
    const want = cap < art.parentNode.clientWidth ? cap + 'px' : '';
    if (art.style.maxWidth !== want) { art.style.maxWidth = want; art.style.marginInline = want ? 'auto' : ''; }
  }
  /* End the progress and volume bars just left of the "Stop all music" button. */
  _alignEnds() {
    this._midFit(); this._titleFit();
    const sa = this.shadowRoot.querySelector('.topbtns [data-a="stopall"]'), inf = this.shadowRoot.querySelector('.info');
    if (!sa || !inf) return;
    const ir = inf.getBoundingClientRect(), d = Math.round(ir.right - sa.getBoundingClientRect().left + 12);
    /* Only line up with the button when the volume row keeps enough room for a usable bar (it didn't while idle). */
    inf.style.setProperty('--endpad', (d > 0 && d < ir.width * 0.6 && ir.width - d >= 400 ? d : 0) + 'px');
    this._artFit();
    this._gvFit();  /* after the cover is sized: the volume panel (fixed_height) is placed above the volume row */
  }

  _renderView() {
    const v = this._view, el = this._$('.view');
    if (this._maDown) { el.classList.remove('scroll'); this._$('.main').classList.remove('isnow'); el.innerHTML = this._htmlDown(); this._lzMount(v); return; }
    el.classList.toggle('scroll', v !== 'now'); this._$('.main').classList.toggle('isnow', v === 'now'); this._$('.main').classList.toggle('kpick', this._config.show_playing_on !== false);
    /* Phones: the menu stays in view on every page but Now Playing. */
    this._$('.wrap').classList.toggle('pin', v !== 'now'); this.style.setProperty('--maep-hdr', Math.round(this._hdrBottom()) + 'px');
    if (v === 'now') { el.innerHTML = this._htmlNow(); this._applyWash(); this._titleFit(); requestAnimationFrame(() => { this._titleFit(); this._artFit(); this._gvFit(); }); }
    else if (v === 'speakers') el.innerHTML = this._htmlSpeakers();
    else if (v === 'discover') { el.innerHTML = this._htmlDiscover(); this._loadDiscover(); }
    else if (v === 'podcasts') el.innerHTML = this._htmlPodcasts();
    else if (v === 'artist') el.innerHTML = this._htmlArtist();
    else if (v === 'album') el.innerHTML = this._htmlAlbum();
    else if (v === 'search') { el.innerHTML = this._htmlSearch(); const inp = el.querySelector('input'); if (inp && this._focusSearch) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } }
    else {
      el.innerHTML = this._htmlLibrary(v);
      if (!this._lib[v] || (this._navOn(v) && !this._lz[v] && this._libMore[v] && !this._lzFail)) this._loadLib(v);
    }
    this._lzMount(v);
    if (v === 'now') { this._applyWash(); this._renderTray(); this._tickProgress(); this._lyrIdx = -2; requestAnimationFrame(() => { this._alignEnds(); this._tickLyrics(true); }); }
  }

  /* ---------------- lyrics ---------------- */
  /* lyrics: true adds a Lyrics button on Now Playing; the album art swaps for scrolling, time-synced lyrics.
     lyrics_offset (seconds, default 0) nudges the timing if a speaker runs ahead of or behind the card. */
  /* lyrics_entity: an input_boolean shared by every screen, so turning lyrics on anywhere turns them on everywhere (TVs included).
     Without it, each screen remembers its own choice. */
  _lyrOn() {
    const le = this._config.lyrics_entity, s = le && this._st(le);
    return s ? s.state === 'on' : !!this._lyricsOn;
  }
  _lyrShown(active) { return !!(this._config.lyrics && this._lyrOn() && active); }
  _lyrKey(m) { return [m.title, m.artist, m.album, Math.round(m.dur || 0)].join('|'); }
  /* This screen's clock vs Home Assistant's, in ms (positive = this screen runs fast). Every few seconds, compare now with the
     newest last_updated across all states; network delay only adds to the gap, so the smallest recent sample is the best estimate. */
  _clockSkew() {
    const now = Date.now();
    if (this._hass && (!this._skewAt || now - this._skewAt > 5000)) {
      this._skewAt = now;
      let mx = 0; const S = this._hass.states;
      for (const k in S) { const t = Date.parse(S[k].last_updated); if (t > mx) mx = t; }
      const d = now - mx;
      if (mx && Math.abs(d) < 600000) this._skewS = (this._skewS || []).concat([d]).slice(-12);
    }
    const s = this._skewS;
    return s && s.length ? Math.min.apply(null, s) : 0;
  }
  _posNow(s) {
    const a = s.attributes, dur = a.media_duration || 0;
    let pos = a.media_position || 0;
    if (s.state === 'playing' && a.media_position_updated_at) pos += Math.max(0, Date.now() - this._clockSkew() - new Date(a.media_position_updated_at).getTime()) / 1000;
    return dur ? Math.min(pos, dur) : pos;
  }
  _htmlLyrics(m) {
    const key = this._lyrKey(m);
    let L = this._lyrCache[key];
    if (L && L.error && Date.now() - L.at > 60000) { delete this._lyrCache[key]; L = null; }
    const wrap = (inner, cls) => `<div class="lyrbox ${cls || ''}" data-k="${esc(key)}">${inner}</div>`;
    if (!L) { this._loadLyrics(m, key); return wrap('<p class="lyrmsg">' + T_('Finding lyrics…') + '</p>'); }
    if (L.error) return wrap('<p class="lyrmsg">' + T_('Couldn’t reach the lyrics service') + '</p>');
    if (L.instrumental) return wrap('<p class="lyrmsg">' + T_('Instrumental') + '</p>');
    if (L.lines) return wrap(`<div class="lyrin">${L.lines.map((x, i) => `<p class="ll" data-a="lseek" data-t="${x.t}" data-i="${i}">${x.text ? esc(x.text) : '♪'}</p>`).join('')}</div>`);
    if (L.plain) return wrap(`<div class="lyrin"><p class="lyrnote">${T_('Lyrics not synced to this song')}</p>${L.plain.map((t) => `<p class="ll">${esc(t) || '&nbsp;'}</p>`).join('')}</div>`, 'plain');
    return wrap('<p class="lyrmsg">' + T_('No lyrics found for this song') + '</p>');
  }
  async _loadLyrics(m, key) {
    if (this._lyrBusy === key) return;
    this._lyrBusy = key;
    let res;
    try { res = await this._fetchLyrics(m); } catch (e) { res = { error: true, at: Date.now() }; }
    this._lyrCache[key] = res;
    if (this._lyrBusy === key) this._lyrBusy = null;
    const box = this.shadowRoot.querySelector('.art.lyr');
    if (box && this._view === 'now' && this._lastMeta && this._lyrKey(this._lastMeta) === key) {
      box.innerHTML = this._htmlLyrics(this._lastMeta); this._lyrIdx = -2; this._tickLyrics(true);
    }
  }
  async _fetchLyrics(m) {
    const base = 'https://lrclib.net/api/';
    const title = String(m.title || '').trim(), artist = String(m.artist || '').trim(), dur = +m.dur || 0;
    const q = (o) => Object.entries(o).filter(([, v]) => v !== '' && v != null).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
    const get = async (url) => { const r = await fetch(url); if (r.status === 404) return null; if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); };
    const pack = (h) => h.syncedLyrics ? { lines: parseLrc(h.syncedLyrics) } : h.plainLyrics ? { plain: String(h.plainLyrics).split(/\r?\n/) } : h.instrumental ? { instrumental: true } : null;
    let hit = null;
    if (dur) { try { hit = await get(base + 'get?' + q({ track_name: title, artist_name: artist, album_name: m.album || '', duration: Math.round(dur) })); } catch (e) { /* try a search */ } }
    if (hit && hit.syncedLyrics) return pack(hit);
    const first = artist.split(/,|&|\s+feat\.?\s+|\s+ft\.?\s+/i)[0].trim();
    const clean = title.replace(/\s*[([][^)\]]*(remaster|live|version|mono|stereo|edit|mix|deluxe)[^)\]]*[)\]]/ig, '').replace(/\s+-\s+.*(remaster|version|edit|mix).*$/i, '').trim();
    const list = (await get(base + 'search?' + q({ track_name: clean || title, artist_name: first }))) || [];
    const near = (x) => !dur || !x.duration || Math.abs(x.duration - dur) <= 6;
    const best = list.find((x) => x.syncedLyrics && near(x)) || (hit && pack(hit) ? hit : null) || list.find((x) => x.plainLyrics && near(x)) || list.find((x) => x.plainLyrics) || list.find((x) => x.instrumental);
    return (best && pack(best)) || { none: true };
  }
  /* Highlight the current line and keep it in the middle. */
  _tickLyrics(jump) {
    if (!this._hass || this._view !== 'now') return;
    const box = this.shadowRoot.querySelector('.lyrbox'); if (!box) return;
    const L = this._lyrCache[box.dataset.k]; if (!L || !L.lines) return;
    const s = this._st(this._player); if (!s) return;
    const pos = this._posNow(s) + (Number(this._config.lyrics_offset) || 0);
    let i = -1;
    for (let k = 0; k < L.lines.length; k++) { if (L.lines[k].t <= pos + 0.15) i = k; else break; }
    if (i === this._lyrIdx && !jump) return;
    this._lyrIdx = i;
    const els = box.querySelectorAll('.ll');
    els.forEach((el, k) => { el.classList.toggle('on', k === i); el.classList.toggle('past', k < i); });
    const el = els[Math.max(0, i)]; if (!el) return;
    const top = el.offsetTop - box.clientHeight / 2 + el.offsetHeight / 2;
    if (box.scrollTo) box.scrollTo({ top: Math.max(0, top), behavior: jump ? 'auto' : 'smooth' }); else box.scrollTop = Math.max(0, top);
  }

  _renderMini() {
    const el = this._$('.mini');
    const s = this._st(this._player);
    const m = s && this._view !== 'now' && !this._maDown ? this._nowMeta(s) : null;
    if (!m || m.grace) { el.innerHTML = ''; el.style.display = 'none'; return; }
    el.style.display = '';
    const pl = this._isPlaying(s);
    el.innerHTML = `<button class="minimain" data-a="view" data-v="now">
        <span class="miniart" style="background:${gradFor(m.title)}">${m.pic ? `<img src="${esc(m.pic)}" alt="">` : ''}</span>
        <span class="minitxt"><b>${esc(m.title)}</b><small>${esc([m.artist, this._groupLabel()].filter(Boolean).join(' · '))}</small></span>
      </button>
      <button class="miniplay" data-a="playpause" aria-label="${pl ? T_('Pause') : T_('Play')}">${pl ? I.pause : I.play}</button>`;
  }

  /* Return the sharper copy of this song's art if one was found; otherwise the original (and start a check). */
  _artFor(pic, title, artist) {
    const min = this._config.min_art_width == null ? 400 : Number(this._config.min_art_width) || 0;
    if (!min || !title || !artist) return pic;
    const key = (pic || '') + '|' + title + '|' + artist;
    const c = MAEP_ART.get(key);
    if (c && c.url) return c.url;
    if (!c) { MAEP_ART.set(key, { busy: true }); this._checkArt(key, pic, title, artist, min); }
    return pic;
  }
  async _checkArt(key, pic, title, artist, min) {
    let url = null;
    try {
      const p = pic ? await artProbe(new URL(pic, location.href).href) : { w: -1, grey: false };
      const w = p.w, bad = w <= 0 || p.grey;
      /* Much wider than tall: a video thumbnail with the cover stretched to fit. A real square cover looks better. */
      const wide = !bad && p.h > 0 && w / p.h > 1.25;
      if (bad || wide || w < min) {
        let tries = [[artist, title]];
        /* Some stations put "Artist - Title" in the title. */
        const m = String(title).match(/^(.+?)\s+-\s+(.+)$/);
        if (m) tries.push([m[1], m[2]]);
        artAliases(artFirst(artist)).forEach((al) => tries.push([al, title]));
        for (const [ar, ti] of tries) {
          for (const find of [artItunes, artMusicBrainz]) {
            let u = null; try { u = await find(ar, ti); } catch (e) { /* try the next source */ }
            if (u && (await artSize(u)) > (bad ? 0 : wide ? Math.min(w, 600) - 1 : w)) { url = u; break; }
          }
          if (url) break;
        }
        const why = !pic ? 'no art' : w <= 0 ? 'art failed to load' : p.grey ? 'grey placeholder art' : wide ? 'stretched widescreen art (' + w + 'x' + p.h + ')' : 'low-resolution art (' + w + ' px)';
        console.info('MA Easy Player: ' + why + (url ? ', replaced' : ', no better copy found') + ' for "' + title + '" by ' + artist + (url ? ' → ' + url : ''));
      }
    } catch (e) { /* keep the original */ }
    MAEP_ART.set(key, url ? { url } : { none: true });
    if (!url) return;
    const lm = this._lastMeta;
    if (lm && lm.title === title && lm.artist === artist) lm.pic = url;
    if (!lm || lm.player !== this._player || lm.title !== title || lm.artist !== artist) return;
    /* .art>img: the cover itself, not the station logo badge (an img inside .art too). From the original (#19). */
    const img = this.shadowRoot.querySelector('.art>img');
    if (img) { img.classList.add('artfade'); img.src = url; } else if (this._view === 'now') this._renderView();
    const mi = this.shadowRoot.querySelector('.miniart img'); if (mi) mi.src = url; else this._renderMini();
    this._applyWash(); this._coverTint();
    if (this._config.this_device) { this._tdMsKey = null; this._tdSession(); }
  }

  _radioStaleLim() { return this._config.radio_stale == null ? 420 : Math.max(0, Number(this._config.radio_stale) || 0); }
  _radioStale(player, key) {
    const R = this._radioSeen || (this._radioSeen = {}), r = R[player];
    if (!r || r.key !== key) { R[player] = { key, at: Date.now() }; return false; }
    const lim = this._radioStaleLim();
    return !!lim && Date.now() - r.at >= lim * 1000;
  }
  /* Called every second: redraw once a radio song turns stale. */
  _radioStaleTick() {
    const lm = this._lastMeta; if (!lm || !lm.live || lm.stale) return;
    const r = this._radioSeen && this._radioSeen[lm.player], lim = this._radioStaleLim();
    if (r && lim && Date.now() - r.at >= lim * 1000) { this._sig = null; this._onHass(); }
  }
  /* Music Assistant briefly reports idle/no title between songs; hold the last song on screen for a few seconds. */
  _nowMeta(s) {
    const a = s.attributes;
    if (this._stoppedHere(s.entity_id)) return null;
    if (['playing', 'paused', 'buffering'].includes(s.state) && a.media_title) {
      let title = a.media_title, artist = a.media_artist, album = a.media_album_name;
      const live = this._isLiveRaw(s), kind = this._kindOf(s);
      let stale = false, stalePic = '';
      if (live) {
        /* Radio: tidy coded lines. A talk station sends just the show's name: show it, with the station under it. */
        const c = radioClean(title, artist);
        if (!c) { title = album || String(title || '').replace(/\s+\w+\s*=.*$/, '') || T_('Live radio'); artist = ''; album = album && title !== album ? album : ''; }
        else { title = c.title; artist = c.artist; if (album && album.toLowerCase() === title.toLowerCase()) album = ''; }
        /* Some stations keep the last song's title through ads, news and weather. After radio_stale seconds
           (default 420) with the same song, show the station again instead. */
        stale = !!c && this._radioStale(s.entity_id, title + '|' + artist);
        if (stale) {
          const it = this._item[a.media_content_id] || {};
          title = it.name || a.media_album_name || T_('Live radio'); artist = ''; album = '';
          stalePic = it.img || '';
        }
      }
      /* Episodes and books keep their own picture (no song-cover lookup); a show with none gets Apple's cover. */
      let pic = stale ? (stalePic || artSrc(a)) : kind ? artSrc(a) : this._artFor(artSrc(a), title, artist);
      if (kind && !pic) pic = this._podArt(album || artist || '');
      this._lastMeta = { player: s.entity_id, title, artist, album, pic, dur: a.media_duration, live, kind, uri: a.media_content_id, stale };
      this._lastAt = Date.now();
      return this._lastMeta;
    }
    const lm = this._lastMeta;
    /* Paused here: a group reports idle, but the song stays up with a Play button. */
    if (lm && lm.player === s.entity_id && this._isPausedHere(s.entity_id)) return Object.assign({}, lm, { held: true });
    const left = 6000 - (Date.now() - (this._lastAt || 0));
    if (lm && lm.player === s.entity_id && left > 0) {
      clearTimeout(this._graceT);
      this._graceT = setTimeout(() => { if (this._view === 'now') this._renderView(); this._renderMini(); }, left + 50);
      return Object.assign({}, lm, { grace: true, pic: (a.entity_picture && this._artFor(artSrc(a), a.media_title, a.media_artist)) || lm.pic });
    }
    return null;
  }

  /* ---------------- play / pause that sticks ----------------
   * Music Assistant reports a paused speaker group as idle, and takes 2–3 s to report a pause or play.
   * A pause made here keeps the song up ("Paused on …", with a Play button) until it plays again,
   * Stop is pressed, another speaker is picked or 6 hours pass. The play/pause button switches at once
   * and holds that until Home Assistant agrees (or 8 s). Stop shows "Nothing playing" at once. */
  _stoppedHere(e) { const t = this._stopAt && this._stopAt[e]; return !!t && Date.now() - t < 8000; }
  _isPausedHere(e) {
    const t = this._pz && this._pz[e]; if (!t) return false;
    const s = this._st(e);
    if (Date.now() - t > 6 * 3600000 || (s && s.state === 'playing' && Date.now() - t > 8000)) { delete this._pz[e]; return false; }
    return true;
  }
  _isPlaying(s) {
    if (!s) return false;
    const o = this._opt;
    if (o && o.e === s.entity_id && Date.now() - o.at < 8000) {
      if ((s.state === 'playing') === o.play) this._opt = null; else return o.play;
    }
    if (this._stoppedHere(s.entity_id) || this._isPausedHere(s.entity_id)) return false;
    return s.state === 'playing';
  }
  /* What's playing: '' for music and radio, 'episode' for a podcast episode, 'book' for an audiobook. */
  _kindOf(s) {
    const a = (s && s.attributes) || {}, id = String(a.media_content_id || ''), t = String(a.media_content_type || '').toLowerCase();
    if (/:\/\/podcast_episode\//.test(id) || t === 'podcast' || t === 'episode' || t === 'podcast_episode') return 'episode';
    if (/:\/\/(audiobook|chapter)\//.test(id) || t === 'audiobook') return 'book';
    return '';
  }
  _isLiveRaw(s) { const a = s.attributes, id = String(a.media_content_id || ''); return /:\/\/radio\//.test(id) || a.media_content_type === 'radio'; }

  /* Live radio has no length or position: show LIVE instead of a progress bar stuck at 0:00. */
  _isLive(s, m) {
    if (m && m.held) return !!m.live;
    const a = s.attributes, id = String(a.media_content_id || '');
    if (/:\/\/radio\//.test(id) || a.media_content_type === 'radio') return true;
    return !(+((m && m.dur) || a.media_duration) > 0) && ['playing', 'paused'].includes(s.state) && !m.grace;
  }

  _htmlNow() {
    const s = this._st(this._player);
    if (!s) return `<section class="np"><div class="empty"><h3>${T_('No speaker selected')}</h3><p>${T_('Pick one on the Speakers screen.')}</p><button class="pill green" data-a="view" data-v="speakers">${I.speaker}<span>${T_('Choose a speaker')}</span></button></div></section>`;
    const a = s.attributes, playing = this._isPlaying(s);
    const m = this._nowMeta(s), active = !!m;
    const kind = active ? m.kind || '' : '', live = active && this._isLive(s, m);
    const kicker = T_(active ? (m.grace ? 'Loading next song on {0}' : playing ? 'Playing on {0}' : 'Paused on {0}') : 'Nothing playing on {0}', this._groupLabel());
    const rep = a.repeat || 'off';
    const gRows = this._groupRows(), gOpen = !!gRows.length && this._gvKey === this._groupKey(gRows);
    const mainMuted = gRows.length ? this._groupMuted(gRows) : this._muted();
    const vol = Math.round((gRows.length ? this._groupLevel(gRows) : this._volLevel(this._volEnt(this._player), s)) * 100);
    const pic = active ? m.pic : null;
    const uri = active ? m.uri || a.media_content_id : '';
    if (uri && (this._favShow() || this._plShow() || kind === 'episode' || live)) this._itemPeek(uri);
    const it = (uri && this._item[uri]) || {};
    const heart = active && uri && !kind && this._favShow() && typeof it.fav === 'boolean'
      ? `<button class="favbtn ${it.fav ? 'on' : ''}" data-a="fav" aria-pressed="${it.fav}" aria-label="${it.fav ? T_('Remove from favorites') : T_('Add to favorites')}" title="${it.fav ? T_('Favorite') : T_('Add to favorites')}">${it.fav ? I.heartOn : I.heart}</button>` : '';
    const plus = active && uri && !kind && !live && this._plShow() && it.type === 'track'
      ? `<button class="favbtn plbtn" data-a="pladd" aria-label="${T_('Add to a playlist')}" title="${T_('Add to a playlist')}">${I.listadd}</button>` : '';
    /* Radio: the station's logo as a small badge on the song's cover (not when the cover already is the logo). */
    const shown = String(a.entity_picture || '') + ' ' + String(pic || '');
    const stImg = live && pic && it.img && m.artist && !(location.protocol === 'https:' && /^http:/i.test(it.img))
      && !this._sameArt(shown, it) ? it.img : '';
    const badge = stImg && this._config.station_badge !== false ? `<span class="stbadge"><img src="${esc(stImg)}" alt="" onerror="this.parentNode.remove()"></span>` : '';
    const trOk = kind === 'episode' && this._config.transcripts !== false && it.tr;
    const panel = trOk && this._trOn && (!this._config.display_only || this._lyrOn()) ? `<div class="art lyr">${this._htmlTranscript(uri)}</div>`
      : !kind && this._lyrShown(active) ? `<div class="art lyr">${this._htmlLyrics(m)}</div>`
      : `<div class="art${badge ? ' badged' : ''}" style="background:${active ? gradFor(m.title || 'x') : 'linear-gradient(135deg, var(--g) 0%, var(--gx) 100%)'}">${badge}${pic ? `<img src="${esc(pic)}" alt="${kind ? T_('Show art') : T_('Album art')}"${kind === 'episode' && (m.album || m.artist) ? ` data-pod="${esc(m.album || m.artist)}"` : ''}>` : kind === 'book' ? I.book : kind ? I.podcast : live ? I.radio : I.note}</div>`;
    const dim = live ? ' dim" disabled aria-disabled="true' : '';
    const rec = !active ? this._recentItems() : null;
    /* cover_style: background (the fork) — with a fixed height the cover fills all of Now Playing, the song and
       controls lie on a dark gradient at the bottom. Not for lyrics or transcripts, nor when nothing plays. _artFit
       turns it on or off when the layout changes (another cover style, or no fixed height). */
    this._bgcOk = active && !panel.startsWith('<div class="art lyr');
    /* cover_style: drawer — the same, with the song and controls in a drawer that folds down to the title and
       play / pause (tap or drag its grip or the title; remembered in this browser). */
    const csNow = this._fixOn() ? this._coverStyle() : '', bgcNow = this._bgcOk && (csNow === 'background' || csNow === 'drawer');
    if (this._drwShut == null) this._drwShut = !!lsGet('maep.drawer', false);
    const c0 = this._config, drwAny = this._bgcOk && ['cover_style', 'cover_style_mobile', 'cover_style_medium', 'cover_style_wide'].some((k) => c0[k] === 'drawer');
    const grip = drwAny ? `<button class="dgrip" data-a="drawer" aria-expanded="${!this._drwShut}" aria-label="${this._drwShut ? T_('Show the controls') : T_('Show the whole cover')}" title="${this._drwShut ? T_('Show the controls') : T_('Show the whole cover')}"><i></i></button>` : '';
    /* cover_fit: the whole cover as a square at the top, over the blurred copy (.wash). The last measured sizes go
       straight into the markup, so a re-render doesn't jump. */
    const fitNow = bgcNow && !!this._config.cover_fit;
    const npVars = bgcNow ? [this._bgh ? '--bgh:' + this._bgh + 'px' : '', fitNow && this._fitW ? '--fitw:' + this._fitW + 'px;--fitt:' + this._fitT + 'px' : ''].filter(Boolean).join(';') : '';
    return `<section class="np${rec && rec.length ? ' hasrec' : ''}${bgcNow ? ' bgc' : ''}${fitNow ? ' fitc' : ''}${bgcNow && csNow === 'drawer' ? ' drw' + (this._drwShut ? ' dshut' : '') : ''}"${npVars ? ` style="${npVars}"` : ''}>
      <div class="wash"></div>
      ${panel}
      <div class="info">${grip}
        <div class="titles">
          ${this._config.show_playing_on === false ? '' : `<button class="kicker kbtn" data-a="view" data-v="speakers" title="${T_('Choose a speaker')}"><span>${esc(kicker)}</span>${I.chevDown}</button>`}
          <div class="ttl"><h2 class="title">${esc(active ? m.title : T_('Pick some music'))}</h2>${heart || plus ? `<span class="ttlbtns">${heart}${plus}</span>` : ''}</div>
          <span class="artist">${esc(active ? [m.artist, m.album].filter((x, i, l) => x && l.findIndex((y) => String(y || '').toLowerCase() === String(x).toLowerCase()) === i).join(' · ') : T_('Start a playlist, artist, album or station from the menu.'))}</span>
          ${active ? '' : '<div class="nowcol"></div>'}
        </div>
        ${rec && rec.length ? this._htmlRecent(rec) : ''}
        ${live ? `<div class="prog-wrap live" aria-label="Live"><div class="liveline"><span class="livetag"><i></i>LIVE</span></div></div>` : active ? `<div class="prog-wrap"><div class="prog" data-a="seek"><div class="progfill"></div></div><div class="times"><span class="t-pos">0:00</span><span class="t-dur">${fmt(m.dur)}</span></div></div>` : ''}
        <div class="ctrls">
          ${kind ? `<button class="sq sm" data-a="skip" data-d="-10" aria-label="${T_('Back 10 seconds')}" title="${T_('Back 10 seconds')}">${I.back10}</button>` : `<button class="sq sm ${a.shuffle && !live ? 'lit' : ''}${dim}" data-a="shuffle" aria-label="${T_('Shuffle')}">${I.shuffle}</button>`}
          <button class="sq md" data-a="prev" aria-label="${T_('Previous track')}">${I.prev}</button>
          <button class="bigplay" data-a="playpause" aria-label="${playing ? T_('Pause') : T_('Play')}">${playing ? I.pause : I.play}</button>
          <button class="sq md" data-a="next" aria-label="${T_('Next track')}">${I.next}</button>
          ${kind ? `<button class="sq sm" data-a="skip" data-d="30" aria-label="${T_('Ahead 30 seconds')}" title="${T_('Ahead 30 seconds')}">${I.fwd30}</button>` : `<button class="sq sm ${rep !== 'off' && !live ? 'lit' : ''}${dim}" data-a="repeat" aria-label="${T_('Repeat')} ${rep}">${I.repeat}${rep === 'one' && !live ? '<i class="one">1</i>' : ''}</button>`}
          <button class="sq sm stopbtn" data-a="stop" aria-label="${T_('Stop')}">${I.stop}</button>
        </div>
        <div class="volrow">${this._sleepShow() ? `<button class="volico sleepico ${this._sleepLeft() ? 'lit' : ''}" data-a="sleep" aria-label="${T_('Sleep timer')}${this._sleepLeft() ? ', ' + T_('{0} min left', this._sleepLeft()) : ''}" title="${T_('Sleep timer')}">${I.moon}${this._sleepLeft() ? `<span class="sleepmin">${this._sleepLeft()}</span>` : ''}</button>` : ''}${this._eqShow() ? `<button class="volico eqico ${this._eqLit() ? 'lit' : ''}" data-a="eq" aria-label="${this._eqLit() ? T_('Sound (equalizer on)') : T_('Sound (equalizer off)')}" title="${T_('Sound')}">${I.eq}</button>` : ''}${gRows.length ? `<button class="volico groupico ${gOpen ? 'lit' : ''}" data-a="gvols" aria-expanded="${gOpen}" aria-label="${gOpen ? T_("Hide each speaker's volume") : T_("Show each speaker's volume")}" title="${T_("Each speaker's volume")}">${I.group}</button>` : ''}<button class="volico ${mainMuted ? 'muted' : ''}" data-a="mute" aria-label="${gRows.length ? (mainMuted ? T_('Unmute the group') : T_('Mute the group')) : (mainMuted ? T_('Unmute') : T_('Mute'))}">${mainMuted ? I.volumeOff : I.volume}</button>${this._sleepShow() || this._eqShow() || gRows.length ? '<i class="vbr"></i>' : ''}
          <button class="sq sm txt" data-a="vol" data-d="-1" aria-label="${gRows.length ? T_('Group volume down') : T_('Volume down')}">−</button>
          <div class="volcol"><div class="vol" data-a="volset" aria-label="${gRows.length ? T_('Group volume') : T_('Volume')}"><div class="volfill" style="width:${vol}%"></div></div></div>
          <button class="sq sm txt" data-a="vol" data-d="1" aria-label="${gRows.length ? T_('Group volume up') : T_('Volume up')}">+</button>
        </div>${gOpen ? `<div class="gvols${this._fixOn() ? ' gvpop' : ''}">${gRows.map((x) => `
        <div class="volrow vol2 gvol"><span class="vlbl" title="${esc(x.label)}">${esc(x.label)}</span>
          <button class="volico gmute ${x.muted ? 'muted' : ''}" data-a="mute" data-member="${esc(x.member)}" aria-label="${esc(x.muted ? T_('Unmute {0}', x.label) : T_('Mute {0}', x.label))}">${x.muted ? I.volumeOff : I.volume}</button>
          <button class="sq sm txt" data-a="vol" data-d="-1" data-ve="${esc(x.entity)}" aria-label="${esc(T_('{0} volume down', x.label))}">−</button>
          <div class="volcol"><div class="vol" data-a="volset" data-ve="${esc(x.entity)}" aria-label="${esc(T_('{0} volume', x.label))}"><div class="volfill" style="width:${x.vol}%"></div></div></div>
          <button class="sq sm txt" data-a="vol" data-d="1" data-ve="${esc(x.entity)}" aria-label="${esc(T_('{0} volume up', x.label))}">+</button>
          <span class="gpct">${x.vol}</span>
        </div>`).join('')}</div>` : ''}${this._extraVols().map((x) => `
        <div class="volrow vol2"><span class="vlbl">${esc(x.label)}</span>
          <button class="sq sm txt" data-a="vol" data-d="-1" data-ve="${esc(x.entity)}" aria-label="${esc(T_('{0} volume down', x.label))}">−</button>
          <div class="volcol"><div class="vol" data-a="volset" data-ve="${esc(x.entity)}"><div class="volfill" style="width:${x.vol}%"></div></div></div>
          <button class="sq sm txt" data-a="vol" data-d="1" data-ve="${esc(x.entity)}" aria-label="${esc(T_('{0} volume up', x.label))}">+</button>
        </div>`).join('')}
      </div>
      ${this._fsOn() ? `<button class="fsexit" data-a="fsexit" aria-label="${T_('Show menus')}">${I.collapse}</button>` : ''}
      <div class="npbtns">${this._fsOn() ? `<button class="qbtn fsbtn" data-a="fs" aria-label="${T_('Full screen')}" title="${T_('Full screen')}">${I.expand}<span class="fslbl">${T_('Full screen')}</span></button>` : ''}${trOk ? `<button class="qbtn lyrbtn ${this._trOn ? 'lit' : ''}" data-a="transcript" aria-label="${this._trOn ? T_('Hide transcript') : T_('Show transcript')}">${I.transcript}<span>${T_('Transcript')}</span></button>` : ''}${this._config.lyrics && active && !kind ? `<button class="qbtn lyrbtn ${this._lyrOn() ? 'lit' : ''}" data-a="lyrics" aria-label="${this._lyrOn() ? T_('Hide lyrics') : T_('Show lyrics')}">${I.lyrics}<span>${T_('Lyrics')}</span></button>` : ''}${active && a.media_content_id && !kind && this._config.instant_mix !== false ? `<button class="qbtn mixbtn" data-a="mix">${I.mix}<span>${T_('Instant mix')}</span></button>` : ''}<button class="qbtn" data-a="queue">${I.queue}<span>${T_('Up next')}${this._queue.length ? ' · ' + this._queue.length : ''}</span></button></div>
      <aside class="tray ${this._queueOpen ? 'open' : ''}" aria-label="${T_('Up next')}"></aside>
    </section>`;
  }

  /* "Recently played" on Now Playing while nothing plays: what this speaker played last, then the rest
     (Music Assistant's play log; songs left out, one episode per podcast). recent_count: 0 turns it off. */
  _recentCount() { const v = this._config.recent_count; return v == null ? 6 : Math.max(0, Math.min(12, Number(v) || 0)); }
  _recentItems() {
    const n = this._recentCount(), P = this._player;
    if (!n || !this._mqEntry || !P) return null;
    const r = this._recentPlayed;
    if (!r || r.P !== P || (Date.now() - r.at > 60000 && !this._recentBusy)) this._loadRecent(P, n);
    return r && r.P === P ? r.items : null;
  }
  async _loadRecent(P, n) {
    if (this._recentBusy) return; this._recentBusy = true;
    const types = ['album', 'playlist', 'artist', 'radio', 'podcast', 'podcast_episode', 'audiobook'];
    const ask = (extra) => this._ma('music/recently_played_items', Object.assign({ limit: 30, fully_played_only: false, media_types: types }, extra)).then((x) => x || []).catch(() => []);
    const pid = this._entToPid && this._entToPid[P];
    try {
      const [mine, all] = await Promise.all([pid ? ask({ queue_id: pid }) : [], ask({})]);
      const out = [], seen = new Set();
      for (const it of mine.concat(all)) {
        if (!it || !it.uri || it.available === false) continue;
        const key = it.media_type === 'podcast_episode' ? 'pod:' + String(it.item_id).split(' ')[0] : it.uri;
        if (seen.has(key)) continue; seen.add(key);
        out.push({ uri: it.uri, t: it.media_type, name: it.name, img: this._imgOf(it) });
        if (out.length >= n) break;
      }
      this._recentPlayed = { P, at: Date.now(), items: out };
    } finally { this._recentBusy = false; }
    if (this._view === 'now' && this._player === P && !this._volDrag && !this._swiping) this._renderView();
  }
  _htmlRecent(list) {
    const lbl = { album: 'Album', playlist: 'Playlist', artist: 'Artist', radio: 'Radio', podcast: 'Podcast', podcast_episode: 'Episode', audiobook: 'Audiobook' };
    return `<div class="recent"><span class="kicker">${T_('Recently heard')}</span><div class="recgrid">${list.map((x) => `<button class="rec" data-a="recplay" data-uri="${esc(x.uri)}" data-t="${esc(x.t)}" data-n="${esc(x.name)}">
      <span class="recimg${x.t === 'artist' ? ' round' : ''}" style="background:${gradFor(x.name)}">${x.img ? `<img loading="lazy" ${this._src(x.img, x.uri)} alt="">` : x.t === 'radio' ? I.radio : x.t === 'podcast' || x.t === 'podcast_episode' ? I.podcast : x.t === 'audiobook' ? I.book : I.note}</span>
      <span class="rectxt"><b>${esc(x.name)}</b><small>${T_(lbl[x.t] || 'Album')}</small></span></button>`).join('')}</div></div>`;
  }

  _renderTray() {
    const t = this.shadowRoot.querySelector('.tray'); if (!t || this._qBusy) return; /* a song is under the finger: redrawn on release */
    const ol = t.querySelector('.qlist'), otop = ol ? ol.scrollTop : 0;
    t.classList.toggle('open', this._queueOpen);
    const q = this._queue;
    t.innerHTML = `<div class="trayhead"><h3>${T_('Up next')} · ${q.length ? T_('{0} songs', q.length) : T_('empty')}</h3>
        <div class="row">${this._config.save_playlist && q.length ? `<button class="pill green sm savebtn" data-a="saveq" aria-label="${T_('Save as a playlist')}">${I.save}<span>${T_('Save')}</span></button>` : ''}<button class="pill red sm" data-a="clearq">${T_('Clear')}</button><button class="circ" data-a="queue" aria-label="${T_('Close queue')}">${I.chevRight}</button></div></div>
      ${this._collecting() && !this._config.display_only ? `<button class="pill green colplay" data-a="playpause">${I.play}<span>${T_('Play')}</span></button>` : ''}
      ${this._qsShow() ? `<div class="qsets">${[['crossfade', T_('Smart fades'), 'fades'], ['autoplay', T_('Autoplay'), 'auto']].map(([k, l, i]) => `<span class="qset"><button type="button" class="eqtgl sm ${this._qState[k] ? 'on' : ''}" data-a="qset" data-k="${k}" role="switch" aria-checked="${!!this._qState[k]}"><span>${l}</span><i></i></button><button type="button" class="infob" data-a="info" data-i="${i}" aria-label="${T_('About {0}', l)}">${I.info}</button></span>`).join('')}</div>` : ''}
      <div class="qlist">${!this._mqEntry ? '<p class="muted">' + T_('Install “Music Assistant Queue Actions” (mass_queue) to see the queue.') + '</p>' :
        q.length ? q.map((it) => `<div class="qrow ${this._qOpen === it.queue_item_id ? 'open' : ''}">${this._qAsk() ? `<button class="qbin ask" data-a="qdel" data-id="${esc(it.queue_item_id)}" ${this._qOpen === it.queue_item_id ? '' : 'tabindex="-1" aria-hidden="true"'}>${I.bin}<span>${T_('Remove')}</span></button>` : `<span class="qbin" aria-hidden="true">${I.bin}<span>${T_('Remove')}</span></span>`}<div class="qitem" data-id="${esc(it.queue_item_id)}">
          <button class="qmain" data-a="qplay" data-id="${esc(it.queue_item_id)}">
            <span class="qart" style="background:${gradFor(it.media_title)}">${it.media_image ? `<img src="${esc(it.media_image)}" alt="" draggable="false">` : ''}</span>
            <span class="qtxt"><b>${esc(it.media_title)}</b><small>${esc(it.media_artist || '')}</small></span>
          </button>
          <button class="circ ghost" data-a="qdel" data-id="${esc(it.queue_item_id)}" aria-label="${T_('Remove from queue')}">${I.x}</button>
          ${q.length > 1 ? `<button class="qgrip" data-id="${esc(it.queue_item_id)}" aria-label="${esc(T_('Move {0}: drag, or use the arrow keys', it.media_title))}" title="${T_('Drag to move')}">${I.grip}</button>` : ''}</div></div>`).join('')
          : this._queueErr ? `<p class="muted">${esc(T_('Couldn’t load the queue: {0}', this._queueErr))}</p>`
          : '<p class="muted">' + T_('Queue is empty. Pick a playlist, artist or station to start something new.') + '</p>'}</div>`;
    if (otop) t.querySelector('.qlist').scrollTop = otop;
    const qb = this.shadowRoot.querySelector('[data-a="queue"].qbtn span');
    if (qb) qb.textContent = T_('Up next') + (q.length ? ' · ' + q.length : '');
    const cb = this.shadowRoot.querySelector('.nowcol');
    if (cb) cb.innerHTML = this._collecting() ? `<span>${q.length === 1 ? T_('1 song collected') : T_('{0} songs collected', q.length)}</span>${this._config.display_only ? '' : `<button class="pill green sm" data-a="playpause">${I.play}<span>${T_('Play')}</span></button>`}` : '';
  }

  _htmlLibrary(v) {
    const items = this._lib[v];
    const sort = this._libSort[v] || 'sort_name';
    const fav = !!this._libFav[v];
    const head = `<div class="libhead"><span class="sec">${fav ? T_('Favorite ' + LIB_TITLE[v].toLowerCase()) : T_(LIB_TITLE[v])} · ${T_(this._libOpens(v) ? 'tap to open, ▶ plays right away' : 'tap to play')}</span>
      <div class="row">${this._config.favorites !== false ? `<button class="pill sm ${fav ? 'sel' : ''}" data-a="libfav" aria-pressed="${fav}">${fav ? I.heartOn : I.heart}<span>${T_('Favorites')}</span></button>` : ''}<button class="pill sm ${sort === 'sort_name' ? 'sel' : ''}" data-a="sort" data-s="sort_name">A–Z</button>
      <button class="pill sm ${sort === 'last_played_desc' ? 'sel' : ''}" data-a="sort" data-s="last_played_desc">${T_('Recently played')}</button>
      <button class="pill sm ${sort === 'play_count_desc' ? 'sel' : ''}" data-a="sort" data-s="play_count_desc">${T_('Most played')}</button>${this._rowsBtn()}</div></div>`;
    if (!items) return head + '<div class="loading">' + T_('Loading…') + '</div>';
    if (!items.length) return head + `<p class="muted">${fav ? T_('No favorites here yet. Tap the heart on Now Playing to add one.') : T_('Nothing here yet.')}</p>`;
    const rows = this._rowsOn(), cls = rows ? 'grid asrows' : v === 'playlists' ? this._plGrid() : 'grid';
    if (this._navOn(v) && this._lz[v]) return head + `<div class="lzbox"><div class="${cls} lzg"></div></div>`;
    return head + `<div class="${cls}">${items.map((it, i) => this._tile(it, v, i)).join('')}</div>` +
      (this._libMore[v] ? '<div class="morewrap"><button class="pill" data-a="more">' + T_('Load more') + '</button></div>' : '');
  }

  /* Tiles or a list for Artists, Albums, Playlists, Radio and Audiobooks: one choice, remembered on this screen.
     library_view sets what a screen starts with. */
  _rowsOn() { return lsGet('maep.rows', (this._config.library_view || this._config.library_layout) === 'list'); }  /* library_layout: the fork's name for it up to v2.13.0-9 */
  _rowsBtn() { const on = this._rowsOn(), l = T_(on ? 'Show as tiles' : 'Show as a list'); return `<button class="pill sm rowsbtn" data-a="rows" aria-label="${l}" title="${l}">${on ? I.tiles : I.rows}</button>`; }
  /* playlist_tiles: wide (default) or square, like albums, which shows the whole cover. */
  _plGrid() { return this._config.playlist_tiles === 'square' ? 'grid' : 'grid pl'; }
  _tile(it, v, i) {
    const round = it.media_type === 'artist';
    const sub = it.media_type === 'album' && it.artists && it.artists[0] ? it.artists[0].name : '';
    return `<button class="tile" data-a="playitem" data-uri="${esc(it.uri)}" data-t="${esc(it.media_type)}" data-n="${esc(it.name)}">
      <span class="img ${round ? 'round' : ''}" style="background:${gradFor(it.name)}">${it.image && it.image !== 'null' ? `<img loading="lazy" ${this._src(it.image, it.uri)} alt="">` : it.media_type === 'radio' ? `<span class="ticon">${I.radio}</span>` : ''}<span class="tplay" data-a="tileplay" role="button" aria-label="${esc(T_('Play {0}', it.name))}">${I.play}</span></span>
      <span class="tname">${esc(it.name)}</span>${sub ? `<span class="tsub">${esc(sub)}</span>` : ''}</button>`;
  }

  /* ---------------- discover ---------------- */
  /* Artwork from Music Assistant comes through its image proxy (ma_url, default this host on port 8095). */
  _maUrl() { return (this._config.ma_url || (location.protocol + '//' + location.hostname + ':8095')).replace(/\/$/, ''); }
  /* Whether the player's picture is the station's own logo: same imageproxy id, same address (query and size
     variants ignored), or the same TuneIn station folder. */
  _sameArt(shown, it) {
    const sh = decodeURIComponent(String(shown || '')).toLowerCase(), img = String(it.img || '').toLowerCase();
    if (it.imgId && sh.includes(String(it.imgId).toLowerCase())) return true;
    const base = img.split('?')[0];
    if (base && sh.includes(base)) return true;
    const dir = /^(https?:\/\/[^?]+\/)[^/?]+(\?|$)/.exec(img);
    return !!(dir && /\/images\/$/.test(dir[1]) && sh.includes(dir[1]));
  }
  /* Music Assistant's imageproxy id of an item's picture, to tell whether the player shows that same picture. */
  _imgIdOf(it) {
    const im = it && (it.image || (it.metadata && it.metadata.images && (it.metadata.images.find((x) => x.type === 'thumb') || it.metadata.images[0])));
    return (im && typeof im === 'object' && im.proxy_id) || '';
  }
  _imgOf(it) {
    if (!it) return '';
    let im = it.image;
    if (!im && it.metadata && it.metadata.images && it.metadata.images.length) im = it.metadata.images.find((x) => x.type === 'thumb') || it.metadata.images[0];
    if (!im && it.album && it.album.image) im = it.album.image;
    if (!im) return '';
    if (typeof im === 'string') return im === 'null' ? '' : im;
    if (im.remotely_accessible && /^https?:/.test(im.path || '')) return im.path;
    return im.proxy_id ? this._maUrl() + '/imageproxy/' + im.proxy_id + '?size=256' : '';
  }
  _dtile(it) {
    const round = it.media_type === 'artist';
    const sub = (it.artists && it.artists[0] && it.artists[0].name) || '';
    const img = this._imgOf(it);
    return `<button class="tile dt" data-a="playitem" data-uri="${esc(it.uri)}" data-t="${esc(it.media_type)}" data-n="${esc(it.name)}">
      <span class="img ${round ? 'round' : ''}" style="background:${gradFor(it.name)}">${img ? `<img loading="lazy" ${this._src(img, it.uri)} alt="">` : it.media_type === 'radio' ? `<span class="ticon">${I.radio}</span>` : ''}<span class="tplay" data-a="tileplay" role="button" aria-label="${esc(T_('Play {0}', it.name))}">${I.play}</span></span>
      <span class="tname">${esc(it.name)}</span>${sub && it.media_type !== 'artist' ? `<span class="tsub">${esc(sub)}</span>` : ''}</button>`;
  }
  _htmlDiscover() {
    const D = this._disc || {};
    if (D.genre) {
      const g = D.genre, albums = D.genreAlbums;
      return `<div class="libhead"><button class="pill sm" data-a="dback">${I.back}<span>${T_('Discover')}</span></button>
          <button class="pill green" data-a="gplay" data-id="${esc(g.item_id)}" data-n="${esc(g.name)}">${I.shuffleBig}<span>${esc(T_('Shuffle {0}', g.name))}</span></button></div>
        <span class="sec">${esc(this._albumTapOn() ? T_('{0} albums', g.name) : T_('{0} albums · tap to play', g.name))}</span>
        ${!albums ? '<div class="loading">' + T_('Loading…') + '</div>' : albums.length ? `<div class="grid">${albums.map((it) => this._dtile(it)).join('')}</div>` : '<p class="muted">' + T_('No albums found.') + '</p>'}`;
    }
    const gs = D.genres;
    const genres = gs === undefined ? '<div class="loading">' + T_('Loading genres…') + '</div>' : gs.length ? `<div class="genres">${gs.map((g) => `<button class="gtile" data-a="genre" data-id="${esc(g.item_id)}" style="background:${gradFor(g.name)}"><b>${esc(g.name)}</b><small>${T_('{0} songs', g.tracks)}</small><span class="gshuf" data-a="gplay" data-id="${esc(g.item_id)}" data-n="${esc(g.name)}" role="button" aria-label="${esc(T_('Shuffle {0}', g.name))}">${I.shuffleBig}</span></button>`).join('')}</div>` : '';
    const rows = (D.rows || []).map((r, i) => {
      const items = (D.items || {})[r.uri];
      if (items && !items.length) return '';
      return `<span class="sec">${esc(r.name)}</span><div class="hrow" data-row="${i}">${items ? items.map((it) => this._dtile(it)).join('') : '<div class="loading">' + T_('Loading…') + '</div>'}</div>`;
    }).join('');
    return `<span class="sec">${T_('Browse by genre · tap to see albums, or the shuffle icon to play')}</span>${genres}${D.rows === undefined ? '<div class="loading">' + T_('Loading suggestions…') + '</div>' : rows}`;
  }

  async _loadDiscover(force) {
    if (!this._mqEntry) { this._disc = { genres: [], rows: [] }; this._toast(T_('Discover needs the Music Assistant Queue Actions integration'), true); return; }
    const D = this._disc = this._disc || {};
    if (!force && D.at && Date.now() - D.at < 600000) return;
    D.at = Date.now();
    const redraw = () => { if (this._view === 'discover' && !D.genre) { const el = this._$('.view'), top = el.scrollTop; const xs = [...el.querySelectorAll('.hrow')].map((r) => r.scrollLeft); el.innerHTML = this._htmlDiscover(); el.scrollTop = top; el.querySelectorAll('.hrow').forEach((r, i) => { if (xs[i]) r.scrollLeft = xs[i]; }); } };
    /* genres: music genres with enough songs, biggest first */
    (async () => {
      try {
        const all = ((await this._ma('music/genres/library_items', { limit: 500, hide_empty: true })) || []).filter((g) => g.content_type !== 'podcast' && g.content_type !== 'audiobook');
        const counts = all.length ? ((await this._ma('music/genres/media_counts', { genre_ids: all.map((g) => String(g.item_id)) })) || {}) : {};
        const min = this._config.genre_min_tracks != null ? this._config.genre_min_tracks : 15;
        D.genres = all.map((g) => ({ item_id: g.item_id, name: g.name, tracks: ((counts[String(g.item_id)] || {}).track) || 0 }))
          .filter((g) => g.tracks >= min).sort((a, b) => b.tracks - a.tracks).slice(0, this._config.genre_limit || 24);
      } catch (e) { D.genres = []; }
      redraw();
    })();
    /* suggestion rows from Music Assistant (skip podcasts, timelines and in-progress) */
    try {
      const skip = new Set(['in_progress'].concat(this._config.discover_exclude || []));
      const rows = ((await this._ma('music/recommendations')) || []).filter((r) => r.enabled_by_default !== false && (r.type || 'default') === 'default'
        && !/podcast|audiobook/i.test(r.provider || '') && !skip.has(r.item_id) && !skip.has(r.name));
      D.rows = rows.slice(0, this._config.discover_rows || 12); D.items = {};
    } catch (e) { D.rows = []; this._toast(T_('Couldn’t load suggestions'), true); }
    redraw();
    await Promise.all(D.rows.map(async (r) => {
      try {
        const its = (await this._ma('music/recommendations/items', { provider: r.provider, item_id: r.item_id })) || [];
        D.items[r.uri] = its.filter((x) => x && x.is_playable && x.uri && ['album', 'playlist', 'track', 'artist', 'radio'].includes(x.media_type)).slice(0, 20);
      } catch (e) { D.items[r.uri] = []; }
      redraw();
    }));
  }

  /* Artist page: all albums of an artist (e.g. every episode of a kids' audio drama series), instead of
     playing the artist straight away. artist_tap: play brings back the old behaviour. */
  async _openArtist(uri, name, img) {
    if (this._view !== 'artist') this._artistFrom = this._view;
    if (this._search.q.trim() && this._view === 'search') this._remember(this._search.q);
    const A = this._artist = { uri, name, img, albums: null };
    this._view = 'artist'; this._renderAll(); this._pageTop();
    const m = /^([^:]+):\/\/artist\/(.+)$/.exec(uri || '');
    let list = [];
    if (m) {
      try { list = (await this._ma('music/artists/artist_albums', { item_id: m[2], provider_instance_id_or_domain: m[1], in_library_only: false })) || []; }
      catch (e) { list = []; }
    }
    const seen = new Set();
    A.albums = list.filter((x) => x && x.uri && !seen.has(x.uri) && seen.add(x.uri))
      .sort((x, y) => String(x.name || '').localeCompare(String(y.name || ''), undefined, { numeric: true, sensitivity: 'base' }));
    if (this._view === 'artist' && this._artist === A) this._renderView();
  }
  _htmlArtist() {
    const A = this._artist || {}, back = this._artistFrom === 'search' ? T_('Search') : T_((NAV.find((n) => n[0] === this._artistFrom) || [])[1] || 'Artists');
    const albums = A.albums;
    return `<div class="libhead"><button class="pill sm" data-a="aback">${I.back}<span>${esc(back)}</span></button>
        <button class="pill green" data-a="aplay" data-uri="${esc(A.uri)}" data-n="${esc(A.name)}">${I.play}<span>${esc(T_('Play {0}', A.name))}</span></button></div>
      <div class="ahead">${A.img ? `<img ${this._src(A.img, A.uri)} data-uri="${esc(A.uri)}" alt="">` : ''}<h3>${esc(A.name || '')}</h3></div>
      <span class="sec">${esc(albums && albums.length ? (this._albumTapOn() ? T_('Albums by {0}', A.name) : T_('{0} albums · tap to play', A.name)) : T_('Albums'))}</span>
      ${!albums ? '<div class="loading">' + T_('Loading…') + '</div>' : albums.length ? `<div class="grid">${albums.map((it) => this._dtile(it)).join('')}</div>` : '<p class="muted">' + T_('No albums found.') + '</p>'}`;
  }

  /* Which menu entry an artist or album page belongs to (for the highlight and the back button). */
  _navOf(v = this._view) {
    if (v === 'album') return this._albumFrom === 'artist' ? this._navOf('artist') : this._albumFrom;
    if (v === 'artist') return this._artistFrom;
    return v;
  }
  _backLabel(from) {
    if (from === 'artist') return (this._artist && this._artist.name) || T_('Artist');
    return from === 'search' ? T_('Search') : T_((NAV.find((n) => n[0] === from) || [])[1] || 'Albums');
  }
  _libOpens(v) { return v === 'artists' ? this._config.artist_tap !== 'play' : v === 'albums' ? this._albumTapOn() : v === 'playlists' ? this._config.playlist_tap !== 'play' : false; }
  _albumTapOn() { return this._config.album_tap !== 'play'; }
  /* Album page: the album's songs first (pick one, or play all), instead of playing the album straight away.
     album_tap: play brings back the old behaviour. */
  async _openAlbum(uri, name, img, sub) {
    if (this._view !== 'album') this._albumFrom = this._view;
    if (this._search.q.trim() && this._view === 'search') this._remember(this._search.q);
    const m = /^([^:]+):\/\/(album|playlist)\/(.+)$/.exec(uri || '');
    const kind = m ? m[2] : 'album';
    const A = this._album = { uri, name, img, sub, kind, tracks: null };
    this._view = 'album'; this._renderAll(); this._pageTop();
    let list = [];
    if (m) {
      try {
        list = (await (kind === 'playlist'
          ? this._ma('music/playlists/playlist_tracks', { item_id: m[3], provider_instance_id_or_domain: m[1] })
          : this._ma('music/albums/album_tracks', { item_id: m[3], provider_instance_id_or_domain: m[1], in_library_only: false }))) || [];
      } catch (e) { list = []; }
    }
    list = list.filter((t) => t && t.uri);
    /* a playlist keeps its own order; an album goes by disc and track number */
    A.tracks = kind === 'playlist' ? list
      : list.sort((x, y) => ((+x.disc_number || 1) - (+y.disc_number || 1)) || ((+x.track_number || 0) - (+y.track_number || 0)));
    if (this._view === 'album' && this._album === A) this._renderView();
  }
  _htmlAlbum() {
    const A = this._album || {}, tr = A.tracks;
    const pl = A.kind === 'playlist';
    const discs = !pl && tr && new Set(tr.map((t) => +t.disc_number || 1)).size > 1;
    const total = tr ? tr.reduce((n, t) => n + (+t.duration || 0), 0) : 0;
    return `<div class="libhead"><button class="pill sm" data-a="alback">${I.back}<span>${esc(this._backLabel(this._albumFrom))}</span></button>
        <button class="pill green" data-a="alplay" data-uri="${esc(A.uri)}" data-t="${pl ? 'playlist' : 'album'}" data-n="${esc(A.name)}">${I.play}<span>${esc(T_(pl ? 'Play playlist' : 'Play album'))}</span></button></div>
      <div class="ahead alb">${A.img ? `<img ${this._src(A.img, A.uri)} data-uri="${esc(A.uri)}" alt="">` : ''}<div><h3>${esc(A.name || '')}</h3>${A.sub ? `<div class="muted">${esc(A.sub)}</div>` : ''}${tr && tr.length ? `<div class="muted sm">${esc(T_('{0} songs · {1}', tr.length, fmt(total)))}</div>` : ''}</div></div>
      ${!tr ? '<div class="loading">' + T_('Loading…') + '</div>' : !tr.length ? '<p class="muted">' + T_('No songs found.') + '</p>'
        : `<div class="tracks alist">${tr.map((t, i) => `<div class="trow">
          <button class="tmain" data-a="altrack" data-i="${i}" data-n="${esc(t.name)}">
            <span class="tnum">${pl ? i + 1 : (discs ? (+t.disc_number || 1) + '.' : '') + (+t.track_number || i + 1)}</span>
            <span class="qtxt"><b>${esc(t.name)}</b><small>${esc((t.artists || []).map((x) => x.name).join(', '))}${pl && t.album && t.album.name ? ' · ' + esc(t.album.name) : ''}${t.duration ? ' · ' + fmt(t.duration) : ''}</small></span></button>
          <button class="circ ghost" data-a="enqueue" data-q="next" data-uri="${esc(t.uri)}" data-n="${esc(t.name)}" aria-label="${T_('Play next')}" title="${T_('Play next')}">${I.playnext}</button>
          <button class="circ ghost" data-a="enqueue" data-uri="${esc(t.uri)}" data-n="${esc(t.name)}" aria-label="${T_('Add to queue')}" title="${T_('Add to queue')}">${I.plus}</button></div>`).join('')}</div>`}`;
  }
  /* Tapping a song on the album page plays the album from that song on. */
  async _playAlbumFrom(i) {
    const P = this._player, A = this._album || {}, tr = (A.tracks || []).slice(i, i + 300);
    if (!P) { this._toast(T_('Choose a speaker first'), true); this._view = 'speakers'; this._renderAll(); return; }
    const uris = tr.map((t) => t.uri).filter(Boolean);
    if (!uris.length) return;
    this._view = 'now'; this._renderAll();
    try {
      await this._prep(P);
      await this._svc('music_assistant', 'play_media', { media_id: uris, media_type: 'track', enqueue: 'replace' }, { entity_id: P });
      setTimeout(() => this._loadQueue(), 2000);
    } catch (e) { this._problem(e, 'track'); }
  }

  async _openGenre(id) {
    const D = this._disc = this._disc || {};
    const g = (D.genres || []).find((x) => String(x.item_id) === String(id)) || { item_id: id, name: T_('Genre') };
    D.genre = g; D.genreAlbums = null; this._renderView(); this._$('.view').scrollTop = 0;
    try { D.genreAlbums = ((await this._ma('music/genres/albums', { item_id: String(id), limit: 120, sort_field: 'random' })) || []).filter((x) => x.uri); }
    catch (e) { D.genreAlbums = []; }
    if (this._view === 'discover' && D.genre === g) this._renderView();
  }

  async _playGenre(id, name) {
    const P = this._player;
    if (!P) { this._toast(T_('Choose a speaker first'), true); return; }
    this._toast(T_('Shuffling {0}…', name));
    try {
      const tr = (await this._ma('music/genres/tracks', { item_id: String(id), limit: this._config.genre_shuffle_size || 100, sort_field: 'random' })) || [];
      const uris = tr.map((t) => t.uri).filter(Boolean);
      if (!uris.length) { this._toast(T_('No songs found in {0}', name), true); return; }
      await this._prep(P);
      await this._svc('music_assistant', 'play_media', { media_id: uris, media_type: 'track', enqueue: 'replace' }, { entity_id: P });
      this._toast(T_('Playing {0} {1} songs', uris.length, name));
      this._view = 'now'; this._renderAll(); setTimeout(() => this._loadQueue(), 2000);
    } catch (e) { this._problem(e, 'track'); }
  }

  _htmlSearch() {
    const S = this._search;
    const types = [['all', 'Everything'], ['track', 'Songs'], ['artist', 'Artists'], ['album', 'Albums'], ['playlist', 'Playlists'], ['radio', 'Radio']].concat(this._menuOn('podcasts') ? [['podcast', 'Podcasts']] : []).map(([t, l]) => [t, T_(l)]);
    const res = this._htmlResultsArea();
    return `<section class="searchbox">
        <label class="sec" for="maep-q">${T_('Search your music')}</label>
        <div class="sinput">${I.search}<input id="maep-q" type="search" placeholder="${T_('Artist, album, song or station')}" value="${esc(S.q)}" autocomplete="off"></div>
        <div class="row wrap">${types.map(([t, l]) => `<button class="pill ${S.type === t ? 'sel' : ''}" data-a="stype" data-s="${t}">${l}</button>`).join('')}</div>
      </section><div class="results">${res}</div>`;
  }

  _htmlResultsArea() {
    const S = this._search;
    if (S.busy) return '<div class="loading">' + T_('Searching…') + '</div>';
    if (S.results) return this._htmlResults(S.results);
    const rec = this._recent();
    if (!S.q.trim() && rec.length) return `<div class="libhead"><span class="sec">${T_('Recent searches')}</span><button class="pill sm" data-a="recentclear">${T_('Clear')}</button></div>
      <div class="recent">${rec.map((q) => `<div class="rrow"><button class="rmain" data-a="recent" data-q="${esc(q)}">${I.history}<span>${esc(q)}</span></button><button class="circ ghost" data-a="recentdel" data-q="${esc(q)}" aria-label="${esc(T_('Remove {0}', q))}">${I.x}</button></div>`).join('')}</div>`;
    return '<p class="muted">' + T_('Results show as big tiles. One tap plays on the current speaker; songs also have Play next and + to add them to the end of the queue.') + '</p>';
  }
  _htmlResults(r) {
    const sec = (title, arr, kind) => {
      if (!arr || !arr.length) return '';
      if (kind === 'podcast') return `<h3 class="sec">${title}</h3><div class="grid">${arr.map((it) => this._ptile(it, false)).join('')}</div>`;
      if (kind === 'mixed') return `<h3 class="sec">${title}</h3><div class="grid">${arr.map((it) => this._tile(it, it.media_type)).join('')}</div>`;
      if (kind === 'track') return `<h3 class="sec">${title}</h3><div class="tracks">${arr.map((t) => `<div class="trow">
          <button class="tmain" data-a="playitem" data-uri="${esc(t.uri)}" data-t="track" data-n="${esc(t.name)}">
            <span class="qart" style="background:${gradFor(t.name)}">${t.image ? `<img loading="lazy" src="${esc(t.image)}" alt="">` : ''}</span>
            <span class="qtxt"><b>${esc(t.name)}</b><small>${esc((t.artists || []).map((x) => x.name).join(', '))}${t.album ? ' · ' + esc(t.album.name) : ''}</small></span></button>
          <button class="circ ghost" data-a="enqueue" data-q="next" data-uri="${esc(t.uri)}" data-n="${esc(t.name)}" aria-label="${T_('Play next')}" title="${T_('Play next')}">${I.playnext}</button>
          <button class="circ ghost" data-a="enqueue" data-uri="${esc(t.uri)}" data-n="${esc(t.name)}" aria-label="${T_('Add to queue')}" title="${T_('Add to queue')}">${I.plus}</button></div>`).join('')}</div>`;
      return `<h3 class="sec">${title}</h3><div class="${kind === 'playlist' ? this._plGrid() : 'grid'}">${arr.map((it) => this._tile(it, kind)).join('')}</div>`;
    };
    const out = sec(T_('In your library · did you mean'), r.near, 'mixed') + sec(T_('Songs'), r.tracks, 'track') + sec(T_('Artists'), r.artists, 'artist') + sec(T_('Albums'), r.albums, 'album') + sec(T_('Playlists'), r.playlists, 'playlist') + sec(T_('Radio'), r.radio, 'radio') + sec(T_('Podcasts'), r.podcasts, 'podcast');
    return out || `<p class="muted">${esc(T_('Nothing matches “{0}”.', this._search.q.trim()))}</p>`;
  }

  _livePic(s) { return this._artFor(artSrc(s.attributes), s.attributes.media_title, s.attributes.media_artist); }
  _htmlSpeakers() {
    const sp = this._speakers();
    const leader = this._player;
    const added = leader ? this._addedMembers(leader) : [];
    const presets = (this._config.presets || []).concat(lsGet('maep.presets', []));
    const summary = leader ? [this._name(leader)].concat(added.map((m) => this._name(m))) : [];
    const leaderPlaying = !!leader && this._isPlaying(this._st(leader));
    const tips = this._config.show_speaker_tips !== false;  /* the fork: show_speaker_tips: false hides the tips */
    return `<section class="groupbox">
        <div class="ghead"><div class="gline"><span class="kicker">${T_(leaderPlaying ? 'Playing on' : 'Selected')}</span><div class="gsum">${summary.length ? (summary.length > 1 ? T_('{0} speakers', summary.length) + ' · ' : '') + esc(summary.join(', ')) : T_('No speaker selected')}</div></div>
          <div class="row">${added.length ? `<button class="pill sm" data-a="savepreset">${T_('Save as one-tap group')}</button><button class="pill sm" data-a="ungroup">${T_('Ungroup all')}</button>` : ''}</div></div>
        ${presets.length ? `<div class="row wrap"><span class="muted sm">${T_('One-tap groups:')}</span>${presets.map((p, i) => `<button class="pill cyan" data-a="preset" data-i="${i}">${esc(p.name)}</button>`).join('')}</div>${tips && presets.length > (this._config.presets || []).length ? `<div class="muted sm">${T_('Long-press a saved group to delete it.')}</div>` : ''}` : tips ? '<div class="muted sm">' + T_('Tip: group some speakers with +, then “Save as one-tap group” to make a button for it. Long-press a saved group to delete it.') + '</div>' : ''}
      </section>
      ${this._htmlThisDevice()}
      ${tips ? `<span class="sec">${esc(T_('Tap a speaker to control it · + groups it with {0}', leader ? this._name(leader) : T_('the current speaker')))}</span>` : ''}
      <div class="spk">${sp.map((s) => {
        const e = s.entity_id, isLeader = e === leader, inGroup = added.includes(e), otherLeader = !isLeader && !inGroup ? this._leaderOf(e) : null;
        const solo = (this._config.no_group || []).includes(e) || (this._config.no_group || []).includes(leader);
        const can = leader && !isLeader && !solo && this._canGroup(leader, e);
        const pw = this._powerOf(e);
        const playing = this._isPlaying(s), title = s.attributes.media_title;
        const st = playing ? title || T_('Playing') : s.state === 'paused' || this._isPausedHere(e) ? T_('Paused') + (title ? ' · ' + title : '') : s.state === 'unavailable' ? T_('Asleep · wakes when you play') : pw === false ? T_('Off') : T_('Idle');
        /* The fork: round buttons (check / × / +) instead of words, and “Can’t group” in the status line, so a speaker
           takes one row less. */
        const cant = !isLeader && !inGroup && !can && !solo;
        const status0 = isLeader ? st : inGroup ? T_('In this group') : otherLeader ? T_('Grouped with {0}', this._name(otherLeader)) : st;
        const status = cant ? T_('Can’t group') + ' · ' + status0 : status0;
        let btn = '';
        if (isLeader) btn = `<span class="circ sel" role="img" aria-label="${T_('Selected')}" title="${T_('Selected')}">${I.check}</span>`;
        else if (inGroup) btn = `<button class="circ red" data-a="unjoin" data-e="${e}" aria-label="${esc(T_('Remove {0}', this._name(e)))}" title="${T_('Remove')}">${I.x}</button>`;
        else if (can) btn = `<button class="circ add" data-a="join" data-e="${e}" aria-label="${esc(T_('Add {0}', this._name(e)))}" title="${T_('Add')}">${I.plus}</button>`;
        const move = leaderPlaying && !isLeader && !inGroup && s.state !== 'playing' ? `<button class="pill sm cyan" data-a="move" data-e="${e}">${T_('Move music here')}</button>` : '';
        /* Music here: its cover, play/pause and volume, without selecting the speaker first. Grouped speakers share
           the group's playback, so they only get their own volume. */
        const live = s.state === 'playing' || s.state === 'paused' || this._isPausedHere(e);
        const pic = live && this._livePic(s), ve = this._volEnt(e), v = Math.round(this._volLevel(ve) * 100), nm = this._name(e);
        const ctl = live ? `<div class="sctl volrow">${inGroup || otherLeader ? '' : `<button class="splay" data-a="spplay" data-e="${e}" aria-label="${esc(T_(playing ? 'Pause {0}' : 'Play {0}', nm))}">${playing ? I.pause : I.play}</button>`}
            <button class="circ" data-a="vol" data-d="-1" data-ve="${esc(ve)}" aria-label="${esc(T_('{0} volume down', nm))}">−</button>
            <div class="volcol"><div class="vol" data-a="volset" data-ve="${esc(ve)}" aria-label="${esc(T_('{0} volume', nm))}"><div class="volfill" style="width:${v}%"></div></div></div>
            <button class="circ" data-a="vol" data-d="1" data-ve="${esc(ve)}" aria-label="${esc(T_('{0} volume up', nm))}">+</button></div>` : '';
        return `<div class="scard ${isLeader || inGroup ? 'on' : ''}">
          <button class="spick" data-a="pick" data-e="${e}"><span class="orb${pic ? ' pic' : ''}">${I.speaker}${pic ? `<img src="${esc(pic)}" alt="">` : ''}</span><span class="stxt"><b>${esc(this._name(e))}</b><small>${esc(status)}</small></span></button>
          <div class="sbtns">${pw === null ? '' : `<button class="pwr ${pw ? 'on' : ''}" data-a="power" data-e="${e}" aria-pressed="${pw}" aria-label="${esc(T_(pw ? 'Turn {0} off' : 'Turn {0} on', this._name(e)))}" title="${pw ? T_('On · tap to switch off') : T_('Off · tap to switch on')}">${I.power}</button>`}${move}${btn}</div>${ctl}</div>`;
      }).join('')}</div>`;
  }

  /* ---------------- live updates ---------------- */
  /* If the selected speaker isn't playing but another one is (e.g. music started from another card),
     switch to it — unless a speaker was picked by hand in the last 2 minutes. */
  _autoFollow() {
    if (this._config.follow_playing === false || !this._hass) return;
    if (Date.now() - (this._manualAt || 0) < 120000) return;
    const cur = this._st(this._player);
    if (cur && (this._livePlaying(cur) || cur.state === 'paused' || this._isPausedHere(this._player))) return;
    const upd = (x) => Date.parse(x.attributes.media_position_updated_at || '') || Date.parse(x.last_updated || '') || 0;
    const sp = this._speakers().filter((x) => this._livePlaying(x) && x.attributes.app_id === 'music_assistant' && !this._leaderOf(x.entity_id)).sort((a, b) => upd(b) - upd(a));
    if (!sp.length || sp[0].entity_id === this._player) return;
    this._player = sp[0].entity_id; lsSet('maep.player', this._player);
    this._sig = null; this._lastMeta = null; this._queue = [];
    this._renderAll(); this._loadQueue();
  }

  /* "Playing" that's real: a speaker dropped from a group can keep reporting an old song as playing.
     Its position stops updating, so ignore it if the position is older than the song itself (+90s). */
  _livePlaying(x) {
    if (!x || x.state !== 'playing') return false;
    const a = x.attributes, t = Date.parse(a.media_position_updated_at || '');
    if (!t) return true;
    const dur = +a.media_duration || 0, pos = +a.media_position || 0;
    return Date.now() - t < Math.max(dur - pos, 0) * 1000 + 90000;
  }

  _onHass() {
    if (!this._built) return;
    if (this._config.this_device) { this._tdSession(); if (this._tdPick || (maepTD().status === 'connected' && !this._tdEnt())) this._onTd(); }
    this._autoFollow();
    this._wakeSync();
    const s = this._st(this._player);
    const a = s ? s.attributes : {};
    const sig = (s ? [s.state, a.media_title, a.media_artist, artSrc(a), a.volume_level, a.shuffle, a.repeat, (a.group_members || []).join(',')].join('|') : 'none') + '#' + this._volLevel(this._volEnt(this._player)) + '#' + this._muted() + '#' + this._extraVols().map((x) => x.entity + ':' + x.vol).join(',') + '#' + this._groupRows().map((x) => x.entity + ':' + x.vol + ':' + x.muted).join(',') + '#' + this._gvKey + '#' + this._lyrOn() + '#' + this._eqLit() + '#' + this._sleepLeft();
    const spSig = this._view === 'speakers' ? this._speakers().map((x) => x.entity_id + x.state + (x.attributes.group_members || []).join(',') + (x.attributes.media_title || '') + (artSrc(x.attributes) || '') + this._isPlaying(x) + this._volLevel(this._volEnt(x.entity_id))).join('|') : '';
    if (sig !== this._sig) {
      const titleChanged = !this._sig || this._sig.split('|')[1] !== String(a.media_title);
      this._sig = sig;
      this._coverTint();
      if (this._view === 'now' && !this._volDrag && !this._seekDrag && !this._swiping) this._renderView();
      this._renderMini();
      if (titleChanged) this._loadQueue();
    }
    if (this._view === 'now') { this._eqPeek(); this._sleepPeek(); }
    if (this._topSig !== this._topKey()) this._renderTop();
    if (spSig !== this._spSig && !this._volDrag) {
      this._spSig = spSig;
      if (this._view === 'speakers') this._renderView();
    }
  }

  _tickProgress() {
    if (!this._hass || this._view !== 'now' || this._seekDrag) return;
    const s = this._st(this._player); if (!s) return;
    const a = s.attributes, held = this._isPausedHere(this._player) && s.state !== 'paused';
    const dur = a.media_duration || (held && this._lastMeta && this._lastMeta.dur) || 0;
    let pos = held ? (this._pzPos[this._player] || 0) : a.media_position || 0;
    if (!held && s.state === 'playing' && a.media_position_updated_at) pos += Math.max(0, Date.now() - this._clockSkew() - new Date(a.media_position_updated_at).getTime()) / 1000;
    if (dur) pos = Math.min(pos, dur);
    const f = this.shadowRoot.querySelector('.progfill'), t = this.shadowRoot.querySelector('.t-pos');
    if (f) f.style.width = (dur ? (pos / dur) * 100 : 0) + '%';
    if (t) t.textContent = fmt(pos);
  }

  _applyWash() {
    const s = this._st(this._player); const w = this.shadowRoot.querySelector('.wash');
    if (!w || !s) return;
    const a = s.attributes, m = this._nowMeta(s), pic = m && m.pic;
    if (pic) {
      w.classList.add('artbg');
      w.style.background = 'url("' + pic + '") center / cover no-repeat';
    } else if (!m) {
      /* Nothing playing: the color theme's own colors. */
      w.classList.remove('artbg');
      w.style.background = 'radial-gradient(circle at 25% 35%, rgba(var(--grgb), .55) 0%, transparent 48%), radial-gradient(circle at 80% 70%, rgba(var(--crgb), .35) 0%, transparent 52%)';
    } else {
      const h = hash(a.media_title || 'x') % 360;
      w.classList.remove('artbg');
      w.style.background = `radial-gradient(circle at 25% 35%, hsl(${h} 70% 50%) 0%, transparent 48%), radial-gradient(circle at 80% 70%, hsl(${(h + 50) % 360} 65% 35%) 0%, transparent 52%)`;
    }
  }

  /* ---------------- data loading ---------------- */
  async _loadLib(v, more) {
    if (!this._maEntry) return;
    const sort = this._libSort[v] || 'sort_name';
    const offset = more ? (this._lib[v] || []).length : 0;
    if (!more) this._lz[v] = null;
    try {
      const q = { config_entry_id: this._maEntry, media_type: LIB_TYPE[v], limit: PAGE, offset, order_by: sort };
      if (this._libFav[v]) q.favorite = true;
      const r = await this._svc('music_assistant', 'get_library', q, null, true);
      const items = (r && r.items) || [];
      this._lib[v] = more ? (this._lib[v] || []).concat(items) : items;
      this._libMore[v] = items.length === PAGE;
      if (!more && this._navOn(v) && items.length >= NAV_MIN) this._lzStart(v, items);
    } catch (e) { this._lib[v] = []; this._toast(T_('Couldn’t load ' + LIB_TITLE[v].toLowerCase()), true); }
    if (this._view === v) {
      const el = this._$('.view'), top = el.scrollTop;
      el.innerHTML = this._htmlLibrary(v);
      if (more) el.scrollTop = top;
      this._lzMount(v);
    }
  }

  /* ---------------- long lists: slider / # A–Z bar ----------------
   * An A–Z list knows how long it is, but only the part on screen is loaded and drawn (in sections of PAGE), so
   * you can jump anywhere without loading the whole library. this._lz[v] = { items (with gaps), total, asked, … } */
  _navMode() { const m = this._config && this._config.list_nav; return m === 'off' || m === false ? 'off' : m === 'letters' ? 'letters' : 'slider'; }
  _navOn(v) {
    if (v === 'podcasts') { const P = this._pod; return this._navMode() !== 'off' && P.tab === 'books' && !!this._bookCount && !P.show && !P.book && (P.books || []).length >= NAV_MIN; }
    return !!LIB_TYPE[v] && this._navMode() !== 'off' && (this._libSort[v] || 'sort_name') === 'sort_name';
  }
  async _lzGet(v, offset, limit) {
    const q = { config_entry_id: this._maEntry, media_type: LIB_TYPE[v], limit, offset, order_by: 'sort_name' };
    if (this._libFav[v]) q.favorite = true;
    const r = await this._svc('music_assistant', 'get_library', q, null, true);
    return (r && r.items) || [];
  }
  /* Audiobooks come all at once: same list, nothing left to load. */
  _lzBooks(books) {
    const Z = this._lz.podcasts;
    if (!Z || Z.src !== books) this._lz.podcasts = { v: 'podcasts', src: books, items: books.slice(), total: books.length, asked: new Set(Array.from({ length: Math.ceil(books.length / PAGE) }, (_, i) => i)), els: new Map(), fail: {}, known: true, at: Z ? Z.at : 0 };
  }
  _lzStart(v, items) {
    const Z = this._lz[v] = { v, items: items.slice(), total: items.length, asked: new Set([0]), els: new Map(), fail: {}, known: items.length < PAGE };
    if (Z.known) return;
    this._lzEnd(v, items.length).then((n) => {
      if (this._lz[v] !== Z) return;
      Z.total = Math.max(n, items.length); Z.known = true;
      if (this._view === v) this._lzSync();
    }).catch(() => {
      /* Couldn't tell how long the list is: back to the Load more button. */
      if (this._lz[v] !== Z) return;
      this._lz[v] = null; this._lzFail = true;
      if (this._view === v) this._renderView();
    });
  }
  /* How long the list really is. Music Assistant's own count is the first guess (it can include items the list
     doesn't return); without mass_queue, or if it's off, a few one-item lookups find the end. */
  async _lzEnd(v, have) {
    const there = async (i) => (await this._lzGet(v, i, 1)).length > 0;
    let lo = have, hi = 0; /* items below lo exist; hi doesn't (0 = not known) */
    if (this._mqEntry) {
      const n = await this._ma('music/' + { playlists: 'playlists', artists: 'artists', albums: 'albums', radio: 'radios' }[v] + '/count', this._libFav[v] ? { favorite_only: true } : {}).catch(() => null);
      if (n > have) {
        const [last, past] = await Promise.all([there(n - 1), there(n)]);
        if (last && !past) return +n;
        if (last) lo = +n + 1; else hi = +n - 1;
      }
    }
    if (!hi) { let step = Math.max(PAGE, lo); while (await there(lo + step - 1)) { lo += step; step *= 2; if (lo > 1e6) throw new Error('no end'); } hi = lo + step - 1; }
    while (lo < hi) { const mid = (lo + hi) >> 1; if (await there(mid)) lo = mid + 1; else hi = mid; }
    return lo;
  }
  async _lzLoad(Z, page) {
    if (Z.asked.has(page) || (Z.fail[page] || 0) > 2) return;
    Z.asked.add(page);
    try {
      const got = await this._lzGet(Z.v, page * PAGE, PAGE);
      got.forEach((it, i) => { Z.items[page * PAGE + i] = it; });
      /* The list got shorter since it was opened. */
      if (Z.known && got.length < PAGE && page * PAGE + got.length < Z.total) Z.total = Math.max(1, page * PAGE + got.length);
    } catch (e) { Z.asked.delete(page); Z.fail[page] = (Z.fail[page] || 0) + 1; }
    if (this._lz[Z.v] === Z && this._view === Z.v) { this._lzSync(); this._lnLabel(); }
  }
  /* What scrolls the list: the card's own page, or on phones the dashboard around it. */
  _lzScroller() {
    for (let n = this._$('.view'); n; n = n.assignedSlot || n.parentElement || (n.getRootNode() && n.getRootNode().host)) {
      if (n === document.documentElement || n === document.body) break;
      const o = getComputedStyle(n).overflowY;
      if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight + 1) return n;
    }
    return document.scrollingElement || document.documentElement;
  }
  _lzView() { const Z = this._lz && this._lz[this._view]; return Z && this._navOn(this._view) && this._$('.lzbox') ? Z : null; }
  _lzMount(v) {
    const Z = this._lzView(), nav = this._$('.lnav'), view = this._$('.view'), mode = this._navMode();
    if (this._lzOff) { this._lzOff(); this._lzOff = null; }
    const on = !!Z && Z.v === v;
    view.classList.toggle('lnl', on && mode === 'letters'); view.classList.toggle('lns', on && mode === 'slider');
    if (!on) { nav.hidden = true; this._$('.lnbub').classList.remove('show'); if (v !== 'artist' && v !== 'album') this._lzLast = null; return; }
    Z.els = new Map(); Z.rh = 0;
    if (nav.dataset.m !== mode) {
      nav.dataset.m = mode; nav.className = 'lnav ' + mode;
      nav.innerHTML = mode === 'letters' ? NAV_LETTERS.map((c) => `<i>${c}</i>`).join('') : '<b class="lnh"></b>';
    }
    /* Coming back from an artist or album page (or redrawing the same list): stay where you were. */
    const keep = this._lzLast === v ? Z.at || 0 : 0;
    this._lzLast = v;
    this._lzScr = view; this._lzKey = '';
    this._lzSync();
    if (keep) this._lzGo(keep); else Z.at = 0;
    this._lnShow();
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { if (this._lz[v] === Z) { Z.rh = 0; this._lzSync(); } });
  }
  /* On a dashboard that lets the card grow with its contents, the list would be as tall as the whole library and the
     menu would scroll away. Give it one screen instead, so it scrolls inside the card (not on phones). */
  _lzFit(z) {
    const view = this._$('.view'), r = view.getBoundingClientRect(), m = this._$('.mini').getBoundingClientRect().height;
    const y = Math.max(0, r.top - document.documentElement.getBoundingClientRect().top), room = (window.innerHeight - y - (m ? m + 14 * z : 0)) / z - 48;
    view.style.setProperty('--lzmin', Math.round(room >= 360 ? room : Math.max(360, (window.innerHeight * 0.7) / z)) + 'px');
  }
  /* What scrolls can only be told once the list has its full height; look again when a size changes. */
  _lzWatch() {
    const s = this._lzScroller(); if (s === this._lzScr) return;
    if (this._lzOff) { this._lzOff(); this._lzOff = null; }
    this._lzScr = s;
    if (s !== this._$('.view') && s !== document.scrollingElement) { const f = () => this._lzScroll(); s.addEventListener('scroll', f, { passive: true }); this._lzOff = () => s.removeEventListener('scroll', f); }
  }
  /* The bottom of the dashboard's own header (0 when it's hidden, e.g. in kiosk mode). */
  _hdrBottom() {
    try {
      const h = document.querySelector('home-assistant').shadowRoot.querySelector('home-assistant-main').shadowRoot.querySelector('ha-panel-lovelace').shadowRoot.querySelector('hui-root').shadowRoot.querySelector('.header');
      return getComputedStyle(h).display === 'none' ? 0 : Math.max(0, h.getBoundingClientRect().bottom);
    } catch (e) { return 56; }
  }
  /* Sizes in the card's own pixels (z = page zoom or the editor's shrunken preview). */
  _lzGeo(Z) {
    const box = this._$('.lzbox'), g = this._$('.lzg'), view = this._$('.view'), br = box.getBoundingClientRect(), w = box.offsetWidth;
    if (!w || !br.width) return null;
    const z = br.width / w;
    if (!Z.rh || Z.w !== w) {
      const keep = Z.rh ? Z.at || 0 : null;
      const t = document.createElement('template');
      t.innerHTML = this._lzTile(Z, null); const probe = t.content.firstElementChild;
      g.style.gridAutoRows = 'auto'; g.prepend(probe);
      const cs = getComputedStyle(g); Z.gap = parseFloat(cs.rowGap) || 0; Z.cols = Math.max(1, cs.gridTemplateColumns.split(' ').length);
      Z.els.forEach((x) => { x.el.style.display = 'none'; });
      Z.rh = Math.ceil(probe.offsetHeight) + Z.gap;
      Z.els.forEach((x) => { x.el.style.display = ''; });
      probe.remove(); g.style.gridAutoRows = (Z.rh - Z.gap) + 'px';
      const was = Z.w; Z.w = w;
      if (was && was !== w && keep) this._lzKeep = keep;
    }
    const rows = Math.ceil(Z.total / Z.cols), height = Math.max(0, rows * Z.rh - Z.gap);
    if (Z.h !== height || box.style.height !== height + 'px') { Z.h = height; box.style.height = height + 'px'; }
    const key = [w, height, window.innerHeight, z, Math.round(this._$('.mini').offsetHeight)].join();
    if (this._lzKey !== key) { this._lzKey = key; this._lzFit(z); this._lzWatch(); }
    const win = this._lzScr !== view && this._lzScr === document.scrollingElement;
    let top = 0, bot = window.innerHeight;
    if (!win) { const r = this._lzScr.getBoundingClientRect(); top = Math.max(0, r.top); bot = Math.min(bot, r.bottom); }
    else top = this._hdrBottom() + 8;
    /* On phones the menu stays at the top of the screen: the list starts below it. */
    const rail = this._$('.rail'), rs = getComputedStyle(rail);
    if (rs.position === 'sticky') top = (win ? 0 : top) + ((parseFloat(rs.top) || 0) + rail.offsetHeight + 8) * z;
    let vis = bot;
    if (this._lzScr !== view) { const m = this._$('.mini').getBoundingClientRect(); if (m.height && m.top > top && m.top < bot) vis = m.top - 8; }
    const y = (top - box.getBoundingClientRect().top) / z;
    return { box, g, z, y, top, bot, vis, rows, max: Math.max(0, height - (vis - top) / z) };
  }
  _lzTile(Z, it) {
    const two = Z.v === 'albums' || Z.v === 'podcasts';
    if (it) {
      const h = Z.v === 'podcasts' ? this._ptile(it, true) : this._tile(it, Z.v);
      /* Every tile in a list is the same height: albums without an artist keep the empty line. */
      return two && !h.includes('class="tsub"') ? h.replace(/<\/button>$/, '<span class="tsub">&nbsp;</span></button>') : h;
    }
    return `<div class="tile lzph"><span class="img ${Z.v === 'artists' ? 'round' : ''}"></span><span class="tname">&nbsp;</span>${two ? '<span class="tsub">&nbsp;</span>' : ''}</div>`;
  }
  /* Draw the rows in view (and a couple around them), keeping the tiles that stay. */
  _lzSync() {
    if (!this._built) return;
    const Z = this._lzView(); if (!Z) return;
    const G = this._lzGeo(Z); if (!G) return;
    if (this._lzKeep) { const k = this._lzKeep; this._lzKeep = 0; this._lzGo(k); return; }
    const last = Math.max(0, G.rows - 1), row = (y) => Math.min(last, Math.max(0, Math.floor(y / Z.rh)));
    const r0 = Math.max(0, row(G.y) - 2), r1 = Math.min(last, row(G.y + (G.bot - G.top) / G.z) + 2);
    const a = r0 * Z.cols, b = Math.min(Z.total, (r1 + 1) * Z.cols);
    Z.at = Math.max(0, G.y / Z.rh) * Z.cols; Z.a = a; Z.b = b;
    Z.els.forEach((x, i) => { if (i < a || i >= b) { x.el.remove(); Z.els.delete(i); } });
    let next = G.g.firstElementChild;
    const t = document.createElement('template');
    for (let i = a; i < b; i++) {
      const it = Z.items[i], x = Z.els.get(i);
      if (x && x.it === it) { next = x.el.nextElementSibling; continue; }
      t.innerHTML = this._lzTile(Z, it); const el = t.content.firstElementChild;
      if (x) { x.el.replaceWith(el); next = el.nextElementSibling; } else G.g.insertBefore(el, next);
      Z.els.set(i, { el, it });
    }
    G.g.style.transform = 'translateY(' + r0 * Z.rh + 'px)';
    /* Load what's missing here, a moment later, so sweeping past a section doesn't fetch it. */
    if (!Z.t) Z.t = setTimeout(() => { Z.t = 0; if (this._lz[Z.v] === Z && this._view === Z.v) for (let p = Math.floor(Z.a / PAGE); p <= Math.floor(Math.max(Z.a, Z.b - 1) / PAGE); p++) this._lzLoad(Z, p); }, 110);
    this._lnPlace(Z, G);
  }
  _lzScroll() {
    if (!this._built || this._lzRaf || !this._lzView()) return;
    this._lzRaf = requestAnimationFrame(() => { this._lzRaf = 0; if (!this._lzView()) return; this._lzSync(); this._lnShow(); });
  }
  _lzTo(y) {
    const Z = this._lzView(), G = Z && this._lzGeo(Z); if (!G) return;
    /* Browsers differ in how page zoom counts here: check where it landed and correct. */
    const want = Math.min(G.max, Math.max(0, y)); let at = G.y, k = 1;
    for (let n = 0; n < 4 && Math.abs(want - at) > 1; n++) {
      const s0 = this._lzScr.scrollTop; this._lzScr.scrollTop = s0 + (want - at) * k;
      const now = this._lzGeo(Z).y, ds = this._lzScr.scrollTop - s0;
      if (Math.abs(ds) < 0.5 || Math.abs(now - at) < 0.5) break;
      k = ds / (now - at); at = now;
    }
    this._lzSync();
  }
  /* i: position in the list (a fraction keeps a row partly scrolled). */
  _lzGo(i) { const Z = this._lzView(); if (Z && Z.rh) this._lzTo((Math.floor(i / Z.cols) + (i % Z.cols) / Z.cols) * Z.rh); }
  /* On phones, opening a page from far down a list would leave you at the bottom of it: go to its top. */
  _pageTop() {
    this._$('.view').scrollTop = 0;
    const s = this._lzScroller(), r = this.getBoundingClientRect();
    if (s !== this._$('.view') && r.top < 0) s.scrollTop += r.top - this._hdrBottom() - 8;
  }

  /* The letter around position i: from what's loaded, or a small lookup. The middle one of a few neighbours counts,
     so a single item filed under an unexpected name can't mislead it. */
  async _lnRank(Z, i, fetch) {
    const a = Math.max(0, Math.min(i - 2, Z.total - 5)), idx = [0, 1, 2, 3, 4].map((k) => a + k).filter((k) => k < Z.total);
    if (fetch && idx.some((k) => !Z.items[k])) (await this._lzGet(Z.v, a, 5)).forEach((it, k) => { Z.items[a + k] = it; });
    const r = idx.map((k) => Z.items[k] && navRank(Z.items[k].name)).filter((x) => x != null).sort((x, y) => x - y);
    return r.length ? r[Math.floor((r.length - 1) / 2)] : null;
  }
  /* Where a letter starts: a halving search, about 12 small lookups for 5,000 items (fewer once parts are loaded). */
  async _lnFind(Z, want) {
    if (want === 0) return 0;
    Z.start = Z.start || {};
    if (Z.start[want] != null) return Z.start[want];
    const total = Z.total;
    let lo = 0, hi = total;
    while (lo < hi) {
      let mid = (lo + hi) >> 1, r = await this._lnRank(Z, mid, true), m = mid;
      while (r == null && m + 5 < hi) { m += 5; r = await this._lnRank(Z, m, true); }
      if (r != null && r < want) lo = m + 1; else hi = mid;
    }
    /* The neighbours blur the edge by a couple of places: look at the items right there. */
    const a = Math.max(0, lo - 6), n = Math.min(12, total - a);
    if (n > 0 && Array.from({ length: n }, (_, k) => a + k).some((k) => !Z.items[k])) (await this._lzGet(Z.v, a, n)).forEach((it, k) => { Z.items[a + k] = it; });
    let at = Math.min(lo, total - 1);
    for (let k = a; k < a + n; k++) {
      const r = [0, 1, 2].map((d) => Z.items[k + d] && navRank(Z.items[k + d].name)).filter((x) => x != null);
      if (r.length && navRank((Z.items[k] || {}).name) >= want && navRank((Z.items[k] || {}).name) != null && r.every((x) => x >= want)) { at = k; break; }
    }
    if (total === Z.total) Z.start[want] = at;
    return at;
  }

  /* ---- the slider / letters themselves ---- */
  _lnPlace(Z, G) {
    const nav = this._$('.lnav'), mode = this._navMode(), vr = this._$('.view').getBoundingClientRect();
    const br = G.box.getBoundingClientRect(), phone = this._lzScr !== this._$('.view');
    let h = this._lnH;
    /* Never move or resize it under the finger. */
    if (!this._lnDrag) {
      const top = Math.max(G.top, phone ? br.top : vr.top), bot = Math.min(G.vis, phone ? br.bottom : vr.bottom); h = (bot - top) / G.z;
      const hide = !Z.known || Z.total < NAV_MIN || h < 150 || G.max < 1;
      nav.hidden = hide; if (hide) return;
      const w = mode === 'letters' ? 30 : 44;
      nav.style.top = top / G.z + 'px'; nav.style.height = h + 'px'; nav.style.left = (vr.right / G.z - w) + 'px'; nav.style.width = w + 'px';
      this._lnH = h;
    }
    const f = G.max ? Math.min(1, Math.max(0, G.y / G.max)) : 0;
    if (mode === 'slider') {
      if (!this._lnDrag) this._lnF = f;
      nav.firstElementChild.style.transform = 'translateY(' + this._lnF * (h - 56) + 'px)';
      nav.setAttribute('aria-valuenow', Math.round(this._lnF * 100));
    } else {
      const slot = h / 27; nav.classList.toggle('tight', slot < 12.5); nav.style.fontSize = Math.min(14, Math.max(9, slot * (slot < 12.5 ? 1.2 : 0.78))) + 'px';
      if (!this._lnDrag) {
        /* The last item of the top row: right after a jump the row can still start with the letter before. */
        const hold = this._lnHold && Math.abs(this._lnHold.y - G.y) < 4 ? this._lnHold.c : null, i = Math.min(Z.total - 1, (Math.round(G.y / Z.rh) + 1) * Z.cols - 1);
        const r = hold != null ? hold : Z.items[Math.max(0, i)] ? navRank(Z.items[Math.max(0, i)].name) : null;
        if (r != null) this._lnMark(r);
      }
    }
  }
  _lnMark(r) {
    const nav = this._$('.lnav'); this._lnCur = r;
    [...nav.children].forEach((x, i) => x.classList.toggle('on', i === r));
    nav.setAttribute('aria-valuenow', Math.round((r / 26) * 100)); nav.setAttribute('aria-valuetext', NAV_LETTERS[r]);
  }
  /* The slider shows while the list moves and fades a moment after. */
  _lnShow() {
    const nav = this._$('.lnav'); nav.classList.add('show'); clearTimeout(this._lnT);
    if (!this._lnDrag) this._lnT = setTimeout(() => nav.classList.remove('show'), 1800);
  }
  _lnBub(txt, y) {
    const b = this._$('.lnbub'), nav = this._$('.lnav'), h = this._lnH || 0;
    b.textContent = txt; b.classList.add('show');
    b.style.left = parseFloat(nav.style.left) - 84 + 'px';
    b.style.top = parseFloat(nav.style.top) + Math.min(h - 76, Math.max(0, y - 38)) + 'px';
  }
  /* The letter box while the slider is held ("…" until that part of the list is in). */
  _lnLabel() {
    const Z = this._lzView(); if (!Z || !this._lnDrag || this._navMode() !== 'slider') return;
    const i = Math.round(this._lnF * (Z.total - 1));
    this._lnRank(Z, i).then((r) => {
      if (!this._lnDrag) return;
      this._lnBub(r == null ? '…' : NAV_LETTERS[r], this._lnF * (this._lnH - 56) + 28);
      if (r != null) this._$('.lnav').setAttribute('aria-valuetext', NAV_LETTERS[r]);
      if (r == null && !this._lnAsk) { this._lnAsk = true; this._lnRank(Z, i, true).catch(() => null).then((x) => { this._lnAsk = false; if (x != null || Math.round(this._lnF * (Z.total - 1)) !== i) this._lnLabel(); }); }
    });
  }
  _lnSlide(f) {
    const Z = this._lzView(), G = Z && this._lzGeo(Z); if (!G) return;
    this._lnF = Math.min(1, Math.max(0, f)); this._lzTo(this._lnF * G.max); this._lnLabel();
  }
  /* A row's letters start wherever the letter does; the row that holds its first item goes to the top. */
  async _lnJump(c) {
    const Z = this._lzView(); if (!Z) return;
    const seq = this._lnSeq = (this._lnSeq || 0) + 1;
    try {
      const i = await this._lnFind(Z, c);
      if (seq !== this._lnSeq || this._lzView() !== Z) return;
      this._lzGo(Math.floor(i / Z.cols) * Z.cols);
      const G = this._lzGeo(Z); this._lnHold = { y: G ? G.y : 0, c };
      this._lnMark(c);
    } catch (e) { this._toast(T_('Couldn’t jump there, try again'), true); }
  }
  _lnDown(e) {
    if (e.button) return;
    const nav = this._$('.lnav'), letters = this._navMode() === 'letters', r = nav.getBoundingClientRect();
    const z = r.height / (nav.offsetHeight || r.height) || 1, y = (ev) => (ev.clientY - r.top) / z, h = this._lnH;
    let grab = 28;
    if (!letters) { const hr = nav.firstElementChild.getBoundingClientRect(); if (e.clientY >= hr.top && e.clientY <= hr.bottom) grab = (e.clientY - hr.top) / z; }
    e.preventDefault();
    this._lnDrag = true; nav.classList.add('held'); this._lnShow();
    if (e.pointerType !== 'mouse' && navigator.vibrate) try { navigator.vibrate(12); } catch (x) { /* not allowed */ }
    let last = null, t = 0;
    const move = (ev) => {
      this._lastTouch = Date.now();
      if (!letters) { this._lnSlide((y(ev) - grab) / (h - 56)); return; }
      const c = Math.min(26, Math.max(0, Math.floor((y(ev) / h) * 27)));
      if (c === last) return;
      last = c; this._lnMark(c); this._lnBub(NAV_LETTERS[c], ((c + 0.5) / 27) * h);
      clearTimeout(t); t = setTimeout(() => this._lnJump(c), 90);
    };
    const mv = (ev) => { if (ev.pointerId === e.pointerId) { ev.preventDefault(); move(ev); } };
    const up = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      this._lnDrag = false; this._lnEnd = Date.now(); nav.classList.remove('held'); this._$('.lnbub').classList.remove('show');
      this._lzSync(); this._lnShow();
    };
    window.addEventListener('pointermove', mv, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    move(e);
  }
  _lnKey(e) {
    const d = { ArrowUp: -1, ArrowDown: 1, PageUp: -4, PageDown: 4, Home: -99, End: 99 }[e.key];
    if (!d) return;
    e.preventDefault(); e.stopPropagation(); this._lastTouch = Date.now(); this._lnShow();
    if (this._navMode() !== 'letters') { this._lnSlide(this._lnF + d * 0.04); return; }
    const c = Math.min(26, Math.max(0, (this._lnCur || 0) + d));
    this._lnMark(c); clearTimeout(this._lnKT); this._lnKT = setTimeout(() => this._lnJump(c), 180);
  }

  /* Clear Up next one song at a time, last first. mass_queue's clear_queue_from_here stops at the first song
     Music Assistant won't remove (the one already lined up next) and leaves the rest; this skips that one. */
  async _clearQueue() {
    if (this._collecting()) { const P = this._player; this._queue = []; this._renderTray(); await this._colDo(P, (qid) => this._colSet(P, qid, [])); return; }
    const ent = this._queueEnt || this._player;
    for (let round = 0; round < 10; round++) {
      const ids = this._queue.map((x) => x.queue_item_id).filter(Boolean).reverse();
      let removed = 0;
      for (const id of ids) {
        try { await this._svc('mass_queue', 'remove_queue_item', { entity: ent, queue_item_id: id }); removed++; } catch (e) { /* lined up next or gone: leave it */ }
      }
      await this._loadQueue();
      if (!removed || this._queue.length <= 1) break;
    }
    this._renderTray();
  }

  /* Does mass_queue's list still match the queue? The song playing must be in it, followed by the one Music Assistant plays next. */
  _qStale(list, q) {
    const id = (x) => (x && x.queue_item_id) || '', cur = id(q.current_item), next = id(q.next_item);
    if (!cur) return false;
    const i = list.findIndex((x) => x.queue_item_id === cur);
    return i < 0 || (!!next && id(list[i + 1]) !== next);
  }
  /* A tap on a song in Up next. If the list changed in the meantime, read it again and play the same song from the new one. */
  async _qPlay(P, id) {
    const play = (x) => this._svc('mass_queue', 'play_queue_item', { entity: this._queueEnt || P, queue_item_id: x });
    const it = this._queue.find((x) => x.queue_item_id === id);
    await this._prep(P);
    try { return await play(id); } catch (e) {
      if (P !== this._player || !it) throw e;
      await this._loadQueue(true);
      const now = P === this._player && this._queue.find((x) => x.queue_item_id !== id && x.media_content_id && x.media_content_id === it.media_content_id);
      if (!now) throw e;
      return play(now.queue_item_id);
    }
  }
  async _loadQueue(fresh) {
    const P = this._player;
    if (!this._mqEntry || !this._player) { this._queue = []; this._colP = null; this._renderTray(); return; }
    const s = this._st(this._player);
    if (this._mayCollect(this._player)) { await this._loadCollected(this._player); return; }
    this._colP = null;
    if (!s || (!['playing', 'paused'].includes(s.state) && !this._isPausedHere(this._player))) { this._queue = []; this._renderTray(); return; }
    try {
      const get = async (ent) => {
        const r = await this._svc('mass_queue', 'get_queue_items', { entity: ent, limit_before: 1, limit_after: 100 }, null, true);
        if (r && Array.isArray(r[ent])) return r[ent];
        /* Answer keyed under another name: use the one list it holds. */
        const lists = r ? Object.values(r).filter(Array.isArray) : [];
        if (lists.length) console.warn('MA Easy Player: queue for', ent, 'came back as', Object.keys(r));
        return lists.length === 1 ? lists[0] : [];
      };
      this._queueEnt = this._player;
      let list = await get(this._player);
      /* The music may be running on a queue owned by another player (e.g. a group this speaker is in).
         Music Assistant names it in active_queue: look up that player and read its queue instead. */
      const aq = s.attributes.active_queue;
      if (!list.length && aq) {
        const H = this._hass.states, mine = H[this._player];
        const owner = Object.keys(H).filter((e) => e !== this._player && e.startsWith('media_player.') && H[e].attributes.active_queue === aq && H[e].attributes.mass_player_type)
          .sort((x, y) => (H[y].attributes.mass_player_type === 'group') - (H[x].attributes.mass_player_type === 'group'))[0];
        if (owner && mine) { list = await get(owner); if (list.length) this._queueEnt = owner; if (list.length) console.info('MA Easy Player: showing the queue of', owner, 'for', this._player); }
      }
      const cur = s.attributes.media_content_id;
      const idx = list.findIndex((it) => it.media_content_id === cur);
      let up = idx >= 0 ? list.slice(idx + 1) : list;
      /* mass_queue only reads a queue again when its number of songs changes. After a reorder, a shuffle or the same playlist
         started again it still answers with the old list, whose songs Music Assistant no longer knows. Compare, and read it directly if so. */
      let q = null;
      if (aq) { try { q = await this._ma('player_queues/get', { queue_id: aq }); } catch (e) { /* keep mass_queue's list */ } }
      if (q) {
        this._loadQState(aq, q);
        if (fresh || this._qStale(list, q)) { try { up = await this._rawQueue(aq, q); } catch (e) { console.warn('MA Easy Player: could not read the queue from Music Assistant directly.', e); } }
      }
      if (P !== this._player) return;
      this._queue = up;
      this._queueErr = null;
    } catch (e) {
      /* mass_queue can reject a whole queue over one odd field (seen with Tidal: "expected bool at 'favorite'").
         Fall back to Music Assistant's own queue commands, which pass the data through as-is. */
      console.warn('MA Easy Player: get_queue_items failed for', this._player, '- reading the queue from Music Assistant directly.', e);
      try {
        this._queue = await this._rawQueue(s.attributes.active_queue);
        this._queueErr = null;
      } catch (e2) {
        /* Show why instead of a silent "empty" tray, so problems can be reported. */
        this._queue = []; this._queueErr = (e && (e.message || e.code)) || String(e);
        console.warn('MA Easy Player: could not load the queue for', this._player, e2);
      }
    }
    this._renderTray();
  }

  /* Upcoming songs straight from Music Assistant (player_queues/get + player_queues/items), in the same shape as mass_queue's list. */
  /* ---------------- collecting songs while nothing plays ---------------- */
  /* With nothing playing, "Add to queue" and "Play next" collect songs in Up next without starting them. Music Assistant
     keeps the list, so it shows on every screen. A queue left over from earlier isn't a collection: the first song replaces it. */
  _mayCollect(p) {
    const s = this._st(p);
    return !!s && !!this._mqEntry && !['playing', 'paused', 'buffering', 'unavailable', 'unknown'].includes(s.state) && !this._isPausedHere(p) && !!this._colQid(p);
  }
  _colQid(p) { const s = this._st(p); return (s && s.attributes.active_queue) || (this._entToPid && this._entToPid[p]) || ''; }
  _collecting() { return !!this._colP && this._colP === this._player && this._queue.length > 0 && this._mayCollect(this._player); }
  /* The songs collected on a queue. A queue that was stopped partway gives the songs left in it instead (rest). */
  async _collected(qid) {
    const q = await this._ma('player_queues/get', { queue_id: qid });
    if (!q || q.state !== 'idle') return { busy: !!q };
    if (q.ended) return {};
    const at = q.current_index || 0;
    const items = (await this._ma('player_queues/items', { queue_id: qid, limit: 500, offset: at })) || [];
    const own = items.filter((it) => !it.added_by_autoplay);
    if (!at && !(q.elapsed_time > 0) && !(items[0] && items[0].streamdetails)) return { items: own.map((it) => this._qItem(it)) };
    /* Stopped partway: worth asking about only when songs follow the one it stopped at. */
    const rest = own.filter((it) => it.media_item && it.media_item.uri && it.media_item.media_type === 'track');
    return rest.length > 1 ? { rest: rest.map((it) => it.media_item.uri) } : {};
  }
  async _loadCollected(p) {
    let l = [];
    try { l = (await this._collected(this._colQid(p))).items || []; } catch (e) { /* nothing to show */ }
    if (p !== this._player || !this._mayCollect(p)) return;
    this._queue = l; this._queueErr = null; this._queueEnt = p; this._colP = p;
    this._renderTray();
  }
  /* One change at a time: a quick second tap must see the song the first one added. */
  _colDo(p, fn) {
    const run = () => fn(this._colQid(p));
    this._colChain = (this._colChain || Promise.resolve()).then(run, run);
    return this._colChain.finally(() => { if (p === this._player) return this._loadQueue(); });
  }
  _colAdd(p, uris) { return this._svc('music_assistant', 'play_media', { media_id: uris, media_type: 'track', enqueue: 'add' }, { entity_id: p }); }
  /* Music Assistant won't move or remove the first song of a stopped queue, so the list is written anew. */
  async _colSet(p, qid, uris) {
    await this._ma('player_queues/clear', { queue_id: qid });
    if (uris.length) await this._colAdd(p, uris);
  }
  /* Songs from a song list, or a whole album, playlist, artist or station from the long-press menu. */
  _collect(p, uri, name, first, type = 'track') {
    return this._colDo(p, async (qid) => {
      const add = (how) => this._playUri(uri, type, how, { entity_id: p });
      const c = await this._collected(qid);
      if (c.busy) { await add(first ? 'next' : 'add'); return; }
      let had = (c.items || []).map((it) => it.media_content_id);
      if (had.length && !first) { await add('add'); return; }
      if (c.rest) {
        const a = await this._askChoice(T_('{0} songs are left from last time.', c.rest.length), [['new', T_('Start fresh')], ['keep', first ? T_('Add before them') : T_('Add after them'), 'green']]);
        if (!a) return false;
        if (a === 'keep') had = c.rest;
      }
      await this._colSet(p, qid, first ? [] : had);
      try { await add('add'); }
      finally { if (first && had.length) await this._colAdd(p, had); } /* the songs that were there stay, whatever happens */
    }).then((x) => { if (x !== false) this._toast(T_('Added {0} to Up next', name)); }).catch((e) => this._problem(e, type));
  }
  _qItem(it) {
    const m = it.media_item || {};
    const artists = (m.artists || []).map((x) => x && x.name).filter(Boolean).join(', ');
    return { queue_item_id: it.queue_item_id, media_title: m.name || it.name || '', media_artist: artists,
      media_image: this._imgOf(it) || this._imgOf(m), media_content_id: m.uri || '' };
  }
  async _rawQueue(qid, known) {
    if (!qid) throw new Error('no active queue for this speaker');
    const q = known || await this._ma('player_queues/get', { queue_id: qid });
    if (!q) throw new Error('queue ' + qid + ' not found');
    const start = (q.current_index == null ? -1 : q.current_index) + 1;
    const items = (await this._ma('player_queues/items', { queue_id: qid, limit: 100, offset: start })) || [];
    return items.map((it) => this._qItem(it));
  }

  async _runSearch() {
    const S = this._search, q = S.q.trim();
    if (!q) { S.results = null; S.busy = false; this._refreshResults(); return; }
    S.busy = true; this._refreshResults();
    const my = ++this._searchSeq;
    const lim = Math.max(1, Math.min(200, +this._config.search_limit || 12));
    const data = { config_entry_id: this._maEntry, name: q, limit: lim };
    if (S.type !== 'all' && S.type !== 'podcast') data.media_type = [S.type];
    const wantPods = (S.type === 'all' || S.type === 'podcast') && this._mqEntry && this._menuOn('podcasts');
    let r = {}, failed = null;
    await Promise.all([
      S.type === 'podcast' ? null : this._svc('music_assistant', 'search', data, null, true).then((x) => { r = Object.assign(r, x || {}); }).catch((e) => { failed = e; }),
      wantPods ? this._ma('music/search', { search_query: q, media_types: ['podcast'], limit: lim }).then((x) => { r.podcasts = (x && x.podcasts) || []; }).catch(() => {}) : null,
    ]);
    if (my !== this._searchSeq) return;
    /* Your own library first in each row, then the streaming services' matches. */
    const lib = (x) => /^library:\/\//.test((x && x.uri) || '') || (x && x.provider === 'library') ? 0 : 1;
    ['tracks', 'artists', 'albums', 'playlists', 'radio', 'podcasts'].forEach((k) => { if (Array.isArray(r[k])) r[k] = r[k].map((x, i) => [x, i]).sort((a, b) => lib(a[0]) - lib(b[0]) || a[1] - b[1]).map((x) => x[0]); });
    S.results = r;
    if (failed && !Object.values(r).some((v) => Array.isArray(v) && v.length)) this._toast(T_('Search didn’t work: {0}', (failed && failed.message) || failed), true);
    S.busy = false; this._refreshResults();
    /* Nothing from your own library (a typo, or a different spelling)? Add close matches from it on top. */
    const any = Object.keys(r).some((k) => Array.isArray(r[k]) && r[k].some((x) => !lib(x)));
    if (!any && S.type !== 'track' && S.type !== 'podcast') {
      const near = await this._fuzzy(q, S.type === 'all' ? 'all' : S.type);
      if (my !== this._searchSeq) return;
      const shown = new Set(Object.values(r).filter(Array.isArray).flat().map((x) => x && x.uri));
      const fresh = near.filter((x) => !shown.has(x.uri));
      if (fresh.length) { S.results = Object.assign({}, r, { near: fresh }); this._refreshResults(); }
    }
    /* Remember a search that found something once typing has paused. */
    clearTimeout(this._recentT);
    if (Object.values(S.results).some((v) => Array.isArray(v) && v.length)) this._recentT = setTimeout(() => { if (S.q.trim() === q) this._remember(q); }, 2000);
  }
  _refreshResults() {
    if (this._view !== 'search') return;
    const el = this.shadowRoot.querySelector('.results'); if (!el) return;
    const S = this._search;
    el.innerHTML = this._htmlResultsArea();
  }

  /* Instant mix: sonically similar songs from your own library (mix_provider, Plex by default), replacing everything after the current song.
     If mix_provider doesn't have the song, it falls back to the service the song is playing from. */
  /* Music Assistant API call through mass_queue.send_command. mass_queue 1.0.0 returns { result } (older: { response })
     and fails with "expected a dictionary, but got NoneType" when MA answers nothing (sleep timer off, set commands);
     the command still ran, so that counts as an empty answer. */
  /* Seek the way Music Assistant's own app does (player_queues/seek on the speaker's queue): Home Assistant's
     media_seek goes through MA's player command, which some speakers (e.g. a FutureProof Satellite1) ignore. */
  async _seek(P, pos) {
    const s = this._st(P), q = s && s.attributes.active_queue;
    pos = Math.max(0, Math.round(pos));
    if (q && this._mqEntry) { try { await this._ma('player_queues/seek', { queue_id: q, position: pos }); return; } catch (e) { /* fall back to Home Assistant */ } }
    return this._svc('media_player', 'media_seek', { seek_position: pos }, { entity_id: P });
  }
  async _ma(command, data) {
    if (this._maUser() && MA_AS_USER.test(command)) data = Object.assign({}, data, { user: this._maUser() });
    let r;
    try { r = await this._svc('mass_queue', 'send_command', { config_entry_id: this._mqEntry, command, data }, null, true); }
    catch (e) { if (/expected a dictionary/i.test((e && e.message) || '')) return null; throw e; }
    if (!r) return null;
    return r.result !== undefined ? r.result : r.response;
  }

  /* Play a library item. If Music Assistant can't find the library copy (seen with some YouTube Music
     playlists), retry straight from the streaming service it came from. */
  async _playUri(uri, type, enqueue, tgt) {
    const play = (id) => this._svc('music_assistant', 'play_media', { media_id: id, media_type: type, enqueue }, tgt);
    try { return await play(uri); } catch (e) {
      const m = /^library:\/\/(\w+)\/(.+)$/.exec(uri || '');
      if (!m || !this._mqEntry || !/could not be found/i.test((e && e.message) || '')) throw e;
      let maps = [];
      try { const it = await this._ma('music/' + m[1] + 's/get', { item_id: m[2], provider_instance_id_or_domain: 'library' }); maps = ((it && it.provider_mappings) || []).filter((x) => x.available !== false); } catch (_) { throw e; }
      for (const x of maps) { try { return await play(x.provider_instance + '://' + m[1] + '/' + x.item_id); } catch (_) { /* try the next source */ } }
      throw e;
    }
  }

  async _libraryMapping(id, title, artist) {
    const want = this._config.mix_provider || 'plex';
    const m = /^([^:]+):\/\/track\/(.+)$/.exec(id || '');
    if (m && m[1].startsWith(want)) return { prov: m[1], item: m[2] };
    const fromTrack = (t) => { const pm = ((t && t.provider_mappings) || []).find((p) => p.provider_domain === want && p.available !== false); return pm ? { prov: pm.provider_instance, item: pm.item_id } : null; };
    if (m) { try { const hit = fromTrack(await this._ma('music/tracks/get', { item_id: m[2], provider_instance_id_or_domain: m[1] })); if (hit) return hit; } catch (e) { /* try search */ } }
    if (!title) return null;
    try {
      const r = await this._svc('music_assistant', 'search', { config_entry_id: this._maEntry, name: title, artist: artist || undefined, media_type: ['track'], limit: 5, library_only: true }, null, true);
      for (const t of (r && r.tracks) || []) {
        const tm = /^([^:]+):\/\/track\/(.+)$/.exec(t.uri || '');
        if (!tm) continue;
        if (tm[1].startsWith(want)) return { prov: tm[1], item: tm[2] };
        const hit = fromTrack(await this._ma('music/tracks/get', { item_id: tm[2], provider_instance_id_or_domain: tm[1] }));
        if (hit) return hit;
      }
    } catch (e) { /* no match */ }
    return null;
  }

  async _instantMix() {
    const P = this._player, st = this._st(P);
    if (!P || !st || !st.attributes.media_content_id) { this._toast(T_('Play a song first'), true); return; }
    if (!this._mqEntry) { this._toast(T_('Instant mix needs the Music Assistant Queue Actions integration'), true); return; }
    const a = st.attributes;
    this._toast(T_('Building an instant mix from {0}…', a.media_title || T_('this song')));
    try {
      /* 1) The mix_provider's copy of this song (Plex by default: best results, your own library).
         2) If that provider doesn't have it, the service the song is playing from (Tidal, Spotify, …),
            then any other service Music Assistant knows the song on — like MA's own "endless" mix. */
      const tries = [], add = (prov, item) => { if (prov && item && !tries.some((t) => t.prov === prov && t.item === item)) tries.push({ prov, item }); };
      const map = await this._libraryMapping(a.media_content_id, a.media_title, a.media_artist);
      if (map) add(map.prov, map.item);
      const um = /^([^:]+):\/\/track\/(.+)$/.exec(a.media_content_id || '');
      if (um) {
        if (um[1] !== 'library') add(um[1], um[2]);
        try {
          const t = await this._ma('music/tracks/get', { item_id: um[2], provider_instance_id_or_domain: um[1] });
          ((t && t.provider_mappings) || []).filter((pm) => pm.available !== false).forEach((pm) => add(pm.provider_instance, pm.item_id));
        } catch (e) { /* not known to MA */ }
      }
      if (!tries.length) { this._toast(T_('Couldn’t find this song in Music Assistant, so no mix'), true); return; }
      let sim = [], from = null;
      for (const t of tries) {
        try { sim = (await this._ma('music/tracks/similar_tracks', { item_id: t.item, provider_instance_id_or_domain: t.prov, limit: 75 })) || []; } catch (e) { sim = []; }
        if (sim.length) { from = t; break; }
      }
      const fromLib = !!(from && map && from.prov === map.prov && from.item === map.item);
      const seen = new Set([(String(a.media_title) + '|' + String(a.media_artist || '').split(/[,&]/)[0]).toLowerCase().trim()]);
      const uris = [];
      for (const t of sim) {
        const key = (t.name + '|' + ((t.artists && t.artists[0] && t.artists[0].name) || '')).toLowerCase().trim();
        if (seen.has(key) || !t.uri) continue;
        seen.add(key); uris.push(t.uri);
        if (uris.length >= (this._config.mix_size || 50)) break;
      }
      if (!uris.length) { this._toast(T_('No similar songs found for this song'), true); return; }
      await this._svc('music_assistant', 'play_media', { media_id: uris, media_type: 'track', enqueue: 'replace_next' }, { entity_id: P });
      /* Remember where the mix started (the seed song) so Save can include songs already played. */
      this._mixFrom = { player: P, title: a.media_title || T_('Instant mix'), uri: a.media_content_id };
      lsSet('maep.mix.' + P, this._mixFrom);
      this._toast(fromLib ? T_('Instant mix: {0} songs from your library', uris.length) : T_('Instant mix: {0} songs from {1}', uris.length, from.prov.split('--')[0]));
      setTimeout(() => this._loadQueue(), 1500);
    } catch (e) { this._toast(T_('Instant mix failed: {0}', (e && e.message) || e), true); }
  }

  /* ---------------- Sound (equalizer) ----------------
     equalizer (default true): a Sound button next to the mute icon opens a small panel with Music Assistant's
     tone controls (bass / mid / treble) and a few presets. Settings are saved in Music Assistant per speaker
     (config/players/dsp/get + save through mass_queue), so every screen and the MA app see the same sound.
     For a sync group the same settings go to each of its speakers. Other DSP filters set up in MA are kept. */
  _eqShow() { return this._config.equalizer !== false && !!this._mqEntry && !!this._player && !this._config.display_only; }
  _eqTargets(P) {
    const pid = this._entToPid && this._entToPid[P]; if (!pid) return [];
    const mp = this._maPlayers && this._maPlayers[pid];
    if (this._isGroupEnt(P) || (mp && mp.type === 'group')) {
      const mem = (this._maBase && this._maBase[pid]) || (mp && ((mp.static_group_members && mp.static_group_members.length && mp.static_group_members) || mp.group_members)) || [];
      if (mem.length) return mem.slice();
    }
    return [pid];
  }
  _eqPidName(pid) {
    const e = this._pidToEnt && this._pidToEnt[pid];
    if (e && this._st(e)) return this._name(e);
    const mp = this._maPlayers && this._maPlayers[pid];
    return (mp && (mp.display_name || mp.name)) || pid;
  }
  static _eqTone(cfg) { return ((cfg && cfg.filters) || []).find((f) => f && f.type === 'tone_control') || null; }
  _eqLit() { const c = (this._eqCache || {})[this._player]; return !!(c && c.cfg && c.cfg.enabled); }
  /* Read the current speaker's sound settings (once a minute at most), so the Sound icon lights up when they're on. */
  _eqPeek(force) {
    const P = this._player; if (!this._eqShow() || !P) return;
    /* Too early: a sync group would be read as the group itself (always "off"), and that answer was kept for a minute. */
    if (!this._playersAt) return;
    this._eqCache = this._eqCache || {}; this._eqBusy = this._eqBusy || {};
    const c = this._eqCache[P];
    if (this._eqBusy[P] || (!force && c && Date.now() - c.at < 60000)) return;
    const t = this._eqTargets(P); if (!t.length) return;
    this._eqBusy[P] = true;
    return this._ma('config/players/dsp/get', { player_id: t[0] }).then((cfg) => { this._eqCache[P] = { cfg: cfg || null, at: Date.now() }; })
      .catch(() => { this._eqCache[P] = { cfg: null, at: Date.now() }; })
      .finally(() => { this._eqBusy[P] = false; this._onHass(); });
  }
  async _eqOpen() {
    const P = this._player; if (!P) return;
    if (!this._mqEntry) { this._toast(T_('Sound settings need the Music Assistant Queue Actions integration'), true); return; }
    if (!this._entToPid || !this._entToPid[P]) await this._refreshReg();
    if (this._isGroupEnt(P) && !(this._maBase && this._maBase[this._entToPid[P]])) await this._loadPlayers();
    const targets = this._eqTargets(P);
    if (!targets.length) { this._toast(T_('Couldn’t find this speaker in Music Assistant'), true); return; }
    let cfg;
    try { cfg = await this._ma('config/players/dsp/get', { player_id: targets[0] }); } catch (e) { this._toast(T_('Couldn’t read the sound settings: {0}', (e && e.message) || e), true); return; }
    const tone = MAEasyPlayerCard._eqTone(cfg) || {};
    const clamp = (v) => Math.max(-12, Math.min(12, Math.round(Number(v) || 0)));
    const st = { on: !!(cfg && cfg.enabled), bass: clamp(tone.bass_level), mid: clamp(tone.mid_level), treble: clamp(tone.treble_level) };
    const others = ((cfg && cfg.filters) || []).filter((f) => f && f.type !== 'tone_control' && f.enabled !== false).length;
    const mp = this._maPlayers && this._maPlayers[this._entToPid[P]];
    const odd = (this._isGroupEnt(P) || (mp && mp.type === 'group')) && targets.length === 1 && targets[0] === this._entToPid[P];
    const PRE = [['Flat', 0, 0, 0], ['Bass boost', 6, 0, 1], ['Vocals', -2, 4, 2], ['Bright', 0, 0, 5]].map(([n, ...v]) => [T_(n), ...v]);
    const who = targets.length > 1 ? targets.map((x) => this._eqPidName(x)).join(' + ') : this._name(P);
    const root = this.shadowRoot, old = root.querySelector('.ask'); if (old) old._gone ? old._gone() : old.remove();
    const box = document.createElement('div'); box.className = 'ask eqask';
    const db = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + ' dB';
    const draw = () => {
      const pre = PRE.findIndex(([, b, m, t]) => st.on && st.bass === b && st.mid === m && st.treble === t);
      box.innerHTML = `<div class="askcard eqcard" role="dialog" aria-label="${T_('Sound')}">
        <div class="eqhead"><div class="eqttl"><span class="askq">${T_('Sound')}</span><span class="eqwho">${esc(who)}</span></div>
          <button type="button" class="eqtgl ${st.on ? 'on' : ''}" data-x="toggle" role="switch" aria-checked="${st.on}" aria-label="${st.on ? T_('Equalizer on') : T_('Equalizer off')}"><span>${st.on ? T_('On') : T_('Off')}</span><i></i></button></div>
        ${odd ? '<span class="askhint">' + T_('Music Assistant can’t change the sound of this kind of group. Pick one of its speakers instead.') + '</span>' : ''}
        <div class="row wrap eqpre">${PRE.map(([n], i) => `<button type="button" class="pill sm ${pre === i ? 'sel' : ''}" data-x="pre" data-i="${i}">${esc(n)}</button>`).join('')}</div>
        <div class="eqsl ${st.on ? '' : 'off'}">${[['bass', T_('Bass')], ['mid', T_('Mid')], ['treble', T_('Treble')]].map(([k, l]) => `
          <label class="eqrow"><span class="eqlbl">${l}</span><input type="range" min="-12" max="12" step="1" value="${st[k]}" data-k="${k}" aria-label="${l}"><span class="eqval">${db(st[k])}</span></label>`).join('')}</div>
        <span class="askhint eqnote">${targets.length > 1 ? T_('Applies to every speaker in this group.') + ' ' : ''}${T_('Saved in Music Assistant, so every screen uses it. Music may restart for a second after a change.')}${others ? ' ' + T_('Other sound settings set up in Music Assistant ({0}) are kept.', others) : ''}</span>
        <div class="row askbtns"><button type="button" class="pill sm" data-x="pre" data-i="0">${T_('Reset')}</button><button type="button" class="pill sm green" data-x="close">${T_('Done')}</button></div></div>`;
      box.querySelectorAll('input[type=range]').forEach((inp) => {
        inp.addEventListener('input', () => { st[inp.dataset.k] = +inp.value; inp.parentNode.querySelector('.eqval').textContent = db(+inp.value); });
        inp.addEventListener('change', () => { st[inp.dataset.k] = +inp.value; st.on = true; save(); draw(); });
      });
    };
    let timer = null, saving = Promise.resolve();
    const save = () => {
      clearTimeout(timer);
      timer = setTimeout(() => { saving = saving.then(() => this._eqWrite(targets, Object.assign({}, st))).catch(() => {}); }, 700);
    };
    const close = () => { clearTimeout(timer); if (timer) saving = saving.then(() => this._eqWrite(targets, Object.assign({}, st))).catch(() => {}); timer = null; box.remove(); };
    box.addEventListener('click', (e) => {
      e.stopPropagation();
      const b = e.target.closest('[data-x]');
      if (!b) { if (e.target === box) close(); return; }
      const x = b.dataset.x;
      if (x === 'close') close();
      else if (x === 'toggle') { st.on = !st.on; save(); draw(); }
      else if (x === 'pre') { const p = PRE[+b.dataset.i]; st.bass = p[1]; st.mid = p[2]; st.treble = p[3]; st.on = +b.dataset.i !== 0 || st.on; save(); draw(); }
    });
    draw();
    root.appendChild(box);
  }
  /* Save to each speaker, keeping any other filters it has. Skips speakers that already match. */
  async _eqWrite(targets, st) {
    let ok = 0, err = null;
    for (const pid of targets) {
      try {
        const cfg = Object.assign({ enabled: false, filters: [], input_gain: 0, output_gain: 0 }, (await this._ma('config/players/dsp/get', { player_id: pid })) || {});
        const filters = (cfg.filters || []).slice();
        let i = filters.findIndex((f) => f && f.type === 'tone_control');
        const was = i >= 0 ? filters[i] : null;
        if (was && cfg.enabled === st.on && was.enabled !== false && was.bass_level === st.bass && was.mid_level === st.mid && was.treble_level === st.treble) { ok++; continue; }
        if (!was && !st.on && !cfg.enabled) { ok++; continue; }
        const tone = Object.assign({}, was || {}, { type: 'tone_control', enabled: true, bass_level: st.bass, mid_level: st.mid, treble_level: st.treble });
        if (i >= 0) filters[i] = tone; else filters.push(tone);
        const out = Object.assign({}, cfg, { enabled: st.on, filters });
        delete out.preset_id;
        await this._ma('config/players/dsp/save', { player_id: pid, config: out });
        ok++;
      } catch (e) { err = e; }
    }
    this._eqCache = this._eqCache || {};
    this._eqCache[this._player] = { cfg: { enabled: st.on }, at: Date.now() };
    this._onHass();
    if (err) this._toast(T_(targets.length > 1 ? 'Couldn’t save the sound on every speaker: {0}' : 'Couldn’t save the sound: {0}', (err && err.message) || err), true);
    return ok;
  }

  /* In-card name box. The browser's prompt() can leave a tablet's on-screen keyboard up afterwards;
     this one blurs its input and removes itself, so the keyboard closes. Resolves to the trimmed name, or '' if cancelled. */
  _askName(label, def, hint) {
    return new Promise((resolve) => {
      const root = this.shadowRoot, old = root.querySelector('.ask'); if (old) old._gone ? old._gone() : old.remove();
      const box = document.createElement('div'); box.className = 'ask';
      box.innerHTML = `<form class="askcard"><label class="sec" for="maep-ask">${esc(label)}</label>${hint ? `<span class="askhint">${esc(hint)}</span>` : ''}
        <input id="maep-ask" type="text" autocomplete="off" enterkeyhint="done" value="${esc(def || '')}">
        <div class="row askbtns"><button type="button" class="pill sm" data-x="cancel">${T_('Cancel')}</button><button type="submit" class="pill sm green">${T_('Save')}</button></div></form>`;
      const inp = box.querySelector('input');
      let fin = false;
      const done = (v) => { if (fin) return; fin = true; inp.blur(); box.remove(); resolve(v); };
      box.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); done(inp.value.trim()); });
      box.querySelector('[data-x="cancel"]').addEventListener('click', () => done(''));
      box.addEventListener('click', (e) => { e.stopPropagation(); if (e.target === box) done(''); });
      root.appendChild(box);
      setTimeout(() => { inp.focus(); inp.select(); }, 60);
    });
  }

  /* In-card multiple-choice box: resolves to the picked value, or '' for Cancel / a tap outside. */
  _askChoice(label, opts, hint, noCancel, pic) {
    return new Promise((resolve) => {
      const root = this.shadowRoot, old = root.querySelector('.ask'); if (old) old._gone ? old._gone() : old.remove();
      const box = document.createElement('div'); box.className = 'ask';
      box.innerHTML = `<div class="askcard">${pic ? `<div class="askitem">${pic}<div><span class="askq">${esc(label)}</span>${hint ? `<span class="askhint">${esc(hint)}</span>` : ''}</div></div>` : `<span class="askq">${esc(label)}</span>${hint ? `<span class="askhint">${esc(hint)}</span>` : ''}`}
        <div class="row wrap askbtns">${noCancel || (opts.length === 1 && opts[0][0] === '') ? '' : '<button type="button" class="pill sm" data-x="">' + T_('Cancel') + '</button>'}${opts.map(([v, l, c]) => `<button type="button" class="pill sm ${c || ''}" data-x="${esc(v)}">${esc(l)}</button>`).join('')}</div></div>`;
      let fin = false;
      const done = (v) => { if (fin) return; fin = true; box.remove(); resolve(v); };
      box._gone = () => done(''); /* another dialog took its place */
      box.addEventListener('click', (e) => {
        e.stopPropagation();
        /* Lifting the finger after a long press must not pick something in the menu it opened, or close it. */
        if (this._suppressClick) { this._suppressClick = false; return; }
        const b = e.target.closest('[data-x]'); if (b) done(b.dataset.x); else if (e.target === box) done('');
      });
      root.appendChild(box);
    });
  }

  /* ---------------- Up next settings (Smart fades, Autoplay) ---------------- */
  _qsShow() { return this._config.queue_settings !== false && !!this._mqEntry && !this._config.display_only && !!this._qState; }
  async _loadQState(qid, known) {
    if (!qid || !this._mqEntry || this._config.queue_settings === false) return;
    try {
      const q = known || await this._ma('player_queues/get', { queue_id: qid });
      if (!q) return;
      this._qQid = qid;
      const st = { crossfade: !!q.crossfade_enabled, autoplay: !!(q.autoplay_enabled || q.dont_stop_the_music_enabled) };
      const had = this._qState;
      this._qState = st;
      if (!had || had.crossfade !== st.crossfade || had.autoplay !== st.autoplay) this._renderTray();
    } catch (e) { /* switches stay hidden */ }
  }
  _qSet(k) {
    const P = this._player; if (!P || !this._qState) return;
    const on = !this._qState[k];
    this._qState = Object.assign({}, this._qState, { [k]: on }); this._renderTray();
    /* Music Assistant's own commands: mass_queue's set_autoplay sends the wrong setting name (seen 12/2026). */
    const qid = this._qQid || (this._st(P) && this._st(P).attributes.active_queue);
    this._do(this._ma('player_queues/' + k, { queue_id: qid, [k + '_enabled']: on })
      .catch((err) => { this._qState = Object.assign({}, this._qState, { [k]: !on }); this._renderTray(); throw err; }),
    T_(k === 'crossfade' ? (on ? 'Smart fades on' : 'Smart fades off') : (on ? 'Autoplay on' : 'Autoplay off')));
  }

  /* ---------------- favorites ---------------- */
  /* favorites (default true): a heart on Now Playing and a Favorites filter on the library pages. */
  _favShow() { return this._config.favorites !== false && !!this._mqEntry && !this._config.display_only; }
  /* Look an item up once (favorite or not, has a transcript or not). */
  async _itemPeek(uri) {
    if (!uri || !this._mqEntry || this._item[uri]) return;
    this._item[uri] = { busy: true };
    let r = null;
    try { r = await this._ma('music/item_by_uri', { uri }); } catch (e) { /* not a Music Assistant item */ }
    const md = (r && r.metadata) || {};
    this._item[uri] = { fav: r && typeof r.favorite === 'boolean' ? r.favorite : (r ? false : null), tr: !!(md.has_transcript || md.transcript || (md.transcript_cues && md.transcript_cues.length)), type: r && r.media_type, img: r && r.media_type === 'radio' ? this._imgOf(r) : '', imgId: r && r.media_type === 'radio' ? this._imgIdOf(r) : '', name: r && r.media_type === 'radio' ? r.name : '' };
    if (r && this._view === 'now') { this._sig = null; this._onHass(); }
  }
  async _favToggle() {
    const s = this._st(this._player), m = s && this._nowMeta(s), uri = m && (m.uri || s.attributes.media_content_id);
    const it = uri && this._item[uri]; if (!it || typeof it.fav !== 'boolean') return;
    const on = !it.fav, type = it.type || (/:\/\/(\w+)\//.exec(uri) || [])[1] || 'track';
    it.fav = on; this._sig = null; this._onHass();
    try {
      /* Music Assistant 2.11 has one command for both; older versions add by address and remove by library id. */
      try { await this._ma('music/favorites/set_item', { item: uri, favorite: on ? true : null }); }
      catch (e) {
        if (on) await this._ma('music/favorites/add_item', { item: uri });
        else {
          const r = await this._ma('music/item_by_uri', { uri });
          const id = r && r.provider === 'library' ? r.item_id : String(uri).split('/').pop();
          await this._ma('music/favorites/remove_item', { media_type: type, library_item_id: String(id) });
        }
      }
      Object.keys(this._libFav).forEach((v) => { if (this._libFav[v]) this._lib[v] = null; });
      this._toast(on ? T_('Added to favorites') : T_('Removed from favorites'));
    } catch (e) { it.fav = !on; this._sig = null; this._onHass(); this._toast(T_('Couldn’t change the favorite: {0}', (e && e.message) || e), true); }
  }

  /* ---------------- add to a playlist ---------------- */
  /* add_to_playlist (default true): a plus beside the heart puts the current song into one of your playlists. */
  _plShow() { return this._config.add_to_playlist !== false && !!this._mqEntry && !this._config.display_only; }
  async _plAdd() {
    const s = this._st(this._player), m = s && this._nowMeta(s), uri = m && (m.uri || s.attributes.media_content_id);
    if (!uri) return;
    let list;
    try { list = (await this._ma('music/playlists/library_items', { limit: 500, order_by: 'sort_name' })) || []; }
    catch (e) { this._toast(T_('Couldn’t load playlists'), true); return; }
    /* Only playlists Music Assistant can change, and that take songs. */
    list = list.filter((p) => p.is_editable && !p.is_dynamic && (!p.supported_mediatypes || !p.supported_mediatypes.length || p.supported_mediatypes.includes('track')));
    const pick = await this._askPlaylist(m.title, list);
    if (!pick) return;
    let id = pick, name = (list.find((p) => String(p.item_id) === pick) || {}).name;
    try {
      if (pick === 'new') {
        name = await this._askName(T_('Name this playlist'), ''); if (!name) return;
        const pl = await this._ma('music/playlists/create_playlist', { name });
        id = pl && pl.item_id; if (id == null) throw new Error(T_('Music Assistant didn’t return the new playlist'));
        this._lib.playlists = null;
      }
      /* Music Assistant adds it in the background and skips songs the playlist already has. */
      await this._ma('music/playlists/add_playlist_tracks', { db_playlist_id: String(id), uris: [uri] });
      this._toast(T_('Adding “{0}” to “{1}”', m.title, name));
    } catch (e) { this._toast(T_('Couldn’t add the song: {0}', (e && e.message) || e), true); }
  }
  /* In-card playlist picker: resolves to the playlist's id, 'new', or '' when closed. */
  _askPlaylist(title, list) {
    return new Promise((resolve) => {
      const root = this.shadowRoot, old = root.querySelector('.ask'); if (old) old._gone ? old._gone() : old.remove();
      const box = document.createElement('div'); box.className = 'ask';
      box.innerHTML = `<div class="askcard"><span class="askq">${esc(T_('Add “{0}” to which playlist?', title))}</span>
        <div class="plpick"><button type="button" class="plrow" data-x="new"><span class="qart plnew">${I.plus}</span><b>${T_('New playlist')}</b></button>${list.map((p) => { const img = this._imgOf(p); return `<button type="button" class="plrow" data-x="${esc(p.item_id)}"><span class="qart" style="background:${gradFor(p.name)}">${img ? `<img loading="lazy" ${this._src(img, p.uri)} data-uri="${esc(p.uri || '')}" alt="">` : ''}</span><b>${esc(p.name)}</b></button>`; }).join('')}</div>
        <div class="row askbtns"><button type="button" class="pill sm" data-x="">${T_('Cancel')}</button></div></div>`;
      let fin = false;
      const done = (v) => { if (fin) return; fin = true; box.remove(); resolve(v); };
      box.addEventListener('click', (e) => { e.stopPropagation(); const b = e.target.closest('[data-x]'); if (b) done(b.dataset.x); else if (e.target === box) done(''); });
      root.appendChild(box);
    });
  }

  /* The long-press menu on a tile. */
  async _itemMenu(t) {
    this._menuAt = Date.now();
    const uri = t.dataset.uri, type = t.dataset.t, name = t.dataset.n || '';
    if (!uri) return;
    const song = type === 'track' || type === 'podcast_episode', canFav = type !== 'radio' && !!this._mqEntry;
    let fav = null;
    if (canFav) {
      /* Look up whether it's a favorite, but don't keep the menu waiting more than a moment. */
      const r = await Promise.race([this._ma('music/item_by_uri', { uri }).catch(() => null), new Promise((ok) => setTimeout(() => ok(undefined), 700))]);
      if (r && typeof r.favorite === 'boolean') fav = r.favorite;
    }
    const opts = [['play', T_('Play'), 'green']];
    if (!song && type !== 'radio') opts.push(['shuffle', T_('Shuffle')]);
    opts.push(['next', T_('Play next')], ['add', T_('Add to queue')]);
    /* When a tap plays right away (artist_tap / album_tap / playlist_tap: play), the menu offers the page instead. */
    if (type === 'artist' && this._config.artist_tap === 'play') opts.push(['open', T_('Show their albums')]);
    if ((type === 'album' && !this._albumTapOn()) || (type === 'playlist' && this._config.playlist_tap === 'play')) opts.push(['songs', T_('Show the songs')]);
    if (canFav) opts.push(['fav', fav ? T_('Remove from favorites') : T_('Add to favorites')]);
    /* Cover and artist beside the name, so a title like "×" can't be taken for a close button. */
    const im = t.querySelector('img'), src = im && !im.classList.contains('broken') && im.naturalWidth ? im.currentSrc || im.src : '', sub = t.querySelector('.tsub');
    const kind = { artist: 'Artist', album: 'Album', playlist: 'Playlist', radio: 'Radio', audiobook: 'Audiobook' }[type];
    const hint = [kind ? T_(kind) : '', sub ? sub.textContent.trim() : ''].filter(Boolean).join(' · ');
    const v = await this._askChoice(name, opts, hint, false, `<span class="askpic${type === 'artist' ? ' round' : ''}" style="background:${gradFor(name)}">${src ? `<img src="${esc(src)}" alt="">` : ''}</span>`);
    if (!v) return;
    if (v === 'open') { this._openArtist(uri, name, this._imgUrl(t)); return; }
    if (v === 'songs') { const sb = t.querySelector('.tsub'); this._openAlbum(uri, name, this._imgUrl(t), sb ? sb.textContent : ''); return; }
    if (v === 'fav') { this._favSet(uri, type, !fav); return; }
    const P = this._player;
    if (!P) { this._toast(T_('Choose a speaker first'), true); this._view = 'speakers'; this._renderAll(); return; }
    if (v === 'shuffle') { try { await this._svc('media_player', 'shuffle_set', { shuffle: true }, { entity_id: P }); } catch (e) { /* play anyway */ } }
    const enq = v === 'next' ? 'next' : v === 'add' ? 'add' : null;
    if (enq && this._mayCollect(P)) { this._collect(P, uri, name, enq === 'next', type); return; }
    this._playItem(uri, type, name, enq || undefined);
    if (!enq) { this._view = 'now'; this._renderAll(); setTimeout(() => this._loadQueue(), 2500); }
    else setTimeout(() => this._loadQueue(), 1500);
  }
  /* Mark any item as a favorite in Music Assistant, or not (same commands as the heart on Now Playing). */
  async _favSet(uri, type, on) {
    try {
      try { await this._ma('music/favorites/set_item', { item: uri, favorite: on ? true : null }); }
      catch (e) {
        if (on) await this._ma('music/favorites/add_item', { item: uri });
        else {
          const r = await this._ma('music/item_by_uri', { uri });
          const id = r && r.provider === 'library' ? r.item_id : String(uri).split('/').pop();
          await this._ma('music/favorites/remove_item', { media_type: type, library_item_id: String(id) });
        }
      }
      if (this._item[uri]) this._item[uri].fav = on;
      Object.keys(this._libFav).forEach((k) => { if (this._libFav[k]) this._lib[k] = null; });
      this._toast(on ? T_('Added to favorites') : T_('Removed from favorites'));
    } catch (e) { this._toast(T_('Couldn’t change the favorite: {0}', (e && e.message) || e), true); }
  }

  /* ---------------- speaker power ---------------- */
  /* power_buttons (default true): a power button on the Speakers screen for speakers Music Assistant can switch on and off
     (a power control set in Music Assistant, e.g. a receiver or TV through Home Assistant). */
  _mpOf(e) { const pid = this._entToPid && this._entToPid[e]; return (pid && this._maPlayers && this._maPlayers[pid]) || null; }
  _powerOf(e) {
    if (this._config.power_buttons === false) return null;
    const mp = this._mpOf(e);
    if (!mp || !((mp.power_control && mp.power_control !== 'none') || (mp.supported_features || []).includes('power'))) return null;
    const set = this._pwr[e];
    return set && Date.now() - set.at < 15000 ? set.on : mp.powered !== false;
  }
  _powerSet(e) {
    const mp = this._mpOf(e), cur = this._powerOf(e); if (!mp || cur === null) return;
    const on = !cur;
    this._pwr[e] = { on, at: Date.now() }; this._renderView();
    this._do(this._ma('players/cmd/power', { player_id: mp.player_id, powered: on }).then(() => setTimeout(() => this._loadPlayers().then(() => { if (this._view === 'speakers') this._renderView(); }), 2500)),
      this._name(e) + (on ? ' switched on' : ' switched off'));
  }

  /* ---------------- play problems in plain words ---------------- */
  _problem(e, type) {
    const what = T_('this ' + (WHAT[type] || 'item')), msg = String((e && (e.message || e.code)) || e || '').trim();
    let t;
    if (/could not be found|not found|no longer available|could not find/i.test(msg)) t = what === 'station'
      ? T_('Music Assistant couldn’t find this station. Its source may have changed it: search for it again and add it to your library (a favorite station stays a favorite).')
      : T_('Music Assistant couldn’t find {0}. It may have been removed from its service.', what);
    else if (/provider|service/i.test(msg) && /unavailable|not available|not loaded/i.test(msg)) t = T_('The music service for {0} isn’t available in Music Assistant right now.', what);
    else if (/power|turn(ed)? on|unavailable|not powered/i.test(msg)) t = T_('The speaker didn’t switch on, so Music Assistant couldn’t play {0}. Check the speaker’s power control in Music Assistant (Settings → Players → the speaker), and that the device it uses is available in Home Assistant.', what);
    else t = T_('Music Assistant couldn’t play {0}.', what);
    this._askChoice(T_('Couldn’t play that'), [['', T_('OK'), 'green']], t + (msg ? '\n\n' + T_('Music Assistant said: {0}', msg) : ''));
  }
  _playItem(uri, type, name, enqueue) {
    const P = this._player, tgt = { entity_id: P };
    const direct = () => {
      const pid = this._entToPid && this._entToPid[P];
      if (!pid || !this._mqEntry || !['podcast_episode', 'audiobook', 'podcast'].includes(type)) return Promise.reject(new Error('no fallback'));
      return this._ma('player_queues/play_media', { queue_id: pid, media: [uri], option: enqueue || 'replace' });
    };
    return this._prep(P).then(() => this._playUri(uri, type, enqueue || 'replace', tgt).catch((e) => direct().catch(() => { throw e; })))
      .then(() => { if (name) this._toast(T_(enqueue === 'next' ? '{0} plays next' : enqueue === 'add' ? 'Added {0} to the queue' : 'Playing {0}', name)); })
      .catch((e) => this._problem(e, type));
  }

  /* ---------------- podcasts and audiobooks ---------------- */
  async _podCheck() {
    if (!this._mqEntry || this._config.show_podcasts === false) return;
    const count = async (t) => { try { const n = await this._ma('music/' + t + '/count'); return +n || 0; } catch (e) { return 0; } };
    const [p, b] = await Promise.all([count('podcasts'), count('audiobooks')]);
    this._podCount = p; this._bookCount = b;
    const had = !!this._podHave; this._podHave = p + b > 0;
    if (!p && b) this._pod.tab = 'books';
    if (had !== this._podHave && this._built) this._renderRail();
  }
  /* A show's cover: Music Assistant's, else Apple's (looked up once per name). */
  _podArt(name) {
    if (!name) return '';
    const c = MAEP_POD.get(name);
    if (c) return c.url || '';
    MAEP_POD.set(name, {});
    podItunes(name).then((u) => { MAEP_POD.set(name, { url: u || '' }); if (u && this._view === 'podcasts') this._renderPods(); if (u && this._view === 'now') this._renderView(); }).catch(() => MAEP_POD.set(name, { url: '' }));
    return '';
  }
  async _loadPods(tab, force) {
    const P = this._pod, key = tab === 'books' ? 'books' : 'shows';
    if (!force && P[key] && Date.now() - (P[key + 'At'] || 0) < 600000) return;
    if (!this._mqEntry) { P[key] = []; P[key + 'At'] = Date.now(); this._renderPods(); return; }
    if (tab === 'books') { await this._loadBooks(); return; }
    try { P[key] = ((await this._ma('music/podcasts/library_items', { limit: 500, order_by: 'sort_name' })) || []).filter((x) => x && x.uri); }
    catch (e) { P[key] = []; this._toast(T_('Couldn’t load podcasts'), true); }
    P[key + 'At'] = Date.now();
    this._renderPods();
  }
  /* The audiobooks, and which of them were started, last heard first. Reloaded quietly when the page is opened again. */
  async _loadBooks() {
    const P = this._pod;
    if (P.booksBusy) return; P.booksBusy = true;
    try {
      const [all, going] = await Promise.all([
        this._ma('music/audiobooks/library_items', { limit: 500, order_by: 'sort_name' }),
        this._ma('music/in_progress_items', { limit: 100 }).catch(() => []), /* older Music Assistant: no order, the rest still works */
      ]);
      P.books = (all || []).filter((x) => x && x.uri);
      P.going = (going || []).filter((x) => x && x.media_type === 'audiobook').map((x) => x.uri);
    } catch (e) { if (!P.books) { P.books = []; this._toast(T_('Couldn’t load audiobooks'), true); } }
    P.booksAt = Date.now(); P.booksBusy = false;
    if (this._view === 'podcasts' && P.tab === 'books' && !P.show && !P.book) this._renderPods();
  }
  /* Seconds into a started audiobook; 0 if it wasn't started or is finished. */
  _bookAt(it) {
    const at = (+it.resume_position_ms || 0) / 1000, dur = +it.duration || 0;
    return !it.fully_played && at > 10 && (!dur || at < dur - 15) ? at : 0;
  }
  _booksGoing() {
    const P = this._pod, rank = (x) => { const i = (P.going || []).indexOf(x.uri); return i < 0 ? 1e6 : i; };
    return (P.books || []).filter((x) => this._bookAt(x)).sort((a, b) => rank(a) - rank(b));
  }
  /* Authors and narrators come as plain names or as artists, depending on the source. */
  _people(l) { return (l || []).map((x) => (typeof x === 'string' ? x : x && x.name)).filter(Boolean).join(', '); }
  /* Audiobook page: cover, narrator and length, to go on listening or start over. */
  async _openBook(uri, name) {
    const P = this._pod, B = P.book = (P.books || []).find((x) => x.uri === uri) || { uri, name };
    P.booksTop = this._lzScroller().scrollTop;
    this._renderView(); this._pageTop();
    try {
      const it = await this._ma('music/item_by_uri', { uri });
      if (it && it.uri) Object.assign(B, { metadata: it.metadata || B.metadata, authors: it.authors || B.authors, narrators: it.narrators || B.narrators, publisher: it.publisher || B.publisher, duration: it.duration || B.duration, fully_played: it.fully_played, resume_position_ms: it.resume_position_ms });
    } catch (e) { /* the list already has the main details */ }
    if (this._view === 'podcasts' && P.book === B) this._renderPods();
  }
  _htmlBook(b) {
    const img = this._imgOf(b), dur = +b.duration || 0, at = this._bookAt(b), who = this._people(b.authors), read = this._people(b.narrators);
    const d = b.metadata && b.metadata.release_date, year = d ? new Date(d).getFullYear() : 0;
    const len = [dur ? T_('Length: {0}', lenLabel(dur)) : '', b.fully_played ? T_('Played') : ''].filter(Boolean).join(' · ');
    const src = [b.publisher, year || ''].filter(Boolean).join(' · ');
    const btn = (a, icon, label, cls) => `<button class="pill ${cls}" data-a="${a}" data-uri="${esc(b.uri)}" data-n="${esc(b.name)}">${icon}<span>${label}</span></button>`;
    return `<div class="libhead"><button class="pill sm" data-a="bookback">${I.back}<span>${T_('Audiobooks')}</span></button></div>
      <section class="pshow book">
        <span class="pimg" style="background:${gradFor(b.name)}">${I.book}${img ? `<img ${this._src(img, b.uri)} data-uri="${esc(b.uri)}" alt="">` : ''}</span>
        <div class="ptxt"><h3>${esc(b.name)}</h3>${who ? `<span class="bauth">${esc(who)}</span>` : ''}
          ${read ? `<span class="muted">${esc(T_('Read by {0}', read))}</span>` : ''}${len ? `<span class="muted">${esc(len)}</span>` : ''}${src ? `<span class="muted sm">${esc(src)}</span>` : ''}
          ${at && dur ? `<div class="bprog"><span class="eprog"><i style="width:${Math.min(100, Math.round((at / dur) * 100))}%"></i></span><small>${esc(T_('{0} left', lenLabel(dur - at)))}</small></div>` : ''}
          <div class="row wrap">${btn('bookplay', I.play, at ? T_('Continue listening') : T_('Play audiobook'), 'green')}${at ? btn('bookover', I.restart, T_('Start from the beginning'), '') : ''}</div></div>
      </section>`;
  }
  /* Music Assistant picks up a book where it was left by itself; starting over has to be asked for. */
  async _bookOver(uri, name) {
    const P = this._player, b = this._pod.book || {}, at = this._bookAt(b);
    if (!await this._askChoice(T_('Start from the beginning?'), [['over', T_('Start from the beginning'), 'green']], T_('You’re {0} into this audiobook. Music Assistant won’t remember that spot any more.', lenLabel(at)))) return;
    this._pod.booksAt = 0;
    this._view = 'now'; this._renderAll(); setTimeout(() => this._loadQueue(), 2500);
    try {
      if (!(this._entToPid && this._entToPid[P])) await this._loadPlayers();
      const d = { queue_id: this._entToPid[P], media: [uri], option: 'replace' };
      await this._prep(P);
      try { await this._ma('player_queues/play_media', Object.assign({ start_position: 0 }, d)); }
      catch (e) { await this._ma('player_queues/play_media', Object.assign({ start_from_beginning: true }, d)); } /* before start_position existed */
      this._toast(T_('Playing {0}', name));
    } catch (e) { this._problem(e, 'audiobook'); }
  }
  async _openShow(id, prov, name) {
    const P = this._pod;
    const show = ((P.shows || []).concat((this._search.results && this._search.results.podcasts) || [])).find((x) => String(x.item_id) === String(id) && (x.provider || 'library') === prov) || { item_id: id, provider: prov, name };
    P.show = show; P.epN = 60;
    if (this._view !== 'podcasts') { this._view = 'podcasts'; this._renderAll(); } else this._renderView();
    this._$('.view').scrollTop = 0;
    const key = prov + '/' + id;
    P.eps = P.eps || {};
    const c = P.eps[key];
    if (c && Date.now() - c.at < 600000) return;
    try {
      const list = (await this._ma('music/podcasts/podcast_episodes', { item_id: String(id), provider_instance_id_or_domain: prov })) || [];
      const eps = list.filter((x) => x && x.uri).map((x) => ({
        uri: x.uri, name: x.name || '', date: (x.metadata && x.metadata.release_date) || '', dur: +x.duration || 0, pos: +x.position || 0,
        resume: (+x.resume_position_ms || 0) / 1000, played: !!x.fully_played, img: this._imgOf(x),
      }));
      eps.sort((a, b) => String(b.date).localeCompare(String(a.date)) || b.pos - a.pos);
      P.eps[key] = { at: Date.now(), list: eps };
    } catch (e) { P.eps[key] = { at: Date.now(), list: [], err: (e && e.message) || String(e) }; }
    if (this._view === 'podcasts' && P.show === show) this._renderPods();
  }
  _renderPods() {
    if (this._view !== 'podcasts') return;
    const el = this._$('.view'), top = el.scrollTop;
    el.innerHTML = this._htmlPodcasts(); this._lzMount('podcasts'); el.scrollTop = top; this._lzSync();
  }
  /* left: show how much is left instead of the author. */
  _ptile(it, book, left) {
    const img = this._imgOf(it) || (book ? '' : this._podArt(it.name)), dur = +it.duration || 0, res = book ? this._bookAt(it) : 0;
    const pct = dur && res ? Math.min(100, Math.round((res / dur) * 100)) : 0;
    const sub = (left && dur && res && T_('{0} left', lenLabel(dur - res))) || (book && this._people(it.authors)) || it.publisher || '';
    const data = book ? `data-a="playitem" data-uri="${esc(it.uri)}" data-t="audiobook" data-n="${esc(it.name)}"` : `data-a="podopen" data-id="${esc(it.item_id)}" data-p="${esc(it.provider || 'library')}" data-n="${esc(it.name)}"`;
    return `<button class="tile" ${data}>
      <span class="img" style="background:${gradFor(it.name)}">${img ? `<img loading="lazy" ${book ? this._src(img, it.uri) : `src="${esc(img)}" data-pod="${esc(it.name)}"`} alt="">` : `<span class="ticon">${book ? I.book : I.podcast}</span>`}${book ? `<span class="tplay" data-a="tileplay" role="button" aria-label="${esc(T_('Play {0}', it.name))}">${I.play}</span>` : ''}${pct ? `<span class="tprog"><i style="width:${pct}%"></i></span>` : ''}</span>
      <span class="tname">${esc(it.name)}</span>${sub ? `<span class="tsub">${esc(sub)}</span>` : ''}</button>`;
  }
  _htmlPodcasts() {
    const P = this._pod;
    if (P.show) {
      const sh = P.show, key = (sh.provider || 'library') + '/' + sh.item_id, c = (P.eps || {})[key];
      const img = this._imgOf(sh) || this._podArt(sh.name);
      const eps = c ? c.list : null, n = P.epN || 60;
      const latest = eps && eps[0];
      const rows = !eps ? '<div class="loading">' + T_('Loading episodes…') + '</div>'
        : c.err ? `<p class="muted">${esc(T_('Couldn’t load the episodes: {0}', c.err))}</p>`
        : !eps.length ? '<p class="muted">' + T_('No episodes yet.') + '</p>'
        : `<div class="eps">${eps.slice(0, n).map((x) => {
            const left = x.dur && x.resume && !x.played ? Math.max(0, x.dur - x.resume) : 0;
            const pct = left ? Math.min(100, Math.round((x.resume / x.dur) * 100)) : 0;
            const meta = [ageLabel(x.date), x.played ? T_('Played') : left ? T_('{0} left', lenLabel(left)) : lenLabel(x.dur)].filter(Boolean).join(' · ');
            return `<button class="erow ${x.played ? 'played' : ''}" data-a="epplay" data-uri="${esc(x.uri)}" data-n="${esc(x.name)}">
              <span class="eplay">${x.played ? I.check : I.play}</span>
              <span class="qtxt"><b>${esc(x.name)}</b><small>${esc(meta)}</small>${pct ? `<span class="eprog"><i style="width:${pct}%"></i></span>` : ''}</span></button>`;
          }).join('')}</div>${eps.length > n ? `<div class="morewrap"><button class="pill" data-a="epmore">${T_('Show more episodes ({0} more)', eps.length - n)}</button></div>` : ''}`;
      return `<div class="libhead"><button class="pill sm" data-a="podback">${I.back}<span>${T_('Podcasts')}</span></button></div>
        <section class="pshow">
          <span class="pimg" style="background:${gradFor(sh.name)}">${img ? `<img src="${esc(img)}" alt="" data-pod="${esc(sh.name)}">` : I.podcast}</span>
          <div class="ptxt"><h3>${esc(sh.name)}</h3>${sh.publisher && sh.publisher.toLowerCase() !== String(sh.name).toLowerCase() ? `<span class="muted">${esc(sh.publisher)}</span>` : ''}
            ${latest ? `<div class="row wrap"><button class="pill green" data-a="epplay" data-uri="${esc(latest.uri)}" data-n="${esc(latest.name)}">${I.play}<span>${T_('Play the latest episode')}</span></button></div>` : ''}</div>
        </section>
        <span class="sec">${T_('Episodes · newest first · tap to play')}</span>${rows}`;
    }
    if (P.book) return this._htmlBook(P.book);
    const tab = P.tab === 'books' && this._bookCount ? 'books' : 'podcasts';
    const items = tab === 'books' ? P.books : P.shows;
    if (!items || (tab === 'books' && Date.now() - (P.booksAt || 0) > 60000)) this._loadPods(tab, true);
    const tabs = this._bookCount && this._podCount !== 0
      ? `<div class="row"><button class="pill sm ${tab === 'podcasts' ? 'sel' : ''}" data-a="podtab" data-s="podcasts">${I.podcast}<span>${T_('Podcasts')}</span></button><button class="pill sm ${tab === 'books' ? 'sel' : ''}" data-a="podtab" data-s="books">${I.book}<span>${T_('Audiobooks')}</span></button></div>` : '';
    const head = `<div class="libhead"><span class="sec">${tab === 'books' ? T_('Your audiobooks · tap one to open it') : T_('Your podcasts · tap a show for its episodes')}</span><div class="row wrap">${tabs}${this._rowsBtn()}</div></div>`;
    if (!items) return head + '<div class="loading">' + T_('Loading…') + '</div>';
    if (!items.length) return head + `<p class="muted">${tab === 'books' ? T_('No audiobooks in Music Assistant yet.') : T_('No podcasts yet. Add shows in Music Assistant, or find them with Search.')}</p>`;
    const lz = tab === 'books' && this._navOn('podcasts'); if (lz) this._lzBooks(items);
    const gc = this._rowsOn() ? 'grid asrows' : 'grid';  /* the fork: podcasts as a list too, not only audiobooks */
    const grid = lz ? `<div class="lzbox"><div class="${gc} lzg"></div></div>` : `<div class="${gc}">${items.map((it) => this._ptile(it, tab === 'books')).join('')}</div>`;
    if (tab !== 'books') return head + grid;
    const going = this._booksGoing().slice(0, 6);
    return head + (going.length ? `<h3 class="sec">${T_('Continue listening')}</h3><div class="grid">${going.map((it) => this._ptile(it, true, true)).join('')}</div><h3 class="sec">${T_('All audiobooks')}</h3>` : '') +
      grid;
  }
  _playEp(uri, name) {
    const P = this._player;
    if (!P) { this._toast(T_('Choose a speaker first'), true); this._view = 'speakers'; this._renderAll(); return; }
    this._playEpResume(P, uri, name);
    this._view = 'now'; this._renderAll(); setTimeout(() => this._loadQueue(), 2500);
  }
  /* Pick up where the episode was left (in any Music Assistant app): play_media starts at 0, so read the
     episode's resume position first and seek there once the speaker is playing it. */
  async _playEpResume(P, uri, name) {
    let at = 0;
    if (this._mqEntry) {
      try {
        const it = await this._ma('music/item_by_uri', { uri });
        const res = (+(it && it.resume_position_ms) || 0) / 1000, dur = +(it && it.duration) || 0;
        if (it && !it.fully_played && res > 10 && (!dur || res < dur - 15)) at = Math.floor(res);
      } catch (e) { /* start from the beginning */ }
    }
    const before = String(((this._st(P) || {}).attributes || {}).media_content_id || '');
    await this._playItem(uri, 'podcast_episode', name);
    if (!at) return;
    const id = String(uri).split('/').pop();
    for (let i = 0; i < 30; i++) {
      await new Promise((r) => setTimeout(r, 500));
      const st = this._st(P), a = (st && st.attributes) || {};
      const cid = String(a.media_content_id || '');
      if (st && st.state === 'playing' && (cid.endsWith('/' + id) || (cid !== before && this._kindOf(st) === 'episode'))) {
        try { await this._seek(P, at); this._toast(T_('Continuing at {0}', fmt(at))); } catch (e) { /* leave it at the start */ }
        return;
      }
    }
  }

  /* ---------------- transcripts (podcast episodes) ---------------- */
  /* transcripts (default true): a Transcript button in place of Lyrics for episodes that publish one; it follows the episode like lyrics. */
  _htmlTranscript(uri) {
    const key = 'tr|' + uri, L = this._lyrCache[key];
    const wrap = (inner, cls) => `<div class="lyrbox tr ${cls || ''}" data-k="${esc(key)}">${inner}</div>`;
    if (!L) { this._loadTranscript(uri); return wrap('<p class="lyrmsg">' + T_('Finding the transcript…') + '</p>'); }
    if (L.lines) return wrap(`<div class="lyrin">${L.lines.map((x, i) => `<p class="ll" data-a="lseek" data-t="${x.t}" data-i="${i}">${x.who ? `<span class="who">${esc(x.who)}</span>` : ''}${esc(x.text)}</p>`).join('')}</div>`);
    if (L.plain) return wrap(`<div class="lyrin">${L.plain.map((t) => `<p class="ll">${esc(t) || '&nbsp;'}</p>`).join('')}</div>`, 'plain');
    return wrap('<p class="lyrmsg">' + (L.error ? T_('Couldn’t load the transcript') : T_('No transcript for this episode')) + '</p>');
  }
  async _loadTranscript(uri) {
    const key = 'tr|' + uri;
    if (this._lyrBusy === key) return;
    this._lyrBusy = key;
    let res = { none: true };
    const m = /^([^:]+):\/\/podcast_episode\/(.+)$/.exec(uri || '');
    if (m) {
      try {
        const r = await this._ma('music/podcasts/podcast_episode_transcript', { item_id: m[2], provider_instance_id_or_domain: m[1] });
        const cues = Array.isArray(r) ? r[1] : r && (r.cues || r.transcript_cues);
        const text = Array.isArray(r) ? r[0] : r && (r.text || r.transcript);
        if (Array.isArray(cues) && cues.length) {
          let last = null;
          const lines = cues.map((c) => {
            const who = c && c.speaker && c.speaker !== 'null' ? String(c.speaker) : '';
            const t = String((c && c.text) || '').trim(); if (!t) return null;
            const out = { t: +c.start || 0, text: t, who: who && who !== last ? who : '' };
            if (who) last = who;
            return out;
          }).filter(Boolean);
          if (lines.length) res = { lines };
        }
        if (!res.lines && text && text !== 'null') res = { plain: String(text).split(/\r?\n/) };
      } catch (e) { res = { error: true }; }
    }
    this._lyrCache[key] = res;
    if (this._lyrBusy === key) this._lyrBusy = null;
    const box = this.shadowRoot.querySelector('.art.lyr');
    if (box && this._view === 'now') { box.innerHTML = this._htmlTranscript(uri); this._lyrIdx = -2; this._tickLyrics(true); }
  }

  /* ---------------- search helpers ---------------- */
  _recent() { return lsGet('maep.recent', []); }
  _remember(q) {
    q = String(q || '').trim(); if (q.length < 2) return;
    lsSet('maep.recent', [q].concat(this._recent().filter((x) => x.toLowerCase() !== q.toLowerCase())).slice(0, 8));
  }
  /* Library names for "did you mean" (loaded once, kept 30 minutes). */
  async _libIndex() {
    if (this._fz && Date.now() - this._fz.at < 1800000) return this._fz.list;
    if (this._fzBusy) return this._fzBusy;
    this._fzBusy = (async () => {
      const list = [];
      await Promise.all(['artist', 'album', 'playlist', 'radio'].map(async (t) => {
        try {
          const r = await this._svc('music_assistant', 'get_library', { config_entry_id: this._maEntry, media_type: t, limit: 1000, order_by: 'sort_name' }, null, true);
          ((r && r.items) || []).forEach((it) => {
            const extra = t === 'album' && it.artists && it.artists[0] ? it.artists[0].name : '';
            const words = fzWords(it.name + ' ' + extra);
            list.push({ it, t, words, joined: words.join(' ') });
          });
        } catch (e) { /* skip that kind */ }
      }));
      this._fz = { at: Date.now(), list }; this._fzBusy = null;
      return list;
    })();
    return this._fzBusy;
  }
  async _fuzzy(q, type) {
    const qw = fzWords(q); if (!qw.length) return [];
    const list = await this._libIndex(), phrase = qw.join(' ');
    return list.filter((x) => type === 'all' || x.t === type).map((x) => ({ x, sc: fzScore(qw, phrase, x.words, x.joined) }))
      .filter((h) => h.sc > 0).sort((a, b) => b.sc - a.sc).slice(0, 8).map((h) => h.x.it);
  }

  /* ---------------- sleep timer ---------------- */
  /* Music Assistant's own sleep timer: the speaker stops by itself, even with no screen open. */
  _sleepShow() { return this._config.sleep_timer !== false && !!this._mqEntry && !!this._player && !this._config.display_only; }
  _sleepPid(P) { return this._entToPid && this._entToPid[P]; }
  /* Minutes left on the current speaker's timer (0 = none). */
  _sleepLeft() {
    const pid = this._sleepPid(this._player); if (!pid) return 0;
    const at = (this._sleepAt || {})[pid];
    const left = at ? at * 1000 - Date.now() : 0;
    return left > 0 ? Math.max(1, Math.ceil(left / 60000)) : 0;
  }
  /* Ask Music Assistant when the timer ends (once a minute at most, or right away with force). */
  async _sleepPeek(force) {
    const P = this._player; if (!this._sleepShow()) return;
    if (force && (!this._entToPid || !this._entToPid[P])) await this._refreshReg();
    const pid = this._sleepPid(P); if (!pid) return;
    this._sleepAt = this._sleepAt || {}; this._sleepChk = this._sleepChk || {};
    if (!force && Date.now() - (this._sleepChk[pid] || 0) < 60000) return;
    this._sleepChk[pid] = Date.now();
    try { const r = await this._ma('players/sleep_timer/get', { player_id: pid }); this._sleepAt[pid] = typeof r === 'number' ? r : null; } catch (e) { /* keep what we had */ }
    this._onHass();
  }
  async _sleepOpen() {
    const P = this._player; if (!P) return;
    if (!this._mqEntry) { this._toast(T_('The sleep timer needs the Music Assistant Queue Actions integration'), true); return; }
    await this._sleepPeek(true);
    const pid = this._sleepPid(P);
    if (!pid) { this._toast(T_('Couldn’t find this speaker in Music Assistant'), true); return; }
    const left = this._sleepLeft();
    const opts = [15, 30, 45, 60, 90].map((m) => [String(m), T_('{0} min', m), 'cyan']);
    if (left) opts.unshift(['off', T_('Turn off'), 'red']);
    const v = await this._askChoice(T_('Sleep timer') + ' · ' + this._name(P), opts, left ? T_('Music stops in {0} min. Pick a new time to change it.', left) : T_('Music stops by itself after the time you pick, even with no screen open.'));
    if (!v) return;
    this._sleepAt = this._sleepAt || {};
    if (v === 'off') {
      this._sleepAt[pid] = null; this._onHass();
      this._do(this._ma('players/sleep_timer/clear', { player_id: pid }), T_('Sleep timer off'));
    } else {
      const sec = (+v) * 60;
      this._sleepAt[pid] = Date.now() / 1000 + sec; this._onHass();
      this._do(this._ma('players/sleep_timer/set', { player_id: pid, seconds: sec }).then((r) => { if (typeof r === 'number') { this._sleepAt[pid] = r; this._onHass(); } }), T_('Music stops in {0} min', v));
    }
  }

  /* save_playlist: save the current song plus everything in Up next as a new Music Assistant playlist. */
  async _saveQueue() {
    const P = this._player, st = this._st(P);
    if (!P || !this._mqEntry) { this._toast(T_('Saving needs the Music Assistant Queue Actions integration'), true); return; }
    const curId = st && st.attributes.media_content_id;
    let mf = (this._mixFrom && this._mixFrom.player === P ? this._mixFrom : null) || lsGet('maep.mix.' + P, null);
    /* The whole queue, including songs that already played. */
    let list = [];
    try { const r = await this._svc('mass_queue', 'get_queue_items', { entity: P, limit_before: 500, limit_after: 500 }, null, true); list = (r && r[P]) || []; } catch (e) { /* fall back to Up next */ }
    const aq = st && st.attributes.active_queue;
    if (aq) {
      try {
        const q = await this._ma('player_queues/get', { queue_id: aq });
        if (q && this._qStale(list, q)) {
          const raw = await this._ma('player_queues/items', { queue_id: aq, limit: 500, offset: Math.max(0, (q.current_index || 0) - 250) });
          if (raw && raw.length) list = raw.map((it) => this._qItem(it));
        }
      } catch (e) { /* keep mass_queue's list */ }
    }
    const ci = list.findIndex((it) => it.media_content_id === curId);
    let picked;
    if (ci < 0) { await this._loadQueue(); picked = [curId].concat(this._queue.map((it) => it.media_content_id)); mf = null; }
    else {
      /* Start at the mix's seed song if it's still in the queue; otherwise ask about earlier songs. */
      let start = -1;
      if (mf && mf.uri) for (let i = ci; i >= 0; i--) if (list[i].media_content_id === mf.uri) { start = i; break; }
      if (start < 0) {
        mf = null; start = ci;
        if (ci > 0) {
          const pick = await this._askChoice(ci === 1 ? T_('Include the song that already played?') : T_('Include the {0} songs that already played?', ci), [['no', T_('No, start with this song')], ['yes', T_('Yes, include them'), 'green']]);
          if (!pick) return;
          if (pick === 'yes') start = 0;
        }
      }
      picked = list.slice(start).map((it) => it.media_content_id);
    }
    const uris = [];
    picked.forEach((u) => { if (u && !uris.includes(u)) uris.push(u); });
    if (!uris.length) { this._toast(T_('Nothing in the queue to save'), true); return; }
    const def = mf ? T_('Mix') + ' · ' + mf.title : T_('Up next') + ' · ' + new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const name = await this._askName(T_('Name this playlist') + ' · ' + T_('{0} songs', uris.length), def);
    if (!name) return;
    this._toast(T_('Saving “{0}”…', name));
    try {
      const pl = await this._ma('music/playlists/create_playlist', { name });
      const id = pl && (pl.item_id != null ? pl.item_id : pl.id);
      if (id == null) throw new Error(T_('Music Assistant didn’t return the new playlist'));
      await this._ma('music/playlists/add_playlist_tracks', { db_playlist_id: String(id), uris });
      this._lib.playlists = null;
      this._toast(T_('Saved “{0}”', name) + ' · ' + T_('{0} songs', uris.length));
    } catch (e) { this._toast(T_('Couldn’t save the playlist: {0}', (e && e.message) || e), true); }
  }

  /* ---------------- events ---------------- */
  _onInput(e) {
    if (e.target.id !== 'maep-q') return;
    this._search.q = e.target.value;
    clearTimeout(this._searchT);
    this._searchSeq = this._searchSeq || 0;
    this._searchT = setTimeout(() => this._runSearch(), 450);
  }

  _onPress(e) {
    const t = e.target.closest && e.target.closest('[data-a="playitem"]');
    if (t && (e.button == null || e.button === 0)) {
      /* Long-press a song, album, playlist, artist or station for Play / Shuffle / Play next / Add to queue / Favorite.
         Moving the finger (scrolling) cancels it. */
      clearTimeout(this._pressT);
      const x0 = e.clientX, y0 = e.clientY;
      const off = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', off); window.removeEventListener('pointercancel', off); clearTimeout(this._pressT); };
      const mv = (ev) => { if (Math.abs(ev.clientX - x0) > 10 || Math.abs(ev.clientY - y0) > 10) off(); };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', off); window.addEventListener('pointercancel', off);
      this._pressT = setTimeout(() => {
        off(); this._itemMenu(t);
        /* Swallow only the click that ends this press; it may land on the menu instead, so don't let it linger. */
        this._suppressClick = true;
        const end = () => { window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); setTimeout(() => { this._suppressClick = false; }, 80); };
        window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
      }, 550);
      return;
    }
    const b = e.target.closest && e.target.closest('[data-a="preset"]');
    if (!b) return;
    clearTimeout(this._pressT);
    this._pressT = setTimeout(() => {
      /* Swallow only the click that ends this press (see the tile menu above). */
      this._suppressClick = true;
      const end = () => { window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); setTimeout(() => { this._suppressClick = false; }, 80); };
      window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
      const i = +b.dataset.i, cfgN = (this._config.presets || []).length;
      if (i < cfgN) { this._toast(T_('That group is set in the card config')); return; }
      const saved = lsGet('maep.presets', []); const p = saved[i - cfgN];
      /* Asked inside the card: kiosk browsers on wall tablets often don't show the browser's own confirm box. */
      if (p) this._askChoice(T_('Delete the one-tap group “{0}”?', p.name), [['del', T_('Delete'), 'red']]).then((v) => {
        if (v !== 'del') return;
        const l = lsGet('maep.presets', []), k = l.findIndex((x, j) => j >= i - cfgN && JSON.stringify(x) === JSON.stringify(p));
        if (k >= 0) { l.splice(k, 1); lsSet('maep.presets', l); }
        if (this._view === 'speakers') this._renderView();
      });
    }, 650);
  }

  _onClick(e) {
    const b = e.target.closest && e.target.closest('[data-a]');
    /* A swiped song is waiting for Remove: a tap anywhere else in the list just puts it back. */
    if (this._qOpen && !(b && b.classList.contains('qbin')) && Date.now() - (this._swipeEnd || 0) >= 400) {
      const inList = e.target.closest && e.target.closest('.qlist'); this._qOpen = null; this._renderTray(); if (inList) return;
    }
    /* In full screen, a tap anywhere that isn't a control brings the menus back. */
    if (!b && this._fs) { this._setFs(false); return; }
    if (!b) return;
    if (this._suppressClick) { this._suppressClick = false; return; }
    /* The click that ends a drag can land on another control (e.g. play/pause under the progress bar): ignore it. */
    if (Date.now() - Math.max(this._seekDragEnd || 0, this._volDragEnd || 0, this._swipeEnd || 0, this._lnEnd || 0, this._drwDragAt || 0) < 400) return;
    const a = b.dataset.a, P = this._player, H = this._hass;
    const tgt = { entity_id: P };
    switch (a) {
      case 'view':
        this._setFs(false); this._lzLast = null; this._view = b.dataset.v; this._focusSearch = this._view === 'search';
        if (this._view === 'discover' && this._disc) this._disc.genre = null;
        if (this._view === 'podcasts') this._pod.show = this._pod.book = null;
        if (this._view === 'speakers' && (!this._playersAt || Date.now() - this._playersAt > 30000)) this._loadPlayers().then(() => { if (this._view === 'speakers') this._renderView(); });
        this._renderAll(); this._pageTop(); if (this._view === 'now') this._loadQueue();
        break;
      case 'playpause': if (P) {
        /* Send what the button shows (not a toggle), so a quick second tap can't undo the first before HA catches up. */
        const ps = this._st(P), starting = !this._isPlaying(ps);
        this._opt = { e: P, play: starting, at: Date.now() };
        if (starting) delete this._pz[P]; else { this._pz[P] = Date.now(); this._pzPos[P] = ps ? this._posNow(ps) : 0; }
        delete this._stopAt[P];
        this._sig = null; this._onHass();
        this._do((starting ? this._prep(P) : Promise.resolve()).then(() => this._svc('media_player', starting ? 'media_play' : 'media_pause', {}, tgt)));
      } break;
      case 'spplay': { const se = b.dataset.e, ss = this._st(se); if (!ss) break;
        const go = !this._isPlaying(ss);
        this._opt = { e: se, play: go, at: Date.now() };
        if (go) delete this._pz[se]; else { this._pz[se] = Date.now(); this._pzPos[se] = this._posNow(ss); }
        delete this._stopAt[se];
        this._sig = null; this._spSig = null; this._onHass();
        this._do((go ? this._prep(se) : Promise.resolve()).then(() => this._svc('media_player', go ? 'media_play' : 'media_pause', {}, { entity_id: se })));
        break; }
      case 'next': if (P) this._do(this._svc('media_player', 'media_next_track', {}, tgt)); break;
      case 'prev': if (P) this._do(this._svc('media_player', 'media_previous_track', {}, tgt)); break;
      case 'stop': this._lastMeta = null; if (P) { this._stopAt[P] = Date.now(); delete this._pz[P]; this._opt = null; this._queue = []; this._sig = null; this._onHass(); this._renderTray(); this._do(this._svc('media_player', 'media_stop', {}, tgt), T_('Stopped')); } break;
      case 'shuffle': if (P) this._do(this._svc('media_player', 'shuffle_set', { shuffle: !this._st(P).attributes.shuffle }, tgt)); break;
      case 'repeat': if (P) { const r = this._st(P).attributes.repeat || 'off'; this._do(this._svc('media_player', 'repeat_set', { repeat: r === 'off' ? 'all' : r === 'all' ? 'one' : 'off' }, tgt)); } break;
      case 'drawer': if (Date.now() - (this._drwDragAt || 0) > 500) this._drwSet(!this._drwShut); break;
      case 'gvols': { const k = this._groupKey(this._groupRows()); this._gvKey = this._gvKey === k ? null : k; this._renderView(); this._$('.groupico')?.focus({ preventScroll: true }); break; }
      case 'vol': if (!b.dataset.ve && P) { const g = this._groupRows(); if (g.length) { this._do(this._groupVolSet(g, this._volStep(this._groupLevel(g), +b.dataset.d))); break; } }
        if (!b.dataset.ve && P && this._volEnt(P) !== P) b.dataset.ve = this._volEnt(P);
        if (b.dataset.ve) { const ve = b.dataset.ve, v = this._volLevel(ve); this._do(this._volSet(ve, this._volStep(v, +b.dataset.d))); break; }
        if (P) { const v = this._st(P).attributes.volume_level || 0; const nv = this._volStep(v, +b.dataset.d); this._do(this._svc('media_player', 'volume_set', { volume_level: Math.round(nv * 100) / 100 }, tgt)); } break;
      case 'volset': if (Date.now() - (this._volDragEnd || 0) < 350) break; /* the drag already set it */
        if (!b.dataset.ve && P) { const g = this._groupRows(); if (g.length) { const r = b.getBoundingClientRect(); this._do(this._groupVolSet(g, (e.clientX - r.left) / r.width)); break; } }
        if (!b.dataset.ve && P && this._volEnt(P) !== P) b.dataset.ve = this._volEnt(P);
        if (b.dataset.ve) { const r = b.getBoundingClientRect(); this._do(this._volSet(b.dataset.ve, (e.clientX - r.left) / r.width)); break; }
        if (P) { const r = b.getBoundingClientRect(); const nv = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); this._do(this._svc('media_player', 'volume_set', { volume_level: Math.round(nv * 100) / 100 }, tgt)); } break;
      case 'seek': if (Date.now() - (this._seekDragEnd || 0) < 350) break; /* the drag already seeked */
        if (P) { const d = this._st(P).attributes.media_duration; if (d) { const r = b.getBoundingClientRect(); this._do(this._seek(P, d * Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)))); } } break;
      case 'stopall': { this._lastMeta = null;
        const sc = this._config.stop_all_script;
        const p = sc && H.states[sc] ? this._svc('script', 'turn_on', {}, { entity_id: sc })
          : this._svc('media_player', 'media_stop', {}, { entity_id: this._speakers().filter((s) => s.state === 'playing').map((s) => s.entity_id) });
        this._do(p, T_('Stopping all music'));
        break;
      }
      case 'mix': this._instantMix(); break;
      case 'tdon': this._tdTurnOn(); break;
      case 'tdoff': maepTD().stop(); break;
      case 'tdtoken': lsSet('maep.td.token', ''); maepTD().stop(); this._tdTurnOn(); break;
      case 'tdname': this._askName(T_('Speaker name'), maepTD().name).then((nm) => { if (nm && nm !== maepTD().name) { lsSet('maep.td.name', nm); this._toast(T_('Renamed — reconnecting…')); this._tdRename(); } }); break;
      case 'eq': this._eqOpen(); break;
      case 'lyrics': {
        const le = this._config.lyrics_entity;
        if (le && this._st(le)) this._do(this._svc('homeassistant', this._lyrOn() ? 'turn_off' : 'turn_on', {}, { entity_id: le }));
        else { this._lyricsOn = !this._lyricsOn; lsSet('maep.lyrics', this._lyricsOn); this._renderView(); }
        break;
      }
      case 'lseek': if (P) this._do(this._seek(P, +b.dataset.t - (Number(this._config.lyrics_offset) || 0))); break;
      case 'saveq': this._saveQueue(); break;
      case 'fs': this._setFs(true); break;
      case 'fsexit': this._setFs(false); break;
      case 'mute': if (b.dataset.member) {
        const m = b.dataset.member;
        this._do(this._muteOne(m, !this._muted(m))); this._sig = null; if (this._view === 'now') this._renderView();
      } else if (P && this._groupRows().length) {
        const g = this._groupRows();
        this._do(this._groupMute(g, !this._groupMuted(g))); this._sig = null; if (this._view === 'now') this._renderView();
      } else if (P) {
        /* mute_scripts: { player: script } runs a script instead (e.g. mute a receiver and a second zone together). */
        const ms = (this._config.mute_scripts || {})[P];
        if (ms) { this._do(this._svc('script', 'turn_on', {}, { entity_id: ms })); this._sig = null; }
        else {
          const ve = this._volEnt(P), want = !this._muted();
          this._muteLocal = this._muteLocal || {}; this._muteLocal[ve] = want;
          this._do(this._svc('media_player', 'volume_mute', { is_volume_muted: want }, { entity_id: ve }));
          this._sig = null; if (this._view === 'now') this._renderView();
        }
      } break;
      case 'home':
        history.pushState(null, '', this._config.home_path);
        window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } }));
        break;
      case 'chip': {
        const c = (this._config.chips || [])[+b.dataset.i]; if (!c) break;
        if (c.script) this._do(this._svc('script', 'turn_on', {}, { entity_id: c.script }));
        else if (c.entity) this._do(this._svc('homeassistant', 'toggle', {}, { entity_id: c.entity }));
        break;
      }
      case 'queue': this._queueOpen = !this._queueOpen; this._qOpen = null; this._renderTray(); if (this._queueOpen) this._loadQueue(); break;
      case 'clearq': if (P && this._mqEntry) this._do(this._clearQueue(), T_('Queue cleared')); break;
      case 'qplay': this._qPlay(P, b.dataset.id).catch((err) => this._problem(err, 'track')); break;
      case 'qdel': this._qRemove(b.dataset.id); break;
      case 'macheck': this._maCheck().then(() => { if (this._maDown) this._toast(T_('Still not reachable'), true); }); break;
      case 'pladd': this._plAdd(); break;
      case 'rows': lsSet('maep.rows', !this._rowsOn()); if (this._view === 'podcasts') this._renderPods(); else this._renderView(); break;
      case 'genre': this._openGenre(b.dataset.id); break;
      case 'gplay': this._playGenre(b.dataset.id, b.dataset.n); break;
      case 'aplay': if (!P) { this._toast(T_('Choose a speaker first'), true); this._view = 'speakers'; this._renderAll(); break; }
        this._playItem(b.dataset.uri, 'artist', b.dataset.n); this._view = 'now'; this._renderAll(); setTimeout(() => this._loadQueue(), 2500); break;
      case 'aback': this._view = this._artistFrom || 'artists'; this._renderAll(); break;
      case 'alback': this._view = this._albumFrom || 'albums'; this._renderAll(); break;
      case 'alplay': if (!P) { this._toast(T_('Choose a speaker first'), true); this._view = 'speakers'; this._renderAll(); break; }
        this._playItem(b.dataset.uri, b.dataset.t || 'album', b.dataset.n); this._view = 'now'; this._renderAll(); setTimeout(() => this._loadQueue(), 2500); break;
      case 'altrack': this._playAlbumFrom(+b.dataset.i); break;
      case 'recplay': {
        if (!P) break;
        this._playItem(b.dataset.uri, b.dataset.t, b.dataset.n); this._recentPlayed = null;
        setTimeout(() => this._loadQueue(), 2500);
        break;
      }
      case 'dback': if (this._disc) { this._disc.genre = null; } this._renderView(); break;
      case 'tileplay': {
        /* the play button on a tile plays it right away, even where a tap on the tile opens its page */
        const t = b.closest('[data-a="playitem"]'); if (!t) break;
        if (!P) { this._toast(T_('Choose a speaker first'), true); this._view = 'speakers'; this._renderAll(); break; }
        this._playItem(t.dataset.uri, t.dataset.t, t.dataset.n);
        this._view = 'now'; this._renderAll(); setTimeout(() => this._loadQueue(), 2500);
        break;
      }
      case 'playitem': {
        if (b.dataset.t === 'audiobook' && this._view === 'podcasts') { this._openBook(b.dataset.uri, b.dataset.n); break; }
        if (b.dataset.t === 'artist' && this._config.artist_tap !== 'play') { this._openArtist(b.dataset.uri, b.dataset.n, this._imgUrl(b)); break; }
        if ((b.dataset.t === 'album' && this._albumTapOn()) || (b.dataset.t === 'playlist' && this._config.playlist_tap !== 'play')) { const sb = b.querySelector('.tsub'); this._openAlbum(b.dataset.uri, b.dataset.n, this._imgUrl(b), sb ? sb.textContent : ''); break; }
        if (!P) { this._toast(T_('Choose a speaker first'), true); this._view = 'speakers'; this._renderAll(); break; }
        if (this._search.q.trim() && this._view === 'search') this._remember(this._search.q);
        this._playItem(b.dataset.uri, b.dataset.t, b.dataset.n);
        this._view = 'now'; this._renderAll(); setTimeout(() => this._loadQueue(), 2500);
        break;
      }
      case 'enqueue': if (P) {
        const nx = b.dataset.q === 'next';
        if (this._mayCollect(P)) this._collect(P, b.dataset.uri, b.dataset.n, nx);
        else this._playItem(b.dataset.uri, 'track', b.dataset.n, nx ? 'next' : 'add').then(() => setTimeout(() => this._loadQueue(), 1000));
      } break;
      case 'fav': this._favToggle(); break;
      case 'libfav': { const v = this._view; this._libFav[v] = !this._libFav[v]; this._lib[v] = null; this._renderView(); this._loadLib(v); break; }
      case 'power': this._powerSet(b.dataset.e); break;
      case 'skip': if (P) { const ss = this._st(P), d = +ss.attributes.media_duration || 0; let to = this._posNow(ss) + (+b.dataset.d); to = Math.max(0, d ? Math.min(d - 1, to) : to); this._do(this._seek(P, to)); } break;
      case 'transcript': this._trOn = !this._trOn; lsSet('maep.transcript', this._trOn); this._renderView(); break;
      case 'podtab': this._pod.tab = b.dataset.s; this._lzLast = null; this._renderPods(); this._$('.view').scrollTop = 0; this._lzSync(); break;
      case 'podopen': this._openShow(b.dataset.id, b.dataset.p || 'library', b.dataset.n); break;
      case 'podback': this._pod.show = null; this._renderPods(); this._$('.view').scrollTop = 0; break;
      case 'bookback': { const pd = this._pod; pd.book = null; this._renderPods(); this._lzScroller().scrollTop = pd.booksTop || 0; this._lzSync(); break; }
      case 'bookplay': case 'bookover':
        if (!P) { this._toast(T_('Choose a speaker first'), true); this._view = 'speakers'; this._renderAll(); break; }
        if (a === 'bookover') { this._bookOver(b.dataset.uri, b.dataset.n); break; }
        this._playItem(b.dataset.uri, 'audiobook', b.dataset.n); this._pod.booksAt = 0; this._view = 'now'; this._renderAll(); setTimeout(() => this._loadQueue(), 2500); break;
      case 'epplay': this._playEp(b.dataset.uri, b.dataset.n); break;
      case 'epmore': this._pod.epN = (this._pod.epN || 60) + 100; this._renderPods(); break;
      case 'recent': { const q = b.dataset.q; this._search.q = q; const inp = this.shadowRoot.getElementById('maep-q'); if (inp) inp.value = q; this._runSearch(); break; }
      case 'recentdel': lsSet('maep.recent', this._recent().filter((x) => x !== b.dataset.q)); this._refreshResults(); break;
      case 'recentclear': lsSet('maep.recent', []); this._refreshResults(); break;
      case 'qset': this._qSet(b.dataset.k); break;
      case 'info': { const t = MAEP_INFO[b.dataset.i]; if (t) this._askChoice(T_(t[0]), [['', T_('OK'), 'green']], T_(t[1])); break; }
      case 'sleep': this._sleepOpen(); break;
      case 'sort': { const v = this._view; this._libSort[v] = b.dataset.s; this._lib[v] = null; this._renderView(); this._loadLib(v); break; }
      case 'more': this._loadLib(this._view, true); b.textContent = 'Loading…'; break;
      case 'stype': this._search.type = b.dataset.s; this._focusSearch = false;
        this.shadowRoot.querySelectorAll('[data-a="stype"]').forEach((x) => x.classList.toggle('sel', x === b));
        this._runSearch(); break;
      case 'pick': this._manualAt = Date.now(); this._pz = {}; this._opt = null; this._player = b.dataset.e; lsSet('maep.player', this._player); this._sig = null; this._queue = []; this._view = 'now'; this._renderAll(); this._loadQueue(); break;
      case 'join': if (P) this._do(this._svc('media_player', 'join', { group_members: [b.dataset.e] }, tgt), 'Added ' + this._name(b.dataset.e)); break;
      case 'unjoin': this._do(this._svc('media_player', 'unjoin', {}, { entity_id: b.dataset.e }), 'Removed ' + this._name(b.dataset.e)); break;
      case 'ungroup': { const added = this._addedMembers(P); if (added.length) this._do(this._svc('media_player', 'unjoin', {}, { entity_id: added }), T_('Ungrouped')); break; }
      case 'move': if (P) {
        const to = b.dataset.e; this._manualAt = Date.now();
        this._do(this._prep(to).then(() => this._svc('music_assistant', 'transfer_queue', { source_player: P, auto_play: true }, { entity_id: to })).then(() => {
          this._player = to; lsSet('maep.player', to); this._sig = null; this._view = 'now'; this._renderAll(); setTimeout(() => this._loadQueue(), 1500);
        }), T_('Moving music to {0}', this._name(to)));
      } break;
      case 'savepreset': {
        const added = this._addedMembers(P); if (!added.length) break;
        this._askName(T_('Name this group (e.g. "Downstairs")'), '').then((name) => {
          if (name) { const saved = lsGet('maep.presets', []).filter((x) => x.name !== name); saved.push({ name, leader: P, members: added }); /* the same name again replaces the old one */ lsSet('maep.presets', saved); this._renderView(); this._toast(T_('Saved “{0}”', name)); }
        });
        break;
      }
      case 'preset': {
        const all = (this._config.presets || []).concat(lsGet('maep.presets', []));
        const p = all[+b.dataset.i]; if (!p) break;
        const leader = p.leader;
        const want = (p.members || []).filter((m) => H.states[m] && H.states[m].state !== 'unavailable');
        const cur = this._addedMembers(leader);
        const drop = cur.filter((m) => !want.includes(m)), add = want.filter((m) => !cur.includes(m));
        this._manualAt = Date.now(); this._player = leader; lsSet('maep.player', leader); this._sig = null;
        const steps = [];
        if (drop.length) steps.push(this._svc('media_player', 'unjoin', {}, { entity_id: drop }));
        if (add.length) steps.push(this._svc('media_player', 'join', { group_members: add }, { entity_id: leader }));
        this._do(Promise.all(steps), 'Grouped: ' + p.name);
        this._renderAll();
        break;
      }
      default: break;
    }
  }
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
:host{display:block;height:100%;--g:#4ADE80;--gx:#1F7A6A;--gl:#BBF7D0;--gl2:#86EFAC;--gd:#15803D;--gink:#06120A;--grgb:74,222,128;--c:#8BE9FF;--crgb:139,233,255;--r:#F87171;--tx:#F3F5FF;--mut:rgba(226,232,255,.68);--glass:linear-gradient(150deg,rgba(255,255,255,.11),rgba(255,255,255,.035) 42%,rgba(255,255,255,.065));--bd:1px solid rgba(255,255,255,.13)}
:host([data-maep-theme=pink]){--gx:#7B1E5A;--g:#FF4D6D;--gl:#FFC2CE;--gl2:#FF9EB5;--gd:#C9184A;--gink:#2A0610;--grgb:255,77,109;--c:#FF9EB5;--crgb:255,158,181}
:host([data-maep-theme=blue]){--gx:#3730A3;--g:#60A5FA;--gl:#DBEAFE;--gl2:#93C5FD;--gd:#1D4ED8;--gink:#06101F;--grgb:96,165,250;--c:#A5F3FC;--crgb:165,243,252}
:host([data-maep-theme=purple]){--gx:#86198F;--g:#A78BFA;--gl:#EDE9FE;--gl2:#C4B5FD;--gd:#6D28D9;--gink:#12081F;--grgb:167,139,250;--c:#F0ABFC;--crgb:240,171,252}
:host([data-maep-theme=orange]){--gx:#9F1239;--g:#FB923C;--gl:#FFEDD5;--gl2:#FDBA74;--gd:#C2410C;--gink:#1F0D03;--grgb:251,146,60;--c:#FDE68A;--crgb:253,230,138}
:host([data-maep-theme=teal]){--gx:#1E40AF;--g:#2DD4BF;--gl:#CCFBF1;--gl2:#5EEAD4;--gd:#0F766E;--gink:#03140F;--grgb:45,212,191;--c:#93C5FD;--crgb:147,197,253}
*{box-sizing:border-box}
button{font-family:inherit;cursor:pointer;color:inherit}
button:focus-visible{outline:2px solid var(--c);outline-offset:2px}
svg{display:block}
/* The layout follows the card's own width (container queries on .box), not the screen's, so it also fits
   next to other cards, e.g. in the main column of a sidebar view. */
.box{container:maep/inline-size;height:100%}
.wrap{display:flex;gap:20px;height:100%;min-height:var(--maep-minh,640px);font-family:Outfit,Inter,system-ui,sans-serif;color:var(--tx)}
/* card_background (the fork): a color behind the whole card, set in setConfig as --maep-cardbg. */
:host(.cardbg) .box > .wrap{background:var(--maep-cardbg);padding:14px;border-radius:40px;transition:background-color .8s ease}
.rail{flex:none;width:128px;display:flex;flex-direction:column;gap:10px;padding:14px 12px;border-radius:30px;background:var(--glass);border:var(--bd)}
.spacer{flex:1}
.raildiv{height:1px;margin:2px 6px;background:rgba(255,255,255,.12)}
.nav.homebtn{color:#2DD4BF}
.nav{width:100%;min-height:76px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;border-radius:22px;font-size:13px;font-weight:600;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.045);color:rgba(226,232,255,.78);transition:all .2s}
.nav svg{width:28px;height:28px}
.nav:hover{background:rgba(255,255,255,.08)}
.nav.on{border-color:rgba(var(--grgb),.7);background:linear-gradient(160deg,rgba(var(--grgb),.42),rgba(var(--grgb),.10));color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 0 22px -6px var(--g)}
.main{flex:1;min-width:0;display:flex;flex-direction:column;gap:14px;min-height:0}
.top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px}
.vtitle{margin:0 0 0 6px;font-size:13px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:rgba(226,232,255,.75)}
.topbtns,.row{display:flex;align-items:center;gap:8px}
.acts{display:contents}
/* "wrap" is also the outer layout class; undo its layout rules on button rows. */
.row.wrap{flex-wrap:wrap;flex-direction:row;height:auto;min-height:0;gap:8px}
.pill{display:inline-flex;align-items:center;gap:8px;height:48px;padding:0 18px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#fff;font-size:15px;font-weight:600;white-space:nowrap}
.pill svg{width:20px;height:20px}
.pill.sm{height:44px;padding:0 16px;font-size:14px}
.pill.green{border-color:rgba(var(--grgb),.5);background:linear-gradient(150deg,rgba(var(--grgb),.22),rgba(255,255,255,.05))}
.pill.green svg:first-child{color:var(--g)}
.pill.red{border-color:rgba(248,113,113,.5);background:rgba(248,113,113,.14)}
.pill.cyan{border-color:rgba(var(--crgb),.45);background:rgba(var(--crgb),.12)}
.pill.sel{border-color:rgba(var(--grgb),.55);background:rgba(var(--grgb),.2)}
.pill.chip ha-icon{--mdc-icon-size:20px;color:rgba(226,232,255,.6)}
.pill.chip.lit{border-color:rgba(var(--grgb),.6);background:linear-gradient(150deg,rgba(var(--grgb),.3),rgba(255,255,255,.05))}
.pill.chip.lit ha-icon{color:var(--g)}
.view{flex:1;min-height:0;position:relative;display:flex;flex-direction:column;gap:14px}
.view.scroll{overflow-y:auto;padding-right:4px}
.sec{display:block;margin:2px 4px;font-size:13px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:rgba(226,232,255,.75)}
h3.sec{margin-top:10px}
.muted{color:var(--mut);font-size:15px;margin:6px 4px}.muted.sm{font-size:13px}
.loading{padding:40px;text-align:center;color:var(--mut)}
/* now playing */
.np{position:relative;overflow:hidden;flex:1;min-height:var(--maep-npminh,560px);border-radius:34px;border:1px solid rgba(255,255,255,.14);background:#0A0C16;display:flex;flex-wrap:wrap;align-items:stretch;flex-wrap:nowrap;gap:44px;padding:32px 36px}
.wash{position:absolute;inset:-30%;opacity:.55;filter:blur(60px);pointer-events:none}
.wash.artbg{inset:-25%;opacity:1;filter:blur(var(--maep-blur,70px)) saturate(1.5) brightness(.5)}
.art{position:relative;flex:none;align-self:stretch;aspect-ratio:1;max-width:56%;border-radius:30px;overflow:hidden;box-shadow:0 40px 80px -30px rgba(0,0,0,.9),inset 0 1px 0 rgba(255,255,255,.3);display:flex;align-items:center;justify-content:center}
.art>svg{width:96px;height:96px}
.art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;-webkit-user-drag:none;user-select:none}
.art:not(.lyr){touch-action:pan-y}
.tracks.alist{grid-template-columns:1fr;max-width:900px}
.recent{position:relative;z-index:1;display:flex;flex-direction:column;gap:10px;min-width:0}
.recgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.rec{display:flex;align-items:center;gap:12px;min-width:0;padding:8px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);color:#fff;font:inherit;text-align:left;cursor:pointer}
.rec:active{transform:scale(.98)}
.recimg{position:relative;flex:none;width:52px;height:52px;border-radius:12px;overflow:hidden;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.85)}
.recimg.round{border-radius:50%}.recimg svg{width:24px;height:24px}
.recimg img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.rectxt{display:flex;flex-direction:column;min-width:0}
.rectxt b{font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rectxt small{font-size:12px;color:rgba(236,240,255,.6)}
.np.hasrec .ctrls,.np.hasrec .artist{display:none}
.tnum{flex:none;width:34px;text-align:center;font-size:15px;font-weight:600;color:var(--mut)}
.ahead.alb img{border-radius:16px;width:120px;height:120px}.ahead.alb .muted{margin-top:4px}
.ahead{display:flex;align-items:center;gap:18px;margin:6px 0 18px}.ahead img{width:84px;height:84px;border-radius:50%;object-fit:cover;box-shadow:0 10px 30px rgba(0,0,0,.5)}.ahead h3{margin:0;font-size:28px;font-weight:700}
.art.badged{overflow:visible}.art.badged>img{border-radius:inherit}
.stbadge{position:absolute;z-index:2;left:-10px;bottom:-10px;width:22%;aspect-ratio:1;border-radius:20%;overflow:hidden;border:3px solid rgba(255,255,255,.9);box-shadow:0 6px 18px rgba(0,0,0,.55);background:#fff}
/* The fork: a rounded square like most station logos; the logo is placed absolutely so its own size can't stretch
   the badge into an oval (Safari). */
.stbadge img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.art img.artfade{animation:maepartin .6s ease}
@keyframes maepartin{from{opacity:.35}to{opacity:1}}
img.broken{display:none}
.info{position:relative;flex:1 1 300px;min-width:0;display:flex;flex-direction:column;gap:20px;padding:6px 0 2px}
.titles{display:flex;flex-direction:column;gap:6px;margin-top:auto}
.kicker{font-size:13px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:var(--gl2)}
/* The fork: "Playing on …" picks the speaker (task 23). */
.kbtn{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;max-width:100%;margin:0;padding:0;border:0;background:none;font-family:inherit;line-height:inherit;text-align:left;cursor:pointer}
.kbtn svg{flex:none;width:15px;height:15px;opacity:.8}
.kbtn > span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.railstop{display:none}
.title{margin:0;font-size:52px;line-height:1.05;font-weight:600;color:#fff;overflow-wrap:anywhere}
.artist{font-size:24px;color:rgba(236,240,255,.82)}
.prog-wrap{display:flex;flex-direction:column;gap:8px;margin-right:var(--endpad,0px)}
.prog{height:5px;border-radius:999px;background:rgba(255,255,255,.16);overflow:hidden;cursor:pointer;background-clip:content-box;padding:8px 0;box-sizing:content-box;touch-action:none;transition:height .15s}
.prog.drag{height:9px;margin:-2px 0}
.prog.drag .progfill{background:linear-gradient(90deg,var(--g),var(--c))}
.prog .progfill{background:rgba(236,240,255,.78)}
.progfill,.volfill{height:100%;border-radius:999px;background:linear-gradient(90deg,var(--g),var(--c));transition:width .9s linear}
.times{display:flex;justify-content:space-between;font-size:13px;color:rgba(226,232,255,.7)}
.ctrls{display:flex;align-items:center;gap:20px;flex-wrap:wrap}
.sq{display:flex;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.07);color:rgba(236,240,255,.85);position:relative}
.sq.sm{width:68px;height:68px;border-radius:22px}.sq.sm svg{width:28px;height:28px}
.sq.md{width:88px;height:88px;border-radius:28px;color:#fff}.sq.md svg{width:40px;height:40px}
.sq.lit{color:var(--g);border-color:rgba(var(--grgb),.55);background:rgba(var(--grgb),.14)}
.sq.txt{font-size:30px;font-weight:500;color:#fff}
.sq .one{position:absolute;right:7px;bottom:5px;font-style:normal;font-size:11px;font-weight:700}
.stopbtn{border-color:rgba(248,113,113,.5);background:rgba(248,113,113,.14)}.stopbtn svg{width:26px;height:26px}
.bigplay{flex:none;width:124px;height:124px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:radial-gradient(circle at 30% 22%,var(--gl) 0%,var(--g) 55%,var(--gd) 100%);color:var(--gink);display:flex;align-items:center;justify-content:center;box-shadow:0 0 34px -6px var(--g)}
.bigplay svg{width:56px;height:56px}
.volrow{display:flex;align-items:center;gap:14px;margin-right:var(--endpad,0px)}
.volcol{flex:1;display:flex;flex-direction:column;gap:6px}
.vol{height:16px;border-radius:999px;background:rgba(255,255,255,.14);overflow:hidden;cursor:pointer;touch-action:none}
.vollbl{font-size:14px;color:rgba(226,232,255,.7)}
.vbr{display:none}
.volico{flex:none;display:flex;align-items:center;justify-content:center;padding:6px;margin:-6px;border:none;background:transparent;border-radius:12px;color:rgba(236,240,255,.8)}.volico.muted{color:var(--r)}.volico svg{width:30px;height:30px}
.vlbl{flex:none;min-width:30px;font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:rgba(226,232,255,.7);line-height:1.1}
.vol2{margin-top:-6px}
.groupico.lit{color:var(--g)}
.volcol{position:relative}
.vbub{position:absolute;bottom:calc(100% + 8px);transform:translateX(-50%);min-width:40px;padding:4px 8px;border-radius:10px;background:rgba(10,12,22,.92);border:1px solid rgba(139,233,255,.45);color:#fff;font-size:15px;font-weight:600;text-align:center;font-variant-numeric:tabular-nums;pointer-events:none;z-index:3}
.gvols{display:flex;flex-direction:column;gap:12px;max-height:clamp(120px,26vh,260px);overflow-y:auto;padding:20px 0 2px;margin-top:-16px;margin-right:var(--endpad,0px)}
.gvols .vol2{margin-top:0;gap:10px;margin-right:0}
.gvol .vlbl{flex:0 1 26%;min-width:64px;overflow:hidden;white-space:normal;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;line-height:1.25;letter-spacing:.04em}
.gvol .vol{height:12px}
.volico.gmute svg{width:22px;height:22px}
@media (max-width:700px){.gvols{max-height:none;overflow:visible}}
.gpct{flex:none;width:28px;text-align:right;font-size:13px;color:rgba(226,232,255,.7);font-variant-numeric:tabular-nums}
.npbtns{position:absolute;top:20px;right:20px;z-index:2;display:flex;gap:10px}
.mixbtn{border-color:rgba(196,181,253,.5)!important}.mixbtn svg{color:#C4B5FD}
.qbtn{height:48px;padding:0 18px 0 14px;border-radius:999px;border:1px solid rgba(var(--crgb),.45);background:rgba(10,12,22,.55);color:#fff;display:flex;align-items:center;gap:8px;font-size:15px;font-weight:600}
.qbtn svg{width:20px;height:20px}
.tray{position:absolute;top:12px;right:12px;bottom:12px;width:360px;max-width:calc(100% - 24px);z-index:3;display:flex;flex-direction:column;gap:10px;padding:18px;border-radius:26px;border:1px solid rgba(255,255,255,.16);background:rgba(10,12,22,.84);backdrop-filter:blur(24px) saturate(160%);-webkit-backdrop-filter:blur(24px) saturate(160%);box-shadow:-24px 0 60px -20px rgba(0,0,0,.8);transition:transform .35s ease,opacity .35s ease;transform:translateX(calc(100% + 24px));opacity:0;pointer-events:none}
.tray.open{transform:none;opacity:1;pointer-events:auto}
.trayhead{display:flex;align-items:center;justify-content:space-between;gap:10px}
.colplay{flex:none;justify-content:center}
.nowcol{display:flex;align-items:center;flex-wrap:wrap;gap:12px;font-size:17px;font-weight:600;margin-top:4px}.nowcol:empty{display:none}
.trayhead .savebtn{padding:0 12px 0 10px;gap:6px}
.trayhead h3{margin:0;font-size:12px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:rgba(226,232,255,.8)}
.qlist{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:6px}
.qitem,.trow{display:flex;align-items:center;gap:8px;min-height:56px;padding:4px 6px;border-radius:16px;background:rgba(255,255,255,.05)}
.qmain,.tmain{flex:1;min-width:0;display:flex;align-items:center;gap:12px;padding:0;border:none;background:transparent;text-align:left}
.qart{position:relative;flex:none;width:44px;height:44px;border-radius:10px;overflow:hidden}
.qart img{width:100%;height:100%;object-fit:cover}
.qtxt{display:flex;flex-direction:column;min-width:0}
.qtxt b{font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.qtxt small{font-size:12px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.circ{flex:none;width:44px;height:44px;border-radius:999px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);display:flex;align-items:center;justify-content:center}
.circ svg{width:18px;height:18px}.circ.ghost{border-color:transparent;background:transparent;color:rgba(226,232,255,.7)}
.empty{position:relative;margin:auto;text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px}
.empty h3{margin:0;font-size:28px}
/* library */
.libhead{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:16px}
.grid.pl{grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}
.tile{display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:24px;border:var(--bd);background:var(--glass);text-align:left;transition:transform .15s}
.tile:active{transform:scale(.97)}
.img{position:relative;width:100%;aspect-ratio:1;border-radius:16px;overflow:hidden;display:block}
.grid.pl .img{aspect-ratio:16/10}
.img.round{border-radius:50%}
.img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.tplay{position:absolute;right:8px;bottom:8px;width:40px;height:40px;border-radius:50%;background:rgba(10,12,22,.6);color:#fff;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .2s}
.tplay svg{width:20px;height:20px}
.tile:hover .tplay{opacity:1}
.tile[data-t="album"] .tplay,.tile[data-t="playlist"] .tplay,.tile[data-t="artist"] .tplay,.tile[data-t="audiobook"] .tplay{opacity:1;width:48px;height:48px;background:rgba(10,12,22,.78);color:#fff;border:1px solid rgba(255,255,255,.13);box-shadow:0 4px 14px rgba(0,0,0,.45);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.tile[data-t="album"] .tplay svg,.tile[data-t="playlist"] .tplay svg,.tile[data-t="artist"] .tplay svg,.tile[data-t="audiobook"] .tplay svg{width:22px;height:22px;margin-left:2px}
/* round artist pictures: the picture itself is clipped round, so the play button can sit in the corner on top */
.img.round:has(.tplay[data-a]){overflow:visible}.img.round:has(.tplay[data-a]) img{border-radius:50%}
.tile[data-t="artist"] .img.round .tplay{right:2px;bottom:2px;z-index:1}
.tname{font-size:15px;font-weight:600;padding:0 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tsub{font-size:12px;color:var(--mut);padding:0 2px;margin-top:-6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.morewrap{display:flex;justify-content:center;padding:10px 0 20px}
/* search */
.searchbox{display:flex;flex-direction:column;gap:14px;padding:22px;border-radius:30px;border:var(--bd);background:var(--glass)}
.sinput{display:flex;align-items:center;gap:14px;height:64px;padding:0 20px;border-radius:22px;border:1px solid rgba(var(--crgb),.4);background:rgba(5,6,12,.55);color:var(--c)}
.sinput svg{width:26px;height:26px}
.sinput input{flex:1;min-width:0;height:100%;border:none;outline:none;background:transparent;color:#fff;font:inherit;font-size:21px}
.tracks{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:8px}
.results{display:flex;flex-direction:column;gap:10px}
/* speakers */
.groupbox{display:flex;flex-direction:column;gap:12px;padding:18px 20px;border-radius:28px;border:1px solid rgba(var(--grgb),.35);background:linear-gradient(150deg,rgba(var(--grgb),.14),rgba(255,255,255,.04) 60%)}
.ghead{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px}
.gsum{font-size:21px;font-weight:600;color:#fff}
.spk{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(380px,100%),1fr));gap:14px}
.scard{display:flex;flex-wrap:wrap;align-items:center;align-content:flex-start;gap:10px;min-width:0;min-height:84px;padding:12px 14px;border-radius:24px;border:var(--bd);background:var(--glass)}
.scard.on{border-color:rgba(var(--grgb),.55);background:linear-gradient(150deg,rgba(var(--grgb),.24),rgba(255,255,255,.045) 60%)}
.spick{flex:1 1 210px;min-width:0;display:flex;align-items:center;gap:14px;padding:0;border:none;background:transparent;text-align:left}
.orb{flex:none;width:52px;height:52px;border-radius:17px;display:flex;align-items:center;justify-content:center;background:rgba(var(--grgb),.14);color:var(--g)}
.orb svg{width:24px;height:24px}
.tdcard{border-style:dashed}
.tdcard .spick{cursor:default}
.tdcard .tdnote{margin-top:4px;color:#FCD34D;white-space:normal}
.scard.on .orb{background:radial-gradient(circle at 30% 22%,var(--gl) 0%,var(--g) 55%,var(--gd) 100%);color:var(--gink)}
.stxt{display:flex;flex-direction:column;min-width:0}
.stxt b{font-size:17px;font-weight:600;overflow-wrap:anywhere}
.stxt small{font-size:13px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sbtns{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;align-items:center;flex:0 1 auto;margin-left:auto;min-width:0}
.tag{display:inline-flex;align-items:center;height:44px;padding:0 14px;border-radius:999px;font-size:13px;font-weight:600;background:rgba(255,255,255,.12)}
.tag.sel{background:rgba(var(--grgb),.2);color:var(--gl)}
.gline{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:12px;row-gap:2px;min-width:0}
.sbtns .circ{font-size:24px;font-weight:500;color:var(--tx)}.sbtns .circ svg{width:20px;height:20px}
.circ.add{border-color:rgba(var(--grgb),.5);background:linear-gradient(150deg,rgba(var(--grgb),.22),rgba(255,255,255,.05));color:var(--gl)}
.circ.red{border-color:rgba(248,113,113,.5);background:rgba(248,113,113,.14)}
.circ.sel{border-color:transparent;background:rgba(var(--grgb),.2);color:var(--gl)}
.orb.pic{position:relative;overflow:hidden}.orb.pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.sctl{flex:1 1 100%;gap:10px;margin:0}
.sctl .circ{font-size:22px;font-weight:500}
.splay{flex:none;width:48px;height:48px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.12);color:#fff;display:flex;align-items:center;justify-content:center}.splay svg{width:22px;height:22px}
.tag.dash{background:transparent;border:1px dashed rgba(255,255,255,.25);color:var(--mut)}
/* mini */
.mini{display:flex;align-items:center;gap:16px;padding:10px 14px;border-radius:26px;border:1px solid rgba(var(--grgb),.35);background:linear-gradient(150deg,rgba(var(--grgb),.16),rgba(255,255,255,.05) 60%)}
.minimain{flex:1;min-width:0;display:flex;align-items:center;gap:14px;padding:0;border:none;background:transparent;text-align:left}
.miniart{position:relative;flex:none;width:52px;height:52px;border-radius:14px;overflow:hidden}
.miniart img{width:100%;height:100%;object-fit:cover}
.minitxt{display:flex;flex-direction:column;min-width:0}
.minitxt b{font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.minitxt small{font-size:13px;color:rgba(226,232,255,.7);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.miniplay{flex:none;width:56px;height:56px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:radial-gradient(circle at 30% 22%,var(--gl) 0%,var(--g) 55%,var(--gd) 100%);color:var(--gink);display:flex;align-items:center;justify-content:center}
.miniplay svg{width:24px;height:24px}
:host(.compact) .ctrls{flex-wrap:nowrap;gap:10px}
:host(.compact) .sq.sm{width:48px;height:48px;border-radius:15px}:host(.compact) .sq.sm svg{width:21px;height:21px}
:host(.compact) .sq.md{width:58px;height:58px;border-radius:18px}:host(.compact) .sq.md svg{width:26px;height:26px}
:host(.compact) .bigplay{width:78px;height:78px}:host(.compact) .bigplay svg{width:34px;height:34px}
:host(.compact) .stopbtn svg{width:18px;height:18px}
/* discover */
.tile{min-width:0;overflow:hidden}
.tile .tname,.tile .tsub{display:block;width:100%;max-width:100%;min-width:0;box-sizing:border-box;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hrow{flex:none;display:grid;grid-auto-flow:column;grid-auto-columns:168px;gap:14px;overflow-x:auto;overflow-y:hidden;padding:2px 2px 10px;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch}
.hrow .tile{scroll-snap-align:start}
.hrow .loading{padding:30px 10px}
.genres{flex:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px}
.gtile{position:relative;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;gap:2px;min-height:96px;padding:14px 16px;border-radius:22px;border:1px solid rgba(255,255,255,.16);color:#fff;text-align:left;overflow:hidden;box-shadow:inset 0 1px 0 rgba(255,255,255,.25)}
.gtile b{font-size:19px;font-weight:600;text-shadow:0 1px 6px rgba(0,0,0,.45);padding-right:44px}
.gtile small{font-size:12px;opacity:.85}
.gshuf{position:absolute;top:12px;right:12px;width:40px;height:40px;border-radius:50%;background:rgba(10,12,22,.45);display:flex;align-items:center;justify-content:center}
.gshuf svg{width:20px;height:20px}
.rail{overflow-y:auto}.rail::-webkit-scrollbar{display:none}
:host(.compact) .nav{min-height:54px;gap:2px;font-size:12px;border-radius:18px}:host(.compact) .nav svg{width:24px;height:24px}:host(.compact) .rail{gap:6px}
:host(.compact) .hrow{grid-auto-columns:140px}:host(.compact) .genres{grid-template-columns:repeat(auto-fill,minmax(160px,1fr))}:host(.compact) .gtile{min-height:80px}:host(.compact) .gtile b{font-size:17px}
:host(.display) .rail,:host(.display) .top,:host(.display) .npbtns,:host(.display) .ctrls,:host(.display) .volrow,:host(.display) .tray,:host(.display) .mini{display:none!important}
:host(.display) .wrap{gap:0}:host(.display) .main{gap:0}:host(.display) .np{pointer-events:none}
:host(.display) .titles{margin-top:auto}:host(.display) .prog-wrap{margin-bottom:0;margin-right:0}
:host(.display) .title{font-size:44px}:host(.display) .artist{font-size:21px}:host(.display) .kicker{font-size:13px}
.fsbtn{padding:0 14px}.fslbl{display:none}
.fsexit{display:none;position:absolute;top:18px;right:18px;z-index:2;width:52px;height:52px;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:rgba(10,12,22,.35);color:rgba(236,240,255,.6);align-items:center;justify-content:center}
.fsexit svg{width:22px;height:22px}
:host(.fs) .rail,:host(.fs) .top,:host(.fs) .npbtns,:host(.fs) .tray,:host(.fs) .mini{display:none!important}
:host(.fs) .wrap{gap:0}:host(.fs) .main{gap:0}
:host(.fs) .fsexit{display:flex}
:host(.fs) .np{animation:maepfs .4s ease}
@keyframes maepfs{from{opacity:.55}to{opacity:1}}
:host(.display) .ll{font-size:26px;opacity:.3}:host(.display) .ll.past{opacity:.18}:host(.display) .ll.on{opacity:1}:host(.display) .lyrin{gap:16px}
:host(.display) .art.lyr{background:rgba(5,6,12,.68)}
.ask{position:fixed;inset:0;z-index:30;display:flex;align-items:flex-start;justify-content:center;padding-top:7vh;background:rgba(5,6,12,.6);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.askcard{width:min(580px,92vw);display:flex;flex-direction:column;gap:16px;padding:22px;border-radius:28px;border:1px solid rgba(var(--crgb),.4);background:rgba(10,12,22,.95);box-shadow:0 30px 70px -20px rgba(0,0,0,.9);font-family:Outfit,Inter,system-ui,sans-serif;color:var(--tx)}
.askcard input{height:60px;padding:0 18px;border-radius:18px;border:1px solid rgba(var(--crgb),.45);background:rgba(5,6,12,.6);color:#fff;font:inherit;font-size:21px;outline:none}
.askhint{margin-top:-8px;font-size:16px;line-height:1.45;color:var(--mu,rgba(255,255,255,.7))}
.askcard input:focus{border-color:var(--c)}
.askbtns{justify-content:flex-end}
.volico.eqico{margin-right:10px;color:rgba(236,240,255,.38)}.volico.eqico svg{width:27px;height:27px;transition:stroke-width .2s}.volico.eqico.lit{color:var(--c)}.volico.eqico.lit svg{stroke-width:2.5;filter:drop-shadow(0 0 6px rgba(var(--crgb),.45))}
.eqask{align-items:center;padding-top:0}
.eqcard{gap:18px}
.eqhead{display:flex;align-items:center;justify-content:space-between;gap:14px}
.eqttl{display:flex;flex-direction:column;gap:2px;min-width:0}.eqttl .askq{margin:0}
.eqwho{font-size:15px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.eqtgl{flex:none;display:flex;align-items:center;gap:10px;height:44px;padding:0 6px 0 16px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#fff;font:inherit;font-size:15px;font-weight:600}
.eqtgl i{position:relative;width:46px;height:28px;border-radius:999px;background:rgba(255,255,255,.18);transition:background .2s}
.eqtgl i::after{content:'';position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:transform .2s}
.eqtgl.on{border-color:rgba(var(--crgb),.5)}.eqtgl.on i{background:var(--c)}.eqtgl.on i::after{transform:translateX(18px)}
.eqpre{gap:10px}
.eqsl{display:flex;flex-direction:column;gap:14px;transition:opacity .2s}.eqsl.off{opacity:.45}
.eqrow{display:grid;grid-template-columns:70px 1fr 72px;align-items:center;gap:14px}
.eqlbl{font-size:17px;font-weight:600}.eqval{font-size:16px;text-align:right;font-variant-numeric:tabular-nums;color:var(--mut)}
.eqrow input{-webkit-appearance:none;appearance:none;width:100%;height:36px;background:transparent;margin:0;padding:0;border:none;border-radius:0;box-shadow:none;outline:none}
@media (max-width:700px){.eqrow{grid-template-columns:56px 1fr 54px;gap:10px}.eqval{font-size:15px}.eqpre{gap:8px}.eqpre .pill.sm{padding:0 13px}.eqcard{padding:20px 18px}}
.eqrow input::-webkit-slider-runnable-track{height:8px;border-radius:999px;background:linear-gradient(90deg,rgba(255,255,255,.14),rgba(var(--crgb),.35),rgba(255,255,255,.14))}
.eqrow input::-moz-range-track{height:8px;border-radius:999px;background:linear-gradient(90deg,rgba(255,255,255,.14),rgba(var(--crgb),.35),rgba(255,255,255,.14))}
.eqrow input::-webkit-slider-thumb{-webkit-appearance:none;width:30px;height:30px;margin-top:-11px;border-radius:50%;background:#fff;border:3px solid var(--c);box-shadow:0 4px 12px rgba(0,0,0,.5)}
.eqrow input::-moz-range-thumb{width:24px;height:24px;border-radius:50%;background:#fff;border:3px solid var(--c)}
.eqnote{margin-top:-4px;font-size:14px}
.askq{font-size:20px;font-weight:600;color:#fff;margin:2px 4px;line-height:1.3}
.prog-wrap.live{justify-content:center;min-height:43px}
.liveline{position:relative;display:flex;align-items:center;justify-content:center;height:21px}
.liveline::before{content:'';position:absolute;left:0;right:0;top:50%;height:2px;margin-top:-1px;border-radius:999px;background:rgba(255,255,255,.16)}
.livetag{position:relative;z-index:1;display:inline-flex;align-items:center;gap:8px;height:21px;padding:0 14px;font-size:13px;font-weight:700;letter-spacing:.18em;color:rgba(236,240,255,.92);background:rgba(8,10,20,.6);border-radius:999px}
.livetag i{width:9px;height:9px;border-radius:50%;background:#F87171;box-shadow:0 0 8px rgba(248,113,113,.8);animation:maeplive 2s ease-in-out infinite}
@keyframes maeplive{50%{opacity:.35}}
.volico.sleepico{position:relative;margin-right:10px;color:rgba(236,240,255,.38)}.volico.sleepico svg{width:25px;height:25px}
.volico.sleepico.lit{color:var(--c)}.volico.sleepico.lit svg{stroke-width:2.4;filter:drop-shadow(0 0 6px rgba(var(--crgb),.45))}
.sleepmin{position:absolute;right:-6px;bottom:-4px;min-width:18px;padding:0 4px;border-radius:999px;background:var(--c);color:#05060c;font-size:11px;font-weight:700;line-height:16px;text-align:center}
.qsets{display:flex;flex-wrap:wrap;gap:10px 16px;margin:10px 0 2px}
.qset{display:inline-flex;align-items:center;gap:2px}
.eqtgl.sm{height:38px;padding:0 5px 0 14px;font-size:14px}.eqtgl.sm i{width:40px;height:24px}.eqtgl.sm i::after{width:18px;height:18px}.eqtgl.sm.on i::after{transform:translateX(16px)}
.infob{flex:none;width:36px;height:36px;display:flex;align-items:center;justify-content:center;border:none;background:transparent;color:rgba(226,232,255,.55);border-radius:999px;padding:0}.infob svg{width:20px;height:20px}
.qrow{position:relative;flex:none;border-radius:16px}
.qrow .qitem{touch-action:pan-y;gap:2px;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.qgrip{flex:none;width:44px;height:48px;display:flex;align-items:center;justify-content:center;padding:0;border:none;background:transparent;color:rgba(226,232,255,.5);border-radius:12px;cursor:grab;touch-action:none}
.qgrip svg{width:22px;height:22px}
.sorting .qrow{transition:transform .18s ease}
.sorting .qrow.held{transition:none;z-index:2;cursor:grabbing}
.held .qitem{background:#2A2F45;box-shadow:0 16px 30px -10px rgba(0,0,0,.9)}.held .qgrip{color:#fff}
.qbin{display:none;position:absolute;inset:0;align-items:center;justify-content:flex-end;gap:8px;padding-right:18px;border-radius:16px;background:rgba(248,113,113,.3);color:#fff;font-size:14px;font-weight:600}
.qbin svg{width:20px;height:20px}
.qrow.open .qbin{display:flex}
.qbin.ask{left:auto;width:112px;padding:0;justify-content:center;border:none;font-family:inherit;background:#DC2626}
.qrow.open .qitem{margin-right:118px}.qrow.open .qitem>.circ,.qrow.open .qgrip{display:none}
.swiping{overflow:hidden}.swiping .qbin{display:flex}.swiping.go .qbin{background:#DC2626}
.swiping .qitem{background:#1E2233}
.plpick{display:flex;flex-direction:column;gap:6px;max-height:52vh;overflow-y:auto}
.plrow{flex:none;display:flex;align-items:center;gap:14px;min-height:58px;padding:6px 10px;border:none;border-radius:16px;background:rgba(255,255,255,.06);text-align:left}
.plrow b{min-width:0;font-size:17px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.plnew{display:flex;align-items:center;justify-content:center;background:rgba(var(--grgb),.16);color:var(--g)}.plnew svg{width:22px;height:22px}
.np.down{display:flex!important;padding:24px!important}.np.down .empty{max-width:600px;margin:auto;padding:20px}.np.down h3{line-height:1.2}.np.down .empty svg{width:64px;height:64px;color:var(--mut)}.np.down p{margin:0 0 10px;font-size:17px;line-height:1.45;color:var(--mut)}
.art.lyr{background:rgba(5,6,12,.55);border:1px solid rgba(255,255,255,.1);box-shadow:0 40px 80px -30px rgba(0,0,0,.9),inset 0 1px 0 rgba(255,255,255,.12)}
.lyrbox{position:absolute;inset:0;overflow-y:auto;padding:0 26px;scrollbar-width:none;-webkit-mask-image:linear-gradient(transparent,#000 16%,#000 84%,transparent);mask-image:linear-gradient(transparent,#000 16%,#000 84%,transparent)}
.lyrbox::-webkit-scrollbar{display:none}
.lyrin{padding:45% 0;display:flex;flex-direction:column;gap:18px}
.ll{margin:0;padding:0 4%;font-size:28px;font-weight:600;line-height:1.25;text-align:center;color:#ECF0FF;opacity:.38;cursor:pointer;transition:opacity .35s,transform .35s}
.ll.past{opacity:.22}
.ll.on{color:#fff;opacity:1;transform:scale(1.06)}
.lyrbox.plain .lyrin{padding:60px 0;gap:6px}
.lyrbox.plain .ll{cursor:default;font-size:21px;font-weight:500;opacity:.85}
.lyrnote{margin:0 0 14px;text-align:center;font-size:12px;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:var(--mut)}
.lyrmsg{position:absolute;inset:0;margin:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;font-size:20px;color:var(--mut)}
.lyrbtn svg{color:var(--c)}
.qbtn.lit{border-color:rgba(var(--grgb),.65);background:rgba(var(--grgb),.24)}
@container maep (max-width:1400px){.ll{font-size:30px}.lyrin{gap:16px}}
/* Full screen on tablets: the art grows, so keep all transport buttons on one row. */
:host(.fs) .ctrls{flex-wrap:nowrap}
@container maep (min-width:701px) and (max-width:1400px){:host(.fs) .ctrls{gap:10px}:host(.fs) .sq.sm{width:48px;height:48px;border-radius:16px}:host(.fs) .sq.sm svg{width:21px;height:21px}:host(.fs) .sq.md{width:60px;height:60px;border-radius:20px}:host(.fs) .sq.md svg{width:27px;height:27px}:host(.fs) .bigplay{width:86px;height:86px}:host(.fs) .bigplay svg{width:38px;height:38px}:host(.fs) .stopbtn svg{width:18px;height:18px}}
@container maep (max-width:700px){.ll{font-size:19px}.lyrin{gap:12px}.lyrbox{padding:0 16px}}
.toast{position:fixed;left:50%;bottom:28px;transform:translate(-50%,20px);opacity:0;pointer-events:none;padding:12px 20px;border-radius:999px;background:rgba(10,12,22,.92);border:1px solid rgba(var(--grgb),.45);color:#fff;font:600 14px Outfit,system-ui,sans-serif;transition:all .25s;z-index:9}
.toast.show{opacity:1;transform:translate(-50%,0)}
.toast.bad{border-color:rgba(248,113,113,.6)}
@container maep (max-width:1400px){.nav{min-height:64px;gap:4px}.rail{gap:8px;padding:12px 10px;width:112px}.np{gap:28px;padding:24px 26px}.art{max-width:48%}.title{font-size:36px}.artist{font-size:19px}.ctrls{gap:clamp(6px,1.1cqw,12px);flex-wrap:nowrap}.sq.sm{width:52px;height:52px;border-radius:18px}.sq.sm svg{width:22px;height:22px}.sq.md{width:68px;height:68px;border-radius:22px}.sq.md svg{width:30px;height:30px}.sq.txt{font-size:24px}.stopbtn svg{width:20px;height:20px}.bigplay{width:96px;height:96px}.bigplay svg{width:42px;height:42px}.info{gap:16px}.npbtns{top:14px;right:14px}}
/* Keep album art square: as big as the panel's height allows, up to --artmax of its width (no stretching or cropping). */
@container maep (min-width:901px){@supports (width:1cqw){
.np{container-type:size}
.art{align-self:center;max-width:none;height:auto;width:min(var(--artmax,56cqw),100cqh,calc(100cqw - 474px))}
:host(.fs) .art,:host(.display) .art{--artmax:60cqw}
/* TV views have no buttons beside the cover, so it doesn't leave room for them. */
:host(.display) .art{width:min(60cqw,100cqh)}
}}
@container maep (min-width:901px) and (max-width:1400px){.art{--artmax:48cqw}}
@container maep (max-width:900px){.wrap{flex-direction:column}.rail{width:auto;flex-direction:row;overflow-x:auto}.nav{min-width:84px}.spacer{display:none}.np{padding:24px;flex-wrap:wrap}.art{align-self:auto;width:100%;max-width:100%}.titles{padding-right:0;margin-top:56px}.title{font-size:32px}.spk{grid-template-columns:1fr}}
/* Medium width (e.g. a tablet's main column next to a sidebar): art and song info side by side on top,
   the transport buttons and volume across the full width below, so the space under the art gets used. */
@container maep (min-width:701px) and (max-width:1100px){
:host(.mid) .wrap{flex-direction:row}:host(.mid) .rail{width:120px;flex-direction:column;overflow-x:visible}:host(.mid) .nav{min-width:0}:host(.mid) .nav span{white-space:nowrap}
:host(.mid) .np{display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:1fr auto;align-content:center;column-gap:26px;row-gap:20px;padding:78px 26px 24px;container-type:normal}
:host(.mid) .info{display:contents}
/* .info no longer lifts its children above the blurred wash, so lift them here. */
:host(.mid) .titles,:host(.mid) .prog-wrap,:host(.mid) .ctrls,:host(.mid) .volrow{position:relative;z-index:1}
:host(.mid) .art{grid-column:1;grid-row:1/3;align-self:end;width:min(40cqw,380px);max-width:none;height:auto}
:host(.mid) .titles{grid-column:2;grid-row:1;align-self:end;margin-top:0;padding-right:0}
:host(.mid) .title{font-size:32px}
:host(.mid) .prog-wrap{grid-column:2;grid-row:2;align-self:end;margin-right:0}
:host(.mid) .ctrls,:host(.mid) .volrow{grid-column:1/-1;margin-right:0}
:host(.mid) .ctrls{justify-content:center;flex-wrap:nowrap}
:host(.mid) .gvols{grid-column:1/-1;margin-right:0;position:relative;z-index:1}
:host(.mid) .recent{grid-column:2;grid-row:2;align-self:start}
}
@media (max-width:700px){:host{height:auto}}
@container maep (max-width:700px){
.wrap{flex-direction:column;gap:12px;min-height:0;height:auto}
.rail{width:auto;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);padding:6px;gap:6px;border-radius:20px}
.wrap.pin .rail{position:sticky;top:calc(max(var(--maep-hdr,0px),env(safe-area-inset-top,0px)) + 6px);z-index:5;background:rgba(16,19,32,.94);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 10px 24px rgba(0,0,0,.45)}
.rail [data-v="speakers"]{display:none}
.rail::-webkit-scrollbar{display:none}
.nav{width:auto;min-width:0;min-height:46px;flex:none;border-radius:14px;gap:0}
.nav span{display:none}
.nav svg{width:22px;height:22px}
.spacer,.raildiv{display:none}
.main{gap:12px}
.vtitle{display:none}
.top{width:100%}
.topbtns{width:100%;flex-wrap:wrap;gap:8px}
.topbtns .pill{flex:1 1 auto;justify-content:center;height:44px;font-size:14px;padding:0 12px}
.topbtns .pill.green{flex-basis:100%;order:-1}
.acts{display:flex;gap:8px;width:100%}
.acts .pill{flex:1 1 0;justify-content:center;height:44px;font-size:14px;padding:0 12px}
.main.isnow .top,.main.isnow .topbtns{display:contents}
.main.isnow .topbtns .pill.green{flex:0 0 40px}
/* The fork (task 23): a flatter menu row with "Stop all music" as its last, red button; on Now Playing the speaker
   is picked from "Playing on …", so its own row goes; elsewhere the speaker button is 40px high. */
.rail{padding:4px;gap:4px;border-radius:18px}
.nav{min-height:40px;border-radius:13px}.nav svg{width:21px;height:21px}
.railstop{display:flex;color:var(--r);border-color:rgba(248,113,113,.4);background:rgba(248,113,113,.12)}.railstop svg{width:18px;height:18px}
.topbtns [data-a="stopall"]{display:none}
.acts:not(:has(> :not([data-a="stopall"]))){display:none}
.topbtns .pill.green{height:40px}
.main.isnow.kpick .topbtns .pill.green{display:none}
.main.isnow .acts{order:2}
.view,.view.scroll{overflow:visible;min-height:0;padding-right:0}
.np{flex-direction:column;flex-wrap:nowrap;min-height:0;padding:16px;gap:16px;border-radius:28px}
.art{width:100%;max-width:100%;align-self:stretch;flex:none}
.info{flex:none;width:100%;gap:14px;padding:0}
.titles{margin-top:0}
.title{font-size:26px}.artist{font-size:16px}
.npbtns{position:static;order:5;justify-content:center;flex-wrap:wrap;width:100%}
.npbtns{gap:clamp(6px,2cqw,10px)}
.npbtns .qbtn{flex:1 1 auto;min-width:0;justify-content:center;white-space:nowrap;padding:0 clamp(7px,2.4cqw,18px) 0 clamp(5px,2cqw,14px);gap:clamp(4px,1.2cqw,8px);font-size:clamp(12px,3.4cqw,15px)}
.npbtns .qbtn svg{flex:none;width:clamp(15px,4.4cqw,20px);height:clamp(15px,4.4cqw,20px)}
.npbtns .qbtn span{overflow:hidden;text-overflow:ellipsis}
.fslbl{display:inline}.npbtns .fsbtn{flex-basis:100%;order:-1}
.ctrls{justify-content:space-between;gap:4px;flex-wrap:nowrap}
.sq.sm{width:44px;height:44px;border-radius:14px}.sq.sm svg{width:20px;height:20px}
.sq.md{width:56px;height:56px;border-radius:18px}.sq.md svg{width:26px;height:26px}
.bigplay{width:76px;height:76px}.bigplay svg{width:34px;height:34px}
.stopbtn svg{width:18px;height:18px}
.prog-wrap,.volrow{margin-right:0!important}
.volrow{gap:10px}.volico svg{width:24px;height:24px}
/* The fork: with sleep timer, sound or group buttons, the volume buttons and slider get a row of their own, so the
   slider is wide enough to use. */
.volrow:has(> .vbr){flex-wrap:wrap;justify-content:space-evenly;column-gap:16px;row-gap:12px}.volrow:has(> .vbr) .volico{margin:-6px 0}
.vbr{display:block;flex-basis:100%;height:0}
.vbr ~ .volcol{margin-inline:-12px}
.tray{position:fixed;left:8px;right:8px;top:auto;bottom:96px;height:68vh;width:auto;max-width:none;z-index:20;transform:translateY(120%)}
.tray.open{transform:none}
.grid,.grid.pl{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.tile{padding:8px;border-radius:18px}
.spk{grid-template-columns:1fr}
.scard{flex-wrap:wrap}
/* The fork: power and check / − / + stay on the speaker's name row; “Move music here” goes below it. */
.spick{flex:1 1 0}
.sbtns{display:contents}
.sbtns .pill{order:1;flex:1 1 100%;justify-content:center}
.sctl{order:2}
.tracks{grid-template-columns:1fr}
.searchbox{padding:14px;border-radius:24px}
.sinput{height:52px}.sinput input{font-size:17px}
.libhead .row{flex-wrap:wrap}
.groupbox{padding:14px;gap:10px}
:host(.cardbg) .box > .wrap{padding:10px;border-radius:34px}
.gsum{font-size:17px}
/* 2.7.2: the bottom margin lets the last item (e.g. the bottom speaker) scroll up clear of the floating now-playing bar. */
.mini{position:sticky;bottom:96px;z-index:4;margin-bottom:96px;background:linear-gradient(150deg,rgba(var(--grgb),.2),rgba(255,255,255,.05) 60%),rgba(14,17,28,.95);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
}
.askitem{display:flex;align-items:center;gap:14px;min-width:0}.askitem>div{min-width:0;display:flex;flex-direction:column;gap:3px}
.askitem .askq,.askitem .askhint{margin:0;padding:0}
.askpic{flex:none;width:60px;height:60px;border-radius:13px;overflow:hidden}.askpic.round{border-radius:50%}.askpic img{display:block;width:100%;height:100%;object-fit:cover}
/* The title gets the full width; the heart and add-to-playlist buttons sit on the artist's line (TV views have no buttons). */
:host(:not(.display)) .titles{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:12px;row-gap:6px}
:host(:not(.display)) .titles>*{grid-column:1/-1}:host(:not(.display)) .titles .ttl{display:contents}
:host(:not(.display)) .titles .title{grid-column:1/-1;order:1;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
.titles .title.free{display:block!important;overflow:visible}
.titles .title.mq{display:block!important;overflow:hidden;white-space:nowrap;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 28px),transparent)}
.mqrun{display:inline-flex;gap:48px;will-change:transform}.mqrun>span{flex:none}
:host(:not(.display)) .titles .artist{grid-column:1;order:2}:host(:not(.display)) .titles .ttlbtns{grid-column:2;order:3}:host(:not(.display)) .titles .nowcol{order:4}
.titles .ttlbtns .favbtn{margin-top:0}
@container maep (max-width:1100px){.titles .ttlbtns{gap:8px}.titles .ttlbtns .favbtn{width:46px;height:46px}.titles .ttlbtns .favbtn svg{width:24px;height:24px}}
/* List view: the same tiles as rows (small cover, name, play button at the end). */
.rowsbtn{padding:0 11px}.rowsbtn svg{color:inherit}
.grid.asrows{grid-template-columns:repeat(auto-fill,minmax(400px,1fr));gap:8px 14px}
.asrows .tile{position:relative;display:grid;grid-template-columns:58px minmax(0,1fr);column-gap:14px;align-content:center;align-items:center;padding:8px 66px 8px 8px;border-radius:18px;row-gap:0;min-height:76px}
.asrows .tile .img,.asrows.pl .tile .img{position:static;grid-row:1/span 2;width:58px;height:58px;aspect-ratio:1;border-radius:13px;overflow:hidden;clip-path:none}
.asrows .tile .img.round{border-radius:50%}
.asrows .tile .img img{position:static;display:block;width:58px;height:58px;object-fit:cover;border-radius:13px}.asrows .tile .img.round img{border-radius:50%}
.asrows .tile .img img.broken{display:none}
.asrows .tile .ticon{position:static;width:58px;height:58px}
.asrows .tile .tname{grid-column:2;align-self:end;margin:0;padding:0;font-size:17px;line-height:1.3;text-align:left}.asrows .tile .tname:last-child{grid-row:1/span 2;align-self:center}
.asrows .tile .tsub{grid-column:2;align-self:start;margin:1px 0 0;padding:0;line-height:1.35;text-align:left}
.asrows .tile .tplay,.asrows .tile .img.round .tplay{position:absolute;right:12px;top:50%;bottom:auto;left:auto;transform:translateY(-50%);width:44px;height:44px;opacity:1}
.asrows .tile .tprog{left:86px;right:66px;bottom:5px;height:3px}
.asrows .tile[data-a="podopen"]{padding-right:14px}
/* iPhone: a long-press on a cover opens the card's menu only, not also iOS's own "Save image" box. */
.tile,.tmain{-webkit-touch-callout:none}
/* Long lists: only the rows in view are drawn; the slider / # A–Z bar sits on the right edge. */
.lzbox{position:relative;flex:none;overflow-anchor:none}
.lzg{position:absolute;left:0;right:0;top:0}
.lzph{pointer-events:none;opacity:.5}.lzph .img{background:rgba(255,255,255,.08)}
.view.scroll.lnl,.view.scroll.lns{scrollbar-width:none;overflow-anchor:none;padding-right:36px}
.view.scroll.lnl,.view.scroll.lns{contain:size;min-height:var(--lzmin,360px)}
.view.scroll.lnl::-webkit-scrollbar,.view.scroll.lns::-webkit-scrollbar{display:none}
.lnav{position:fixed;z-index:3;font-family:Outfit,Inter,system-ui,sans-serif;color:var(--tx);touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;outline:none}
.lnav[hidden]{display:none}
.lnav.slider{pointer-events:none;opacity:0;transition:opacity .3s}
.lnav.slider.show,.lnav.slider.held,.lnav.slider:focus-visible{opacity:1}
.lnh{position:absolute;top:0;right:0;width:44px;height:56px;touch-action:none;cursor:grab}
.lnav.show .lnh,.lnav.held .lnh{pointer-events:auto}
.lnh::after{content:'';position:absolute;right:4px;top:4px;width:22px;height:48px;border-radius:11px;background:rgba(226,232,255,.5);box-shadow:0 4px 14px rgba(0,0,0,.4)}
.lnav.held .lnh{cursor:grabbing}.lnav.held .lnh::after,.lnav.slider:focus-visible .lnh::after{background:var(--g)}
@media (hover:hover){.lnav.slider{opacity:.55}.lnav.slider .lnh{pointer-events:auto}.lnav.slider:hover{opacity:1}}
.lnav.letters{display:flex;flex-direction:column;border-radius:15px;background:rgba(255,255,255,.05);cursor:pointer}
.lnav.letters[hidden]{display:none}
.lnav.letters i{flex:1 1 0;min-height:0;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:600;line-height:1;color:rgba(226,232,255,.72);border-radius:8px}
.lnav.letters i.on{background:var(--g);color:var(--gink);font-weight:700}
.lnav.letters:focus-visible{box-shadow:0 0 0 2px var(--c)}
.lnav.letters.tight i:nth-child(even):not(.on){font-size:0}
.lnav.letters.tight i:nth-child(even):not(.on)::after{content:'';width:3px;height:3px;border-radius:50%;background:rgba(226,232,255,.4)}
.lnbub{position:fixed;z-index:4;width:76px;height:76px;display:flex;align-items:center;justify-content:center;border-radius:20px;border:1.5px solid rgba(var(--grgb),.6);background:rgba(10,12,22,.94);color:var(--g);font:700 38px/1 Outfit,Inter,system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .15s}
.lnbub.show{opacity:1}
@container maep (max-width:700px){.grid.asrows{grid-template-columns:minmax(0,1fr);gap:8px}.view.scroll.lns .asrows{padding-right:22px}.view.scroll.lnl,.view.scroll.lns{contain:none;min-height:0}.view.scroll.lns{padding-right:0}.view.scroll.lnl{padding-right:34px}}
/* 2.11.0: favorites heart, power buttons, podcasts, recent searches */
.ttl{display:flex;align-items:flex-start;gap:14px}
.ttl .title{flex:1;min-width:0}
.ttlbtns{flex:none;display:flex;gap:10px}
.favbtn{flex:none;width:56px;height:56px;margin-top:2px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.07);color:rgba(236,240,255,.8);display:flex;align-items:center;justify-content:center}
.favbtn svg{width:28px;height:28px}
.favbtn.on{color:#FB7185;border-color:rgba(251,113,133,.55);background:rgba(251,113,133,.16)}
:host(.fs) .favbtn,:host(.display) .favbtn{display:none}
.sq.dim{opacity:.3;pointer-events:none}
.art>svg{color:rgba(255,255,255,.75)}
.ticon{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.82)}
.ticon svg{width:42%;height:42%}
.tprog{position:absolute;left:10px;right:10px;bottom:10px;height:5px;border-radius:9px;background:rgba(0,0,0,.5);overflow:hidden}
.tile[data-t="audiobook"] .tprog{right:66px}
.tprog i,.eprog i{display:block;height:100%;background:var(--g)}
.pwr{flex:none;width:44px;height:44px;border-radius:999px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:var(--mut);display:flex;align-items:center;justify-content:center}
.pwr svg{width:20px;height:20px}
.pwr.on{color:var(--g);border-color:rgba(var(--grgb),.55);background:rgba(var(--grgb),.14)}
.pshow{display:flex;gap:22px;align-items:center;padding:18px;border-radius:30px;border:var(--bd);background:var(--glass)}
.pimg{position:relative;flex:none;width:160px;height:160px;border-radius:22px;overflow:hidden;display:flex;align-items:center;justify-content:center}
.pimg img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.pimg svg{width:64px;height:64px;color:#fff}
.ptxt{display:flex;flex-direction:column;gap:10px;min-width:0}
.ptxt h3{margin:0;font-size:30px;font-weight:600;line-height:1.1}
.ptxt .muted{margin:0}
.pshow.book .pimg{width:220px;height:220px}.bauth{font-size:19px;font-weight:600}.bprog{display:flex;align-items:center;gap:12px}.bprog .eprog{flex:0 1 280px;min-width:0;margin:0;height:6px}.bprog small{font-size:14px;color:var(--mut);white-space:nowrap}.pshow.book .row{margin-top:6px}.pshow.book .ptxt{flex:1;width:100%}
.eps{display:flex;flex-direction:column;gap:8px}
.erow{display:flex;align-items:center;gap:14px;width:100%;min-height:66px;padding:8px 12px;border-radius:18px;border:none;background:rgba(255,255,255,.05);text-align:left}
.erow .qtxt{flex:1}
.erow .qtxt b{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.eplay{flex:none;width:44px;height:44px;border-radius:999px;display:flex;align-items:center;justify-content:center;background:rgba(var(--grgb),.14);color:var(--g)}
.eplay svg{width:20px;height:20px}
.erow.played{opacity:.6}
.erow.played .eplay{background:rgba(255,255,255,.08);color:var(--mut)}
.eprog{display:block;margin-top:6px;height:4px;width:100%;max-width:280px;border-radius:9px;background:rgba(255,255,255,.14);overflow:hidden}
.recent{display:flex;flex-direction:column;gap:6px}
.rrow{display:flex;align-items:center;gap:6px;border-radius:16px;background:rgba(255,255,255,.05)}
.rmain{flex:1;min-width:0;display:flex;align-items:center;gap:14px;height:52px;padding:0 14px;border:none;background:transparent;text-align:left;font-size:17px}
.rmain svg{width:20px;height:20px;color:var(--mut);flex:none}
.rmain span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.askhint{white-space:pre-line}
.who{display:block;font-size:.5em;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--gl2);margin-bottom:2px}
.lyrbox.tr .ll{font-size:24px}
@container maep (max-width:700px){
.favbtn{width:44px;height:44px;margin-top:0}.favbtn svg{width:22px;height:22px}
.pshow{flex-direction:column;align-items:flex-start;padding:14px;gap:14px}
.pimg{width:120px;height:120px}
.pshow.book .pimg{width:180px;height:180px}
.ptxt h3{font-size:22px}
.lyrbox.tr .ll{font-size:18px}
.pwr{width:40px;height:40px}
}
/* fixed_height / fixed_height_mobile: one height for the card; every page scrolls inside it. */
:host(.fixh) .box > .wrap{height:var(--maep-fh);min-height:0}
:host(.fixh) .view{overflow-y:auto}
/* Now Playing fills the card but never gets squeezed below its content: the page scrolls instead of cutting it off. */
:host(.fixh) .np{min-height:0;flex:1 0 auto}
/* The A–Z lists give the page one screen of height (--lzmin) where the card grows; here the card's height decides. */
:host(.fixh) .view.scroll.lnl,:host(.fixh) .view.scroll.lns{min-height:0}
@container maep (max-width:700px){
:host(.fixhm) .box > .wrap{height:var(--maep-fhm);min-height:0}
:host(.fixhm) .view,:host(.fixhm) .view.scroll{overflow-y:auto}
:host(.fixhm) .np{min-height:0;flex:1 0 auto}
:host(.fixhm) .view.scroll.lnl,:host(.fixhm) .view.scroll.lns{min-height:0}
/* On Now Playing the top buttons sit right in the card's column (display:contents): keep them from growing into the free height. */
:host(.fixhm) .main.isnow .topbtns > *{flex:none}
/* The mini player sits at the bottom of the card instead of floating 96px above the screen's bottom edge. */
:host(.fixhm) .mini{position:relative;bottom:auto;margin-bottom:0}
/* Slightly smaller controls, so cover, buttons and volume all fit a phone screen. */
:host(.fixhm) .np{gap:12px;padding:14px}
:host(.fixhm) .sq.sm{width:40px;height:40px;border-radius:13px}:host(.fixhm) .sq.sm svg{width:18px;height:18px}
:host(.fixhm) .sq.md{width:48px;height:48px;border-radius:16px}:host(.fixhm) .sq.md svg{width:22px;height:22px}
:host(.fixhm) .bigplay{width:62px;height:62px}:host(.fixhm) .bigplay svg{width:28px;height:28px}
:host(.fixhm) .npbtns .qbtn{height:42px}
}
/* cover_style: overlap — the info panel slides over the cover. Its padding is cancelled by its margin, so nothing
   moves until it overlaps; then it gets a frosted background. */
.np.ovm{--ovp:12px}
.np.ovm .info{z-index:3;box-sizing:border-box;width:calc(100% + 2 * var(--ovp));padding:var(--ovp);margin:0 calc(-1 * var(--ovp)) calc(-1 * var(--ovp));border-radius:24px}
/* The station logo moves up to the bottom of the part of the cover still in view. */
.np.ovl .info{margin-bottom:0}
.np.ovl .stbadge{left:8px;bottom:calc(var(--lap,0px) + var(--ovp) + 8px)}
.np.ovl .info{background:rgba(10,12,22,.62);-webkit-backdrop-filter:blur(22px) saturate(1.3);backdrop-filter:blur(22px) saturate(1.3);box-shadow:0 -18px 40px -12px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.1)}
/* cover_style: background — the cover fills all of Now Playing, a dark gradient from a little above the title
   (--bgh, set by _artFit) keeps the song and controls readable. */
.np.bgc{justify-content:flex-end}
.np.bgc > .wash{display:none}
.np.bgc > .art{position:absolute;inset:0;z-index:0;grid-area:auto;align-self:stretch;justify-self:stretch;width:auto;max-width:none;height:auto;aspect-ratio:auto;margin:0;border-radius:0;box-shadow:none;overflow:hidden}
.np.bgc > .art.badged{overflow:hidden}
.np.bgc .stbadge{left:16px;top:16px;bottom:auto;width:min(16%,88px)}
.np.bgc::after{content:'';position:absolute;inset:0;z-index:0;pointer-events:none;
  background:linear-gradient(180deg,rgba(8,10,18,0) calc(100% - var(--bgh,60%) - 90px),rgba(8,10,18,.62) calc(100% - var(--bgh,60%)),rgba(8,10,18,.9) 100%)}
/* Buttons on the cover: a dark frosted fill so they stand out from bright covers. A button that can't be used (shuffle
   and repeat on the radio) keeps its fill and dims only its icon, instead of fading away into the picture. */
.np.bgc:not(.drw) .sq:not(.lit):not(.stopbtn),.np.bgc:not(.drw) .favbtn{background:rgba(10,12,22,.5);border-color:rgba(255,255,255,.18);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.np.bgc .sq.dim{opacity:1}.np.bgc .sq.dim > *{opacity:.3}
.np.bgc .volico svg{filter:drop-shadow(0 1px 4px rgba(0,0,0,.75))}
.np.bgc .vol{background:rgba(10,12,22,.45)}
.np.bgc .info,.np.bgc .titles,.np.bgc .prog-wrap,.np.bgc .ctrls,.np.bgc .volrow{position:relative;z-index:1}
.np.bgc .info{justify-content:flex-end}
.np.bgc .prog-wrap,.np.bgc .volrow,.np.bgc .gvols{margin-right:0}
@container maep (min-width:701px){.np.bgc .ctrls{justify-content:center}}  /* the phone layout spreads them across */
/* cover_style: drawer — the song and controls on a frosted drawer with a grip; shut (dshut) it keeps only the title
   and play / pause, so the whole cover shows. */
.dgrip{display:none}
.np.drw::after{display:none}
.np.drw .info{box-sizing:border-box;padding:4px 16px 16px;border-radius:26px;border:1px solid rgba(255,255,255,.12);background:rgba(10,12,22,.6);-webkit-backdrop-filter:blur(22px) saturate(1.3);backdrop-filter:blur(22px) saturate(1.3);box-shadow:0 -18px 40px -12px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.1)}
.np.drw .dgrip{display:flex;align-items:center;justify-content:center;align-self:center;width:120px;height:30px;margin:0 auto 6px;padding:0;border:none;background:transparent;touch-action:none;cursor:grab}
.np.drw .dgrip i{display:block;width:44px;height:5px;border-radius:999px;background:rgba(255,255,255,.5)}
.np.drw .titles{touch-action:none}
.np.drw .info{align-self:flex-end}  /* wide layout: at the bottom, not the full height */
:host(.mid) .np.drw{grid-template-rows:minmax(0,1fr);align-content:stretch}
:host(.mid) .np.drw .info{display:flex;grid-column:1/-1;grid-row:1/-1;align-self:end}
:host(.mid) .np.drw .titles,:host(.mid) .np.drw .prog-wrap{align-self:stretch}
.np.drw.dshut .info{flex-direction:row;flex-wrap:wrap;align-items:center;gap:6px 14px}
.np.drw.dshut .dgrip{flex-basis:100%}
.np.drw.dshut .titles{flex:1 1 0;min-width:0}
.np.drw.dshut .ctrls{display:contents}
.np.drw.dshut .ctrls > :not(.bigplay),.np.drw.dshut .prog-wrap,.np.drw.dshut .volrow,.np.drw.dshut .gvols,.np.drw.dshut .recent{display:none}
.np.drw.dshut .bigplay{flex:none;width:60px;height:60px}.np.drw.dshut .bigplay svg{width:26px;height:26px}
@container maep (max-width:700px){.np.drw.dshut > .npbtns{display:none}}
.np.bgc .title,.np.bgc .artist,.np.bgc .kicker{text-shadow:0 1px 12px rgba(0,0,0,.6)}
:host(.mid) .np.bgc{grid-template-columns:minmax(0,1fr)}
:host(.mid) .np.bgc .titles,:host(.mid) .np.bgc .prog-wrap{grid-column:1}
@container maep (max-width:700px){.np.bgc > .npbtns{position:relative;inset:auto;z-index:1}}
/* cover_fit — the whole cover as a square at the top (--fitt / --fitw from _artFit), over its blurred copy. */
.np.bgc.fitc > .wash{display:block}
.np.bgc.fitc > .wash.artbg{filter:blur(var(--maep-blur,10px)) saturate(1.3) brightness(.6)}
.np.bgc.fitc > .art{z-index:1;inset:auto;top:var(--fitt,20px);left:calc(50% - var(--fitw,200px) / 2);width:var(--fitw,200px);height:var(--fitw,200px);border-radius:24px;box-shadow:0 30px 60px -20px rgba(0,0,0,.85),inset 0 1px 0 rgba(255,255,255,.3)}
.np.bgc.fitc > .art.badged{overflow:visible}
.np.bgc.fitc .stbadge{left:-10px;top:auto;bottom:-10px;width:22%}
/* cover_style: sticky — the cover sticks to the top of the scrolling page (overflow:clip keeps .np from being the
   scroller) and the frosted info panel scrolls over it. */
.np.stk{overflow:clip;--ovp:12px}
.np.stk > .art{position:sticky;top:var(--stkt,14px);z-index:0}
.np.stk .info{position:relative;z-index:3;box-sizing:border-box;width:calc(100% + 2 * var(--ovp));margin:0 calc(-1 * var(--ovp));padding:var(--ovp);border-radius:24px;background:rgba(10,12,22,.62);-webkit-backdrop-filter:blur(22px) saturate(1.3);backdrop-filter:blur(22px) saturate(1.3);box-shadow:0 -18px 40px -12px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.1)}
@container maep (max-width:700px){.np.stk > .npbtns{position:relative;inset:auto;z-index:3}}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.np.stk .info,.np.ovl .info,:host .gvols.gvpop{background:rgba(10,12,22,.92)}}
/* fixed_height: each speaker's volume as a panel that opens upward over Now Playing (placed by _gvFit). */
:host .np .gvols.gvpop{position:absolute;z-index:6;visibility:hidden;box-sizing:border-box;margin:0;grid-column:auto;grid-row:auto;padding:12px 14px;gap:10px;border-radius:20px;overflow-y:auto;
  background:rgba(10,12,22,.72);-webkit-backdrop-filter:blur(22px) saturate(1.3);backdrop-filter:blur(22px) saturate(1.3);border:1px solid rgba(255,255,255,.12);box-shadow:0 18px 40px -10px rgba(0,0,0,.7)}

`;

/* ---------- Visual editor ----------
 * Shown in the card dialog in place of YAML. Uses Home Assistant's own ha-form,
 * so speakers, scripts and switches are picked from dropdowns.
 * Options left at their defaults are removed from the YAML to keep it short.
 * Top buttons (chips) and saved one-tap groups (presets) are kept as they are and edited in YAML.
 */
const MAEP_ED_DEFAULTS = {
  show_stop_all: true, follow_playing: true, volume_step: 5, show_playing_on: true, group_volume: true,
  show_discover: true, show_playlists: true, show_artists: true, show_albums: true, show_radio: true, show_podcasts: true, show_search: true,
  favorites: true, add_to_playlist: true, power_buttons: true, transcripts: true,
  fullscreen_idle: 15, fullscreen_return: 120, background_blur: 70, min_art_width: 400,
  instant_mix: true, equalizer: true, sleep_timer: true, queue_settings: true, mix_size: 50, mix_provider: 'plex',
  discover_rows: 12, search_limit: 12, genre_limit: 24, genre_min_tracks: 15, genre_shuffle_size: 100,
  show_group_members: false, show_speaker_tips: true, cover_fit: false,
};
const MAEP_ED_LABELS = {
  entity: 'Default speaker',
  include: 'Only show these speakers',
  exclude: 'Hide these speakers',
  pinned: 'Pin to the top of the speaker list',
  no_group: 'Never group these speakers',
  show_group_members: 'Also list the speakers of a sync group on their own',
  show_speaker_tips: 'Show the tips on the Speakers page',
  card_background: 'Card background color',
  maep_cardbg_cover: 'Card background from the song’s cover',
  card_background_opacity: 'Card background opacity',
  compact: 'Compact layout (small tablets)',
  min_height: 'Minimum card height',
  fixed_height: 'Fixed card height (pixels or “screen”)',
  fixed_height_mobile: 'Fixed card height on narrow cards (pixels or “screen”)',
  cover_style: 'Cover on Now Playing',
  cover_fit: 'Cover as the background: show the whole cover',
  cover_style_mobile: 'Phone layout',
  cover_style_medium: 'Two-column layout',
  cover_style_wide: 'Wide layout',
  background_blur: 'Background art blur',
  min_art_width: 'Find sharper art below this width',
  display_only: 'Display only (TV / wall screen, no buttons)',
  home_path: 'Home button goes to (dashboard path)',
  show_stop_all: 'Show the Stop all music button',
  show_playing_on: 'Show “Playing on …” above the song title',
  stop_all_script: 'Stop all music script',
  show_discover: 'Discover',
  show_playlists: 'Playlists',
  show_artists: 'Artists',
  show_albums: 'Albums',
  show_radio: 'Radio',
  show_podcasts: 'Podcasts (and audiobooks)',
  show_search: 'Search',
  favorites: 'Show the favorite heart and Favorites filter',
  add_to_playlist: 'Show the “Add to a playlist” button',
  power_buttons: 'Show power buttons on the Speakers screen',
  transcripts: 'Show the Transcript button for podcast episodes',
  fullscreen: 'Allow full screen',
  fullscreen_idle: 'Go full screen after no touches for',
  fullscreen_return: 'After leaving full screen, wait before going back',
  lyrics: 'Show the Lyrics button',
  lyrics_entity: 'Share lyrics on/off across screens with this switch',
  lyrics_offset: 'Lyrics timing adjustment',
  save_playlist: 'Show Save (queue as a playlist)',
  equalizer: 'Show the Sound (equalizer) button',
  sleep_timer: 'Show the sleep timer button',
  queue_settings: 'Show Smart fades and Autoplay in Up next',
  swipe_remove: 'Swiping a song in Up next',
  follow_playing: 'Switch to the speaker that starts playing',
  volume_step: 'Volume button step',
  group_volume: 'Group volume (grouped speakers: one bar for the group, a button for each speaker)',
  instant_mix: 'Show the Instant mix button',
  mix_provider: 'Instant Mix source',
  mix_size: 'Instant Mix length (songs)',
  this_device: 'Offer “This device” as a speaker (experimental)',
  ma_token: 'Music Assistant access token',
  this_device_url: 'Music Assistant address for “This device”',
  sendspin_library: 'Location of ma-easy-player-sendspin.js',
  ma_url: 'Music Assistant web address',
  config_entry_id: 'Music Assistant config entry ID',
  language: 'Language',
  artist_tap: 'Tapping an artist',
  album_tap: 'Tapping an album',
  playlist_tap: 'Tapping a playlist',
  playlist_tiles: 'Playlist tiles',
  return_to_now: 'Back to Now Playing after (seconds)',
  keep_awake: 'Keep the screen on',
  radio_stale: 'Radio: show the station after (seconds)',
  cover_swipe: 'Swipe the cover to skip',
  recent_count: 'Recently heard (entries)',
  list_nav: 'Long lists: move through them with',
  library_view: 'Library pages start as',
  ma_username: 'Music Assistant user',
  color_theme: 'Color',
  station_badge: 'Show the station logo on the song cover (radio)',
  discover_rows: 'Discover page rows',
  genre_limit: 'Genres shown on Discover',
  genre_min_tracks: 'Hide genres with fewer songs than',
  genre_shuffle_size: 'Genre shuffle length (songs)',
  search_limit: 'Search results per type',
};
const MAEP_ED_HELP = {
  cover_fit: 'With the cover as the background or a drawer: the whole cover sits as a square at the top, over a blurred copy of itself that fills the rest.',
  cover_style_mobile: 'Instead of the setting above, for a card 700 px wide or narrower.',
  cover_style_medium: 'Instead of the setting above, where the cover sits beside the song with the buttons below (cards about 700–1100 px wide).',
  cover_style_wide: 'Instead of the setting above, for wider cards, e.g. in a panel view.',
  card_background: 'A color behind the whole card instead of leaving it see-through. With only an opacity, your theme’s card color is used.',
  card_background_opacity: '0 = see-through, 100 = solid (the default once a color is set).',
  maep_cardbg_cover: 'A dark shade of the cover’s strongest color behind the whole card, changing with each song (card_background: cover).',
  entity: 'The speaker the card starts on.',
  show_podcasts: 'Shows by itself once Music Assistant has podcasts or audiobooks.',
  favorites: 'A heart on Now Playing marks the song or station as a Music Assistant favorite; library pages get a Favorites filter. Needs Music Assistant Queue Actions.',
  add_to_playlist: 'A button beside the heart on Now Playing adds the current song to one of your playlists. Needs Music Assistant Queue Actions.',
  power_buttons: 'Only for speakers with a power control set in Music Assistant (Settings → Players → the speaker), such as a receiver or TV.',
  transcripts: 'Appears in place of Lyrics for episodes that publish a transcript, and follows along like lyrics.',
  equalizer: 'Bass, mid and treble from Music Assistant, left of the volume icon. Needs Music Assistant Queue Actions.',
  sleep_timer: 'A moon button left of the volume: music stops by itself after 15–90 minutes, using Music Assistant’s own timer. Needs Music Assistant Queue Actions.',
  swipe_remove: 'Show a Remove button to tap, or remove the song right away.',
  queue_settings: 'Switches at the top of Up next for Music Assistant’s Smart fades (crossfade) and Autoplay. Needs Music Assistant Queue Actions.',
  include: 'Leave empty to show every Music Assistant speaker.',
  no_group: 'They can be played to directly but never get an Add button.',
  min_height: 'Default is 640. Lower it for small screens.',
  fixed_height: 'Keeps the card at one height; every page scrolls inside it. Enter a number (pixels, e.g. 700) or screen to fit the visible screen below the Home Assistant top bar. Empty: the card grows with its content. With a fixed height, the options for the cover show below.',
  fixed_height_mobile: 'Used when the card is 700 px wide or narrower (phone layout). Empty: same as above.',
  cover_style: 'With a fixed card height, when Now Playing doesn’t fit: make the cover smaller, or slide the song and controls over it (phone layout). As the background, the cover always fills all of Now Playing, with the song and controls on top (every layout). In a drawer: the same, and the drawer folds down to the title and play / pause (drag or tap its grip). Sticky: the cover stays at the top and the song and controls scroll over it (phone layout).',
  show_discover: 'Turn off any menu button you don’t use. Now Playing always shows.',
  stop_all_script: 'Optional. Leave empty and Stop all music stops every playing speaker.',
  mix_provider: 'Tried first for the mix. Plex works best. Songs it doesn’t have use the service they’re playing from (Tidal, Spotify, …).',
  background_blur: 'How soft the album-art background is. 0 shows the art sharp; the default is 70.',
  min_art_width: 'Art narrower than this (like SiriusXM thumbnails) is swapped for a sharper copy from iTunes or MusicBrainz when the artist matches. 0 turns it off; the default is 400.',
  home_path: 'Example: /fire-tablet/home. Leave empty for no Home button.',
  fullscreen_idle: 'Only on Now Playing while music is playing. 0 turns automatic full screen off.',
  lyrics_entity: 'An input_boolean. Leave empty and each screen remembers its own choice.',
  lyrics_offset: 'Negative numbers show lyrics later. Use it if one screen runs ahead.',
  this_device: 'Adds a “This phone / This browser” row to the Speakers screen. Turning it on makes the screen showing the card a Music Assistant speaker. On phones, use Chrome: the Home Assistant app stops the music when the screen locks.',
  ma_token: 'Optional. Leave empty and each device asks for a token once and keeps it to itself. A token here is visible to anyone who can edit this dashboard.',
  this_device_url: 'Leave empty to use the Music Assistant web address. Needs to be https if the dashboard is opened through https.',
  sendspin_library: 'Leave empty: it’s found next to the card file, or downloaded from GitHub.',
  ma_url: 'Leave empty to use this address on port 8095.',
  config_entry_id: 'Leave empty to find it automatically.',
  search_limit: 'How many songs, artists, albums, … Search shows of each kind. The default is 12.',
  list_nav: 'On long A–Z lists of artists, albums, playlists, stations and audiobooks.',
  library_view: 'The button at the top of those pages switches between tiles and a list, and each screen remembers it.',
  ma_username: 'Your username in Music Assistant (Settings → Users). Favorites, library pages and search then show what you see in the Music Assistant app. Empty: the account of the Home Assistant integration.',
  color_theme: 'The accent color of buttons, bars and highlights. From the song’s cover: it changes with each song (grey covers keep green).',
  station_badge: 'While a radio station plays a song with its own cover, the station logo shows as a small badge on it.',
  artist_tap: 'Show their albums (good for audio drama series), or start playing the artist right away.',
  album_tap: 'Show its songs first, or start playing the album right away.',
  playlist_tap: 'Show its songs first, or start playing the playlist right away. The play button on a tile always plays right away.',
  playlist_tiles: 'Square shows the whole cover, like albums. Wide cuts off its top and bottom.',
  radio_stale: 'Some stations keep the last song title through ads and news. After this long with the same song, the station shows again. 0 = off, default 420.',
  cover_swipe: 'On Now Playing, swipe the cover left for the next track and right for the previous one.',
  recent_count: 'While nothing plays, Now Playing shows what was played last (this speaker first). Number of entries, 0 = off.',
  return_to_now: 'With no touch for this long, any other page goes back to Now Playing. 0 = off. Handy on wall tablets.',
  keep_awake: 'Stops the screen from turning off: while music plays, or always while the card is open. Only when the dashboard is opened through a secure (https) address; the Home Assistant app or a browser may not allow it.',
  language: 'Leave empty to follow the language set in your Home Assistant profile.',
};

class MAEasyPlayerCardEditor extends HTMLElement {
  setConfig(config) { this._config = Object.assign({}, config || {}); maepSetLang(this._hass, this._config); this._render(); }
  set hass(hass) { this._hass = hass; const ch = maepSetLang(hass, this._config); if (this._form && !ch) this._form.hass = hass; else this._render(); }

  connectedCallback() {
    /* Make sure HA has loaded its pickers (ha-form, entity picker) before the form draws. */
    if (!customElements.get('ha-form') || !customElements.get('ha-entity-picker')) {
      try {
        if (window.loadCardHelpers) window.loadCardHelpers().then((h) => h.createCardElement({ type: 'entities', entities: [] }))
          .then((c) => c && c.constructor.getConfigElement && c.constructor.getConfigElement()).then(() => this._render()).catch(() => {});
      } catch (e) { /* ignore */ }
    }
    this._render();
  }

  _speakers() {
    const H = this._hass, c = this._config || {};
    if (!H) return [];
    const inc = [].concat(c.include || []), ex = new Set([].concat(c.exclude || []));
    let list = inc.length ? inc : Object.keys(H.states).filter((e) => e.startsWith('media_player.') && H.states[e].attributes.mass_player_type && !ex.has(e));
    /* Keep speakers that already have a setting, even if they're not in the list. */
    ['before_play_scripts', 'volume_entities', 'mute_scripts', 'mute_states'].forEach((k) => Object.keys(c[k] || {}).forEach((e) => { if (!list.includes(e)) list = list.concat(e); }));
    const nm = (e) => (H.states[e] && H.states[e].attributes.friendly_name) || e;
    return list.slice().sort((a, b) => nm(a).localeCompare(nm(b))).map((e) => ({ e, n: nm(e) }));
  }

  _schema() {
    const c = Object.assign({}, MAEP_ED_DEFAULTS, this._config);
    const mp = { entity: { domain: 'media_player' } }, mpMany = { entity: { domain: 'media_player', multiple: true } };
    const num = (min, max, step, unit) => ({ number: Object.assign({ min, max, step, mode: 'box' }, unit ? { unit_of_measurement: unit } : {}) });
    const sp = this._speakers();
    const perSpeaker = (name, title, sel) => ({ type: 'expandable', name, title, icon: 'mdi:speaker',
      schema: sp.length ? sp.map((s) => ({ name: s.e, label: s.n, selector: sel })) : [] });
    /* Cover options only mean something with a fixed height; cover_fit only with the cover as the background or a
       drawer in some layout. */
    const fixed = !!(c.fixed_height || c.fixed_height_mobile), CS = ['cover_style', 'cover_style_mobile', 'cover_style_medium', 'cover_style_wide'];
    const bgAny = CS.some((k) => c[k] === 'background' || c[k] === 'drawer');
    const out = [
      { name: 'entity', selector: mp },
      { type: 'expandable', name: 'maep_speakers', flatten: true, title: T_('Speakers'), icon: 'mdi:speaker-multiple', schema: [
        { name: 'include', selector: mpMany },
        { name: 'exclude', selector: mpMany },
        { name: 'pinned', selector: mpMany },
        { name: 'no_group', selector: mpMany },
        { name: 'show_group_members', selector: { boolean: {} } },
        { name: 'show_speaker_tips', selector: { boolean: {} } },
        { name: 'follow_playing', selector: { boolean: {} } },
        perSpeaker('before_play_scripts', T_('Wake speakers before playing (script per speaker)'), { entity: { domain: 'script' } }),
      ] },
      { type: 'expandable', name: 'maep_look', flatten: true, title: T_('Look'), icon: 'mdi:palette-outline', schema: [
        { name: 'color_theme', selector: { select: { mode: 'dropdown', options: [['', 'Green'], ['pink', 'Pink'], ['blue', 'Blue'], ['purple', 'Purple'], ['orange', 'Orange'], ['teal', 'Teal'], ['ha', 'Home Assistant (accent color)'], ['ha_primary', 'Home Assistant (primary color)'], ['cover', 'From the song’s cover']].map(([value, l]) => ({ value, label: T_(l) })) } } },
        { name: 'maep_cardbg_cover', selector: { boolean: {} } },
        ...(c.card_background === 'cover' ? [] : [{ name: 'card_background', selector: { color_rgb: {} } }]),
        { name: 'card_background_opacity', selector: { number: { min: 0, max: 100, step: 5, mode: 'slider', unit_of_measurement: '%' } } },
        { name: 'background_blur', selector: { number: { min: 0, max: 150, step: 5, mode: 'slider', unit_of_measurement: 'px' } } },
        { name: 'station_badge', selector: { boolean: {} } },
      ] },
      { type: 'expandable', name: 'maep_layout', flatten: true, title: T_('Layout and cover'), icon: 'mdi:view-dashboard-outline', schema: [
        { name: 'fixed_height', selector: { text: {} } },
        { name: 'fixed_height_mobile', selector: { text: {} } },
        ...(fixed ? [
          { name: 'cover_style', selector: { select: { mode: 'dropdown', options: [['', 'Make it smaller'], ['overlap', 'Slide the controls over it'], ['background', 'Cover as the background'], ['drawer', 'Controls in a drawer over the cover'], ['sticky', 'Cover stays, the rest scrolls over it']].map(([value, l]) => ({ value, label: T_(l) })) } } },
          { type: 'expandable', name: 'maep_cover_layouts', flatten: true, title: T_('Cover: different per layout'), icon: 'mdi:devices', schema: [
            ...['cover_style_mobile', 'cover_style_medium', 'cover_style_wide'].map((name) => ({ name, selector: { select: { mode: 'dropdown', options: [['', 'Same as above'], ['shrink', 'Make it smaller'], ['overlap', 'Slide the controls over it'], ['background', 'Cover as the background'], ['drawer', 'Controls in a drawer over the cover'], ['sticky', 'Cover stays, the rest scrolls over it']].map(([value, l]) => ({ value, label: T_(l) })) } } })),
          ] },
          ...(bgAny ? [{ name: 'cover_fit', selector: { boolean: {} } }] : []),
        ] : []),
        { name: 'min_height', selector: num(200, 2000, 10, 'px') },
        { name: 'compact', selector: { boolean: {} } },
        { name: 'display_only', selector: { boolean: {} } },
      ] },
      { type: 'expandable', name: 'maep_now', flatten: true, title: T_('Now Playing'), icon: 'mdi:play-circle-outline', schema: [
        { name: 'show_playing_on', selector: { boolean: {} } },
        { name: 'cover_swipe', selector: { boolean: {} } },
        { name: 'recent_count', selector: { number: { min: 0, max: 12, mode: 'box' } } },
        { name: 'radio_stale', selector: { number: { min: 0, max: 1800, step: 30, mode: 'box', unit_of_measurement: 's' } } },
        { name: 'return_to_now', selector: { number: { min: 0, max: 1800, step: 10, mode: 'box', unit_of_measurement: 's' } } },
        { name: 'keep_awake', selector: { select: { mode: 'dropdown', options: [['', 'Off'], ['playing', 'While music plays'], ['always', 'Always']].map(([value, l]) => ({ value, label: T_(l) })) } } },
      ] },
      { type: 'expandable', name: 'maep_menu', flatten: true, title: T_('Menu buttons'), icon: 'mdi:menu', schema: [
        ...MENU_OPTIONAL.map((id) => ({ name: 'show_' + id, selector: { boolean: {} } })),
        { name: 'show_stop_all', selector: { boolean: {} } },
        ...(c.show_stop_all !== false ? [{ name: 'stop_all_script', selector: { entity: { domain: 'script' } } }] : []),
        { name: 'home_path', selector: { text: {} } },
      ] },
      { type: 'expandable', name: 'maep_library', flatten: true, title: T_('Library'), icon: 'mdi:music-box-multiple-outline', schema: [
        { name: 'ma_username', selector: { text: {} } },
        { name: 'library_view', selector: { select: { mode: 'dropdown', options: [['', 'Tiles'], ['list', 'A list']].map(([value, l]) => ({ value, label: T_(l) })) } } },
        { name: 'list_nav', selector: { select: { mode: 'dropdown', options: [['', 'A slider on the right edge'], ['letters', 'A # A–Z bar'], ['off', 'Neither (Load more button)']].map(([value, l]) => ({ value, label: T_(l) })) } } },
        { name: 'artist_tap', selector: { select: { mode: 'dropdown', options: [['', 'Show their albums'], ['play', 'Play the artist']].map(([value, l]) => ({ value, label: T_(l) })) } } },
        { name: 'album_tap', selector: { select: { mode: 'dropdown', options: [['', 'Show its songs'], ['play', 'Play the album']].map(([value, l]) => ({ value, label: T_(l) })) } } },
        { name: 'playlist_tap', selector: { select: { mode: 'dropdown', options: [['', 'Show its songs'], ['play', 'Play the playlist']].map(([value, l]) => ({ value, label: T_(l) })) } } },
        { name: 'playlist_tiles', selector: { select: { mode: 'dropdown', options: [['', 'Wide'], ['square', 'Square']].map(([value, l]) => ({ value, label: T_(l) })) } } },
      ] },
      { type: 'expandable', name: 'maep_features', flatten: true, title: T_('Playback'), icon: 'mdi:playlist-music', schema: [
        { name: 'favorites', selector: { boolean: {} } },
        { name: 'add_to_playlist', selector: { boolean: {} } },
        { name: 'save_playlist', selector: { boolean: {} } },
        { name: 'queue_settings', selector: { boolean: {} } },
        { name: 'swipe_remove', selector: { select: { mode: 'dropdown', options: [['', 'Shows a Remove button'], ['instant', 'Removes it right away']].map(([value, l]) => ({ value, label: T_(l) })) } } },
        { name: 'sleep_timer', selector: { boolean: {} } },
        { name: 'equalizer', selector: { boolean: {} } },
        { name: 'power_buttons', selector: { boolean: {} } },
        { name: 'instant_mix', selector: { boolean: {} } },
        ...(c.instant_mix !== false ? [
          { name: 'mix_provider', selector: { text: {} } },
          { name: 'mix_size', selector: num(10, 200, 5) },
        ] : []),
      ] },
      { type: 'expandable', name: 'maep_volume', flatten: true, title: T_('Volume'), icon: 'mdi:volume-high', schema: [
        { name: 'volume_step', selector: num(1, 25, 1, '%') },
        { name: 'group_volume', selector: { boolean: {} } },
        perSpeaker('volume_entities', T_('Volume control (receiver or number helper per speaker)'), { entity: { domain: ['media_player', 'input_number'] } }),
        perSpeaker('mute_scripts', T_('Mute button (script per speaker)'), { entity: { domain: 'script' } }),
        perSpeaker('mute_states', T_('Mute icon (on/off helper per speaker)'), { entity: { domain: 'input_boolean' } }),
      ] },
      { type: 'expandable', name: 'maep_lyrics', flatten: true, title: T_('Lyrics and transcripts'), icon: 'mdi:microphone-variant', schema: [
        { name: 'lyrics', selector: { boolean: {} } },
        { name: 'transcripts', selector: { boolean: {} } },
        ...(c.lyrics ? [
          { name: 'lyrics_entity', selector: { entity: { domain: 'input_boolean' } } },
          { name: 'lyrics_offset', selector: num(-10, 10, 0.5, 's') },
        ] : []),
      ] },
      { type: 'expandable', name: 'maep_fs', flatten: true, title: T_('Full screen'), icon: 'mdi:fullscreen', schema: [
        { name: 'fullscreen', selector: { boolean: {} } },
        ...(c.fullscreen ? [
          { name: 'fullscreen_idle', selector: num(0, 3600, 1, 's') },
          { name: 'fullscreen_return', selector: num(0, 3600, 1, 's') },
        ] : []),
      ] },
      { type: 'expandable', name: 'maep_td', flatten: true, title: T_('This device as a speaker (experimental)'), icon: 'mdi:cellphone-sound', schema: [
        { name: 'this_device', selector: { boolean: {} } },
        ...(c.this_device ? [
          { name: 'ma_token', selector: { text: { type: 'password' } } },
          { name: 'this_device_url', selector: { text: {} } },
          { name: 'sendspin_library', selector: { text: {} } },
        ] : []),
      ] },
      { type: 'expandable', name: 'maep_adv', flatten: true, title: T_('Advanced'), icon: 'mdi:cog-outline', schema: [
        { name: 'ma_url', selector: { text: {} } },
        { name: 'config_entry_id', selector: { text: {} } },
        { name: 'language', selector: { select: { mode: 'dropdown', options: [{ value: '', label: T_('Automatic (Home Assistant language)') }, { value: 'en', label: 'English' }, { value: 'de', label: 'Deutsch' }] } } },
        { name: 'min_art_width', selector: { number: { min: 0, max: 1000, step: 50, mode: 'box', unit_of_measurement: 'px' } } },
        { name: 'search_limit', selector: num(5, 200, 5) },
        { name: 'discover_rows', selector: num(1, 50, 1) },
        { name: 'genre_limit', selector: num(1, 100, 1) },
        { name: 'genre_min_tracks', selector: num(0, 500, 1) },
        { name: 'genre_shuffle_size', selector: num(10, 500, 10) },
      ] },
    ];
    return out;
  }

  _render() {
    if (!this._config) return;
    if (!this._root) {
      this._root = this.attachShadow({ mode: 'open' });
      this._root.innerHTML = `<style>
          .note { margin: 4px 0 12px; padding: 10px 12px; border-radius: 10px; font-size: 13px; line-height: 1.45;
            background: var(--secondary-background-color); color: var(--secondary-text-color); }
          .note b { color: var(--primary-text-color); font-weight: 500; }
          .fallback { padding: 12px; color: var(--secondary-text-color); }
        </style><div id="f"></div><div class="note" id="n"></div>`;
    }
    const host = this._root.getElementById('f');
    if (!customElements.get('ha-form')) { host.innerHTML = '<div class="fallback">' + T_('Loading editor… If this stays, use “Show code editor”.') + '</div>'; this._form = null; return; }
    if (!this._form) {
      host.innerHTML = '';
      this._form = document.createElement('ha-form');
      this._form.computeLabel = (s) => (MAEP_ED_LABELS[s.name] ? T_(MAEP_ED_LABELS[s.name]) : s.label || s.name);
      this._form.computeHelper = (s) => (MAEP_ED_HELP[s.name] ? T_(MAEP_ED_HELP[s.name]) : '');
      this._form.addEventListener('value-changed', (ev) => { ev.stopPropagation(); this._changed(ev.detail.value); });
      host.appendChild(this._form);
    }
    this._form.hass = this._hass;
    /* card_background: cover shows as its own switch (maep_cardbg_cover); the color picker can't hold "cover". */
    const fd = Object.assign({}, MAEP_ED_DEFAULTS, this._config, { maep_cardbg_cover: this._config.card_background === 'cover' });
    if (fd.maep_cardbg_cover) delete fd.card_background;
    this._form.data = fd;
    this._form.schema = this._schema();
    const extras = [];
    const nc = (this._config.chips || []).length, np = (this._config.presets || []).length;
    if (nc) extras.push(T_(nc > 1 ? '{0} top buttons (chips)' : '{0} top button (chips)', nc));
    if (np) extras.push(T_(np > 1 ? '{0} one-tap groups (presets)' : '{0} one-tap group (presets)', np));
    this._root.getElementById('n').innerHTML = extras.length
      ? `<b>${T_('Kept as they are:')}</b> ${extras.join(' ' + T_('and') + ' ')}. ${T_('Edit those with “Show code editor”.')}`
      : T_('Top buttons (<b>chips</b>) and saved one-tap groups (<b>presets</b>) can be added with “Show code editor”. One-tap groups can also be saved from the card itself.');
  }

  _changed(v) {
    const out = {}, MAPS = ['before_play_scripts', 'volume_entities', 'mute_scripts', 'mute_states'];
    v = Object.assign({}, v);
    if ('maep_cardbg_cover' in v) {
      if (v.maep_cardbg_cover) v.card_background = 'cover'; else if (this._config.card_background === 'cover') v.card_background = undefined;
      delete v.maep_cardbg_cover;
    }
    /* Keep the original key order, then add new keys. Drop anything left at its default. */
    [...new Set(Object.keys(this._config).concat(Object.keys(v)))].forEach((k) => {
      let val = k in v ? v[k] : this._config[k];
      if (MAPS.includes(k) && val && typeof val === 'object') {
        const m = {}; Object.keys(val).forEach((e) => { if (val[e]) m[e] = val[e]; }); val = Object.keys(m).length ? m : undefined;
      }
      const def = k in MAEP_ED_DEFAULTS ? MAEP_ED_DEFAULTS[k] : (typeof val === 'boolean' ? false : undefined);
      if (val === undefined || val === null || val === '' || val === def || (Array.isArray(val) && !val.length)) return;
      out[k] = val;
    });
    out.type = this._config.type || out.type;
    const changed = JSON.stringify(out) !== JSON.stringify(this._config);
    this._config = out;
    if (changed) {
      this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: out }, bubbles: true, composed: true }));
      this._render();
    }
  }
}
/* German. Keys are the English texts used in the card; see T_() at the top of this file. */
const MAEP_STRINGS = {
  de: {
    'Show the songs': 'Titel zeigen',
    'Group volume': 'Gruppenlautstärke', 'Volume': 'Lautstärke', 'Group volume down': 'Gruppe leiser', 'Group volume up': 'Gruppe lauter',
    'Mute the group': 'Gruppe stummschalten', 'Unmute the group': 'Ton der Gruppe an', "Each speaker's volume": 'Lautstärke der einzelnen Lautsprecher',
    "Show each speaker's volume": 'Lautstärke der einzelnen Lautsprecher zeigen', "Hide each speaker's volume": 'Lautstärke der einzelnen Lautsprecher ausblenden',
    'Mute {0}': '{0} stummschalten', 'Unmute {0}': 'Ton an: {0}', '{0} volume': 'Lautstärke {0}',
    'Group volume (grouped speakers: one bar for the group, a button for each speaker)': 'Gruppenlautstärke (gruppierte Lautsprecher: ein Regler für die Gruppe, eine Taste für die einzelnen Lautsprecher)',
    // navigation and titles
    'Now Playing': 'Läuft gerade', 'Discover': 'Entdecken', 'Playlists': 'Playlists', 'Artists': 'Künstler', 'Albums': 'Alben',
    'Radio': 'Radio', 'Radio stations': 'Radiosender', 'Podcasts': 'Podcasts', 'Search': 'Suche', 'Speakers': 'Lautsprecher', 'Home': 'Start',
    'Music sections': 'Musikbereiche', 'Choose a speaker': 'Lautsprecher wählen', 'On': 'An', 'Off': 'Aus', 'Stop all music': 'Alle Musik stoppen', 'Zone': 'Zone',
    // this device
    'Could not reach Music Assistant': 'Music Assistant ist nicht erreichbar',
    'Music Assistant did not answer': 'Music Assistant hat nicht geantwortet',
    'This dashboard is open through a secure (https) address, so the browser won’t connect to Music Assistant at {0}. Open Home Assistant with its local http address at home, or set this_device_url to an https address for Music Assistant.': 'Dieses Dashboard ist über eine sichere (https-)Adresse geöffnet, deshalb verbindet sich der Browser nicht mit Music Assistant unter {0}. Öffne Home Assistant zu Hause über die lokale http-Adresse oder setze this_device_url auf eine https-Adresse für Music Assistant.',
    'Couldn’t connect: {0}': 'Verbindung fehlgeschlagen: {0}',
    'Music Assistant didn’t accept the access token': 'Music Assistant hat den Zugriffstoken nicht akzeptiert',
    'Can’t reach Music Assistant at {0} — retrying…': 'Music Assistant unter {0} nicht erreichbar, neuer Versuch …',
    'Music Assistant access token': 'Music-Assistant-Zugriffstoken',
    'In Music Assistant, open your profile → Long-lived access tokens → Create, then paste the token here. It’s kept on this device only.': 'Öffne in Music Assistant dein Profil → Langlebige Zugriffstoken → Erstellen und füge den Token hier ein. Er bleibt nur auf diesem Gerät gespeichert.',
    'My phone': 'Mein Handy', 'This browser': 'Dieser Browser', 'This phone': 'Dieses Handy', 'Speaker name': 'Name des Lautsprechers',
    'How this phone shows in Music Assistant and Home Assistant.': 'So erscheint dieses Handy in Music Assistant und Home Assistant.',
    'How this browser shows in Music Assistant and Home Assistant.': 'So erscheint dieser Browser in Music Assistant und Home Assistant.',
    'Connected · selected': 'Verbunden · ausgewählt', 'Connected · ready to play': 'Verbunden · bereit',
    'Connected · adding it to Home Assistant…': 'Verbunden · wird zu Home Assistant hinzugefügt …',
    'Play here': 'Hier abspielen', 'Turn off': 'Ausschalten', 'Turn on': 'Einschalten', 'Connecting…': 'Verbinde …',
    'Needs a Music Assistant access token': 'Braucht einen Music-Assistant-Zugriffstoken', 'Try again': 'Nochmal versuchen', 'Change token': 'Token ändern',
    'Off · turn on to play music on this phone': 'Aus · einschalten, um Musik auf diesem Handy zu hören',
    'Off · turn on to play music on this browser': 'Aus · einschalten, um Musik in diesem Browser zu hören',
    'In the Home Assistant app, music stops a few seconds after the screen locks. To keep listening with the screen off, open this dashboard in Chrome.': 'In der Home-Assistant-App stoppt die Musik ein paar Sekunden nach dem Sperren des Bildschirms. Wenn du bei ausgeschaltetem Bildschirm weiterhören willst, öffne das Dashboard in Chrome.',
    'Rename': 'Umbenennen', 'Couldn’t do that: {0}': 'Das hat nicht geklappt: {0}',
    'Renamed — reconnecting…': 'Umbenannt, verbinde neu …',
    // lyrics
    'Finding lyrics…': 'Suche Songtext …', 'Couldn’t reach the lyrics service': 'Songtext-Dienst nicht erreichbar', 'Instrumental': 'Instrumental',
    'Install “Music Assistant Queue Actions” (mass_queue) to see the queue.': 'Installiere „Music Assistant Queue Actions“ (mass_queue), um die Warteschlange zu sehen.',
    'Lyrics not synced to this song': 'Songtext nicht synchron zum Song', 'No lyrics found for this song': 'Kein Songtext für diesen Song gefunden',
    // now playing
    'Pause': 'Pause', 'Play': 'Abspielen', 'Live radio': 'Live-Radio', 'No speaker selected': 'Kein Lautsprecher ausgewählt',
    'Pick one on the Speakers screen.': 'Wähle einen unter „Lautsprecher“.',
    'Loading next song on {0}': 'Lade nächsten Song auf {0}', 'Playing on {0}': 'Läuft auf {0}', 'Paused on {0}': 'Pausiert auf {0}', 'Nothing playing on {0}': 'Nichts läuft auf {0}',
    'Remove from favorites': 'Aus Favoriten entfernen', 'Add to favorites': 'Zu Favoriten hinzufügen', 'Favorite': 'Favorit',
    'Show art': 'Cover der Sendung', 'Album art': 'Albumcover', 'Pick some music': 'Such dir Musik aus',
    'Start a playlist, artist, album or station from the menu.': 'Starte im Menü eine Playlist, einen Künstler, ein Album oder einen Sender.',
    'Back 10 seconds': '10 Sekunden zurück', 'Ahead 30 seconds': '30 Sekunden vor', 'Shuffle': 'Zufallswiedergabe',
    'Previous track': 'Vorheriger Titel', 'Next track': 'Nächster Titel', 'Repeat': 'Wiederholen', 'Stop': 'Stopp',
    'Sleep timer': 'Sleep-Timer', '{0} min left': 'noch {0} min',
    'Sound (equalizer on)': 'Klang (Equalizer an)', 'Sound (equalizer off)': 'Klang (Equalizer aus)', 'Sound': 'Klang',
    'Unmute': 'Ton an', 'Mute': 'Stumm', 'Volume down': 'Leiser', 'Volume up': 'Lauter', '{0} volume down': '{0} leiser', '{0} volume up': '{0} lauter',
    'Show menus': 'Menüs zeigen', 'Full screen': 'Vollbild', 'Hide transcript': 'Transkript ausblenden', 'Show transcript': 'Transkript zeigen', 'Transcript': 'Transkript',
    'Hide lyrics': 'Songtext ausblenden', 'Show lyrics': 'Songtext zeigen', 'Lyrics': 'Songtext', 'Instant mix': 'Sofort-Mix',
    // queue
    'Added {0} to Up next': '{0} zu „Als Nächstes“ hinzugefügt', '1 song collected': '1 Song gesammelt', '{0} songs are left from last time.': 'Vom letzten Mal sind noch {0} Songs übrig.',
    'Start fresh': 'Neu anfangen', 'Add after them': 'Dahinter einreihen', 'Add before them': 'Davor einreihen', '{0} songs collected': '{0} Songs gesammelt',
    'Up next': 'Als Nächstes', '{0} songs': '{0} Songs', 'empty': 'leer', 'Save as a playlist': 'Als Playlist speichern', 'Save': 'Speichern', 'Clear': 'Leeren',
    'Close queue': 'Warteschlange schließen', 'Smart fades': 'Überblenden', 'Autoplay': 'Autoplay', 'About {0}': 'Über {0}',
    'Drag to move': 'Zum Verschieben ziehen', 'Move {0}: drag, or use the arrow keys': '{0} verschieben: ziehen oder Pfeiltasten benutzen', 'Remove from queue': 'Aus Warteschlange entfernen',
    'Couldn’t load the queue: {0}': 'Warteschlange konnte nicht geladen werden: {0}',
    'Queue is empty. Pick a playlist, artist or station to start something new.': 'Die Warteschlange ist leer. Wähle eine Playlist, einen Künstler oder einen Sender, um etwas Neues zu starten.',
    'Songs blend into each other instead of stopping between tracks. Where Music Assistant has analysed the songs, it matches the beats. Set per speaker.': 'Songs gehen ineinander über, statt zwischen den Titeln zu stoppen. Wo Music Assistant die Songs analysiert hat, passt es den Takt an. Gilt pro Lautsprecher.',
    'When Up next runs out, Music Assistant keeps adding songs so the music doesn’t stop. Choose how it picks them (similar songs, your library or a playlist) in Music Assistant’s settings.': 'Wenn „Als Nächstes“ leer ist, fügt Music Assistant weitere Songs hinzu, damit die Musik nicht aufhört. Wie es sie auswählt (ähnliche Songs, deine Bibliothek oder eine Playlist), stellst du in den Einstellungen von Music Assistant ein.',
    'Smart fades on': 'Überblenden an', 'Smart fades off': 'Überblenden aus', 'Autoplay on': 'Autoplay an', 'Autoplay off': 'Autoplay aus',
    'Queue cleared': 'Warteschlange geleert',
    // library
    'Favorite playlists': 'Lieblings-Playlists', 'Favorite artists': 'Lieblingskünstler', 'Favorite albums': 'Lieblingsalben', 'Favorite radio stations': 'Lieblingssender',
    'tap to play': 'antippen zum Abspielen', 'Favorites': 'Favoriten', 'Recently played': 'Zuletzt gespielt', 'Most played': 'Am häufigsten gespielt', 'Loading…': 'Lade …',
    'No favorites here yet. Tap the heart on Now Playing to add one.': 'Noch keine Favoriten. Tippe unter „Läuft gerade“ auf das Herz, um einen hinzuzufügen.',
    'Nothing here yet.': 'Hier ist noch nichts.', 'Load more': 'Mehr laden',
    'Couldn’t load playlists': 'Playlists konnten nicht geladen werden', 'Couldn’t load artists': 'Künstler konnten nicht geladen werden',
    'Couldn’t load albums': 'Alben konnten nicht geladen werden', 'Couldn’t load radio stations': 'Radiosender konnten nicht geladen werden',
    // discover
    'Shuffle {0}': '{0} zufällig abspielen', 'Albums by {0}': 'Alben von {0}', '{0} albums': '{0}-Alben', 'Play album': 'Album abspielen', '{0} songs · {1}': '{0} Titel · {1}', 'No songs found.': 'Keine Titel gefunden.', 'Tapping an album': 'Tippen auf ein Album', 'Show its songs': 'Titel zeigen', 'Play the album': 'Album abspielen', 'Show its songs first, or start playing the album right away.': 'Erst die Titel zeigen oder das Album gleich abspielen.', 'Recently heard': 'Zuletzt gehört', 'Play playlist': 'Playlist abspielen', 'tap to open, ▶ plays right away': 'antippen zum Öffnen, ▶ spielt sofort', 'Tapping a playlist': 'Tippen auf eine Playlist', 'Playlist tiles': 'Playlist-Kacheln', 'Wide': 'Breit', 'Square': 'Quadratisch', 'Square shows the whole cover, like albums. Wide cuts off its top and bottom.': 'Quadratisch zeigt das ganze Cover, wie bei Alben. Breit schneidet oben und unten etwas ab.', 'Play the playlist': 'Playlist abspielen', 'Show its songs first, or start playing the playlist right away. The play button on a tile always plays right away.': 'Erst die Titel zeigen oder die Playlist gleich abspielen. Der Play-Knopf auf einer Kachel spielt immer sofort.', 'Recently heard (entries)': 'Zuletzt gehört (Anzahl)', 'Episode': 'Folge', 'Audiobook': 'Hörbuch', 'While nothing plays, Now Playing shows what was played last (this speaker first). Number of entries, 0 = off.': 'Wenn nichts läuft, zeigt „Läuft gerade“, was zuletzt gehört wurde (dieser Lautsprecher zuerst). Anzahl der Einträge, 0 = aus.', 'Swipe the cover to skip': 'Cover wischen zum Springen', 'On Now Playing, swipe the cover left for the next track and right for the previous one.': 'Bei „Läuft gerade“ das Cover nach links wischen für den nächsten Titel, nach rechts für den vorherigen.', 'Radio: show the station after (seconds)': 'Radio: Sender zeigen nach (Sekunden)', 'Some stations keep the last song title through ads and news. After this long with the same song, the station shows again. 0 = off, default 420.': 'Manche Sender behalten den letzten Songtitel während Werbung und Nachrichten. Nach dieser Zeit mit demselben Song wird wieder der Sender gezeigt. 0 = aus, Standard 420.', 'Back to Now Playing after (seconds)': 'Zurück zu „Läuft gerade“ nach (Sekunden)', 'Keep the screen on': 'Bildschirm anlassen', 'While music plays': 'Solange Musik läuft', 'Always': 'Immer', 'Stops the screen from turning off: while music plays, or always while the card is open. Only when the dashboard is opened through a secure (https) address; the Home Assistant app or a browser may not allow it.': 'Verhindert, dass der Bildschirm ausgeht: solange Musik läuft, oder immer, solange die Karte offen ist. Nur wenn das Dashboard über eine sichere (https-)Adresse geöffnet ist; die Home-Assistant-App oder ein Browser lassen es eventuell nicht zu.', 'With no touch for this long, any other page goes back to Now Playing. 0 = off. Handy on wall tablets.': 'Ohne Berührung springt jede andere Seite nach dieser Zeit zurück zu „Läuft gerade“. 0 = aus. Praktisch für Wand-Tablets.', '{0} albums · tap to play': '{0}-Alben · antippen zum Abspielen', 'No albums found.': 'Keine Alben gefunden.',
    'Loading genres…': 'Lade Genres …', 'Browse by genre · tap to see albums, or the shuffle icon to play': 'Nach Genre stöbern · antippen für Alben, Zufallssymbol zum Abspielen',
    'Loading suggestions…': 'Lade Vorschläge …', 'Discover needs the Music Assistant Queue Actions integration': 'Entdecken braucht die Integration Music Assistant Queue Actions',
    'Couldn’t load suggestions': 'Vorschläge konnten nicht geladen werden', 'Genre': 'Genre', 'Choose a speaker first': 'Wähle zuerst einen Lautsprecher',
    'Shuffling {0}…': '{0} wird gemischt …', 'No songs found in {0}': 'Keine Songs in {0} gefunden', 'Playing {0} {1} songs': '{0} Songs aus {1} werden gespielt',
    // search
    'Everything': 'Alles', 'Songs': 'Songs', 'Search your music': 'Musik durchsuchen', 'Artist, album, song or station': 'Künstler, Album, Song oder Sender',
    'Searching…': 'Suche …', 'Recent searches': 'Letzte Suchen', 'Remove {0}': '{0} entfernen',
    'Results show as big tiles. One tap plays on the current speaker; songs also have Play next and + to add them to the end of the queue.': 'Ergebnisse erscheinen als große Kacheln. Ein Tipp spielt sie auf dem aktuellen Lautsprecher; Songs lassen sich außerdem mit „Als Nächstes“ einreihen oder mit + ans Ende der Warteschlange setzen.',
    'Play next': 'Als Nächstes spielen', 'Add to queue': 'Zur Warteschlange hinzufügen', 'In your library · did you mean': 'In deiner Bibliothek · meintest du',
    'Nothing matches “{0}”.': 'Nichts gefunden für „{0}“.', 'Search didn’t work: {0}': 'Suche fehlgeschlagen: {0}',
    // speakers
    'Playing on': 'Läuft auf', '{0} speakers': '{0} Lautsprecher', 'Save as one-tap group': 'Als Gruppe speichern', 'Ungroup all': 'Alle trennen',
    'One-tap groups:': 'Gespeicherte Gruppen:',
    'Tip: group some speakers with +, then “Save as one-tap group” to make a button for it. Long-press a saved group to delete it.': 'Tipp: Verbinde Lautsprecher über „+“ und tippe dann auf „Als Gruppe speichern“. Die Gruppe steht danach hier zur Auswahl. Zum Löschen lange darauf drücken.',
    'Tap a speaker to control it · + groups it with {0}': 'Lautsprecher antippen, um ihn zu steuern · „+“ gruppiert ihn mit {0}', 'Add {0}': '{0} hinzufügen',
    'the current speaker': 'dem aktuellen Lautsprecher', 'Playing': 'Spielt', 'Paused': 'Pausiert', 'Asleep · wakes when you play': 'Schläft · wacht beim Abspielen auf',
    'Idle': 'Bereit', 'In this group': 'In dieser Gruppe', 'Grouped with {0}': 'Gruppiert mit {0}', 'Selected': 'Ausgewählt', 'Pause {0}': '{0} pausieren',
    'Remove': 'Entfernen', 'Add': 'Hinzufügen', 'Can’t group': 'Nicht gruppierbar', 'Move music here': 'Musik hierher holen',
    'Turn {0} off': '{0} ausschalten', 'Turn {0} on': '{0} einschalten', 'On · tap to switch off': 'An · antippen zum Ausschalten', 'Off · tap to switch on': 'Aus · antippen zum Einschalten',
    'Stopped': 'Gestoppt', 'Stopping all music': 'Alle Musik wird gestoppt', 'Ungrouped': 'Gruppe aufgelöst', 'Moving music to {0}': 'Musik wechselt zu {0}',
    'That group is set in the card config': 'Diese Gruppe ist in der Kartenkonfiguration festgelegt',
    'Delete the one-tap group “{0}”?': 'Gespeicherte Gruppe „{0}“ löschen?', 'Name this group (e.g. "Downstairs")': 'Name der Gruppe (z. B. „Erdgeschoss“)',
    // instant mix
    'Play a song first': 'Spiel zuerst einen Song', 'Instant mix needs the Music Assistant Queue Actions integration': 'Der Sofort-Mix braucht die Integration Music Assistant Queue Actions',
    'Building an instant mix from {0}…': 'Erstelle einen Sofort-Mix aus {0} …', 'Couldn’t find this song in Music Assistant, so no mix': 'Song in Music Assistant nicht gefunden, daher kein Mix',
    'No similar songs found for this song': 'Keine ähnlichen Songs gefunden', 'Instant mix: {0} songs from your library': 'Sofort-Mix: {0} Songs aus deiner Bibliothek',
    'Instant mix: {0} songs from {1}': 'Sofort-Mix: {0} Songs von {1}', 'Instant mix failed: {0}': 'Sofort-Mix fehlgeschlagen: {0}',
    // equalizer
    'Sound settings need the Music Assistant Queue Actions integration': 'Die Klangeinstellungen brauchen die Integration Music Assistant Queue Actions',
    'Couldn’t find this speaker in Music Assistant': 'Lautsprecher in Music Assistant nicht gefunden', 'Couldn’t read the sound settings: {0}': 'Klangeinstellungen konnten nicht gelesen werden: {0}',
    'Flat': 'Neutral', 'Bass boost': 'Mehr Bass', 'Vocals': 'Stimme', 'Bright': 'Hell', 'Equalizer on': 'Equalizer an', 'Equalizer off': 'Equalizer aus',
    'Music Assistant can’t change the sound of this kind of group. Pick one of its speakers instead.': 'Music Assistant kann den Klang dieser Art von Gruppe nicht ändern. Wähle stattdessen einen ihrer Lautsprecher.',
    'Bass': 'Bass', 'Mid': 'Mitten', 'Treble': 'Höhen', 'Applies to every speaker in this group.': 'Gilt für jeden Lautsprecher dieser Gruppe.',
    'Saved in Music Assistant, so every screen uses it. Music may restart for a second after a change.': 'Wird in Music Assistant gespeichert und gilt so auf jedem Bildschirm. Nach einer Änderung setzt die Musik eventuell kurz aus.',
    'Other sound settings set up in Music Assistant ({0}) are kept.': 'Andere Klangeinstellungen aus Music Assistant ({0}) bleiben erhalten.',
    'Reset': 'Zurücksetzen', 'Done': 'Fertig', 'Couldn’t save the sound on every speaker: {0}': 'Klang konnte nicht auf jedem Lautsprecher gespeichert werden: {0}',
    'Couldn’t save the sound: {0}': 'Klang konnte nicht gespeichert werden: {0}',
    // dialogs and favorites
    'Music Assistant can’t be reached': 'Music Assistant ist gerade nicht erreichbar', 'Check now': 'Jetzt prüfen', 'Still not reachable': 'Noch nicht erreichbar',
    'The card keeps checking and comes back by itself as soon as Music Assistant is running again.': 'Sobald Music Assistant wieder läuft, geht es hier von selbst weiter.',
    'Add to a playlist': 'Zu einer Playlist hinzufügen', 'Add “{0}” to which playlist?': 'Zu welcher Playlist soll „{0}“ hinzugefügt werden?', 'New playlist': 'Neue Playlist',
    'Adding “{0}” to “{1}”': '„{0}“ wird zu „{1}“ hinzugefügt', 'Couldn’t add the song: {0}': 'Der Song konnte nicht hinzugefügt werden: {0}',
    'Show the “Add to a playlist” button': 'Taste „Zu einer Playlist hinzufügen“ zeigen',
    'A button beside the heart on Now Playing adds the current song to one of your playlists. Needs Music Assistant Queue Actions.': 'Mit der Taste neben dem Herz auf „Läuft gerade“ kommt der aktuelle Song in eine deiner Playlists. Benötigt Music Assistant Queue Actions.',
    'Cancel': 'Abbrechen', 'OK': 'OK', 'Added to favorites': 'Zu Favoriten hinzugefügt', 'Removed from favorites': 'Aus Favoriten entfernt',
    'Couldn’t change the favorite: {0}': 'Favorit konnte nicht geändert werden: {0}',
    // play problems
    'this song': 'diesen Song', 'this album': 'dieses Album', 'this playlist': 'diese Playlist', 'this artist': 'diesen Künstler', 'this station': 'diesen Sender',
    'this podcast': 'diesen Podcast', 'this episode': 'diese Folge', 'this audiobook': 'dieses Hörbuch', 'this item': 'diesen Titel',
    'Music Assistant couldn’t find this station. Its source may have changed it: search for it again and add it to your library (a favorite station stays a favorite).': 'Music Assistant findet diesen Sender nicht. Vielleicht hat die Quelle ihn geändert: Such ihn erneut und füge ihn deiner Bibliothek hinzu (ein Lieblingssender bleibt Favorit).',
    'Music Assistant couldn’t find {0}. It may have been removed from its service.': 'Music Assistant findet {0} nicht. Eventuell wurde der Eintrag beim Dienst entfernt.',
    'The music service for {0} isn’t available in Music Assistant right now.': 'Der Musikdienst für {0} ist in Music Assistant gerade nicht verfügbar.',
    'The speaker didn’t switch on, so Music Assistant couldn’t play {0}. Check the speaker’s power control in Music Assistant (Settings → Players → the speaker), and that the device it uses is available in Home Assistant.': 'Der Lautsprecher hat sich nicht eingeschaltet, deshalb konnte Music Assistant {0} nicht abspielen. Prüfe die Einschaltsteuerung des Lautsprechers in Music Assistant (Einstellungen → Player → der Lautsprecher) und ob das verwendete Gerät in Home Assistant verfügbar ist.',
    'Music Assistant couldn’t play {0}.': 'Music Assistant konnte {0} nicht abspielen.', 'Couldn’t play that': 'Abspielen fehlgeschlagen', 'Music Assistant said: {0}': 'Music Assistant meldet: {0}',
    '{0} plays next': '{0} kommt als Nächstes', 'Added {0} to the queue': '{0} zur Warteschlange hinzugefügt', 'Playing {0}': 'Spiele {0}',
    // podcasts
    'Couldn’t load audiobooks': 'Hörbücher konnten nicht geladen werden', 'Couldn’t load podcasts': 'Podcasts konnten nicht geladen werden',
    'Loading episodes…': 'Lade Folgen …', 'Couldn’t load the episodes: {0}': 'Folgen konnten nicht geladen werden: {0}', 'No episodes yet.': 'Noch keine Folgen.',
    'Continuing at {0}': 'Weiter bei {0}', 'Played': 'Gehört', '{0} left': 'noch {0}', 'Show more episodes ({0} more)': 'Mehr Folgen zeigen ({0} weitere)', 'Play the latest episode': 'Neueste Folge abspielen',
    'Episodes · newest first · tap to play': 'Folgen · neueste zuerst · antippen zum Abspielen', 'Audiobooks': 'Hörbücher',
    'Your audiobooks · tap one to open it': 'Deine Hörbücher · Buch antippen zum Öffnen', 'Continue listening': 'Weiterhören', 'All audiobooks': 'Alle Hörbücher',
    'Read by {0}': 'Gelesen von {0}', 'Length: {0}': 'Länge: {0}', 'Play audiobook': 'Hörbuch abspielen', 'Start from the beginning': 'Von vorn beginnen', 'Start from the beginning?': 'Von vorn beginnen?',
    'You’re {0} into this audiobook. Music Assistant won’t remember that spot any more.': 'Du hast schon {0} gehört. Diese Stelle merkt sich Music Assistant dann nicht mehr.', 'Your podcasts · tap a show for its episodes': 'Deine Podcasts · Sendung antippen für die Folgen',
    'No audiobooks in Music Assistant yet.': 'Noch keine Hörbücher in Music Assistant.', 'No podcasts yet. Add shows in Music Assistant, or find them with Search.': 'Noch keine Podcasts. Füge Sendungen in Music Assistant hinzu oder finde sie über die Suche.',
    'Finding the transcript…': 'Suche Transkript …', 'Couldn’t load the transcript': 'Transkript konnte nicht geladen werden', 'No transcript for this episode': 'Kein Transkript für diese Folge',
    // sleep timer
    'The sleep timer needs the Music Assistant Queue Actions integration': 'Der Sleep-Timer braucht die Integration Music Assistant Queue Actions', '{0} min': '{0} min',
    'Music stops in {0} min. Pick a new time to change it.': 'Musik stoppt in {0} min. Wähle eine neue Zeit, um das zu ändern.',
    'Music stops by itself after the time you pick, even with no screen open.': 'Die Musik stoppt nach der gewählten Zeit von selbst, auch wenn kein Bildschirm offen ist.',
    'Sleep timer off': 'Sleep-Timer aus', 'Music stops in {0} min': 'Musik stoppt in {0} min',
    // save playlist
    'Saving needs the Music Assistant Queue Actions integration': 'Speichern braucht die Integration Music Assistant Queue Actions',
    'Include the song that already played?': 'Den bereits gespielten Song mitnehmen?', 'Include the {0} songs that already played?': 'Die {0} bereits gespielten Songs mitnehmen?',
    'No, start with this song': 'Nein, mit diesem Song beginnen', 'Yes, include them': 'Ja, mitnehmen', 'Nothing in the queue to save': 'Nichts in der Warteschlange zum Speichern',
    'Mix': 'Mix', 'Name this playlist': 'Name der Playlist', 'Saving “{0}”…': 'Speichere „{0}“ …', 'Music Assistant didn’t return the new playlist': 'Music Assistant hat die neue Playlist nicht zurückgegeben',
    'Saved “{0}”': '„{0}“ gespeichert', 'Couldn’t save the playlist: {0}': 'Playlist konnte nicht gespeichert werden: {0}',
    // editor sections
    'Look': 'Aussehen', 'Layout and cover': 'Layout und Cover', 'Library': 'Bibliothek', 'Playback': 'Wiedergabe', 'Menu buttons': 'Menütasten', 'Lyrics and transcripts': 'Songtexte und Transkripte',
    'This device as a speaker (experimental)': 'Dieses Gerät als Lautsprecher (experimentell)', 'Advanced': 'Erweitert',
    'Wake speakers before playing (script per speaker)': 'Lautsprecher vor dem Abspielen wecken (Skript pro Lautsprecher)',
    'Volume control (receiver or number helper per speaker)': 'Lautstärkeregelung (Receiver oder Zahlen-Helfer pro Lautsprecher)',
    'Mute button (script per speaker)': 'Stummtaste (Skript pro Lautsprecher)', 'Mute icon (on/off helper per speaker)': 'Stumm-Symbol (Ein/Aus-Helfer pro Lautsprecher)',
    'Automatic (Home Assistant language)': 'Automatisch (Sprache von Home Assistant)',
    'Loading editor… If this stays, use “Show code editor”.': 'Lade Editor … Falls das so bleibt, nutze „Code-Editor anzeigen“.',
    'Kept as they are:': 'Bleiben unverändert:', 'and': 'und', 'Edit those with “Show code editor”.': 'Bearbeite sie mit „Code-Editor anzeigen“.',
    '{0} top button (chips)': '{0} obere Taste (chips)', '{0} top buttons (chips)': '{0} obere Tasten (chips)',
    '{0} one-tap group (presets)': '{0} gespeicherte Gruppe (presets)', '{0} one-tap groups (presets)': '{0} gespeicherte Gruppen (presets)',
    'Top buttons (<b>chips</b>) and saved one-tap groups (<b>presets</b>) can be added with “Show code editor”. One-tap groups can also be saved from the card itself.': 'Obere Tasten (<b>chips</b>) und gespeicherte Gruppen (<b>presets</b>) lassen sich über „Code-Editor anzeigen“ hinzufügen. Gruppen kannst du auch direkt in der Karte speichern.',
    // editor labels
    'Default speaker': 'Standard-Lautsprecher', 'Only show these speakers': 'Nur diese Lautsprecher zeigen', 'Hide these speakers': 'Diese Lautsprecher ausblenden',
    'Pin to the top of the speaker list': 'Oben in der Lautsprecherliste anheften', 'Never group these speakers': 'Diese Lautsprecher nie gruppieren',
    'Also list the speakers of a sync group on their own': 'Lautsprecher einer Sync-Gruppe zusätzlich einzeln anzeigen',
    'Compact layout (small tablets)': 'Kompaktes Layout (kleine Tablets)', 'Minimum card height': 'Mindesthöhe der Karte', 'Background art blur': 'Unschärfe des Cover-Hintergrunds',
    'Find sharper art below this width': 'Schärferes Cover suchen unter dieser Breite', 'Display only (TV / wall screen, no buttons)': 'Nur Anzeige (TV / Wandbildschirm, keine Tasten)',
    'Home button goes to (dashboard path)': 'Start-Taste führt zu (Dashboard-Pfad)', 'Show the Stop all music button': 'Taste „Alle Musik stoppen“ zeigen',
    'Show “Playing on …” above the song title': '„Läuft auf …“ über dem Songtitel zeigen', 'Stop all music script': 'Skript für „Alle Musik stoppen“',
    'Podcasts (and audiobooks)': 'Podcasts (und Hörbücher)', 'Show the favorite heart and Favorites filter': 'Favoriten-Herz und Favoritenfilter zeigen',
    'Show power buttons on the Speakers screen': 'Ein/Aus-Tasten unter „Lautsprecher“ zeigen', 'Show the Transcript button for podcast episodes': 'Transkript-Taste bei Podcastfolgen zeigen',
    'Allow full screen': 'Vollbild erlauben', 'Go full screen after no touches for': 'Vollbild nach so langer Zeit ohne Berührung',
    'After leaving full screen, wait before going back': 'Nach Verlassen des Vollbilds so lange warten', 'Show the Lyrics button': 'Songtext-Taste zeigen',
    'Share lyrics on/off across screens with this switch': 'Songtext an/aus über diesen Schalter auf allen Bildschirmen teilen', 'Lyrics timing adjustment': 'Songtext-Zeitversatz',
    'Show Save (queue as a playlist)': '„Speichern“ zeigen (Warteschlange als Playlist)', 'Show the Sound (equalizer) button': 'Klang-Taste (Equalizer) zeigen',
    'Show the sleep timer button': 'Sleep-Timer-Taste zeigen', 'Show Smart fades and Autoplay in Up next': 'Überblenden und Autoplay in „Als Nächstes“ zeigen',
    'Switch to the speaker that starts playing': 'Zum Lautsprecher wechseln, der zu spielen beginnt', 'Volume button step': 'Schrittweite der Lautstärketasten',
    'Show the Instant mix button': 'Sofort-Mix-Taste zeigen', 'Instant Mix source': 'Quelle für den Sofort-Mix', 'Instant Mix length (songs)': 'Länge des Sofort-Mix (Songs)',
    'Offer “This device” as a speaker (experimental)': '„Dieses Gerät“ als Lautsprecher anbieten (experimentell)', 'Music Assistant address for “This device”': 'Music-Assistant-Adresse für „Dieses Gerät“',
    'Location of ma-easy-player-sendspin.js': 'Speicherort von ma-easy-player-sendspin.js', 'Music Assistant web address': 'Web-Adresse von Music Assistant',
    'Music Assistant config entry ID': 'Konfigurationseintrag-ID von Music Assistant', 'Language': 'Sprache', 'Discover page rows': 'Zeilen auf der Entdecken-Seite',
    'Genres shown on Discover': 'Angezeigte Genres unter „Entdecken“', 'Hide genres with fewer songs than': 'Genres mit weniger Songs ausblenden als', 'Genre shuffle length (songs)': 'Länge der Genre-Zufallswiedergabe (Songs)',
    // editor help
    'The speaker the card starts on.': 'Der Lautsprecher, mit dem die Karte startet.',
    'Shows by itself once Music Assistant has podcasts or audiobooks.': 'Erscheint von selbst, sobald Music Assistant Podcasts oder Hörbücher hat.',
    'A heart on Now Playing marks the song or station as a Music Assistant favorite; library pages get a Favorites filter. Needs Music Assistant Queue Actions.': 'Ein Herz unter „Läuft gerade“ markiert Song oder Sender als Favorit in Music Assistant; die Bibliotheksseiten bekommen einen Favoritenfilter. Braucht Music Assistant Queue Actions.',
    'Only for speakers with a power control set in Music Assistant (Settings → Players → the speaker), such as a receiver or TV.': 'Nur für Lautsprecher mit Einschaltsteuerung in Music Assistant (Einstellungen → Player → der Lautsprecher), etwa ein Receiver oder TV.',
    'Appears in place of Lyrics for episodes that publish a transcript, and follows along like lyrics.': 'Erscheint statt „Songtext“ bei Folgen mit Transkript und läuft mit wie ein Songtext.',
    'Bass, mid and treble from Music Assistant, left of the volume icon. Needs Music Assistant Queue Actions.': 'Bass, Mitten und Höhen aus Music Assistant, links neben dem Lautstärkesymbol. Braucht Music Assistant Queue Actions.',
    'A moon button left of the volume: music stops by itself after 15–90 minutes, using Music Assistant’s own timer. Needs Music Assistant Queue Actions.': 'Eine Mond-Taste links neben der Lautstärke: Die Musik stoppt nach 15–90 Minuten von selbst, mit dem Timer von Music Assistant. Braucht Music Assistant Queue Actions.',
    'Switches at the top of Up next for Music Assistant’s Smart fades (crossfade) and Autoplay. Needs Music Assistant Queue Actions.': 'Schalter oben in „Als Nächstes“ für Überblenden (Smart Fades) und Autoplay von Music Assistant. Braucht Music Assistant Queue Actions.',
    'Leave empty to show every Music Assistant speaker.': 'Leer lassen, um alle Music-Assistant-Lautsprecher zu zeigen.',
    'They can be played to directly but never get an Add button.': 'Sie lassen sich direkt bespielen, bekommen aber nie eine Hinzufügen-Taste.',
    'Default is 640. Lower it for small screens.': 'Standard ist 640. Für kleine Bildschirme verringern.',
    'Fixed card height (pixels or “screen”)': 'Feste Kartenhöhe (Pixel oder „screen“)',
    'Fixed card height on narrow cards (pixels or “screen”)': 'Feste Kartenhöhe bei schmaler Karte (Pixel oder „screen“)',
    'Keeps the card at one height; every page scrolls inside it. Enter a number (pixels, e.g. 700) or screen to fit the visible screen below the Home Assistant top bar. Empty: the card grows with its content. With a fixed height, the options for the cover show below.': 'Die Karte bleibt immer gleich hoch, jede Seite scrollt in der Karte. Eine Zahl eingeben (Pixel, z. B. 700) oder screen, um die Karte an den sichtbaren Bildschirm unter der Home-Assistant-Kopfzeile anzupassen. Leer: Die Karte wächst mit dem Inhalt. Mit fester Höhe erscheinen darunter die Optionen für das Cover.',
    'Used when the card is 700 px wide or narrower (phone layout). Empty: same as above.': 'Gilt, wenn die Karte 700 px oder schmaler ist (Handy-Layout). Leer: wie oben.',
    'Turn off any menu button you don’t use. Now Playing always shows.': 'Schalte Menütasten aus, die du nicht brauchst. „Läuft gerade“ ist immer da.',
    'Optional. Leave empty and Stop all music stops every playing speaker.': 'Optional. Leer lassen, dann stoppt „Alle Musik stoppen“ jeden spielenden Lautsprecher.',
    'Tried first for the mix. Plex works best. Songs it doesn’t have use the service they’re playing from (Tidal, Spotify, …).': 'Wird für den Mix zuerst versucht. Plex funktioniert am besten. Songs, die es dort nicht gibt, nutzen den Dienst, von dem sie gerade laufen (Tidal, Spotify, …).',
    'How soft the album-art background is. 0 shows the art sharp; the default is 70.': 'Wie weich der Cover-Hintergrund ist. 0 zeigt das Cover scharf; Standard ist 70.',
    'Art narrower than this (like SiriusXM thumbnails) is swapped for a sharper copy from iTunes or MusicBrainz when the artist matches. 0 turns it off; the default is 400.': 'Schmalere Cover (etwa SiriusXM-Vorschaubilder) werden durch eine schärfere Version von iTunes oder MusicBrainz ersetzt, wenn der Künstler passt. 0 schaltet das aus; Standard ist 400.',
    'Example: /fire-tablet/home. Leave empty for no Home button.': 'Beispiel: /fire-tablet/home. Leer lassen für keine Start-Taste.',
    'Only on Now Playing while music is playing. 0 turns automatic full screen off.': 'Nur unter „Läuft gerade“, während Musik läuft. 0 schaltet das automatische Vollbild aus.',
    'An input_boolean. Leave empty and each screen remembers its own choice.': 'Ein input_boolean. Leer lassen, dann merkt sich jeder Bildschirm seine eigene Wahl.',
    'Negative numbers show lyrics later. Use it if one screen runs ahead.': 'Negative Werte zeigen den Songtext später. Nützlich, wenn ein Bildschirm vorausläuft.',
    'Adds a “This phone / This browser” row to the Speakers screen. Turning it on makes the screen showing the card a Music Assistant speaker. On phones, use Chrome: the Home Assistant app stops the music when the screen locks.': 'Fügt unter „Lautsprecher“ eine Zeile „Dieses Handy / Dieser Browser“ hinzu. Eingeschaltet wird der Bildschirm mit der Karte zum Music-Assistant-Lautsprecher. Auf Handys Chrome nutzen: Die Home-Assistant-App stoppt die Musik, wenn der Bildschirm sperrt.',
    'Optional. Leave empty and each device asks for a token once and keeps it to itself. A token here is visible to anyone who can edit this dashboard.': 'Optional. Leer lassen, dann fragt jedes Gerät einmal nach einem Token und behält ihn für sich. Ein Token hier ist für alle sichtbar, die dieses Dashboard bearbeiten können.',
    'Leave empty to use the Music Assistant web address. Needs to be https if the dashboard is opened through https.': 'Leer lassen, um die Web-Adresse von Music Assistant zu nutzen. Muss https sein, wenn das Dashboard über https geöffnet wird.',
    'Leave empty: it’s found next to the card file, or downloaded from GitHub.': 'Leer lassen: Die Datei wird neben der Kartendatei gefunden oder von GitHub geladen.',
    'Leave empty to use this address on port 8095.': 'Leer lassen, um diese Adresse mit Port 8095 zu nutzen.',
    'Search results per type': 'Suchergebnisse pro Art', 'How many songs, artists, albums, … Search shows of each kind. The default is 12.': 'Wie viele Songs, Künstler, Alben, … die Suche jeweils zeigt. Standard ist 12.',
    'Green': 'Grün', 'Pink': 'Pink-Rot', 'Color': 'Farbe', 'The accent color of buttons, bars and highlights. From the song’s cover: it changes with each song (grey covers keep green).': 'Die Akzentfarbe von Tasten, Balken und Hervorhebungen. Aus dem Cover: Sie wechselt mit jedem Song (graue Cover behalten Grün).', 'Blue': 'Blau', 'Purple': 'Lila', 'Orange': 'Orange', 'Teal': 'Türkis',
    'Home Assistant (accent color)': 'Home Assistant (Akzentfarbe)', 'Home Assistant (primary color)': 'Home Assistant (Primärfarbe)', 'From the song’s cover': 'Aus dem Cover des Songs',
    'Cover on Now Playing': 'Cover auf „Läuft gerade“', 'Make it smaller': 'Verkleinern', 'Slide the controls over it': 'Steuerung darüberschieben',
    'With a fixed card height, when Now Playing doesn’t fit: make the cover smaller, or slide the song and controls over it (phone layout). As the background, the cover always fills all of Now Playing, with the song and controls on top (every layout). In a drawer: the same, and the drawer folds down to the title and play / pause (drag or tap its grip). Sticky: the cover stays at the top and the song and controls scroll over it (phone layout).': 'Mit fester Kartenhöhe, wenn „Läuft gerade“ nicht ganz Platz hat: das Cover verkleinern oder Titel und Steuerung darüberschieben (Handy-Layout). Als Hintergrund füllt das Cover immer ganz „Läuft gerade“, Titel und Steuerung liegen darauf (jedes Layout). Als Schublade: ebenso, und die Schublade klappt bis auf Titel und Play/Pause zu (Griff ziehen oder antippen). Stehendes Cover: Das Cover bleibt oben, Titel und Steuerung gleiten beim Scrollen darüber (Handy-Layout).', 'Cover as the background': 'Cover als Hintergrund', 'Controls in a drawer over the cover': 'Steuerung als Schublade über dem Cover', 'Cover stays, the rest scrolls over it': 'Cover bleibt stehen, der Rest gleitet darüber',
    'Show the controls': 'Steuerung zeigen', 'Cover as the background: show the whole cover': 'Cover als Hintergrund: ganzes Cover zeigen',
    'With the cover as the background or a drawer: the whole cover sits as a square at the top, over a blurred copy of itself that fills the rest.': 'Mit dem Cover als Hintergrund oder der Schublade: Das ganze Cover steht als Quadrat oben, über einer unscharfen Kopie, die den Rest füllt.', 'Show the whole cover': 'Ganzes Cover zeigen',
    'Phone layout': 'Handy-Layout', 'Two-column layout': 'Zweispaltiges Layout', 'Wide layout': 'Breites Layout', 'Cover: different per layout': 'Cover: pro Layout anders',
    'Same as above': 'Wie oben',
    'Instead of the setting above, for a card 700 px wide or narrower.': 'Statt der Einstellung oben, für eine Karte bis 700 px Breite.',
    'Instead of the setting above, where the cover sits beside the song with the buttons below (cards about 700–1100 px wide).': 'Statt der Einstellung oben, wo das Cover neben dem Song steht und die Knöpfe darunter (Karten etwa 700–1100 px breit).',
    'Instead of the setting above, for wider cards, e.g. in a panel view.': 'Statt der Einstellung oben, für breitere Karten, z. B. in einer Panel-Ansicht.',
    'Show the station logo on the song cover (radio)': 'Senderlogo auf dem Song-Cover zeigen (Radio)',
    'Show the tips on the Speakers page': 'Tipps auf der Lautsprecherseite zeigen',
    'Card background color': 'Hintergrundfarbe der Karte', 'Card background from the song’s cover': 'Kartenhintergrund aus dem Cover des Songs', 'A dark shade of the cover’s strongest color behind the whole card, changing with each song (card_background: cover).': 'Ein dunkler Ton der kräftigsten Cover-Farbe hinter der ganzen Karte, wechselt mit jedem Song (card_background: cover).', 'Card background opacity': 'Deckkraft des Kartenhintergrunds',
    'A color behind the whole card instead of leaving it see-through. With only an opacity, your theme’s card color is used.': 'Eine Farbe hinter der ganzen Karte, statt sie durchsichtig zu lassen. Ist nur die Deckkraft gesetzt, gilt die Kartenfarbe deines Themes.',
    '0 = see-through, 100 = solid (the default once a color is set).': '0 = durchsichtig, 100 = deckend (Standard, sobald eine Farbe gesetzt ist).',
    'While a radio station plays a song with its own cover, the station logo shows as a small badge on it.': 'Spielt ein Radiosender einen Song mit eigenem Cover, erscheint das Senderlogo als kleines Abzeichen darauf.',
    'Artist': 'Künstler', 'Play {0}': '{0} abspielen', 'Tapping an artist': 'Tippen auf einen Künstler', 'Show their albums': 'Alben zeigen', 'Play the artist': 'Künstler abspielen',
    'Show their albums (good for audio drama series), or start playing the artist right away.': 'Alben zeigen (praktisch für Hörspielreihen) oder den Künstler gleich abspielen.',
    'Swiping a song in Up next': 'Wischen über einen Titel in „Als Nächstes“', 'Show a Remove button to tap, or remove the song right away.': 'Zeigt eine Taste „Entfernen“ zum Antippen oder entfernt den Titel sofort.', 'Shows a Remove button': 'Zeigt „Entfernen“ an', 'Removes it right away': 'Entfernt ihn sofort',
    'Long-press a saved group to delete it.': 'Eine gespeicherte Gruppe lange drücken, um sie zu löschen.', 'Delete': 'Löschen',
    'Jump through the list': 'Durch die Liste springen', 'Couldn’t jump there, try again': 'Sprung nicht möglich, bitte noch einmal versuchen',
    'Long lists: move through them with': 'Lange Listen: blättern mit', 'On long A–Z lists of artists, albums, playlists, stations and audiobooks.': 'In langen A–Z-Listen von Künstlern, Alben, Playlists, Sendern und Hörbüchern.',
    'Show as a list': 'Als Liste zeigen', 'Show as tiles': 'Als Kacheln zeigen', 'Library pages start as': 'Bibliothek anfangs als', 'Tiles': 'Kacheln', 'A list': 'Liste',
    'Music Assistant user': 'Music-Assistant-Benutzer',
    'Your username in Music Assistant (Settings → Users). Favorites, library pages and search then show what you see in the Music Assistant app. Empty: the account of the Home Assistant integration.': 'Dein Benutzername in Music Assistant (Einstellungen → Benutzer). Favoriten, Bibliothek und Suche zeigen dann, was du in der Music-Assistant-App siehst. Leer: das Konto der Home-Assistant-Integration.',
    'The button at the top of those pages switches between tiles and a list, and each screen remembers it.': 'Die Taste oben auf diesen Seiten wechselt zwischen Kacheln und Liste; jeder Bildschirm merkt sich das.',
    'A slider on the right edge': 'Schieberegler am rechten Rand', 'A # A–Z bar': '# A–Z-Leiste', 'Neither (Load more button)': 'Nichts davon (Taste „Mehr laden“)',
    'Leave empty to find it automatically.': 'Leer lassen, dann wird sie automatisch gefunden.',
    'Leave empty to follow the language set in your Home Assistant profile.': 'Leer lassen, um der Sprache aus deinem Home-Assistant-Profil zu folgen.',
  },
};

if (!customElements.get('ma-easy-player-card-editor')) customElements.define('ma-easy-player-card-editor', MAEasyPlayerCardEditor);

if (!customElements.get('ma-easy-player-card')) customElements.define('ma-easy-player-card', MAEasyPlayerCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: 'ma-easy-player-card', name: 'MA Easy Player', description: 'Simple, touch-friendly Music Assistant player with library, queue tray and easy speaker grouping.', documentationURL: 'https://github.com/salentizzero/ma-easy-player-card-fork' });
console.info('%c MA-EASY-PLAYER %c ' + CCM_VERSION, 'background:#4ADE80;color:#06120A;font-weight:700', 'color:#4ADE80');
