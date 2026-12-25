/*! Weather Outlook Card | MIT License | https://github.com/Cataclysm/weather-outlook-card */
// A card for Home Assistant dashboards: the weather now, the hours and days ahead (frost marked, a 0 °C line in the days'
// temperature bars), official warnings and outdoor sensors, and a pop-up with the details.
// Curves are drawn by custom:spark-graph-card (https://github.com/Cataclysm/spark-graph-card) when it is installed.
// One file, no build step.
(() => {
  const VERSION = '1.0.0';
  const TAG = 'weather-outlook-card', POPUP = 'weather-outlook-popup', GRAPH = 'spark-graph-card';
  const REPO = 'https://github.com/Cataclysm/weather-outlook-card';

  // ---- texts: English and German built in, every other language uses English ---------------------------------
  const TEXT = {
    en: {
      weather: 'Weather', forecast: 'Forecast', feels: 'feels like {t}', gone: 'not available', close: 'Close',
      now: 'Now', hourly: 'Hours', daily: '{n} days', sun: 'Sun', warnings: 'Warnings', sensors: 'Outside', today: 'Today',
      humidity: 'Humidity', dew_point: 'Dew point', pressure: 'Pressure', cloud_coverage: 'Clouds', uv_index: 'UV index', wind: 'Wind', wind_gust: 'Gusts',
      visibility: 'Visibility', apparent_temperature: 'Feels like', sunrise: 'Sunrise', sunset: 'Sunset', daylight: 'Day length', moon: 'Moon', pm25: 'Fine dust PM2.5', pm10: 'Fine dust PM10', pm25s: 'PM2.5', pm10s: 'PM10',
      loading: 'Loading the forecast …', noForecast: 'No forecast available', from: 'from {t}', until: 'until {t}', advance: 'Advance notice',
      dwd1: 'Weather warning', dwd2: 'significant weather', dwd3: 'severe weather', dwd4: 'extreme weather', cap1: 'Notice', cap2: 'Warning', cap3: 'Danger', cap4: 'Extreme danger',
      missing: 'Entity not available: {id}', points: 'N NE E SE S SW W NW',
      cfgEntity: '"entity" must be a weather entity', cfgSections: '"sections" must be a list', cfgSection: 'section {i}: unknown type "{t}"', cfgList: '"{k}" must be a list',
      cfgItem: 'unknown item "{t}"', cfgSensor: 'every sensor needs an "entity"', cfgNum: '"{k}" must be a number from {a} to {b}', cfgLimits: '"limits" must be two numbers or false', cfgCombine: '"combine" must be min, max or mean', cfgPopup: '"popup" must be false or a map',
    },
    de: {
      weather: 'Wetter', forecast: 'Vorhersage', feels: 'gefühlt {t}', gone: 'nicht verfügbar', close: 'Schließen',
      now: 'Jetzt', hourly: 'Stunden', daily: '{n} Tage', sun: 'Sonne', warnings: 'Warnungen', sensors: 'Draußen', today: 'Heute',
      humidity: 'Luftfeuchte', dew_point: 'Taupunkt', pressure: 'Luftdruck', cloud_coverage: 'Bewölkung', uv_index: 'UV-Index', wind: 'Wind', wind_gust: 'Böen',
      visibility: 'Sichtweite', apparent_temperature: 'Gefühlt', sunrise: 'Aufgang', sunset: 'Untergang', daylight: 'Tageslänge', moon: 'Mond', pm25: 'Feinstaub PM2,5', pm10: 'Feinstaub PM10', pm25s: 'PM2,5', pm10s: 'PM10',
      loading: 'Vorhersage wird geladen …', noForecast: 'Keine Vorhersage verfügbar', from: 'ab {t}', until: 'bis {t}', advance: 'Vorabinformation',
      dwd1: 'Wetterwarnung', dwd2: 'markantes Wetter', dwd3: 'Unwetter', dwd4: 'extremes Unwetter', cap1: 'Hinweis', cap2: 'Warnung', cap3: 'Gefahr', cap4: 'extreme Gefahr',
      missing: 'Entität nicht verfügbar: {id}', points: 'N NO O SO S SW W NW',
      cfgEntity: '„entity“ muss eine Wetter-Entität sein', cfgSections: '„sections“ muss eine Liste sein', cfgSection: 'Abschnitt {i}: unbekannter Typ „{t}“', cfgList: '„{k}“ muss eine Liste sein',
      cfgItem: 'unbekannter Wert „{t}“', cfgSensor: 'jeder Sensor braucht „entity“', cfgNum: '„{k}“ muss eine Zahl von {a} bis {b} sein', cfgLimits: '„limits“ müssen zwei Zahlen oder false sein', cfgCombine: '„combine“ muss min, max oder mean sein', cfgPopup: '„popup“ muss false oder eine Zuordnung sein',
    },
  };
  // condition -> [icon, English, German]; other languages take Home Assistant's own translation
  const WX = {'clear-night': ['weather-night', 'Clear', 'Klar'], cloudy: ['weather-cloudy', 'Cloudy', 'Bewölkt'], fog: ['weather-fog', 'Fog', 'Nebel'], hail: ['weather-hail', 'Hail', 'Hagel'],
    lightning: ['weather-lightning', 'Thunderstorm', 'Gewitter'], 'lightning-rainy': ['weather-lightning-rainy', 'Thunderstorm', 'Gewitter'], partlycloudy: ['weather-partly-cloudy', 'Partly cloudy', 'Teils bewölkt'],
    pouring: ['weather-pouring', 'Heavy rain', 'Starkregen'], rainy: ['weather-rainy', 'Rain', 'Regen'], snowy: ['weather-snowy', 'Snow', 'Schnee'], 'snowy-rainy': ['weather-snowy-rainy', 'Sleet', 'Schneeregen'],
    sunny: ['weather-sunny', 'Sunny', 'Sonnig'], windy: ['weather-windy', 'Windy', 'Windig'], 'windy-variant': ['weather-windy-variant', 'Windy', 'Windig'], exceptional: ['alert-circle-outline', 'Severe weather', 'Unwetter']};
  const MOON = {new_moon: ['moon-new', 'New moon', 'Neumond'], waxing_crescent: ['moon-waxing-crescent', 'Waxing crescent', 'Zunehmende Sichel'], first_quarter: ['moon-first-quarter', 'First quarter', 'Erstes Viertel'],
    waxing_gibbous: ['moon-waxing-gibbous', 'Waxing gibbous', 'Zunehmender Mond'], full_moon: ['moon-full', 'Full moon', 'Vollmond'], waning_gibbous: ['moon-waning-gibbous', 'Waning gibbous', 'Abnehmender Mond'],
    last_quarter: ['moon-last-quarter', 'Last quarter', 'Letztes Viertel'], waning_crescent: ['moon-waning-crescent', 'Waning crescent', 'Abnehmende Sichel']};
  const baseLang = l => String(l || 'en').toLowerCase().split(/[-_]/)[0];
  const tr = (lang, key, vars = {}) => (TEXT[baseLang(lang)] || TEXT.en)[key].replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  const langOf = h => h?.locale?.language || h?.language || 'en';
  // config errors appear before hass is known: use the page's language
  const uiLang = () => langOf(document.querySelector('home-assistant')?.hass || {language: navigator.language});
  const fail = (key, vars) => { throw new Error(`${TAG}: ${tr(uiLang(), key, vars)}`); };

  // ---- helpers -----------------------------------------------------------------------------------------------
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const str = v => (typeof v === 'string' && v.trim()) || null;
  const isMap = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const toNum = v => { const n = v === null || v === undefined || v === '' ? NaN : Number(v); return isFinite(n) ? n : null; };
  const isGone = s => !s || s.state === 'unavailable' || s.state === 'unknown';

  // numbers and times follow the Home Assistant profile. Formatters are kept: building one is slow
  const FMT = new Map();
  const cached = (key, make) => { let f = FMT.get(key); if (!f) FMT.set(key, f = make()); return f; };
  function fmtNum(h, x, dec = 0) {
    const lang = langOf(h), nf = h?.locale?.number_format || 'language';
    return cached(`n|${lang}|${nf}|${dec}`, () => {
      const loc = {comma_decimal: ['en-US', 'en'], decimal_comma: ['de', 'es', 'it'], space_comma: ['fr', 'sv', 'cs'], quote_decimal: ['de-CH']}[nf];
      return new Intl.NumberFormat(nf === 'none' ? 'en-US' : nf === 'system' ? undefined : loc || lang, {minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: nf !== 'none'});
    }).format(x);
  }
  const zoneOf = h => (h?.locale?.time_zone === 'server' && h.config?.time_zone) || undefined;   // undefined: the browser's
  const hour12 = h => { const f = h?.locale?.time_format || 'language'; if (f === '12') return true; if (f === '24') return false;
    const lang = f === 'system' ? undefined : langOf(h);
    return cached(`h|${lang}`, () => ({v: !!new Intl.DateTimeFormat(lang, {hour: 'numeric'}).resolvedOptions().hour12})).v; };
  const fmtDate = (h, t, o) => { const opt = {...o, timeZone: zoneOf(h), ...(o.hour ? (hour12(h) ? {hour12: true} : {hourCycle: 'h23'}) : {})};
    return cached(`d|${langOf(h)}|${JSON.stringify(opt)}`, () => new Intl.DateTimeFormat(langOf(h), opt)).format(t); };
  const fmtTime = (h, x) => { const t = new Date(x ?? NaN); return isNaN(t) ? '–' : fmtDate(h, t, {hour: hour12(h) ? 'numeric' : '2-digit', minute: '2-digit'}); };
  const weekday = (h, t) => fmtDate(h, t, {weekday: 'short'}).replace('.', '');
  // the calendar day in the profile's time zone, as a running number
  const dayNo = (h, t) => { const p = {};
    for (const {type, value} of cached(`z|${zoneOf(h)}`, () => new Intl.DateTimeFormat('en-US', {timeZone: zoneOf(h), year: 'numeric', month: 'numeric', day: 'numeric'})).formatToParts(t)) p[type] = +value;
    return Date.UTC(p.year, p.month - 1, p.day) / 864e5; };
  const hourText = (h, t) => { const de = baseLang(langOf(h)) === 'de' && !hour12(h);
    const H = +cached(`H|${zoneOf(h)}`, () => new Intl.DateTimeFormat('en-US', {timeZone: zoneOf(h), hour: 'numeric', hourCycle: 'h23'})).format(t);
    return hour12(h) ? `${H % 12 || 12} ${H < 12 ? 'am' : 'pm'}` : de ? `${H} Uhr` : `${String(H).padStart(2, '0')}:00`; };

  // bring the DOM below `a` in line with `b`, touching only what differs. What is inside [data-g] belongs to the graphs
  function morph(a, b) {
    const A = [...a.childNodes], B = [...b.childNodes];
    B.forEach((n, i) => {
      const o = A[i];
      if (!o) { a.appendChild(n); return; }
      if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName) { a.replaceChild(n, o); return; }
      if (o.nodeType !== 1) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; return; }
      const graph = o.hasAttribute('data-g') && n.hasAttribute('data-g');
      for (const {name} of [...o.attributes]) if (!n.hasAttribute(name)) o.removeAttribute(name);
      for (const {name, value} of [...n.attributes]) if (o.getAttribute(name) !== value) o.setAttribute(name, value);
      if (!graph) morph(o, n);
    });
    for (const o of A.slice(B.length)) o.remove();
  }

  // the colour of a temperature: the graph card's scale when it is there, so that a number and its curve agree, else the same scale here
  const SCALE = [[-10, [149, 117, 255]], [0, [100, 160, 255]], [10, [79, 195, 247]], [17, [77, 208, 225]], [19, [38, 198, 170]], [20, [102, 187, 106]], [22, [102, 187, 106]], [23.5, [255, 202, 40]], [25, [255, 152, 0]], [27, [255, 82, 82]]];
  const readable = c => { const l = (.299 * c[0] + .587 * c[1] + .114 * c[2]) / 255; return l > .68 ? c.map(x => Math.round(x * .68 / l)) : c; };
  function tempColor(unit, dark) {
    const theirs = window.SparkGraphCard?.colorOf?.({state: '0', attributes: {device_class: 'temperature', unit_of_measurement: unit}}, 'temperature', dark);
    if (theirs) return theirs;
    return v => { const c = /F/.test(unit) ? (v - 32) / 1.8 : v, i = SCALE.findIndex(s => c < s[0]), rgb = s => (dark ? s[1] : readable(s[1]));
      const [a, b] = i < 0 ? [SCALE.at(-1), SCALE.at(-1)] : i === 0 ? [SCALE[0], SCALE[0]] : [SCALE[i - 1], SCALE[i]], q = b[0] > a[0] ? (c - a[0]) / (b[0] - a[0]) : 0, A = rgb(a), B = rgb(b);
      return `rgb(${A.map((x, k) => Math.round(x + (B[k] - x) * q)).join(',')})`; };
  }

  // ---- forecasts, shared by all cards on the page --------------------------------------------------------------
  // They are pushed. The subscription ends silently when Home Assistant or the weather integration restarts, and the weather
  // entity was unavailable then: a new last_changed subscribes again. The last forecast stays until the new one arrives
  const SRC = new Map();
  function forecast(card, h, id) {
    let s = SRC.get(id);
    if (!s) SRC.set(id, s = {cards: new Set(), data: {}});
    s.cards.add(card);
    const conn = h.connection, w = h.states[id];
    if (!conn?.subscribeMessage || isGone(w) || (s.conn === conn && s.since === w.last_changed)) return s.data;
    for (const off of s.subs || []) off.then(f => f && f()).catch(() => {});
    Object.assign(s, {conn, since: w.last_changed});
    const has = w.attributes.supported_features ?? 0;
    s.subs = [['daily', 1], ['hourly', 2], ['twice_daily', 4]].filter(([type, bit]) => (has & bit) && !(type === 'twice_daily' && has & 1)).map(([type]) => {
      const p = Promise.resolve(conn.subscribeMessage(m => {
        s.data = {...s.data, [type]: m.forecast || []};
        for (const c of s.cards) if (c.isConnected) c.update(); else s.cards.delete(c);
      }, {type: 'weather/subscribe_forecast', entity_id: id, forecast_type: type}));
      p.catch(() => {});
      return p; });
    return s.data;
  }
  // a forecast by day and night (twice daily) as days: the day's temperature is the high, the night's the low
  function byDay(h, list) {
    const days = new Map();
    for (const f of list) {
      const n = dayNo(h, Date.parse(f.datetime)), d = days.get(n);
      if (!d) days.set(n, {...f, ...(f.is_daytime === false ? {templow: f.temperature} : {})});
      else if (f.is_daytime === false) d.templow = f.temperature;
      else days.set(n, {...f, templow: d.templow ?? d.temperature});
    }
    return [...days.values()];
  }

  // ---- entities the card finds by itself: moon phase and official warnings ------------------------------------
  // the ids are in the user's language, so they are found by integration and translation key
  const IX = {};
  function index(h) {
    if (IX.reg === h.entities) return IX.key;
    IX.reg = h.entities; IX.key = {};
    for (const [id, e] of Object.entries(h.entities || {}))
      if (['moon', 'dwd_weather_warnings', 'nina', 'meteoalarm'].includes(e.platform)) (IX.key[`${e.platform}.${id.slice(0, id.indexOf('.'))}${e.translation_key ? `.${e.translation_key}` : ''}`] ||= []).push(id);
    return IX.key;
  }
  const moonOf = h => { const K = index(h); return Object.entries(K).find(([k]) => k.startsWith('moon.sensor'))?.[1][0] || null; };

  // the DWD writes event names in capitals
  const capital = s => String(s || '').toLowerCase().replace(/(^|[\s\-/])(\S)/g, (m, a, b) => a + b.toUpperCase());
  const CAP = {minor: 1, moderate: 2, severe: 3, extreme: 4};
  // official warnings, begun ones before advance ones, the most severe first: [{name, word, level, adv, from, to, id, icon}]
  function warnings(x, ids) {
    const h = x.hass, K = index(h), E = h.entities || {}, out = [], ms = v => { const t = v ? Date.parse(v) : NaN; return isNaN(t) ? null : t; };
    const all = ids || [...(K['dwd_weather_warnings.sensor.current_warning_level'] || []), ...(K['dwd_weather_warnings.sensor.advance_warning_level'] || []), ...(K['nina.binary_sensor.warning'] || K['nina.binary_sensor'] || []), ...(K['meteoalarm.binary_sensor'] || [])];
    const dwd = all.some(id => x.state(id)?.attributes?.warning_count !== undefined);
    const slot = id => /(\d+)$/.exec(id)?.[1] || '';
    for (const id of all) {
      const s = x.state(id), a = s?.attributes || {}, e = E[id];
      if (isGone(s)) continue;
      if (a.warning_count !== undefined) {                       // DWD Weather Warnings
        const adv = e?.translation_key === 'advance_warning_level';
        for (let i = 1; i <= a.warning_count; i++) {
          const p = k => a[`warning_${i}_${k}`], from = ms(p('start')), to = ms(p('end')), level = Math.min(4, Math.max(1, p('level') || 1));
          if (p('name') == null || (to !== null && to < Date.now())) continue;     // an expired one stays in the sensor until its next refresh
          const w = {src: 'dwd', name: capital(p('name')), level, adv, from, to, id};
          // a renewed warning starts where the old one ends: one per type, from the earliest start to the latest end
          const same = out.find(o => o.src === 'dwd' && o.id === id && o.name === w.name);
          if (!same) { out.push(w); continue; }
          same.level = Math.max(same.level, level);
          same.from = same.from === null || from === null ? null : Math.min(same.from, from);
          same.to = same.to === null || to === null ? null : Math.max(same.to, to);
        }
      } else if (s.state === 'on') {                             // NINA, MeteoAlarm and others that follow the Common Alerting Protocol
        // NINA has one sensor for each part of a warning; before that they were attributes
        const part = key => { const o = e?.platform === 'nina' && (K[`nina.sensor.${key}`] || []).find(q => E[q].device_id === e.device_id && slot(q) === slot(id)), v = o && x.state(o);
          return v && !isGone(v) ? {v: v.state, id: o} : {v: a[key], id: null}; };
        // both also relay the DWD's warnings. The DWD's own sensors say more
        if (dwd && /wetterdienst|\bdwd\b/i.test(`${part('sender').v || ''} ${a.senderName || ''}`)) continue;
        const to = ms(part('expires').v), head = part('headline'), sev = CAP[String(part('severity').v).toLowerCase()];
        if (to !== null && to < Date.now()) continue;
        const color = toNum(String(a.awareness_level || '').split(';')[0]);      // "2; yellow; Moderate"
        out.push({src: 'cap', name: (color !== null && a.event) || head.v || a.event || a.friendly_name || id, level: sev || 2, tone: color !== null ? color - 1 : sev || 2, adv: false,
          from: ms(part('start').v ?? a.onset ?? a.effective), to, id: head.id || id});
      }
    }
    return out.sort((p, q) => p.adv - q.adv || q.level - p.level);
  }

  // ---- values for the section `now`: [icon, value(x)]; null: this weather integration has no such value ---------
  const POINTS = b => Math.round((((b % 360) + 360) % 360) / 45) % 8;
  const small = u => (/^(m\/s|kn|Beaufort)$/i.test(u) ? 1 : 0);
  const attr = (k, unit, dec) => x => { const v = toNum(x.w[k]); return v === null ? null : `${x.num(v, typeof dec === 'function' ? dec(x.w[unit]) : dec)}${unit === '%' ? ' %' : unit === 'deg' ? ` ${x.unit}` : unit ? ` ${x.w[unit] || ''}`.trimEnd() : ''}`; };
  const sunTime = k => x => { const t = x.state(x.cfg.sun)?.attributes?.[k]; return t ? fmtTime(x.hass, t) : null; };
  const ITEMS = {
    humidity: ['water-percent', attr('humidity', '%', 0)],
    dew_point: ['thermometer-water', attr('dew_point', 'deg', 1)],
    apparent_temperature: ['thermometer-lines', attr('apparent_temperature', 'deg', 1)],
    pressure: ['gauge', attr('pressure', 'pressure_unit', u => (u === 'inHg' ? 2 : 0))],
    cloud_coverage: ['cloud-outline', attr('cloud_coverage', '%', 0)],
    visibility: ['eye-outline', attr('visibility', 'visibility_unit', 0)],
    uv_index: ['sun-wireless-outline', attr('uv_index', null, 0)],
    wind: ['weather-windy', x => { const v = attr('wind_speed', 'wind_speed_unit', small)(x), b = x.w.wind_bearing, n = toNum(b);
      return v === null ? null : `${n !== null ? `${x.t('points').split(' ')[POINTS(n)]} ` : str(b) ? `${b} ` : ''}${v}`; }],
    wind_gust: ['weather-windy-variant', attr('wind_gust_speed', 'wind_speed_unit', small)],
    sunrise: ['weather-sunset-up', sunTime('next_rising'), 'sun'],
    sunset: ['weather-sunset-down', sunTime('next_setting'), 'sun'],
    // the next sunset minus the next sunrise, wrapped to one day: right before, during and after daylight
    daylight: ['sun-clock-outline', x => { const s = x.state(x.cfg.sun)?.attributes || {}, d = Date.parse(s.next_setting) - Date.parse(s.next_rising); if (isNaN(d)) return null;
      const m = Math.round(((d % 864e5) + 864e5) % 864e5 / 6e4); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')} h`; }, 'sun'],
    moon: ['moon-waning-crescent', null, 'moon'],
  };
  const NOW = ['humidity', 'wind', 'pressure', 'uv_index', 'sunrise', 'sunset', 'moon', 'daylight'];
  const NOW_MORE = ['humidity', 'dew_point', 'pressure', 'cloud_coverage', 'wind', 'wind_gust', 'uv_index', 'moon'];
  // µg/m³ from which the air counts as poor and very poor (German Environment Agency)
  const LIMITS = {pm25: [25, 50], pm10: [50, 100]};
  const TYPES = ['now', 'hourly', 'daily', 'sun', 'warnings', 'sensors'];

  const LINE = 'color-mix(in srgb, var(--primary-text-color, #fff) 15%, transparent)';
  const faint = n => `color-mix(in srgb, var(--primary-text-color, #fff) ${n}%, transparent)`;
  const CSS = `
:host { display:block; container-type:inline-size; }
:host([hidden]) { display:none; }
ha-card { display:block; padding:14px 16px; line-height:normal; -webkit-backdrop-filter:var(--ha-card-backdrop-filter, none); backdrop-filter:var(--ha-card-backdrop-filter, none);
  --frost:var(--weather-outlook-frost-color, #a0dcff); --rain:var(--weather-outlook-rain-color, #7fb8ff); }
ha-card.light { --frost:var(--weather-outlook-frost-color, #0277bd); --rain:var(--weather-outlook-rain-color, #1976d2); }
ha-card.in-box { padding-top:10px; }   /* the header is the box's */
.hdr { display:flex; align-items:center; gap:10px; min-height:32px; margin-bottom:10px; }
.hdr > ha-icon { flex:none; display:flex; --mdc-icon-size:46px; color:var(--primary-text-color); }
.hdr > div { flex:1; min-width:min-content; }
.hdr .n { font-size:34px; font-weight:300; line-height:1; color:var(--primary-text-color); }
.hdr .n2 { font-size:12px; color:var(--secondary-text-color); margin-top:4px; }
.hdr .m { font-size:12px; color:var(--secondary-text-color); text-align:right; }
.gt { position:relative; top:-.08em; }
.warn { font-size:12px; color:var(--warning-color, #ffb74d); margin-bottom:8px; }
.note { font-size:12px; color:var(--secondary-text-color); padding:2px 0 4px; }
.sec + .sec { margin-top:10px; }
.sub { display:flex; align-items:center; gap:8px; margin:2px 0; font-size:11px; font-weight:700; letter-spacing:.1em; line-height:13px; text-transform:uppercase; color:${faint(78)}; }
.sub::after { content:''; flex:1; height:0; border-top:1px solid ${LINE}; }
.cols { display:grid; grid-template-columns:minmax(0, 1fr) minmax(0, 1fr); column-gap:18px; }
.li { display:grid; grid-template-columns:18px minmax(0, 1fr) auto; align-items:center; column-gap:7px; height:22px; font-size:13px; color:var(--secondary-text-color); border-radius:6px; }
.li ha-icon { --mdc-icon-size:16px; width:16px; height:16px; display:flex; }
.li .x { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.li .v { white-space:nowrap; color:var(--primary-text-color); font-variant-numeric:tabular-nums; }
.li .ws { font-size:11px; margin-left:8px; }
.li .sh { display:none; }
.li.poor ha-icon, .li.poor .v { color:var(--warning-color, #ffb74d); }
.li.bad ha-icon, .li.bad .v { color:var(--error-color, #ff6b6b); }
.se { display:grid; column-gap:18px; row-gap:6px; grid-template-columns:repeat(var(--n), minmax(0, 1fr)); }
.gr { min-width:0; margin-top:4px; overflow:hidden; } .gr > * { display:block; }
.hrs { display:grid; grid-template-columns:repeat(var(--n), minmax(0, 1fr)); gap:2px; margin:6px 0 2px; text-align:center; }
.hrs > div { display:flex; flex-direction:column; align-items:center; gap:3px; padding:5px 0; border-radius:8px; }
.hrs > div:first-child { background:${faint(5)}; }
.hrs .h { font-size:11px; color:var(--secondary-text-color); white-space:nowrap; }
.hrs ha-icon { display:flex; --mdc-icon-size:20px; color:var(--primary-text-color); }
.hrs b { font-size:13px; font-weight:500; font-variant-numeric:tabular-nums; }
.hrs .p { font-size:11px; font-variant-numeric:tabular-nums; color:var(--rain); min-height:12px; white-space:nowrap; }
.hrs > div.frost { background:color-mix(in srgb, var(--frost) 10%, transparent); box-shadow:inset 0 2px 0 color-mix(in srgb, var(--frost) 55%, transparent); }
.dy { display:grid; grid-template-columns:44px 24px 54px 56px minmax(0, 1fr) 56px; align-items:center; column-gap:8px; height:30px; font-size:13px; }
.dy .d { color:var(--primary-text-color); white-space:nowrap; }
.dy ha-icon { display:flex; --mdc-icon-size:20px; color:var(--primary-text-color); }
.dy .p { font-size:11px; font-variant-numeric:tabular-nums; color:var(--rain); text-align:right; white-space:nowrap; }
.dy .t { color:var(--secondary-text-color); display:flex; align-items:center; justify-content:flex-end; font-variant-numeric:tabular-nums; }
.dy .t.hi { color:var(--primary-text-color); }
.dy .t.frost { color:var(--frost); }
.dy .t ha-icon { --mdc-icon-size:12px; color:var(--frost); margin-right:2px; }
.rb { position:relative; height:6px; border-radius:3px; background:${faint(7)}; }
.rb i { position:absolute; top:0; bottom:0; border-radius:3px; min-width:6px; }
.rb b { position:absolute; top:-4px; bottom:-4px; width:2px; margin-left:-1px; border-radius:1px; background:color-mix(in srgb, var(--frost) 70%, transparent); }   /* the freezing point, at the same place in every row */
[data-e], [data-f] { cursor:pointer; }
[data-e]:focus-visible, [data-f]:focus-visible { outline:2px solid var(--primary-color, #03a9f4); outline-offset:2px; border-radius:4px; }
@media (hover:hover) { .li[data-e]:hover { background:${faint(4)}; } [data-f]:hover { color:var(--primary-text-color) !important; } }
@container (max-width: 559px) { .hrs { grid-template-columns:repeat(var(--half), minmax(0, 1fr)); row-gap:4px; } }
@container (max-width: 379px) { .dy { grid-template-columns:36px 22px 46px 52px minmax(0, 1fr) 52px; column-gap:5px; } .cols, .se { column-gap:8px; } .li { column-gap:6px; } .se .li { grid-template-columns:minmax(0, 1fr) auto; } .se .li ha-icon { display:none; } .li .lg { display:none; } .li .sh { display:inline; } }
@container (max-width: 279px) { .cols, .se { grid-template-columns:minmax(0, 1fr); } .dy { grid-template-columns:36px 22px minmax(0, 1fr) 52px 52px; } .rb { display:none; } }   /* no room for the bars */
`;

  const entityOf = v => (isMap(v) ? str(v.entity) : str(v));
  function readItem(v) {
    const o = typeof v === 'string' ? {item: v} : isMap(v) ? v : {};
    if (o.entity == null) { if (!ITEMS[o.item]) fail('cfgItem', {t: o.item ?? JSON.stringify(v)}); return {item: o.item, name: str(o.name), icon: str(o.icon)}; }
    const ids = [].concat(o.entity);
    if (!ids.length || ids.some(id => !str(id))) fail('cfgSensor');
    if (o.limits != null && o.limits !== false && !(Array.isArray(o.limits) && o.limits.length === 2 && o.limits.every(n => typeof n === 'number'))) fail('cfgLimits');
    if (o.combine != null && !['min', 'max', 'mean'].includes(o.combine)) fail('cfgCombine');
    return {ids, name: str(o.name), icon: str(o.icon), limits: o.limits, combine: o.combine || 'mean'};
  }
  function readSections(v) {
    if (!Array.isArray(v)) fail('cfgSections');
    return v.map((x, i) => {
      const s = typeof x === 'string' ? {type: x} : isMap(x) ? x : {};
      if (!TYPES.includes(s.type)) fail('cfgSection', {i: i + 1, t: s.type ?? JSON.stringify(x)});
      const number = (k, d, a, b) => { const n = s[k] ?? d; if (typeof n !== 'number' || !(n >= a && n <= b)) fail('cfgNum', {k, a, b}); return n; };
      const list = k => { if (s[k] != null && !Array.isArray(s[k])) fail('cfgList', {k}); return s[k]; };
      const o = {type: s.type, title: s.title === false ? false : str(s.title)};
      if (s.type === 'now' || s.type === 'sun') Object.assign(o, {fixed: !!s.items, items: (list('items') || (s.type === 'sun' ? ['sunrise', 'sunset'] : NOW)).map(readItem)});
      if (s.type === 'hourly') o.hours = Math.round(number('hours', 12, 1, 48));
      if (s.type === 'daily') o.days = Math.round(number('days', 7, 1, 16));
      if (s.type === 'warnings') o.entities = list('entities')?.map(id => str(id) || fail('cfgSensor'));
      if (s.type === 'sensors') Object.assign(o, {graphs: s.graphs !== false, hours: number('hours_to_show', 24, 1, 168), height: number('graph_height', 36, 20, 200),
        entities: (list('entities') || []).map(e => ({entity: entityOf(e) || fail('cfgSensor'), name: isMap(e) ? str(e.name) : null, icon: isMap(e) ? str(e.icon) : null}))});
      return o;
    });
  }

  class WeatherOutlookCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({mode: 'open'});
      this._graphs = new Map(); this._used = new Map();
      const act = ev => {
        const t = ev.target.closest?.('[data-e], [data-f]');
        if (!t) return;
        ev.stopPropagation(); ev.preventDefault();
        if (t.dataset.e) this.dispatchEvent(new CustomEvent('hass-more-info', {bubbles: true, composed: true, detail: {entityId: t.dataset.e}}));
        else this._forecast();
      };
      this.shadowRoot.addEventListener('click', act);
      this.shadowRoot.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') act(ev); });
      // the header of a box around the card runs its actions as Home Assistant does: the pop-up is asked for by this event
      this._ask = ev => { if (ev.detail?.weather_outlook === this._key) this.openPopup(); };
      this._key = `w${Math.random().toString(36).slice(2)}`;
    }

    setConfig(c = {}) {
      if (!str(c.entity)?.startsWith('weather.')) fail('cfgEntity');
      if (c.popup != null && c.popup !== false && c.popup !== true && !isMap(c.popup)) fail('cfgPopup');
      const sections = readSections(c.sections ?? [{type: 'now', title: false}, {type: 'daily', days: 5}]), P = isMap(c.popup) ? c.popup : {};
      const sensors = (Array.isArray(c.sections) ? c.sections : []).filter(s => s?.type === 'sensors');
      const more = P.sections ?? ['warnings', {type: 'now', items: null}, 'hourly', 'daily', 'sun', ...sensors];
      readSections(more);
      this._cfg = {entity: c.entity, sun: str(c.sun) || 'sun.sun', moon: str(c.moon), header: c.header !== false, tap: c.tap_action || null, sections,
        popup: c.popup === false ? null : {title: str(P.title), more: !P.sections, sections: more}, more: !!c._more};
      if (c._more) for (const s of sections) if (s.type === 'now' && !s.fixed) s.items = NOW_MORE.map(readItem);
      this._used.clear(); this._graphs.clear(); this._drawn = null;
      if (this._hass) this.hass = this._hass;
    }

    set hass(h) {
      this._hass = h;
      if (this._pop) this._pop.hass = h;
      if (!this._cfg || !h) return;
      // Home Assistant hands over a new hass with every state change of the house: draw only when something shown here is new
      const seen = [this._cfg, h.entities, h.locale, h.config, h.themes?.darkMode, h.connection], old = this._drawn;
      if (!old || seen.some((v, i) => v !== old[i]) || [...this._used].some(([id, s]) => h.states[id] !== s)) { this._drawn = seen; this.update(); }
      else for (const g of this._graphs.values()) if (g.isConnected) g.hass = h;
    }
    get hass() { return this._hass; }

    connectedCallback() {
      window.addEventListener('ll-custom', this._ask);
      this.update();
      // the graph card can be loaded later than this one
      if (!customElements.get(GRAPH)) customElements.whenDefined(GRAPH).then(() => { if (this.isConnected) this.update(); });
      // the hour, the day and the end of a warning pass without a state change
      const tick = () => { this._timer = setTimeout(() => { this.update(); tick(); }, 6e4 - Date.now() % 6e4 + 50); };
      clearTimeout(this._timer); tick();
    }
    disconnectedCallback() { clearTimeout(this._timer); window.removeEventListener('ll-custom', this._ask); this._pop?.close(true); }

    // what "Forecast" at the top right does: the configured action, else the card's own pop-up
    _tap() { const c = this._cfg; return c.tap ? (c.tap.action === 'none' ? null : c.tap) : c.popup ? {action: 'fire-dom-event', weather_outlook: this._key} : null; }
    _forecast() {
      const c = this._cfg;
      if (!c.tap) this.openPopup();
      else this.dispatchEvent(new CustomEvent('hass-action', {bubbles: true, composed: true, detail: {action: 'tap', config: {entity: c.entity, tap_action: c.tap}}}));
    }
    openPopup() {
      const c = this._cfg;
      if (!c?.popup || this._pop) return;
      const p = this._pop = document.createElement(POPUP);
      p.closed = () => { this._pop = null; };
      p.show({title: c.popup.title || tr(langOf(this._hass), 'weather'), close: tr(langOf(this._hass), 'close'),
        config: {type: `custom:${TAG}`, entity: c.entity, sun: c.sun, moon: c.moon, header: false, popup: false, sections: c.popup.sections, _more: c.popup.more}}, this._hass);
    }

    // what the sections need, made for one drawing; remembers which states were read
    _ctx() {
      const h = this._hass, cfg = this._cfg, lang = langOf(h), used = this._used, s = h.states[cfg.entity];
      used.clear(); used.set(cfg.entity, s);
      const w = s && s.state !== 'unavailable' ? s.attributes : {}, unit = s?.attributes?.temperature_unit || h.config?.unit_system?.temperature || '°C', dark = h.themes?.darkMode !== false;
      return {hass: h, cfg, lang, w, s, unit, dark, zero: /F/.test(unit) ? 32 : 0, paint: tempColor(unit, dark),
        t: (k, v) => tr(lang, k, v), num: (v, d) => fmtNum(h, v, d), deg: v => `${fmtNum(h, v, 1)}°`,
        state: id => { if (!id) return undefined; used.set(id, h.states[id]); return h.states[id]; },
        // built-in words for English and German, Home Assistant's translation for the others
        word: (table, st) => { const e = table[st?.state], de = baseLang(lang) === 'de';
          return e && (de || baseLang(lang) === 'en') ? e[de ? 2 : 1] : h.formatEntityState && st ? h.formatEntityState(st) : e?.[1] || st?.state || '–'; }};
    }

    update() {
      if (!this._cfg || !this._hass || !this.isConnected) return;
      const root = this.shadowRoot;
      if (!root.firstChild) root.innerHTML = `<style>${CSS}</style><ha-card></ha-card>`;
      const x = this._ctx(), card = root.querySelector('ha-card'), t = document.createElement('template');
      const head = this._cfg.header ? this._header(x) : '';
      const body = (x.s ? '' : `<div class="warn">${esc(x.t('missing', {id: this._cfg.entity}))}</div>`) + this._cfg.sections.map((s, i) => { const b = this[`_${s.type}`](x, s, i); if (!b) return '';
        const title = s.title === false ? '' : s.title ?? x.t(s.type, {n: b.n});
        return `<div class="sec">${title ? `<div class="sub">${esc(title)}</div>` : ''}${b.html}</div>`; }).join('');
      t.innerHTML = head + body;
      card.classList.toggle('light', !x.dark);
      this.hidden = !head && !body;                               // for example only warnings, and there are none
      morph(card, t.content);
      this._fillGraphs(card);
    }

    // Inside a box with a header of its own (custom:dash-stack, https://github.com/Cataclysm/dash-popup) the box shows it: it
    // answers the event with preventDefault(). Without a box nobody answers, and the card draws the header itself
    _header(x) {
      const {s, w} = x, gone = isGone(s), icon = `mdi:${WX[s?.state]?.[0] || 'weather-cloudy'}`, T = toNum(w.temperature), feels = toNum(w.apparent_temperature), tap = this._tap();
      const name = T === null ? '–' : x.deg(T), secondary = gone ? x.t('gone') : x.word(WX, s) + (feels !== null ? ` · ${x.t('feels', {t: x.deg(feels)})}` : '');
      const boxed = !this.dispatchEvent(new CustomEvent('dash-header', {bubbles: true, composed: true, cancelable: true, detail: {
        icon, icon_color: 'var(--primary-text-color)', size: 'large', name, secondary, items: tap ? [{text: this._cfg.tap ? x.t('forecast') : `${x.t('forecast')} ›`, tap_action: tap}] : []}}));
      this.shadowRoot.querySelector('ha-card').classList.toggle('in-box', boxed);
      return boxed ? '' : `<div class="hdr"><ha-icon icon="${esc(icon)}"></ha-icon><div><div class="n">${esc(name)}</div><div class="n2">${esc(secondary)}</div></div>${tap
        ? `<span class="m" data-f role="button" tabindex="0">${esc(x.t('forecast'))} <span class="gt">›</span></span>` : ''}</div>`;
    }

    // a row: icon, name, value; a click opens the entity
    _row(id, icon, name, value, {cls = '', small: sm = '', color = '', short = ''} = {}) {
      return `<div class="li ${cls}"${id ? ` data-e="${esc(id)}" role="button" tabindex="0"` : ''}><ha-icon icon="${esc(icon)}"></ha-icon><span class="x">${short ? `<span class="lg">${esc(name)}</span><span class="sh">${esc(short)}</span>` : esc(name)}${sm ? `<span class="ws">${esc(sm)}</span>` : ''}</span>`
        + `<span class="v"${color ? ` style="color:${esc(color)}"` : ''}>${esc(value)}</span></div>`;
    }

    _item(x, it, fixed) {
      if (it.ids) {                                              // an entity, or several that measure the same
        const all = it.ids.map(id => ({id, s: x.state(id)})).map(o => ({...o, v: isGone(o.s) ? null : toNum(o.s.state)})), ok = all.filter(o => o.v !== null).sort((a, b) => a.v - b.v);
        const a = (ok[0] || all[0]).s?.attributes || {}, dc = a.device_class, lim = it.limits === false ? null : it.limits || LIMITS[dc];
        const pick = it.combine === 'max' ? ok.at(-1) : ok[0], v = !pick ? null : it.combine === 'mean' ? ok.reduce((n, o) => n + o.v, 0) / ok.length : pick.v, unit = a.unit_of_measurement || '';
        const single = all.length === 1 ? all[0].s : null;
        const text = v === null ? (single && !isGone(single) ? (x.hass.formatEntityState ? x.hass.formatEntityState(single) : single.state) : '–')
          : LIMITS[dc] ? `${x.num(v, 0)} ${unit}` : single && x.hass.formatEntityState ? x.hass.formatEntityState(single) : `${x.num(v, 1)} ${unit}`.trim();
        const name = it.name || (LIMITS[dc] ? x.t(dc) : a.friendly_name) || it.ids[0];
        return this._row((pick || all[0]).id, it.icon || (LIMITS[dc] ? 'mdi:weather-hazy' : a.icon || 'mdi:eye'), name, text, {cls: v !== null && lim ? (v > lim[1] ? 'bad' : v > lim[0] ? 'poor' : '') : '', short: !it.name && LIMITS[dc] ? x.t(`${dc}s`) : ''});
      }
      const [icon, value, source] = ITEMS[it.item];
      if (it.item === 'moon') {                                  // the phase says it all; with a name of its own the phase is the value
        const id = x.cfg.moon || moonOf(x.hass), s = x.state(id);
        if (!s && !fixed) return '';
        const phase = isGone(s) ? '–' : x.word(MOON, s), name = it.name || (isGone(s) ? x.t('moon') : null);
        return this._row(s ? id : null, it.icon || `mdi:${MOON[s?.state]?.[0] || icon}`, name || phase, name ? phase : '');
      }
      const v = value(x);
      if (v === null && !fixed && !isGone(source ? x.state(x.cfg.sun) : x.s)) return '';      // a value this integration doesn't have
      return this._row(source ? x.cfg.sun : x.cfg.entity, it.icon || `mdi:${icon}`, it.name || x.t(it.item), v ?? '–');
    }
    _now(x, s) {
      const rows = s.items.map(it => this._item(x, it, s.fixed)).filter(Boolean), half = Math.ceil(rows.length / 2);
      return rows.length ? {html: `<div class="cols"><div>${rows.slice(0, half).join('')}</div><div>${rows.slice(half).join('')}</div></div>`} : null;
    }
    _sun(x, s) { return this._now(x, s); }

    _warnings(x, s) {
      const when = t => (dayNo(x.hass, t) === dayNo(x.hass, Date.now()) ? '' : `${weekday(x.hass, t)} `) + fmtTime(x.hass, t);
      const list = warnings(x, s.entities);
      return list.length ? {html: list.map(w => { const tone = w.tone ?? w.level, ahead = w.from !== null && w.from > Date.now();
        return this._row(w.id, w.src === 'cap' ? 'mdi:bullhorn-outline' : w.level >= 3 ? 'mdi:alert-octagon-outline' : 'mdi:alert-outline', w.name,
          ahead ? x.t('from', {t: when(w.from)}) : w.to !== null ? x.t('until', {t: when(w.to)}) : '',
          {cls: w.adv ? '' : tone >= 2 ? 'bad' : 'poor', small: w.adv ? x.t('advance') : x.t(`${w.src}${w.level}`)}); }).join('')} : null;
    }

    _sensors(x, s, i) {
      if (!s.entities.length) return null;
      const curves = s.graphs && !!customElements.get(GRAPH), n = s.entities.length;
      return {html: `<div class="se" style="--n:${n <= 4 ? n : 3}">${s.entities.map(e => {
        const st = x.state(e.entity), a = st?.attributes || {}, v = isGone(st) ? null : toNum(st.state), temp = a.device_class === 'temperature' || /^°[CF]$/.test(a.unit_of_measurement || '');
        const text = isGone(st) ? '–' : temp && v !== null ? x.deg(v) : x.hass.formatEntityState ? x.hass.formatEntityState(st) : `${st.state} ${a.unit_of_measurement || ''}`.trim();
        return `<div>${this._row(e.entity, e.icon || (temp ? 'mdi:thermometer' : a.icon || 'mdi:eye'), e.name || a.friendly_name || e.entity, text, {color: temp && v !== null ? tempColor(a.unit_of_measurement, x.dark)(v) : ''})}`
          + `${curves ? `<div class="gr" style="height:${s.height}px" data-g="${st ? esc(`${i}:${e.entity}`) : ''}"></div>` : ''}</div>`; }).join('')}</div>`};
    }

    // rain and snow: the amount, or the probability where the forecast has only that
    _wet(x, f, unit) {
      const u = x.s?.attributes?.precipitation_unit || 'mm', p = toNum(f.precipitation), q = toNum(f.precipitation_probability);
      return p ? `${x.num(p, u === 'in' ? 2 : 1)}${unit ? ` ${u}` : ''}` : p === null && q ? `${x.num(q, 0)} %` : '';
    }
    _hourly(x, s) {
      const list = (forecast(this, x.hass, x.cfg.entity).hourly || []).filter(f => Date.parse(f.datetime) >= Date.now() - 36e5 && toNum(f.temperature) !== null).slice(0, s.hours);
      if (!list.length) return null;
      const n = Math.min(12, list.length);
      return {html: `<div class="hrs" style="--n:${n};--half:${Math.min(6, n)}">${list.map(f => `<div class="${f.temperature <= x.zero ? 'frost' : ''}"><span class="h">${esc(hourText(x.hass, Date.parse(f.datetime)))}</span>`
        + `<ha-icon icon="mdi:${WX[f.condition]?.[0] || 'weather-cloudy'}"></ha-icon><b style="color:${esc(x.paint(f.temperature))}">${esc(x.deg(f.temperature))}</b><span class="p">${esc(this._wet(x, f))}</span></div>`).join('')}</div>`};
    }
    // the days ahead: low to high as a bar on a common scale, with a line at the freezing point
    _daily(x, s) {
      const F = forecast(this, x.hass, x.cfg.entity), has = x.s?.attributes?.supported_features ?? 0, src = F.daily || (F.twice_daily && byDay(x.hass, F.twice_daily)), today = dayNo(x.hass, Date.now());
      const days = (src || []).filter(f => toNum(f.temperature) !== null && dayNo(x.hass, Date.parse(f.datetime)) >= today).slice(0, s.days);
      if (!days.length) return x.s ? {n: s.days, html: `<div class="note">${esc(x.t(src || !(has & 5) || isGone(x.s) ? 'noForecast' : 'loading'))}</div>`} : null;
      const low = f => toNum(f.templow) ?? f.temperature, lo = Math.min(...days.map(low)), hi = Math.max(...days.map(f => f.temperature)), pos = v => (hi > lo ? (v - lo) / (hi - lo) * 100 : 0);
      const zero = lo < x.zero && hi > x.zero ? `<b style="left:${pos(x.zero)}%" title="${x.zero} ${esc(x.unit)}"></b>` : '';
      const temp = (v, cls) => `<span class="t ${cls}${v <= x.zero ? ' frost' : ''}">${v <= x.zero ? '<ha-icon icon="mdi:snowflake"></ha-icon>' : ''}${esc(x.deg(v))}</span>`;
      return {n: days.length, html: days.map(f => { const t = Date.parse(f.datetime), l = low(f), h = f.temperature;
        return `<div class="dy"><span class="d">${esc(dayNo(x.hass, t) === today ? x.t('today') : weekday(x.hass, t))}</span><ha-icon icon="mdi:${WX[f.condition]?.[0] || 'weather-cloudy'}"></ha-icon>`
          + `<span class="p">${esc(this._wet(x, f, true))}</span>${temp(l, '')}<span class="rb"><i style="left:${pos(l)}%;right:${100 - pos(h)}%;background:linear-gradient(90deg,${esc(x.paint(l))},${esc(x.paint(h))})"></i>${zero}</span>${temp(h, 'hi')}</div>`; }).join('')};
    }

    // put the graph elements into their cells; they stay the same elements as long as the sensor stays
    _fillGraphs(card) {
      const used = new Set();
      for (const cell of card.querySelectorAll('[data-g]')) {
        const key = cell.dataset.g;
        if (!key) { cell.replaceChildren(); continue; }
        used.add(key);
        let g = this._graphs.get(key);
        if (!g) {
          const k = key.indexOf(':'), s = this._cfg.sections[+key.slice(0, k)];
          g = document.createElement(GRAPH);
          g.setConfig({type: `custom:${GRAPH}`, entity: key.slice(k + 1), hours_to_show: s.hours, height: s.height, header: false, frame: false});
          this._graphs.set(key, g);
        }
        g.hass = this._hass;
        if (cell.firstChild !== g || cell.childNodes.length > 1) cell.replaceChildren(g);
      }
      for (const key of [...this._graphs.keys()]) if (!used.has(key)) this._graphs.delete(key);
    }

    getCardSize() {
      return (this._cfg?.header ? 1 : 0) + Math.ceil((this._cfg?.sections || []).reduce((n, s) => n + (s.type === 'daily' ? s.days * .6 : s.type === 'hourly' ? 2 : s.type === 'sensors' ? 2 : s.type === 'warnings' ? 0 : Math.ceil(s.items.length / 2) * .45), 0));
    }
    getGridOptions() { return {columns: 12, min_columns: 6}; }

    static getStubConfig(h) { return {entity: Object.keys(h?.states || {}).find(id => id.startsWith('weather.')) || 'weather.home'}; }
    static getConfigForm() {
      const L = {en: {entity: 'Weather', sections: 'Sections (empty: now and 5 days)', tap_action: 'What "Forecast" does (empty: the pop-up)', popup: 'Pop-up (title, sections)', header: 'Header', sun: 'Sun', moon: 'Moon phase'},
        de: {entity: 'Wetter', sections: 'Abschnitte (leer: jetzt und 5 Tage)', tap_action: 'Was „Vorhersage“ tut (leer: das Pop-up)', popup: 'Pop-up (title, sections)', header: 'Kopfzeile', sun: 'Sonne', moon: 'Mondphase'}};
      return {schema: [{name: 'entity', required: true, selector: {entity: {filter: {domain: 'weather'}}}}, {name: 'header', default: true, selector: {boolean: {}}}, {name: 'sections', selector: {object: {}}},
        {name: 'popup', selector: {object: {}}}, {name: 'tap_action', selector: {ui_action: {}}}, {name: 'sun', selector: {entity: {filter: {domain: 'sun'}}}}, {name: 'moon', selector: {entity: {filter: {domain: 'sensor', integration: 'moon'}}}}],
      computeLabel: s => (L[baseLang(uiLang())] || L.en)[s.name] || s.name};
    }
  }

  // ---- the pop-up ---------------------------------------------------------------------------------------------
  // It lives in <home-assistant>'s shadow root, so that a click on a row reaches Home Assistant and its dialog opens above
  const POP_CSS = `
:host { position:fixed; inset:0; z-index:7; }
.scrim { position:absolute; inset:0; touch-action:none; background-color:var(--mdc-dialog-scrim-color, transparent); opacity:0; transition:opacity .18s ease;
  -webkit-backdrop-filter:var(--ha-dialog-scrim-backdrop-filter, var(--dialog-backdrop-filter, brightness(68%))); backdrop-filter:var(--ha-dialog-scrim-backdrop-filter, var(--dialog-backdrop-filter, brightness(68%))); }
.sheet { position:absolute; left:50%; top:4vh; width:min(640px, calc(100vw - 32px)); max-height:92vh; max-height:92dvh; box-sizing:border-box; display:flex; flex-direction:column; overflow:hidden; outline:none;
  color:var(--primary-text-color); background:var(--ha-dialog-surface-background, var(--primary-background-color, #111)); border:1px solid var(--ha-card-border-color, var(--divider-color, #8883)); border-radius:var(--ha-dialog-border-radius, 24px);
  box-shadow:0 18px 60px rgba(0,0,0,.55); --ha-card-background:var(--card-background-color, #1c1c1c); --ha-card-backdrop-filter:none; opacity:0; transform:translate(-50%, 0) scale(.92); transition:opacity .2s cubic-bezier(0,0,.2,1), transform .2s cubic-bezier(0,0,.2,1); }
:host(.open) .scrim { opacity:1; } :host(.open) .sheet { opacity:1; transform:translate(-50%, 0); }
.hd { flex:none; display:flex; align-items:center; gap:12px; padding:14px 14px 12px 20px; }
.hd > ha-icon { display:flex; --mdc-icon-size:22px; color:var(--secondary-text-color); }
.hd .n { flex:1; min-width:0; font-size:20px; line-height:1.2; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.hd button { flex:none; width:40px; height:40px; padding:0; border:0; border-radius:50%; display:flex; align-items:center; justify-content:center; cursor:pointer; color:inherit; background:rgba(127,127,127,.12); }
.hd button ha-icon { display:flex; --mdc-icon-size:22px; } .hd button:focus-visible { outline:2px solid var(--primary-color, #03a9f4); }
@media (hover:hover) { .hd button:hover { background:rgba(127,127,127,.24); } }
.bd { flex:1; overflow:auto; overscroll-behavior:contain; padding:0 14px 16px; }
@media (max-width:640px) {
  .sheet { left:0; right:0; top:auto; bottom:0; width:100%; max-height:calc(100dvh - 24px - env(safe-area-inset-top)); border-radius:22px 22px 0 0; border-bottom:0; padding-bottom:env(safe-area-inset-bottom); opacity:1; transform:translateY(100%); transition:transform .3s cubic-bezier(.2,.9,.25,1); }
  :host(.open) .sheet { transform:none; } .hd button { width:44px; height:44px; } .bd { padding:0 10px 14px; }
}
@media (prefers-reduced-motion:reduce) { .sheet, .scrim { transition:none !important; } }
`;
  class WeatherOutlookPopup extends HTMLElement {
    show({title, close, config}, hass) {
      const root = this.attachShadow({mode: 'open'});
      root.innerHTML = `<style>${POP_CSS}</style><div class="scrim"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}" tabindex="-1"><div class="hd"><ha-icon icon="mdi:weather-partly-cloudy"></ha-icon><span class="n">${esc(title)}</span>`
        + `<button aria-label="${esc(close)}" title="${esc(close)}"><ha-icon icon="mdi:close"></ha-icon></button></div><div class="bd"></div></div>`;
      const card = this._card = document.createElement(TAG);
      card.setConfig(config); card.hass = hass;
      root.querySelector('.bd').append(card);
      root.querySelector('.scrim').addEventListener('click', () => this.close());
      root.querySelector('button').addEventListener('click', () => this.close());
      this._back = document.activeElement;
      (document.querySelector('home-assistant')?.shadowRoot || document.body).append(this);
      // the browser's back button closes it: a history entry of its own, marked
      this._mark = Math.random();
      history.pushState({...history.state, weatherOutlook: this._mark}, '');
      this._on = {popstate: () => { if (history.state?.weatherOutlook !== this._mark) this._gone(); }, 'location-changed': () => this._gone(),
        // Esc, unless it belongs to a dialog above
        keydown: ev => { if (ev.key === 'Escape' && !ev.defaultPrevented && !ev.composedPath().some(n => /DIALOG/.test(n.tagName || ''))) this.close(); }};
      for (const [k, f] of Object.entries(this._on)) window.addEventListener(k, f);
      this.getBoundingClientRect();                                // so that the opening is animated
      this.classList.add('open');
      root.querySelector('.sheet').focus({preventScroll: true});
    }
    set hass(h) { if (this._card) this._card.hass = h; }
    // now: its card has left the page, for example with a change of the view; the address is another one already
    close(now) { if (!now && history.state?.weatherOutlook === this._mark) history.back(); else this._gone(); }
    _gone() {
      if (!this._on) return;
      for (const [k, f] of Object.entries(this._on)) window.removeEventListener(k, f);
      this._on = null;
      this.classList.remove('open');
      this._back?.focus?.({preventScroll: true});
      setTimeout(() => this.remove(), 320);
      this.closed?.();
    }
  }

  if (!customElements.get(POPUP)) customElements.define(POPUP, WeatherOutlookPopup);
  if (!customElements.get(TAG)) customElements.define(TAG, WeatherOutlookCard);
  window.customCards = window.customCards || [];
  if (!window.customCards.some(c => c.type === TAG))
    window.customCards.push({type: TAG, name: 'Weather Outlook Card', description: 'The weather now, the hours and days ahead with frost marked, official warnings, and a pop-up with the details.', preview: true, documentationURL: REPO});
  window.WeatherOutlookCard = {VERSION, TEXT, WX, MOON, ITEMS, IX, SRC, byDay, tempColor};      // exported for the tests
  console.info(`%c WEATHER-OUTLOOK-CARD %c ${VERSION} `, 'background:#4fc3f7;color:#000;font-weight:700', 'background:#333;color:#fff');
})();
