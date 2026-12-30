/* FRITZ!DECT Thermostat Card – radiator thermostat as a dial with target temperature, window/summer/holiday state,
   schedule, battery and 24-hour history. Works with any climate entity; the extra sensors come from the AVM FRITZ!SmartHome integration.
   MIT License – see LICENSE */
const FTC_VERSION = '1.3.0';
// English and German are built in. All other languages of Home Assistant are in fritzdect-thermostat-card-lang.js (made from translations/*.json) and are loaded when needed.
const FTC_ALIAS = { 'es-419': 'es', gsw: 'de', nn: 'nb', no: 'nb' };
const FTC_CODES = ['af', 'ar', 'bg', 'bn', 'bs', 'ca', 'cs', 'cy', 'da', 'el', 'eo', 'es', 'et', 'eu', 'fa', 'fi', 'fr', 'fy', 'ga', 'gl', 'he', 'hi', 'hr', 'hu', 'hy', 'id', 'is', 'it', 'ja', 'ka', 'ko', 'lb', 'lt', 'lv', 'mk', 'ml', 'ms', 'nb', 'nl', 'pl', 'pt', 'pt-BR', 'ro', 'ru', 'sk', 'sl', 'sq', 'sr', 'sr-Latn', 'sv', 'ta', 'te', 'th', 'tr', 'uk', 'ur', 'vi', 'zh-Hans', 'zh-Hant'];
const FTC_CARDS = new Set(), FTC_WAIT = {};
const FTC_LOAD = (l) => {
  if (FTC_WAIT[l]) return;
  FTC_WAIT[l] = import(new URL('./fritzdect-thermostat-card-lang.js?v=' + FTC_VERSION, import.meta.url)).then((m) => {
    const x = m.load(l); if (!x) return;
    FTC_FORM[l] = x.FTC_FORM; FTC_I18N[l] = x.FTC_I18N;
    FTC_CARDS.forEach((ref) => { const c = ref.deref(); if (!c) { FTC_CARDS.delete(ref); return; } const h = c._hass || c._h; if (h) { c._sig = null; c.hass = h; } });
  }).catch((e) => console.warn('fritzdect-thermostat-card: language file not loaded, texts stay in English', e));
};
const FTC_LANG = (h) => {
  const w = String((h && ((h.locale && h.locale.language) || h.language)) || 'en'), l = FTC_ALIAS[w] || (FTC_CODES.includes(w) ? w : w.split('-')[0]);
  if (FTC_I18N[l]) return l;
  if (FTC_CODES.includes(l)) FTC_LOAD(l);
  return 'en';
};
const FTC_I18N = {
  en: { notFound: (e) => `Thermostat ${e} not found`, unavailable: 'unavailable', window: 'Window open', off: 'off', heating: (t) => `heating to ${t}°`, target: (t) => `target ${t}°`, comfort: 'Comfort', eco: 'Eco', offBtn: 'Off', winChip: '🪟 Window open – heating paused', summer: '☀️ Summer mode', holiday: '🧳 Holiday mode', battery: (v) => `🔋 Battery ${v} %`, next: (d, p, t) => `From ${d}: ${p}${t}`, schedule: 'schedule', windowShort: 'Window', room: 'Room temperature', roomShort: 'Room', goal: 'Target', thermo: 'Thermostat', heat: 'Heating', loading: 'Loading …', noData: 'No data in this period', big: 'Enlarge the chart', small: 'Close', tap: 'Tap the curve to read values', colder: 'colder', warmer: 'warmer', clock: '' },
  de: { notFound: (e) => `Thermostat ${e} nicht gefunden`, unavailable: 'nicht erreichbar', window: 'Fenster offen', off: 'aus', heating: (t) => `heizt auf ${t}°`, target: (t) => `Ziel ${t}°`, comfort: 'Komfort', eco: 'Eco', offBtn: 'Aus', winChip: '🪟 Fenster offen – Heizung pausiert', summer: '☀️ Sommermodus', holiday: '🧳 Urlaubsmodus', battery: (v) => `🔋 Batterie ${v} %`, next: (d, p, t) => `Ab ${d}: ${p}${t}`, schedule: 'Zeitplan', windowShort: 'Fenster', room: 'Raumtemperatur', roomShort: 'Raum', goal: 'Ziel', thermo: 'Heizkörper', heat: 'heizt', loading: 'Verlauf wird geladen …', noData: 'Keine Daten in diesem Zeitraum', big: 'Verlauf vergrößern', small: 'Verkleinern', tap: 'Zum Ablesen auf die Kurve tippen', colder: 'kälter', warmer: 'wärmer', clock: ' Uhr' },
};
// Entity-ID suffixes of the FRITZ!SmartHome sensors in German and English installations; override with `sensors:`.
const FTC_SUF = {
  battery: ['sensor', ['batterie', 'battery']],
  eco: ['sensor', ['eco_temperatur', 'eco_temperature']],
  comfort: ['sensor', ['komfort_temperatur', 'comfort_temperature']],
  next_time: ['sensor', ['nachste_geplante_anderungszeit', 'next_scheduled_change_time']],
  next_temp: ['sensor', ['nachste_geplante_temperatur', 'next_scheduled_temperature']],
  next_preset: ['sensor', ['nachste_geplante_voreinstellung', 'next_scheduled_preset']],
  window: ['binary_sensor', ['offenes_fenster_erkannt', 'open_window_detected', 'window_open']],
  summer: ['binary_sensor', ['sommermodus', 'summer_mode']],
  holiday: ['binary_sensor', ['urlaubsmodus', 'holiday_mode']],
};
// Labels of the visual editor follow the language of the Home Assistant user.
const FTC_UI = (o) => { const el = document.querySelector('home-assistant'); return o[FTC_LANG(el && el.hass)]; };
const FTC_FORM = {
  en: { entity: 'Thermostat', title: 'Title', members: 'More thermostats in this room', battery_low: 'Battery warning below', room_temp: 'Room temperature', room_temp_: 'Own room sensor for the history', prefix: 'Entity ID prefix', prefix_: 'Only if the extra sensors are named differently from the thermostat', sensors: 'Choose sensors yourself', battery: 'Battery', eco: 'Eco temperature', comfort: 'Comfort temperature', next_time: 'Next change: time', next_temp: 'Next change: temperature', next_preset: 'Next change: preset', window: 'Open window', summer: 'Summer mode', holiday: 'Holiday mode' },
  de: { entity: 'Thermostat', title: 'Titel', members: 'Weitere Thermostate im Raum', battery_low: 'Batteriewarnung unter', room_temp: 'Raumtemperatur', room_temp_: 'Eigener Raumsensor für den Verlauf', prefix: 'Anfang der Entitäts-ID', prefix_: 'Nur nötig, wenn die Zusatzsensoren anders heißen als das Thermostat', sensors: 'Sensoren selbst wählen', battery: 'Batterie', eco: 'Spartemperatur', comfort: 'Komforttemperatur', next_time: 'Nächste Änderung: Zeit', next_temp: 'Nächste Änderung: Temperatur', next_preset: 'Nächste Änderung: Voreinstellung', window: 'Offenes Fenster', summer: 'Sommermodus', holiday: 'Urlaubsmodus' },
};
const ftcIs = (h, id) => { const e = h && h.entities && h.entities[id]; return id.startsWith('climate.') && !!(h && h.states && h.states[id]) && !!e && e.platform === 'fritzbox'; };
// Numbers and times follow the user's Home Assistant profile (number format, 12/24 hours).
let FTC_F = { n: 'en', t: {} }, FTC_L = null;
const FTC_SYNC = (h) => {
  const l = (h && h.locale) || null; if (!l || l === FTC_L) return; FTC_L = l;
  const num = { comma_decimal: 'en-US', decimal_comma: 'de', space_comma: 'fr', quote_decimal: 'de-CH', system: undefined }, f = l.number_format in num ? num[l.number_format] : l.language || 'en';
  let n = f; try { new Intl.NumberFormat(f); } catch (e) { n = 'en'; }
  FTC_F = { n, t: l.time_format === '12' ? { hour: 'numeric', hour12: true } : l.time_format === '24' ? { hourCycle: 'h23' } : {} };
};
// Accessibility: keyboard operation, names for screen readers, visible focus, no motion when the system asks for it.
const FTC_A11Y = (card, o) => {
  if (!card._i18n) { card._i18n = true; FTC_CARDS.add(new WeakRef(card)); }
  const root = card.shadowRoot; if (!root || root._a11y) return; root._a11y = true;
  try { const s = new CSSStyleSheet(); s.replaceSync('@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}svg{direction:ltr}:is(button,a,input,select,[tabindex]):focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:-2px}'); root.adoptedStyleSheets = [...root.adoptedStyleSheets, s]; } catch (e) { /* old browser */ }
  const all = (q) => (q ? [...root.querySelectorAll(q)] : []), set = (e, k, v) => { if (v && !e.hasAttribute(k)) e.setAttribute(k, v); }, txt = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  const foc = () => all('button,a[href],input,select,[tabindex="0"]');
  // Name of a field or group: the label in front of it; for a switch the chosen side.
  const before = (e) => { for (let n = e; n && n !== root; n = n.parentNode) for (let p = n.previousElementSibling; p; p = p.previousElementSibling) if (p.matches(o.label)) return txt(p.querySelector('.on') || p); return ''; };
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  let last = null;
  // Right-to-left languages: a number and its unit stay together and in their order.
  const ltr = () => {
    if (getComputedStyle(card).direction !== 'rtl') return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode);
    const unit = '(?:°[CF]?|%|mph|km\\/h|m\\/s|kn|Bft|mm|cm|in|hPa|mbar|inHg|mmHg|kPa|psi|kg|g|AM|PM|min|h|s)(?:\\/h)?(?![A-Za-z])(?:\\s?\\/\\s?3\\s?h)?', num = '\\d(?:[\\d.,:/–]*\\d)?'; const re = new RegExp(`(?<![\\w.,])(?:[-+−]?${num}\\s?${unit}|[-+−]${num})|°[CF]`, 'g');
    l.forEach((n) => { if (/[\d°]/.test(n.data) && !n.data.includes('\u2066') && !n.parentNode.closest('style,svg,option')) n.data = n.data.replace(re, '\u2066$&\u2069'); });
  };
  const run = () => {
    ltr();
    all(o.keys).forEach((e) => { if (!e.matches('button,a')) { set(e, 'tabindex', '0'); set(e, 'role', 'button'); } });
    all(o.toggles).forEach((e) => set(e, 'aria-pressed', String(e.classList.contains('on'))));
    all(o.hide).forEach((e) => set(e, 'aria-hidden', 'true'));
    all(o.alert).forEach((e) => set(e, 'role', 'alert'));
    if (o.label) { all('input:not([type=checkbox]),select').forEach((e) => set(e, 'aria-label', before(e))); all(o.groups).forEach((e) => { set(e, 'role', 'group'); set(e, 'aria-label', before(e)); }); }
    all('svg').forEach((e) => { const n = o.svg ? o.svg(e, txt, card) : ''; if (n) { set(e, 'role', 'img'); set(e, 'aria-label', n); } else if (!e.hasAttribute('role')) set(e, 'aria-hidden', 'true'); });
    if (o.more) o.more(root, set, card);
    if (calm) all('animate,animateTransform,animateMotion').forEach((e) => e.remove());
    // The card is redrawn on updates: give the focus back to the same control.
    if (last && !last.el.isConnected && !root.activeElement) { const n = foc()[last.i]; if (n && n.tagName === last.el.tagName) setTimeout(() => { if (n.isConnected && !root.activeElement) n.focus({ preventScroll: true }); }); else last = null; }
  };
  root.addEventListener('focusin', (e) => { last = { el: e.target, i: foc().indexOf(e.target) }; });
  root.addEventListener('focusout', (e) => { const el = e.target; setTimeout(() => { if (last && last.el === el && el.isConnected) last = null; }); });
  root.addEventListener('keydown', (e) => { const t = e.target; if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && o.keys && t.matches(o.keys) && !t.matches('button,a')) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true })); } });
  new MutationObserver(run).observe(root, { childList: true });  new MutationObserver(ltr).observe(root, { childList: true, subtree: true }); run();
};
class FritzdectThermostatCard extends HTMLElement {
  static getStubConfig(h) { const c = Object.keys((h && h.states) || {}).filter((i) => i.startsWith('climate.')); return { entity: c.find((i) => ftcIs(h, i)) || c[0] || '' }; }
  static getConfigForm() {
    const T = FTC_UI(FTC_FORM);
    return {
      schema: [
        { name: 'entity', required: true, selector: { entity: { filter: { domain: 'climate' } } } },
        { name: 'title', selector: { text: {} } },
        { name: 'members', selector: { entity: { multiple: true, filter: { domain: 'climate' } } } },
        { name: 'room_temp', selector: { entity: { filter: { domain: 'sensor', device_class: 'temperature' } } } },
        { name: 'battery_low', selector: { number: { mode: 'box', min: -1, max: 100, unit_of_measurement: '%' } } },
        { name: 'prefix', selector: { text: {} } },
        { name: 'sensors', type: 'expandable', title: T.sensors, schema: Object.keys(FTC_SUF).map((name) => ({ name, selector: { entity: { filter: { domain: FTC_SUF[name][0] } } } })) },
      ],
      computeLabel: (s) => T[s.name], computeHelper: (s) => T[s.name + '_'],
    };
  }
  setConfig(c) { if (!c || !c.entity) throw new Error('entity (climate) is required'); this._c = c; this._p = c.prefix || c.entity.split('.')[1]; this._pend = null; this._hist = null; this._rng = this._rng || '24h'; if (!this.shadowRoot) this.attachShadow({ mode: 'open' }); FTC_A11Y(this, { keys: '.mr, .cw, .dl', toggles: '.ps, .rk', svg: (e, t, c) => (e.classList.contains('dl') ? [t(c.shadowRoot.querySelector('.tt')), t(e.querySelector('.big')), t(e.querySelector('.sm'))].filter(Boolean).join(', ') : '') }); }
  getCardSize() { return 7; }
  getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 6 }; }
  disconnectedCallback() { clearTimeout(this._tm); }
  _R(p, key) {
    const h = this._hass, own = p === this._p && this._c.sensors && this._c.sensors[key];
    if (own) return h.states[own];
    const [dom, sufs] = FTC_SUF[key];
    for (const s of sufs) { const st = h.states[`${dom}.${p}_${s}`]; if (st) return st; }
    return undefined;
  }
  _rel(p) { return Object.keys(FTC_SUF).map((k) => this._R(p, k)).filter(Boolean); }

  set hass(h) { FTC_SYNC(h);
    this._hass = h;
    const c = this._c, ids = [c.entity].concat(c.members || []);
    const sig = ids.map((i) => { const s = h.states[i]; return s ? s.state + s.attributes.temperature + s.attributes.current_temperature + s.attributes.preset_mode : '-'; }).join('|') + '#' + [this._p].concat((c.members || []).map((m) => m.split('.')[1])).map((p) => this._rel(p).map((s) => s.state).join(',')).join('|') + FTC_LANG(h) + (c.room_temp && h.states[c.room_temp] ? h.states[c.room_temp].state : '');
    if (sig !== this._sig) { this._sig = sig; this._render(); }
    if (!this._busy && (!this._hist || this._hist.rng !== this._rng || Date.now() - this._hist.t > 600000)) this._load();
  }

  async _load() {
    if (!this._hass.callWS) return; this._busy = true;
    const c = this._c, rng = this._rng, span = rng === '7d' ? 6048e5 : 864e5, now = Date.now(), start = new Date(now - span).toISOString(), end = new Date(now).toISOString();
    const cl = [...new Set([c.entity].concat(c.members || []))], out = { t: now, rng, span, cl: {}, room: null };
    const tt = (x) => (x.lu != null ? x.lu * 1000 : new Date(x.last_updated || x.last_changed).getTime());
    try {
      const r = await this._hass.callWS({ type: 'history/history_during_period', start_time: start, end_time: end, entity_ids: cl, minimal_response: false, no_attributes: false, significant_changes_only: false });
      cl.forEach((id) => { let la = {}; out.cl[id] = ((r && r[id]) || []).map((x) => { const a = x.a || x.attributes || la; la = a; const s = x.s != null ? x.s : x.state; return { t: tt(x), c: a.current_temperature == null ? NaN : Number(a.current_temperature), z: a.temperature == null ? NaN : Number(a.temperature), off: s === 'off' || s === 'unavailable' }; }); });
      if (c.room_temp) {
        const r2 = await this._hass.callWS({ type: 'history/history_during_period', start_time: start, end_time: end, entity_ids: [c.room_temp], minimal_response: true, no_attributes: true, significant_changes_only: false });
        out.room = ((r2 && r2[c.room_temp]) || []).map((x) => ({ t: tt(x), v: parseFloat(x.s != null ? x.s : x.state) })).filter((p) => !isNaN(p.v) && !isNaN(p.t));
      }
    } catch (err) { /* the history stays empty */ }
    if (rng === this._rng) this._hist = out;
    this._busy = false; this._render();
    if (rng !== this._rng) this._load();
  }

  _set(v) {
    const h = this._hass, e = this._c.entity; this._pend = v; this._render();
    clearTimeout(this._tm); this._tm = setTimeout(() => { h.callService('climate', 'set_temperature', { entity_id: e, temperature: this._pend }); setTimeout(() => { this._pend = null; this._render(); }, 4000); }, 900);
  }

  // History as a chart: room sensor, thermostats, target and the times in which it was heating.
  _chart(col) {
    const Hs = this._hist, c = this._c, h = this._hass, big = this._big, T = FTC_I18N[FTC_LANG(h)], loc = (h.locale && h.locale.language) || h.language || 'en', un = (v, unit) => { try { return new Intl.NumberFormat(loc, { style: 'unit', unit, unitDisplay: unit === 'day' ? 'long' : 'short' }).format(v); } catch (e) { return v + (unit === 'day' ? ' d' : ' h'); } }, de = (v) => Number(v).toLocaleString(FTC_F.n, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const ctl = `<div class="rg">${[['24h', un(24, 'hour')], ['7d', un(7, 'day')]].map(([k, l]) => `<button class="rk${this._rng === k ? ' on' : ''}" data-r="${k}">${l}</button>`).join('')}<button class="rk ex${big ? ' on' : ''}" data-x="1" aria-label="${T.big}" title="${big ? T.small : T.big}">${big ? '✕' : '⤢'}</button></div>`;
    if (!Hs || Hs.rng !== this._rng) return `<div class="cv"><div class="ctl"><div class="lg"></div>${ctl}</div><div class="ld">${T.loading}</div></div>`;
    const now = Date.now(), span = Hs.span, t0 = now - span, W = 300, HH = big ? 200 : 116;
    const climIds = c.members && c.members.length ? c.members : [c.entity];
    const nm = (id) => { const s = h.states[id]; return ((s && s.attributes.friendly_name) || id); };
    const radCols = ['#9aa3ad', '#b48ad8', '#5aa7c8'], ser = [];
    if (Hs.room && Hs.room.length) ser.push({ name: T.roomShort, col: '#3b82d6', w: 2.4, pts: Hs.room, smooth: true });
    climIds.forEach((id, i) => { const p = (Hs.cl[id] || []).filter((x) => !isNaN(x.c)).map((x) => ({ t: x.t, v: x.c })); if (p.length) { const main = !ser.length; ser.push({ name: climIds.length > 1 ? nm(id) : T.thermo, col: main ? col : radCols[i % 3], w: main ? 2.2 : 1.4, pts: p }); } });
    let zs = Hs.cl[c.entity] || []; if (!zs.some((x) => !isNaN(x.z))) zs = Hs.cl[climIds[0]] || [];
    const zp = zs.filter((x) => !isNaN(x.z)).map((x) => ({ t: x.t, v: x.z }));
    const heat = []; climIds.forEach((id) => { const a = Hs.cl[id] || []; a.forEach((p, i) => { if (!p.off && !isNaN(p.z) && !isNaN(p.c) && p.z > p.c + 0.2) heat.push([Math.max(p.t, t0), i + 1 < a.length ? a[i + 1].t : now]); }); });
    const vs = ser.flatMap((s) => s.pts.filter((p) => p.t >= t0 - 36e5).map((p) => p.v)).concat(zp.map((p) => p.v));
    if (!vs.length) return `<div class="cv"><div class="ctl"><div class="lg"></div>${ctl}</div><div class="ld">${T.noData}</div></div>`;
    const lo = Math.floor(Math.min(...vs) - 0.5), hi = Math.ceil(Math.max(...vs) + 0.5);
    const X = (t) => Math.max(0, Math.min(W, ((t - t0) / span) * W)), Y = (v) => 5 + (1 - (v - lo) / (hi - lo)) * (HH - 10), f = (n) => n.toFixed(1);
    const step = (pts) => pts.map((p, i) => (i ? `H${f(X(p.t))}V${f(Y(p.v))}` : `M${f(X(p.t))},${f(Y(p.v))}`)).join('') + `H${W}`;
    const line = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + f(X(p.t)) + ',' + f(Y(p.v))).join('') + `L${W},${f(Y(pts[pts.length - 1].v))}`;
    const gs = hi - lo > 40 ? 10 : hi - lo > 16 ? 5 : hi - lo > 8 ? 2 : 1; let grid = '', yl = '', xl = '';
    for (let v = Math.ceil(lo / gs) * gs; v <= hi; v += gs) { grid += `<path d="M0,${f(Y(v))}H${W}" class="gl"/>`; yl += `<span style="top:${f((Y(v) / HH) * 100)}%">${v}°</span>`; }
    const d = new Date(t0); d.setMinutes(0, 0, 0);
    if (span > 864e5) { d.setHours(24, 0, 0, 0); for (let k = 0; k < 8 && d.getTime() < now; k++, d.setDate(d.getDate() + 1)) { const x = X(d.getTime()); grid += `<path d="M${f(x)},0V${HH}" class="gl"/>`; if (x < W - 18) xl += `<span class="dy" style="left:${f((x / W) * 100)}%">${d.toLocaleDateString(loc, { weekday: 'short' })}</span>`; } }
    else { d.setHours(Math.ceil((d.getHours() + 1) / 6) * 6); for (let k = 0; k < 5 && d.getTime() < now; k++, d.setHours(d.getHours() + 6)) { const x = X(d.getTime()); grid += `<path d="M${f(x)},0V${HH}" class="gl"/>`; xl += `<span${x < 24 ? ' class="dy"' : x > W - 20 ? ' class="en"' : ''} style="left:${f((x / W) * 100)}%">${d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit', ...FTC_F.t })}</span>`; } }
    const svg = `<svg viewBox="0 0 ${W} ${HH}" preserveAspectRatio="none" class="ch">${grid}<g class="ht">${heat.map(([a, b]) => `<rect x="${f(X(a))}" y="0" width="${f(Math.max(0.6, X(b) - X(a)))}" height="${HH}"/>`).join('')}</g>
${zp.length ? `<path d="${step(zp)}" class="zl"/>` : ''}${ser.slice().reverse().map((s) => `<path d="${s.smooth ? line(s.pts) : step(s.pts)}" fill="none" stroke="${s.col}" stroke-width="${s.w}" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`).join('')}<path class="cur" d=""/></svg>`;
    const lg = ser.map((s) => `<span><i style="background:${s.col}"></i>${this._esc(s.name)}</span>`).join('') + (zp.length ? '<span><i class="dz"></i>' + T.goal + '</span>' : '') + (heat.length ? '<span><i class="hz"></i>' + T.heat + '</span>' : '');
    this._cd = { ser, zp, t0, span, W, HH, de, loc, goal: T.goal };
    return `<div class="cv${big ? ' wide' : ''}"><div class="ctl"><div class="lg">${lg}</div>${ctl}</div>
<div class="pa" style="height:${HH}px"><div class="yl">${yl}</div>${svg}</div><div class="xa">${xl}</div>
<div class="ro">${big ? T.tap : ''}</div></div>`;
  }

  _read(ev) {
    const cd = this._cd, Q = this.shadowRoot, pa = Q.querySelector('.pa'); if (!cd || !pa) return;
    const r = pa.getBoundingClientRect(), fx = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), t = cd.t0 + fx * cd.span;
    const at = (pts) => { let v = null; for (const p of pts) { if (p.t <= t) v = p.v; else break; } return v; };
    Q.querySelector('.cur').setAttribute('d', `M${(fx * cd.W).toFixed(1)},0V${cd.HH}`);
    const dt = new Date(t), when = (cd.span > 864e5 ? dt.toLocaleDateString(cd.loc, { weekday: 'short' }) + ' ' : '') + dt.toLocaleTimeString(cd.loc, { hour: '2-digit', minute: '2-digit', ...FTC_F.t });
    const parts = cd.ser.map((s) => { const v = at(s.pts); return v == null ? '' : `<span><i style="background:${s.col}"></i>${this._esc(s.name)} <b>${cd.de(v)}°</b></span>`; }).filter(Boolean), z = at(cd.zp);
    if (z != null) parts.push(`<span><i class="dz"></i>${cd.goal} <b>${cd.de(z)}°</b></span>`);
    Q.querySelector('.ro').innerHTML = `<b>${when}</b> ${parts.join('')}`;
  }

  _esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m])); }

  _render() {
    const h = this._hass, c = this._c; if (!h) return;
    const T = FTC_I18N[FTC_LANG(h)], loc = (h.locale && h.locale.language) || h.language || 'en';
    const s = h.states[c.entity], esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
    const de = (v, d) => (v == null || isNaN(v) ? '–' : Number(v).toLocaleString(FTC_F.n, { minimumFractionDigits: d == null ? 1 : d, maximumFractionDigits: d == null ? 1 : d }));
    if (!s) { this.shadowRoot.innerHTML = `<ha-card style="padding:14px">${esc(T.notFound(c.entity))}</ha-card>`; return; }
    const R = (p, k) => this._R(p, k), on = (x) => !!x && x.state === 'on', num = (x) => (x && !isNaN(parseFloat(x.state)) ? parseFloat(x.state) : null);
    const a = s.attributes, P = this._p, rmin = Number(a.min_temp), rmax = Number(a.max_temp), lim = isFinite(rmin) && isFinite(rmax) && rmax > rmin, min = lim ? rmin : 8, max = lim ? rmax : 28, mcur = (c.members || []).map((id) => h.states[id] && h.states[id].attributes.current_temperature).filter((v) => v != null).map(Number), cur = a.current_temperature != null ? Number(a.current_temperature) : mcur.length ? mcur.reduce((x, y) => x + y, 0) / mcur.length : NaN, off = s.state === 'off' || s.state === 'unavailable';
    const tgt = this._pend != null ? this._pend : Number(a.temperature), win = on(R(P, 'window')), summer = on(R(P, 'summer')), holiday = on(R(P, 'holiday'));
    const step = Number(a.target_temp_step) > 0 ? Number(a.target_temp_step) : 0.5;
    const heating = !off && !win && !summer && !isNaN(tgt) && !isNaN(cur) && tgt > cur + 0.2;
    const col = s.state === 'unavailable' ? '#9aa0a6' : win ? '#3d8bd9' : off ? '#9aa0a6' : heating ? '#f4731f' : '#2aa39a';
    const A0 = 135, SW = 270, pol = (deg, r) => { const k = (deg * Math.PI) / 180; return [100 + r * Math.cos(k), 100 + r * Math.sin(k)]; };
    const arc = (fr, to, r) => { const [x1, y1] = pol(fr, r), [x2, y2] = pol(to, r); return `M${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 ${to - fr > 180 ? 1 : 0} 1 ${x2.toFixed(1)},${y2.toFixed(1)}`; };
    const ang = (v) => A0 + (Math.max(min, Math.min(max, v)) - min) / (max - min) * SW;
    const ticks = []; for (let v = Math.ceil(min / 2) * 2; v <= max; v += 2) { const [x1, y1] = pol(ang(v), 92), [x2, y2] = pol(ang(v), 97); ticks.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="tk"/>`); }
    const cm = !isNaN(cur) ? pol(ang(cur), 80) : null;
    const dial = `<svg viewBox="0 0 200 186" class="dl">
<defs><radialGradient id="kn" cx="40%" cy="32%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e3e6ea"/></radialGradient></defs>
${ticks.join('')}<path d="${arc(A0, A0 + SW, 80)}" class="tr"/>
${!off && !isNaN(tgt) ? `<path d="${arc(A0, Math.max(A0 + 1, ang(tgt)), 80)}" fill="none" stroke="${col}" stroke-width="11" stroke-linecap="round"${heating ? '><animate attributeName="opacity" values="1;.6;1" dur="2.2s" repeatCount="indefinite"/></path>' : '/>'}` : ''}
<circle cx="100" cy="100" r="64" fill="url(#kn)" stroke="rgba(0,0,0,.10)"/>
${cm ? `<circle cx="${cm[0].toFixed(1)}" cy="${cm[1].toFixed(1)}" r="5" fill="#fff" stroke="#333" stroke-width="2"/>` : ''}
<text x="100" y="${win || off ? 96 : 100}" text-anchor="middle" class="big">${de(cur)}<tspan class="un">°</tspan></text>
<text x="100" y="121" text-anchor="middle" class="sm" fill="${col}" style="fill:color-mix(in srgb,${col} 65%,#000)">${s.state === 'unavailable' ? T.unavailable : win ? T.window : off ? T.off : heating ? T.heating(de(tgt)) : T.target(de(tgt))}</text>
<text x="34" y="180" class="mm">${de(min, min % 1 ? 1 : 0)}°</text><text x="166" y="180" text-anchor="end" class="mm">${de(max, max % 1 ? 1 : 0)}°</text>
</svg>`;
    const kom = num(R(P, 'comfort')), eco = num(R(P, 'eco')), pm = a.preset_mode;
    const pre = (id, icon, label, t) => `<button class="ps${!off && pm === id ? ' on' : ''}" data-pre="${id}">${icon} ${label}${t != null ? `<small>${de(t)}°</small>` : ''}</button>`;
    const bat = num(R(P, 'battery')), nt = R(P, 'next_time'), ntemp = num(R(P, 'next_temp')), npre = R(P, 'next_preset');
    const chips = [win && ['b', T.winChip], summer && ['g', T.summer], holiday && ['g', T.holiday], bat != null && bat <= (c.battery_low || 15) && ['w', T.battery(de(bat, 0))]].filter(Boolean);
    let next = '';
    if (nt && !isNaN(new Date(nt.state))) { const d = new Date(nt.state), today = d.toDateString() === new Date().toDateString(); next = T.next(`${today ? '' : d.toLocaleDateString(loc, { weekday: 'short' }) + ' '}${d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit', ...FTC_F.t })}${T.clock}`, { comfort: T.comfort, eco: T.eco }[npre && npre.state] || T.schedule, ntemp != null ? ' ' + de(ntemp) + '°' : ''); }
    const rt = c.room_temp ? h.states[c.room_temp] : null, rv = rt && !isNaN(parseFloat(rt.state)) ? parseFloat(rt.state) : null;
    const mem = (c.members || []).map((id) => { const m = h.states[id]; if (!m) return ''; const p = id.split('.')[1], mb = num(R(p, 'battery')), mw = on(R(p, 'window')); return `<div class="mr" data-e="${esc(id)}"><span>🌡️ ${esc(m.attributes.friendly_name || id)}</span><b>${de(Number(m.attributes.current_temperature))}°</b>${mw ? `<i class="b">${T.windowShort}</i>` : ''}${mb != null ? `<i class="${mb <= (c.battery_low || 15) ? 'w' : ''}">🔋 ${de(mb, 0)} %</i>` : ''}</div>`; }).join('') + (rv != null ? `<div class="mr" data-e="${esc(c.room_temp)}"><span>🏠 ${T.room}</span><b>${de(rv)}°</b></div>` : '');
    this.shadowRoot.innerHTML = `<style>
ha-card{display:block;padding:14px;overflow:hidden}
.hd{display:flex;justify-content:space-between;align-items:center}.tt{font-size:18px}
.wrap{position:relative;max-width:250px;margin:0 auto}
.dl{width:100%;display:block;cursor:pointer}
.tr{fill:none;stroke:rgba(127,127,127,.22);stroke-width:11;stroke-linecap:round}.tk{stroke:rgba(127,127,127,.45);stroke-width:1.2}
.big{font-size:40px;font-weight:700;fill:#22262b;font-variant-numeric:tabular-nums}.un{font-size:22px}.sm{font-size:12.5px;font-weight:600}.mm{font-size:10px;fill:var(--secondary-text-color,#888)}
.pm{direction:ltr;position:absolute;left:0;right:0;bottom:2px;display:flex;justify-content:center;gap:44px}
button{font:inherit;border:none;cursor:pointer;color:var(--primary-text-color,#222)}
.rb{width:42px;height:42px;border-radius:50%;font-size:24px;line-height:1;background:rgba(127,127,127,.16)}.rb:active{background:rgba(127,127,127,.35)}
.prs{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:8px}
.ps{font-size:12.5px;padding:6px 12px;border-radius:99px;background:rgba(127,127,127,.14)}.ps small{margin-inline-start:5px;opacity:.75}.ps.on{background:${col};background:color-mix(in srgb,${col} 70%,#000);color:#fff}
.cps{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:10px}.cp{font-size:12.5px;padding:4px 10px;border-radius:99px;font-weight:600}
.cp.b{background:rgba(61,139,217,.16);color:#1f6fb8;color:color-mix(in srgb,#1f6fb8 50%,var(--primary-text-color,#212121))}.cp.g{background:rgba(127,127,127,.16)}.cp.w{background:rgba(255,179,0,.22);color:#9a6700;color:color-mix(in srgb,#9a6700 50%,var(--primary-text-color,#212121))}
.nx{text-align:center;font-size:12.5px;color:var(--secondary-text-color,#666);margin-top:8px}
.mr{display:flex;gap:8px;align-items:center;font-size:13px;padding:6px 0;border-top:1px solid var(--divider-color,#e3e3e3);cursor:pointer}.mr span{flex:1}.mr i{font-style:normal;font-size:11.5px;padding:2px 7px;border-radius:99px;background:rgba(127,127,127,.14)}.mr i.w{background:rgba(255,179,0,.22);color:#9a6700;color:color-mix(in srgb,#9a6700 50%,var(--primary-text-color,#212121))}.mr i.b{background:rgba(61,139,217,.16);color:#1f6fb8;color:color-mix(in srgb,#1f6fb8 50%,var(--primary-text-color,#212121))}
.ms{margin-top:10px}
.cv{margin-top:12px}.ctl{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px}
.lg{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:11.5px;color:var(--secondary-text-color,#666)}
.lg i,.ro i{display:inline-block;width:12px;height:3px;border-radius:2px;margin-inline-end:4px;vertical-align:middle}
i.dz{background:repeating-linear-gradient(90deg,var(--secondary-text-color,#888) 0 3px,transparent 3px 5px)}i.hz{height:9px;width:10px;background:rgba(244,115,31,.28)}
.rg{display:flex;gap:4px}.rk{font-size:11.5px;padding:4px 9px;border-radius:99px;background:rgba(127,127,127,.12)}.rk.on{background:var(--primary-color,#03a9f4);background:color-mix(in srgb,var(--primary-color,#03a9f4) 70%,#000);color:#fff}.rk.ex{padding:4px 8px}
.pa{position:relative;direction:ltr;margin-left:26px;cursor:pointer;touch-action:pan-y}.wide .pa{cursor:crosshair}
.ch{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible}
.gl{stroke:rgba(127,127,127,.16);stroke-width:1;vector-effect:non-scaling-stroke;fill:none}
.ht rect{fill:#f4731f}.ht{opacity:.16}
.zl{fill:none;stroke:var(--secondary-text-color,#888);stroke-width:1.3;stroke-dasharray:4 3;vector-effect:non-scaling-stroke}
.cur{stroke:var(--primary-text-color,#222);stroke-width:1;opacity:.55;vector-effect:non-scaling-stroke;fill:none}
.yl span{position:absolute;left:-26px;width:22px;text-align:end;transform:translateY(-50%);font-size:10px;color:var(--secondary-text-color,#888)}
.xa{direction:ltr;position:relative;height:15px;margin:2px 0 0 26px}.xa span{position:absolute;transform:translateX(-50%);font-size:10px;color:var(--secondary-text-color,#888);white-space:nowrap}.xa span.dy{transform:translateX(3px)}.xa span.en{transform:translateX(-100%)}
.ro:empty{display:none}.ro{min-height:18px;font-size:12px;color:var(--secondary-text-color,#666);margin-top:4px;display:flex;flex-wrap:wrap;gap:2px 10px;align-items:center}.ro b{color:var(--primary-text-color,#222)}
.ld{font-size:12.5px;color:var(--secondary-text-color,#666);padding:12px 0}
</style><ha-card><div class="hd"><div class="tt">${esc(c.title || a.friendly_name || '')}</div></div>
<div class="wrap">${dial}<div class="pm"><button class="rb" data-d="${-step}" aria-label="${T.colder}">−</button><button class="rb" data-d="${step}" aria-label="${T.warmer}">+</button></div></div>
<div class="prs">${pre('comfort', '☀️', T.comfort, kom)}${pre('eco', '🌙', T.eco, eco)}<button class="ps${off ? ' on' : ''}" data-pre="off">⏻ ${T.offBtn}</button></div>
${chips.length ? `<div class="cps">${chips.map((x) => `<span class="cp ${x[0]}">${x[1]}</span>`).join('')}</div>` : ''}
${next ? `<div class="nx">🕒 ${esc(next)}</div>` : ''}
${mem ? `<div class="ms">${mem}</div>` : ''}${this._chart(col)}</ha-card>`;
    const Q = this.shadowRoot, more = (id) => this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: id }, bubbles: true, composed: true }));
    Q.querySelectorAll('.rb').forEach((b) => b.addEventListener('click', () => { const base = isNaN(tgt) ? (isNaN(cur) ? 20 : Math.round(cur * 2) / 2) : tgt; this._set(Math.max(min, Math.min(max, base + Number(b.dataset.d)))); }));
    Q.querySelectorAll('.ps').forEach((b) => b.addEventListener('click', () => { const p = b.dataset.pre; if (p === 'off') h.callService('climate', 'set_hvac_mode', { entity_id: c.entity, hvac_mode: off ? 'heat' : 'off' }); else h.callService('climate', 'set_preset_mode', { entity_id: c.entity, preset_mode: p }); }));
    Q.querySelectorAll('[data-e]').forEach((e) => e.addEventListener('click', () => more(e.dataset.e)));
    Q.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => { if (this._rng === b.dataset.r) return; this._rng = b.dataset.r; this._render(); if (!this._busy) this._load(); }));
    const ex = Q.querySelector('[data-x]'); if (ex) ex.addEventListener('click', () => { this._big = !this._big; this._render(); });
    const pa = Q.querySelector('.pa');
    if (pa) {
      if (this._big) { pa.addEventListener('pointerdown', (ev) => this._read(ev)); pa.addEventListener('pointermove', (ev) => { if (ev.pointerType === 'mouse' || ev.buttons) this._read(ev); }); }
      else pa.addEventListener('click', () => { this._big = true; this._render(); });
    }
    Q.querySelector('.dl').addEventListener('click', () => more(c.entity));
  }
}
if (!customElements.get('fritzdect-thermostat-card')) customElements.define('fritzdect-thermostat-card', FritzdectThermostatCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === 'fritzdect-thermostat-card')) window.customCards.push({ type: 'fritzdect-thermostat-card', name: 'FRITZ!DECT Thermostat Card', description: 'Radiator thermostat as a dial with window, summer and holiday state, schedule and history', preview: true, documentationURL: 'https://github.com/matthiasnattke/fritzdect-thermostat-card', getEntitySuggestion: (h, id) => (ftcIs(h, id) ? { config: { type: 'custom:fritzdect-thermostat-card', entity: id } } : null) });
console.info(`%c FRITZDECT-THERMOSTAT-CARD %c ${FTC_VERSION} `, 'color:#fff;background:#f4731f;font-weight:700', 'color:#f4731f;background:#fff');
{ const el = document.querySelector('home-assistant'); if (el && el.hass) FTC_LANG(el.hass); }
