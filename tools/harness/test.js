/* Mock Home Assistant for the layout harness: one Music Assistant speaker playing a song.
   Settings come from window.CFG (card config) and window.VIEW (menu page to open, e.g. "search"). */
const ent = 'media_player.test_speaker', now = new Date().toISOString();
const MQ = !!(window.CFG || {}).harness_mq;
/* "harness_group": true — the speaker plays as a group with two more, plus a fourth speaker outside it; "harness_click": a selector to click once loaded. */
const GRP = !!(window.CFG || {}).harness_group, CLICK = (window.CFG || {}).harness_click;
const hass = {
  states: { [ent]: { entity_id: ent, state: 'playing', last_updated: now, last_changed: now, attributes: {
    friendly_name: 'Test Speaker', mass_player_type: 'player', supported_features: 1048575, volume_level: 0.3,
    media_title: 'Test Song', media_artist: 'Test Artist', app_id: 'music_assistant',
    media_duration: 200, media_position: 20, media_position_updated_at: now } } },
  entities: { [ent]: { platform: 'music_assistant', entity_id: ent } },
  language: 'de', locale: { language: 'de' }, themes: { darkMode: true }, selectedTheme: null, user: { name: 'test', id: '1' },
  callService: async () => {},
  /* Music Assistant answers: one loaded config entry, and 60 library items per kind (so "Load more" shows). */
  callWS: async (m) => {
    /* "harness_calls": true — lists every service call after the RESULT line (CALL service [command] {user}), e.g. to see ma_username go along. */
    if ((window.CFG || {}).harness_calls && m.type === 'call_service') (window.CALLS = window.CALLS || []).push(m.service + (m.service_data.command ? ' ' + m.service_data.command : '')
      + ' ' + JSON.stringify({ username: m.service_data.username, user: (m.service_data.data || {}).user }));
    if (m.type === 'config_entries/get') return m.domain === 'music_assistant' ? [{ entry_id: 'test', state: 'loaded' }]
      : m.domain === 'mass_queue' && MQ ? [{ entry_id: 'mq', state: 'loaded' }] : [];
    /* With "harness_mq": true in the config: Music Assistant Queue Actions answers too (12 podcasts, nothing else). */
    if (MQ && m.type === 'call_service' && m.service === 'send_command') {
      const c = m.service_data.command;
      if (c === 'music/podcasts/library_items') return { response: { result: Array.from({ length: 12 }, (_, i) => ({ name: 'Podcast ' + (i + 1), uri: 'library://podcast/' + (i + 1),
        item_id: String(i + 1), provider: 'library', publisher: 'Test Publisher', media_type: 'podcast' })) } };
      return { response: { result: null } };
    }
    if (m.type === 'call_service' && m.service === 'get_library') {
      const t = m.service_data.media_type, off = m.service_data.offset || 0, n = Math.max(0, Math.min(m.service_data.limit, 60 - off));
      return { response: { items: Array.from({ length: n }, (_, i) => ({ name: t + ' ' + (off + i + 1), uri: 'library://' + t + '/' + (off + i + 1),
        media_type: t, image: null, artists: t === 'album' ? [{ name: 'Test Artist' }] : undefined })) } };
    }
    return [];
  }, callApi: async () => ({}), hassUrl: (p) => p || '', auth: { data: { hassUrl: '' } },
  connection: { subscribeMessage: async () => () => {}, subscribeEvents: async () => () => {}, sendMessagePromise: async () => ({}) },
};
/* "harness_pic": true — the song has a cover picture (a square test pattern with a frame and a circle in the middle),
   so cropping and position of the cover show in the screenshot. */
if ((window.CFG || {}).harness_pic) hass.states[ent].attributes.entity_picture = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b6cb0"/><stop offset="1" stop-color="#d53f8c"/></linearGradient></defs>'
  + '<rect width="600" height="600" fill="url(#g)"/><rect x="12" y="12" width="576" height="576" fill="none" stroke="#fff" stroke-width="8"/>'
  + '<circle cx="300" cy="300" r="150" fill="#f6e05e"/><text x="300" y="80" font-size="48" font-family="sans-serif" fill="#fff" text-anchor="middle">TOP</text>'
  + '<text x="300" y="560" font-size="48" font-family="sans-serif" fill="#fff" text-anchor="middle">BOTTOM</text></svg>');
/* "harness_demo": true — for the README screenshots: a made-up song with an abstract cover (drawn here, no real album
   art) and a speaker called Living Room, instead of the test names and test pattern. */
if ((window.CFG || {}).harness_demo) {
  Object.assign(hass.states[ent].attributes, { friendly_name: 'Living Room', media_title: 'Evening Glow', media_artist: 'Sample Artist', media_album_name: 'Demo Album',
    entity_picture: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><defs>'
      + '<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1f4b"/><stop offset=".55" stop-color="#c2477a"/><stop offset="1" stop-color="#f7a65a"/></linearGradient>'
      + '<radialGradient id="u" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9a8"/><stop offset="1" stop-color="#ffb347"/></radialGradient></defs>'
      + '<rect width="600" height="600" fill="url(#s)"/><circle cx="300" cy="350" r="120" fill="url(#u)"/>'
      + '<path d="M0 420 Q150 370 300 420 T600 420 V600 H0Z" fill="#3b1d4a" opacity=".85"/><path d="M0 480 Q150 440 300 485 T600 470 V600 H0Z" fill="#24123a"/></svg>') });
}
/* "harness_ls": {"key": value} — values the card finds in localStorage, e.g. {"maep.drawer": true} for a shut drawer. */
/* Every run starts empty: all runs share one Chrome profile, so the card's saved choices would carry over. */
localStorage.clear();
Object.entries((window.CFG || {}).harness_ls || {}).forEach(([k, v]) => localStorage.setItem(k, JSON.stringify(v)));
const card = document.createElement('ma-easy-player-card');
card.setConfig(Object.assign({ type: 'custom:ma-easy-player-card', entity: ent }, window.CFG || {}));
document.getElementById('wrap').appendChild(card);
if (GRP) {
  hass.states[ent].attributes.group_members = [ent, 'media_player.test_speaker_2', 'media_player.test_speaker_3'];
  [['media_player.test_speaker_2', 'Kitchen', 0.45], ['media_player.test_speaker_3', 'Bathroom', 0.2]].forEach(([e, n, v]) => {
    hass.states[e] = { entity_id: e, state: 'playing', last_updated: now, last_changed: now, attributes: { friendly_name: n, mass_player_type: 'player', supported_features: 1048575, volume_level: v } };
    hass.entities[e] = { platform: 'music_assistant', entity_id: e };
  });
  /* One more speaker outside the group (Office), for the Speakers page's + button. */
  hass.states['media_player.test_speaker_4'] = { entity_id: 'media_player.test_speaker_4', state: 'idle', last_updated: now, last_changed: now, attributes: { friendly_name: 'Office', mass_player_type: 'player', supported_features: 1048575, volume_level: 0.3 } };
  hass.entities['media_player.test_speaker_4'] = { platform: 'music_assistant', entity_id: 'media_player.test_speaker_4' };
}
card.hass = hass;
/* "harness_scroll": px — scrolls the card's page by that much once loaded (e.g. cover_style: sticky). */
if ((window.CFG || {}).harness_scroll) setTimeout(() => { const v = card.shadowRoot.querySelector('.view'); if (v) v.scrollTop = window.CFG.harness_scroll; }, 1200);
if (CLICK) setTimeout(() => { const b = card.shadowRoot.querySelector(CLICK); if (b) b.click(); else document.getElementById('log').textContent += 'CLICK: nothing matches ' + CLICK + '\n'; }, 800);
if (window.VIEW) setTimeout(() => { const b = card.shadowRoot.querySelector('[data-v="' + window.VIEW + '"]'); if (b) b.click(); }, 300);

setTimeout(() => {
  const R = card.shadowRoot, L = document.getElementById('log');
  const box = (e) => { const r = e.getBoundingClientRect(); return Math.round(r.top) + '..' + Math.round(r.bottom) + ' h' + Math.round(r.height) + ' w' + Math.round(r.width); };
  const q = (s) => { const e = R.querySelector(s); return s + ': ' + (e ? box(e) : 'none'); };
  const css = (s) => { const e = R.querySelector(s); if (!e) return s + ': none'; const k = getComputedStyle(e);
    return s + ': flex ' + k.flexGrow + ' ' + k.flexShrink + ' ' + k.flexBasis + ' h' + k.height + ' minh' + k.minHeight + ' ' + k.display + ' ' + k.position; };
  const kids = (s) => { const e = R.querySelector(s); if (!e) return ['--- ' + s + ': none'];
    return ['--- ' + s + ' children:', ...[...e.children].map((c) => { const k = getComputedStyle(c);
      return '  ' + c.tagName.toLowerCase() + '.' + String(c.className).replace(/ /g, '.') + ' ' + box(c) + ' ' + k.display + ' ' + k.position; })]; };
  const v = R.querySelector('.view');
  L.textContent += [
    'card ' + card.className + ' h' + Math.round(card.getBoundingClientRect().height),
    q('.box > .wrap'), q('.main'), q('.view'), q('.np'), q('.np > .art'), q('[data-v=speakers].pill'), q('.titles'), q('.ctrls'), q('.volrow'), q('.npbtns'), q('.mini'), q('.gvols'), q('.stbadge'),
    v ? 'view scrollHeight ' + v.scrollHeight + ' clientHeight ' + v.clientHeight : 'view: none',
    'scrollers: ' + ([...R.querySelectorAll('*')].filter((e) => { const k = getComputedStyle(e); return /auto|scroll/.test(k.overflowY) && e.scrollHeight > e.clientHeight + 1; })
      .map((e) => e.tagName.toLowerCase() + '.' + String(e.className).replace(/ /g, '.') + ' (' + e.clientHeight + '/' + e.scrollHeight + ', bar ' + getComputedStyle(e).scrollbarWidth + ')').join(', ') || 'none'),
    css('.box > .wrap'), css('.view'), css('.np'), css('[data-v=speakers].pill'),
    ...kids('.box > .wrap'), ...kids('.main'), ...kids('.view'),
  ].join('\n');
}, 2500);
/* One line for regress.py: classes, scrolling parts, the boxes of the main parts (relative to the card) and the
   parts that stick out of the card. Measured later than the log above, so a click's redraw has settled.
   Chrome's --dump-dom doesn't always draw frames after a click, so the ResizeObserver that sizes the cover and the
   volume panel (_alignEnds) may not have run: run it once here, as a browser does after every redraw. */
setTimeout(() => {
  if (card._alignEnds) card._alignEnds();
  if (card._tintStop) card._tintStop(true);  /* a color blend (color_theme: cover) in progress: measure where it ends */
  const R = card.shadowRoot, L = document.getElementById('log');
  const C = card.getBoundingClientRect(), rel = (r) => [r.top - C.top, r.bottom - C.top, r.left - C.left, r.right - C.left].map(Math.round);
  const seen = (e) => { const r = e.getBoundingClientRect(), k = getComputedStyle(e); return r.width > 0 && r.height > 0 && k.visibility !== 'hidden' && k.opacity !== '0'; };
  const SEL = ['.rail', '.main', '.view', '.np', '.np > .art', '.info', '.titles', '.kicker', '.ctrls', '.bigplay', '.prog-wrap', '.volrow', '.npbtns', '.gvols', '.dgrip', '.stbadge', '[data-v=speakers].pill', '.mini', '.groupbox', '.lzlist', '.grid', '.rows'];
  const boxes = {}; SEL.forEach((s) => { const e = R.querySelector(s); if (e && seen(e)) boxes[s] = rel(e.getBoundingClientRect()); });
  const clipped = (e) => { for (let p = e.parentElement; p; p = p.parentElement) { const k = getComputedStyle(p); if (/auto|scroll|hidden|clip/.test(k.overflowY + k.overflowX)) return true; } return false; };
  const out = [...new Set([...R.querySelectorAll('.box *')].filter((e) => seen(e) && !clipped(e) && !e.closest('.wash')).filter((e) => {
    const r = e.getBoundingClientRect(); return r.bottom > C.bottom + 1 || r.right > C.right + 1 || r.left < C.left - 1; })
    .map((e) => e.tagName.toLowerCase() + '.' + String(e.className).trim().split(/\s+/)[0]))];
  L.textContent += '\nRESULT ' + JSON.stringify({ host: card.className, g: getComputedStyle(card).getPropertyValue('--g').trim(), bg: (R.querySelector('.box > .wrap') && getComputedStyle(R.querySelector('.box > .wrap')).backgroundColor) || '', np: (R.querySelector('.np') || {}).className || '', h: Math.round(C.height),
    scrollers: [...R.querySelectorAll('*')].filter((e) => { const k = getComputedStyle(e); return /auto|scroll/.test(k.overflowY) && e.scrollHeight > e.clientHeight + 1; })
      .map((e) => e.tagName.toLowerCase() + '.' + String(e.className).trim().replace(/\s+/g, '.')), boxes, out }) + '\n';
  (window.CALLS || []).forEach((c) => { L.textContent += 'CALL ' + c + '\n'; });
}, 3500);
