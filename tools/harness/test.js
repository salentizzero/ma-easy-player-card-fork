/* Mock Home Assistant for the layout harness: one Music Assistant speaker playing a song.
   Settings come from window.CFG (card config) and window.VIEW (menu page to open, e.g. "search"). */
const ent = 'media_player.test_speaker', now = new Date().toISOString();
const hass = {
  states: { [ent]: { entity_id: ent, state: 'playing', last_updated: now, last_changed: now, attributes: {
    friendly_name: 'Test Speaker', mass_player_type: 'player', supported_features: 1048575, volume_level: 0.3,
    media_title: 'Test Song', media_artist: 'Test Artist', app_id: 'music_assistant',
    media_duration: 200, media_position: 20, media_position_updated_at: now } } },
  entities: { [ent]: { platform: 'music_assistant', entity_id: ent } },
  language: 'de', locale: { language: 'de' }, themes: { darkMode: true }, selectedTheme: null, user: { name: 'test', id: '1' },
  callService: async () => {}, callWS: async () => [], callApi: async () => ({}), hassUrl: (p) => p || '', auth: { data: { hassUrl: '' } },
  connection: { subscribeMessage: async () => () => {}, subscribeEvents: async () => () => {}, sendMessagePromise: async () => ({}) },
};
const card = document.createElement('ma-easy-player-card');
card.setConfig(Object.assign({ type: 'custom:ma-easy-player-card', entity: ent }, window.CFG || {}));
document.getElementById('wrap').appendChild(card);
card.hass = hass;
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
    q('.box > .wrap'), q('.main'), q('.view'), q('.np'), q('.np > .art'), q('[data-v=speakers].pill'), q('.titles'), q('.ctrls'), q('.volrow'), q('.npbtns'), q('.mini'),
    v ? 'view scrollHeight ' + v.scrollHeight + ' clientHeight ' + v.clientHeight : 'view: none',
    css('.box > .wrap'), css('.view'), css('.np'), css('[data-v=speakers].pill'),
    ...kids('.box > .wrap'), ...kids('.main'), ...kids('.view'),
  ].join('\n');
}, 1500);
