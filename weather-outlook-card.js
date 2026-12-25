/*! Weather Outlook Card | MIT License | https://github.com/Cataclysm/weather-outlook-card */
// A card for Home Assistant dashboards: the weather now, the hours and days ahead (frost marked, a 0 °C line in the days'
// temperature bars), official warnings and outdoor sensors, and a pop-up with the details.
// Curves are drawn by custom:spark-graph-card (https://github.com/Cataclysm/spark-graph-card) when it is installed.
// One file, no build step.
(() => {
  const VERSION = '1.1.0';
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

  // ==== visual editor: the kit ================================================================================
  // The same text in all cards of https://github.com/Cataclysm; change it in one, copy it to all.
  // It draws an option editor from a list of parts, with Home Assistant's own elements (ha-form and its selectors, ha-expansion-panel,
  // the card editors). A part is a field, {grid: fields}, {panel, icon, parts}, {list, …}, {object, parts}, {cards}, {badges} or {visibility}.
  const EditorKit = (() => {
    const isMap = v => !!v && typeof v === 'object' && !Array.isArray(v), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const blank = v => v == null || v === '' || (Array.isArray(v) ? !v.length : isMap(v) && !Object.values(v).some(x => x !== undefined));
    const node = (tag, props = {}, ...children) => { const e = Object.assign(document.createElement(tag), props); e.append(...children); return e; };
    const without = (o, ...keys) => Object.fromEntries(Object.entries(o).filter(([k]) => !keys.includes(k)));

    // ---- fields: an option, the form fields that edit it (`form`), and the way from one to the other (`read`, `write`)
    const field = (key, selector, o = {}) => ({key, keep: o.keep, form: () => [{name: key, selector, ...o}], read: v => ({[key]: v}), write: f => f[key]});
    const F = {
      field,
      text: (key, o) => field(key, {text: {}}, o),
      texts: (key, o) => F.list(field(key, {text: {multiple: true}}, o)),
      icon: (key = 'icon', o) => field(key, {icon: {}}, o),
      bool: (key, on = false, o) => field(key, {boolean: {}}, {default: on, ...o}),
      number: (key, min, max, o = {}) => field(key, {number: {min, max, mode: 'box', step: o.step ?? 1, ...(o.unit ? {unit_of_measurement: o.unit} : {})}}, o),
      entity: (key, filter, o = {}) => field(key, {entity: {...(filter ? {filter} : {}), ...(o.multiple ? {multiple: true, reorder: true} : {})}}, o),
      entities: (key, filter, o) => F.list(F.entity(key, filter, {multiple: true, ...o})),
      color: (key = 'color', o = {}) => field(key, {ui_color: {...(o.extra ? {extra_options: o.extra} : {})}}, o),
      select: (key, options, o = {}) => field(key, {select: {mode: 'dropdown', options, ...(o.multiple ? {multiple: true} : {}), ...(o.custom ? {custom_value: true} : {})}}, o),
      // states of the entity in the same form
      states: (key, o) => F.list(field(key, {state: {multiple: true}}, {context: {filter_entity: 'entity', filter_attribute: 'attribute'}, ...o})),
      // one switch for one value of an option
      only: (key, value, label = key) => ({key, form: () => [{name: key, label, selector: {boolean: {}}}], read: v => ({[key]: v === value}), write: x => (x[key] ? value : undefined)}),
      action: (key = 'tap_action', o = {}) => field(key, {ui_action: o.preset ? {default_action: o.preset} : {}}, o),
      // an entity that goes under one of several keys, by its domain: {entity: 'sensor', calendar: 'calendar'}
      source: (label, keys, o = {}) => ({key: null, form: () => [{name: 'source', label, selector: {entity: {filter: Object.values(keys).map(domain => ({domain}))}}, ...o}], read: (_, all) => ({source: Object.keys(keys).map(k => all[k]).find(Boolean)}),
        apply: (x, all) => { const k = Object.keys(keys).find(k => x.source?.startsWith(`${keys[k]}.`)); return {...(k ? {[k]: x.source} : {}), ...without(all, ...Object.keys(keys))}; }}),
      // the header options most cards share: `title: false` hides title and icon
      head: (c, ...more) => ({panel: 'header', icon: 'mdi:page-layout-header', parts: [F.off(F.text('title'), 'show_title'), ...(c.title === false ? [] : [F.icon()]), ...more]}),
      // the question before an action runs; Home Assistant's action selector has no field for it
      confirm: (key = 'tap_action') => { const id = `${key}?`; return {key, form: v => (isMap(v) && v.action && v.action !== 'none' ? [{name: id, label: 'confirm', helper: 'h_confirm', selector: {text: {}}}] : []),
        read: v => ({[id]: isMap(v?.confirmation) ? v.confirmation.text : undefined}), write: (x, old) => (x[id] ? {...old, confirmation: {...(isMap(old.confirmation) ? old.confirmation : {}), text: x[id]}} : without(old, 'confirmation'))}; },
      // an option that takes one value or a list
      list: f => ({...f, read: v => f.read(v == null ? undefined : [].concat(v)), write: (x, old) => { const v = f.write(x, old); return Array.isArray(v) && v.length === 1 && typeof old === 'string' ? v[0] : v; }}),
      // two numbers, [low, high]; the second one follows while only one is given
      pair: (key, labels, o = {}) => { const [a, b] = [0, 1].map(i => `${key}${i}`); return {key, form: () => [{grid: [a, b].map((name, i) => ({name, label: labels[i], selector: {number: {mode: 'box', step: 'any', ...o}}}))}],
        read: v => ({[a]: v?.[0], [b]: v?.[1]}), write: x => (x[a] == null && x[b] == null ? undefined : [x[a] ?? x[b], x[b] ?? x[a]])}; },
      // an option that `false` (or another value) turns off: a switch in front of it
      off: (f, label, none = false) => { const on = `${f.key}?`; return {...f,
        form: v => [{name: on, label, selector: {boolean: {}}}, ...(v === none ? [] : f.form(v))], read: v => ({...f.read(v === none ? undefined : v), [on]: v !== none}), write: (x, old) => (x[on] ? f.write(x, old) : {exact: none})}; },
      // true or false, where true is "as if not set"
      flag: (key, label) => ({key, form: () => [{name: key, label: label || key, selector: {boolean: {}}}], read: v => ({[key]: v !== false}), write: x => (x[key] ? undefined : false)}),
      // a number or an entity: two fields, the one filled last counts
      either: (key, number, filter) => { const id = `${key}@`; return {key,
        form: () => [{grid: [{name: key, selector: {number: {min: 0, mode: 'box', step: 'any', ...number}}}, {name: id, label: `${key}_entity`, selector: {entity: filter ? {filter} : {}}}]}],
        read: v => (typeof v === 'string' && isNaN(v) ? {[id]: v} : {[key]: v == null ? undefined : +v}), write: (x, old) => (x[id] && (x[key] == null || typeof old !== 'string') ? x[id] : x[key])}; },
      // entity ids and patterns (`sensor.*_battery`, `/…/`): a picker and a list of texts
      patterns: (key, filter, helper = 'h_patterns') => { const more = `${key}*`, id = /^[a-z_]+\.[a-z0-9_]+$/; return {key,
        form: () => [{name: key, selector: {entity: {multiple: true, ...(filter ? {filter} : {})}}}, {name: more, label: `${key}_patterns`, helper, selector: {text: {multiple: true}}}],
        read: v => { const L = [].concat(v ?? []).map(String); return {[key]: L.filter(x => id.test(x)), [more]: L.filter(x => !id.test(x))}; }, write: x => [...(x[key] || []), ...(x[more] || []).filter(Boolean)]}; },
      // what no other field covers, as YAML
      rest: (label, ...known) => ({key: null, form: () => [{name: '*', label, selector: {object: {}}}], read: (_, all) => ({'*': without(all, ...known)}),
        apply: (x, all) => ({...Object.fromEntries(Object.entries(all).filter(([k]) => known.includes(k))), ...(isMap(x['*']) ? x['*'] : {})})}),
    };
    const flat = fields => fields.flatMap(f => f.grid || [f]);

    // ---- views: each has an element, update(part, value, set), and passes on Home Assistant's state
    const VIEWS = {
      fields(ed) {
        let fields, value, data, set;
        const el = node('ha-form', {computeLabel: s => s.label ?? '', computeHelper: s => s.helper});
        const labelled = s => (s.grid ? {type: 'grid', name: '', schema: s.grid.map(labelled)} : {...s, label: ed.t(s.label || s.name), helper: s.helper ? ed.t(s.helper) : ed.has(`h_${s.label || s.name}`) ? ed.t(`h_${s.label || s.name}`) : undefined});
        const names = f => f.form(value[f.key]).flatMap(s => s.grid || [s]).map(s => s.name);
        el.addEventListener('value-changed', ev => {
          ev.stopPropagation();
          const now = ev.detail.value; let out = {...value};
          for (const f of flat(fields)) {
            if (names(f).every(n => same(now[n], data[n]))) continue;
            if (f.apply) { out = f.apply(now, out); continue; }
            const v = f.write(now, value[f.key]), s = f.form(value[f.key])[0];
            // a switch or choice back at its default needs no line in the configuration
            if (isMap(v) && 'exact' in v) out[f.key] = v.exact;
            else if ((blank(v) && !f.keep) || (typeof v !== 'number' && v === s.default)) delete out[f.key]; else out[f.key] = v;
          }
          set(out);
        });
        return {el, hass: h => { el.hass = h; }, update(part, v, s) {
          fields = part.fields; value = v; set = s;
          data = Object.assign({}, ...flat(fields).map(f => f.read(v[f.key], v)));
          el.schema = fields.flatMap(f => (f.grid ? [{type: 'grid', name: '', schema: f.grid.flatMap(g => g.form(v[g.key])).map(labelled)}] : f.form(v[f.key]).map(labelled)));
          el.data = data; el.hass = ed.hass;
        }};
      },
      // a panel to unfold; what is in it is made when it opens
      panel(ed) {
        const box = node('div', {className: 'in'}), icon = node('ha-icon', {slot: 'leading-icon'}), el = node('ha-expansion-panel', {outlined: true}, icon, box);
        let inner, args;
        const fill = () => { inner ||= group(ed, box); inner.update(...args); };
        el.addEventListener('expanded-will-change', ev => { if (ev.target === el && ev.detail.expanded) fill(); });
        return {el, icon, hass: h => inner?.hass(h), update(part, value, set) {
          el.header = part.title ?? ed.t(part.panel); el.secondary = part.secondary || ''; icon.icon = part.icon; icon.hidden = !part.icon;
          args = [part.parts, value, set];
          if (part.open && !inner) { el.expanded = true; fill(); } else if (inner) fill();
        }};
      },
      // an option that holds options of its own
      object(ed) { const el = node('div', {className: 'in'}), inner = group(ed, el);
        return {el, hass: inner.hass, update(part, value, set) { inner.update(part.parts, isMap(value[part.object]) ? value[part.object] : {}, v => set(blank(v) ? without(value, part.object) : {...value, [part.object]: v})); }}; },
      // a list of entries, each a panel; also for maps ({id: options}), where `id` names the field with the key.
      // A new entry that is not complete yet (`need`) stays here and out of the configuration; `found`: incomplete ones that were in it already stay
      list(ed) {
        const label = node('div', {className: 'label'}), help = node('div', {className: 'help'}), rows = node('div', {className: 'rows'}), adder = node('div');
        const sort = node('ha-sortable', {handleSelector: '.handle', draggableSelector: '.row'}, rows), el = node('div', {className: 'list'}, label, help, sort, adder);
        let part, value, set, items = null, sent, panels = [], open = -1, add, found = new WeakSet();
        const wide = x => (isMap(x) ? x : {[part.main]: x}), narrow = x => (part.main && !part.id && isMap(x) && Object.keys(x).length === 1 && x[part.main] !== undefined ? x[part.main] : x);
        const load = v => (v == null ? (part.preset?.() ?? []) : part.id ? Object.entries(v).map(([k, o]) => ({[part.id]: k, ...(part.scalar ? {[part.scalar]: o} : o)})) : [].concat(v)).map(wide);
        const save = () => { const done = items.filter(x => !part.need || part.need(x) || found.has(x));
          return !part.id ? done.map(narrow) : Object.fromEntries(done.filter(x => !blank(x[part.id])).map(x => [x[part.id], part.scalar ? x[part.scalar] : without(x, part.id)])); };
        const commit = () => { const all = save(), old = value[part.list], single = !part.id && all.length === 1 && old != null && !Array.isArray(old), v = blank(all) && !part.keep ? undefined : single ? all[0] : all; sent = JSON.stringify(v); draw();
          if (!same(v, value[part.list])) set(v === undefined ? without(value, part.list) : {...value, [part.list]: v}); };
        const insert = x => { items = [...items, x]; open = items.length - 1; panels.forEach(p => { p.el.expanded = false; }); commit(); };
        sort.addEventListener('item-moved', ev => { ev.stopPropagation(); const {oldIndex, newIndex} = ev.detail, L = [...items]; L.splice(newIndex, 0, ...L.splice(oldIndex, 1)); items = L; reset(); commit(); });
        const reset = () => { panels = []; rows.replaceChildren(); open = -1; };
        function draw() {
          while (panels.length > items.length) panels.pop().row.remove();
          items.forEach((x, i) => {
            let p = panels[i];
            if (!p) {
              p = VIEWS.panel(ed);
              const drop = node('ha-icon-button', {slot: 'icons', label: ed.t('remove')}, node('ha-icon', {icon: 'mdi:delete'}));
              drop.addEventListener('click', ev => { ev.stopPropagation(); items = items.filter((_, k) => k !== i); reset(); commit(); });
              p.el.prepend(node('ha-icon', {slot: 'leading-icon', className: 'handle', icon: 'mdi:drag', title: ed.t('move')})); p.el.append(drop);
              p.row = node('div', {className: 'row'}, p.el);
              panels.push(p); rows.append(p.row);
            }
            p.update({title: part.title(x, ed.hass) || ed.t('new_entry'), secondary: part.secondary?.(x, ed.hass), icon: part.icon?.(x, ed.hass), parts: part.parts, open: i === open}, x, v => { if (found.has(x) && !part.need(v)) found.add(v); items = items.map((y, k) => (k === i ? v : y)); commit(); });
          });
          sort.disabled = items.length < 2 || !!part.id;
          rows.classList.toggle('fixed', sort.disabled);
        }
        return {el, hass: h => { for (const p of panels) p.hass(h); add?.hass(h); }, update(p, v, s) {
          part = p; value = v; set = s;
          label.textContent = ed.t(p.label || p.list); help.textContent = p.help ? ed.t(p.help) : ''; help.hidden = !p.help;
          const now = JSON.stringify(v[p.list]);
          if (!items || now !== sent || (now === undefined && p.preset && !items.length)) { const L = load(v[p.list]); if (items?.length !== L.length) reset(); items = L; sent = now; for (const x of L) if (part.need && !part.need(x)) found.add(x); }
          draw();
          if (p.types) { add ||= VIEWS.fields(ed); if (!add.el.isConnected) adder.replaceChildren(add.el); const pick = () => add.update({fields: [F.select('add', part.types, {label: part.add || 'add'})]}, {}, x => { if (x.add) { insert(part.make(x.add)); pick(); } }); pick(); }
          else if (!adder.firstChild) { const b = node('ha-button', {appearance: 'filled', size: 's'}, node('ha-icon', {slot: 'start', icon: 'mdi:plus'}), ed.t(p.add || 'add')); b.addEventListener('click', () => insert(part.make?.() ?? {})); adder.append(b); }
        }};
      },
      // cards in this card: Home Assistant's editor of the vertical stack. `single`: one card, which becomes a row when a second is added
      cards(ed) {
        const label = node('div', {className: 'label'}), el = node('div', {className: 'list'}, label);
        let part, value, set, stack;
        const cards = () => { const c = value[part.cards]; return part.single ? (c ? [c] : []) : c || []; };
        const feed = () => { if (!stack) return; stack.hass = ed.hass; stack.lovelace = ed.lovelace; if (!same(cards(), stack._shown)) { stack._shown = cards(); if (stack._selectedCard >= cards().length) stack._selectedCard = 0; stack.setConfig({type: 'vertical-stack', cards: cards()}); } };
        haEditor('vertical-stack', {cards: []}).then(e => { if (!e) return;
          stack = e; stack._schema = [];                           // without the stack's own title
          stack.addEventListener('config-changed', ev => { ev.stopPropagation(); const L = ev.detail.config.cards || [];
            if (same(L, cards())) return;
            stack._shown = part.single && L.length > 1 ? null : L;
            const v = !part.single ? L : L.length > 1 ? {type: 'horizontal-stack', cards: L} : L[0];
            set(v === undefined ? without(value, part.cards) : {...value, [part.cards]: v}); });
          el.append(stack); feed(); });
        return {el, hass: () => feed(), update(p, v, s) { part = p; value = v; set = s; label.textContent = ed.t(p.label || p.cards); feed(); }};
      },
      // the badges of Home Assistant's heading card
      badges(ed) {
        const label = node('div', {className: 'label'}), list = node('hui-heading-badges-editor'), el = node('div', {className: 'list'}, label, list);
        let part, value, set;
        const put = L => set(L.length ? {...value, [part.badges]: L} : without(value, part.badges));
        list.addEventListener('heading-badges-changed', ev => { ev.stopPropagation(); put(ev.detail.badges); });
        list.addEventListener('edit-heading-badge', ev => { ev.stopPropagation(); const i = ev.detail.index;
          el.dispatchEvent(new CustomEvent('edit-sub-element', {bubbles: true, composed: true, detail: {type: 'heading-badge', config: value[part.badges][i], saveConfig: c => put(value[part.badges].map((b, k) => (k === i ? c : b)))}})); });
        return {el, hass: h => { list.hass = h; }, update(p, v, s) { part = p; value = v; set = s; label.textContent = ed.t(p.label || p.badges); list.hass = ed.hass; if (!same(list.badges, v[p.badges] || [])) list.badges = v[p.badges] || []; }};
      },
      // conditions, as on any card
      visibility(ed) {
        const v = node('hui-card-visibility-editor'), el = node('div', {}, v);
        let set;
        v.addEventListener('value-changed', ev => { ev.stopPropagation(); set(ev.detail.value); });
        return {el, hass: h => { v.hass = h; }, update(p, x, s) { set = s; v.hass = ed.hass; v.config = x; }};
      },
    };
    const kindOf = p => ['panel', 'object', 'list', 'cards', 'badges', 'visibility'].find(k => p[k] !== undefined) || 'fields';
    // several parts below each other; fields that follow each other share a form
    function group(ed, box) {
      let views = [];
      return {hass: h => { for (const v of views) v.hass(h); }, update(parts, value, set) {
        const runs = [];
        for (const p of (typeof parts === 'function' ? parts(value) : parts).filter(Boolean)) {
          const kind = kindOf(p), last = runs[runs.length - 1];
          if (kind !== 'fields') runs.push({kind, id: `${kind}:${p[kind]}`, part: p}); else if (last?.kind === 'fields') last.part.fields.push(p); else runs.push({kind, id: 'fields', part: {fields: [p]}});
        }
        views = runs.map((r, i) => (views[i]?.id === r.id ? views[i] : Object.assign(VIEWS[r.kind](ed), {id: r.id})));
        runs.forEach((r, i) => { if (r.kind !== 'fields' && r.kind !== 'panel') views[i].el.dataset.option = r.kind === 'visibility' ? r.kind : r.part[r.kind]; });
        views.forEach((v, i) => { if (box.children[i] !== v.el) box.insertBefore(v.el, box.children[i] || null); });
        while (box.children.length > views.length) box.lastElementChild.remove();
        views.forEach((v, i) => v.update(runs[i].part, value, set));
      }};
    }

    // Home Assistant loads its editors when they are needed: ask a card of its own for its editor
    async function haEditor(type, config) {
      try { const h = await window.loadCardHelpers(); h.createCardElement({type, ...config}); await customElements.whenDefined(`hui-${type}-card`);
        return await customElements.get(`hui-${type}-card`).getConfigElement(); } catch (e) { return null; }
    }
    let ready, loaded = false;
    const load = () => (ready ||= haEditor('heading', {heading: ''}).then(() => { loaded = true; }));

    const TEXT = {
      en: {add: 'Add', remove: 'Remove', move: 'Move', new_entry: 'New entry', name: 'Name', title: 'Title', icon: 'Icon', color: 'Colour', entity: 'Entity', entities: 'Entities', tap_action: 'Tap action', confirm: 'Ask first', h_confirm: 'The question shown before the action runs.', show_title: 'Show title', header: 'Header',
        h_patterns: '* stands for any text, /…/ is a regular expression.', h_wildcards: '* stands for any text.'},
      de: {add: 'Hinzufügen', remove: 'Entfernen', move: 'Verschieben', new_entry: 'Neuer Eintrag', name: 'Name', title: 'Titel', icon: 'Symbol', color: 'Farbe', entity: 'Entität', entities: 'Entitäten', tap_action: 'Aktion beim Tippen', confirm: 'Nachfrage', h_confirm: 'Diese Frage erscheint, bevor die Aktion ausgeführt wird.', show_title: 'Titel anzeigen', header: 'Kopf',
        h_patterns: '* steht für beliebigen Text, /…/ ist ein regulärer Ausdruck.', h_wildcards: '* steht für beliebigen Text.'},
    };
    const CSS = `:host, .in, .list { display:flex; flex-direction:column; } :host, .in { gap:24px; } .in { padding:12px 0; } .list { gap:8px; }
.label { font-size:14px; font-weight:500; color:var(--primary-text-color); } .help { font-size:12px; color:var(--secondary-text-color); } [hidden] { display:none !important; }
.rows { display:flex; flex-direction:column; gap:8px; } .handle { cursor:grab; color:var(--secondary-text-color); } .fixed .handle { display:none; } ha-icon[slot=leading-icon] { margin-inline-end:8px; color:var(--secondary-text-color); }
ha-expansion-panel { --expansion-panel-summary-padding:0 8px; --expansion-panel-content-padding:0 12px; } ha-icon-button { color:var(--secondary-text-color); } ha-icon-button ha-icon { display:flex; }`;

    // defines the editor element of a card. parts(config, t, hass) lists what it shows; texts: {en: {…}, de: {…}}
    function define(tag, parts, texts) {
      class CardEditor extends HTMLElement {
        static texts = {en: {...TEXT.en, ...texts.en}, de: {...TEXT.de, ...texts.de}};
        constructor() { super(); this.attachShadow({mode: 'open'}).append(node('style', {textContent: CSS})); this._box = this.shadowRoot; }
        has(k) { return k in texts.en || k in TEXT.en; }
        t(k) { const l = String(this._hass?.locale?.language || this._hass?.language || 'en').toLowerCase().split(/[-_]/)[0]; return texts[l]?.[k] ?? TEXT[l]?.[k] ?? texts.en[k] ?? TEXT.en[k] ?? k; }
        setConfig(c) { this._config = c; this._draw(); }
        set hass(h) { const first = !this._hass; this._hass = h; if (first) this._draw(); else this._group?.hass(h); }
        get hass() { return this._hass; }
        set lovelace(l) { this._lovelace = l; this._group?.hass(this._hass); }
        get lovelace() { return this._lovelace; }
        _draw() {
          if (!loaded) { load().then(() => this._draw()); return; }
          if (!this._config || !this._hass) return;
          if (!this._group) { const box = node('div', {className: 'in'}); box.style.padding = 0; this._box.append(box); this._group = group(this, box); }
          this._group.update(parts(this._config, k => this.t(k), this._hass), this._config, c => {
            this._config = c;
            this.dispatchEvent(new CustomEvent('config-changed', {bubbles: true, composed: true, detail: {config: c}}));
            this._draw();
          });
        }
      }
      if (!customElements.get(tag)) customElements.define(tag, CardEditor);
      return () => document.createElement(tag);
    }
    // a colour as Home Assistant's colour picker writes it ("deep-purple") or any CSS colour
    const NAMED = /^(primary|accent|red|pink|(deep-)?purple|indigo|(light-)?blue|cyan|teal|(light-)?green|lime|yellow|amber|(deep-)?orange|brown|(light-|dark-|blue-)?grey|black|white)$/;
    const color = c => (NAMED.test(c) ? `var(--${c}-color, ${c})` : c);
    return {F, define, color};
  })();
  const editor = (() => {
    const {F, define} = EditorKit;
    const ICON = {now: 'mdi:thermometer', hourly: 'mdi:clock-outline', daily: 'mdi:calendar-week', sun: 'mdi:weather-sunset', warnings: 'mdi:alert-outline', sensors: 'mdi:chart-bell-curve-cumulative'};
    const nameOf = (id, h) => h.states[id]?.attributes?.friendly_name || id, first = v => [].concat(v ?? [])[0];
    const parts = (c, t, h) => {
      const word = k => (TEXT[baseLang(langOf(h))] || TEXT.en)[k], type = Object.keys(ICON).map(value => ({value, label: t(`s_${value}`)}));
      const item = x => (x.entity !== undefined || !x.item ? [F.entities('entity', undefined, {helper: 'h_item_entity'}), {grid: [F.text('name'), F.icon()]},
        ...([].concat(x.entity ?? []).length > 1 ? [F.select('combine', ['mean', 'min', 'max'].map(value => ({value, label: t(value)})), {default: 'mean'})] : []), F.off(F.pair('limits', ['limit_warn', 'limit_bad']), 'show_limits')]
        : [F.select('item', Object.keys(ITEMS).map(value => ({value, label: word(value)}))), {grid: [F.text('name'), F.icon()]}]);
      const items = preset => ({list: 'items', help: 'h_items', add: 'add_item', main: 'item', preset: () => preset, need: x => x.item || [].concat(x.entity ?? []).length, types: [...Object.keys(ITEMS).map(value => ({value, label: word(value)})), {value: '*', label: t('any_entity')}],
        make: k => (k === '*' ? {entity: undefined} : {item: k}), title: (x, h) => x.name || (x.item ? word(x.item) : x.entity && nameOf(first(x.entity), h)), icon: x => x.icon || (x.item ? `mdi:${ITEMS[x.item]?.[0]}` : 'mdi:eye'), parts: item});
      const OPTIONS = {
        now: more => [items(more ? NOW_MORE : NOW)], sun: () => [items(['sunrise', 'sunset'])], hourly: () => [F.number('hours', 1, 48, {default: 12})], daily: () => [F.number('days', 1, 16, {default: 7})],
        warnings: () => [F.entities('entities', [{domain: 'binary_sensor'}, {domain: 'sensor'}], {helper: 'h_warnings'})],
        sensors: () => [{list: 'entities', main: 'entity', add: 'add_sensor', need: x => x.entity, title: (x, h) => x.name || (x.entity && nameOf(x.entity, h)), parts: [F.entity('entity'), {grid: [F.text('name'), F.icon()]}]}, F.flag('graphs'),
          {grid: [F.number('hours_to_show', 1, 168, {unit: 'h', default: 24}), F.number('graph_height', 20, 200, {unit: 'px', default: 36})]}],
      };
      const sections = (preset, more) => ({list: 'sections', add: 'add_section', main: 'type', preset, types: type, make: type => ({type}), title: s => s.title || t(`s_${s.type}`), icon: s => ICON[s.type],
        parts: s => [...(OPTIONS[s.type]?.(more) || []), F.off(F.text('title'), 'show_title')]});
      const sensors = (Array.isArray(c.sections) ? c.sections : []).filter(s => s?.type === 'sensors');
      return [F.entity('entity', {domain: 'weather'}, {required: true, label: 'weather'}), sections(() => [{type: 'now', title: false}, {type: 'daily', days: 5}]),
        {panel: 'popup_panel', icon: 'mdi:dock-window', parts: [F.flag('popup'), ...(c.popup === false ? [] : [{object: 'popup', parts: [F.text('title', {label: 'popup_title'}), sections(() => ['warnings', 'now', 'hourly', 'daily', 'sun', ...sensors], true)]}])]},
        {panel: 'header_panel', icon: 'mdi:page-layout-header', parts: [F.flag('header'), F.action(), F.confirm()]},
        {panel: 'sources', icon: 'mdi:weather-night', parts: [F.entity('sun', {domain: 'sun'}), F.entity('moon', {domain: 'sensor', integration: 'moon'})]}];
    };
    return define('weather-outlook-card-editor', parts, {
      en: {weather: 'Weather', sections: 'Sections', add_section: 'Add section', s_now: 'Now', s_hourly: 'Hours', s_daily: 'Days', s_sun: 'Sun', s_warnings: 'Warnings', s_sensors: 'Sensors', items: 'Values', h_items: 'The first half stands on the left, the second on the right.', add_item: 'Add value',
        item: 'Value', any_entity: 'Any entity', h_item_entity: 'Several that measure the same become one value.', combine: 'Show', mean: 'Mean', min: 'Lowest', max: 'Highest', show_limits: 'Colour the value', limit_warn: 'Orange above', limit_bad: 'Red above', hours: 'Hours', days: 'Days',
        h_warnings: 'Empty: found by themselves.', add_sensor: 'Add sensor', graphs: 'Show curves', hours_to_show: 'Period', graph_height: 'Height of the curves', popup_panel: 'Pop-up', popup: 'Pop-up with the details', popup_title: 'Title', header_panel: 'Header', header: 'Show the header',
        tap_action: 'Tap on "Forecast"', h_tap_action: 'Default: the pop-up.', sources: 'Sun and moon', sun: 'Sun', moon: 'Moon phase', h_moon: 'Empty: found by itself.'},
      de: {weather: 'Wetter', sections: 'Abschnitte', add_section: 'Abschnitt hinzufügen', s_now: 'Jetzt', s_hourly: 'Stunden', s_daily: 'Tage', s_sun: 'Sonne', s_warnings: 'Warnungen', s_sensors: 'Sensoren', items: 'Werte', h_items: 'Die erste Hälfte steht links, die zweite rechts.', add_item: 'Wert hinzufügen',
        item: 'Wert', any_entity: 'Beliebige Entität', h_item_entity: 'Mehrere, die dasselbe messen, werden zu einem Wert.', combine: 'Anzeigen', mean: 'Mittelwert', min: 'Niedrigster', max: 'Höchster', show_limits: 'Wert einfärben', limit_warn: 'Orange über', limit_bad: 'Rot über', hours: 'Stunden', days: 'Tage',
        h_warnings: 'Leer: finden sich selbst.', add_sensor: 'Sensor hinzufügen', graphs: 'Kurven anzeigen', hours_to_show: 'Zeitraum', graph_height: 'Höhe der Kurven', popup_panel: 'Pop-up', popup: 'Pop-up mit den Einzelheiten', popup_title: 'Titel', header_panel: 'Kopf', header: 'Kopf anzeigen',
        tap_action: 'Tippen auf „Vorhersage“', h_tap_action: 'Standard: das Pop-up.', sources: 'Sonne und Mond', sun: 'Sonne', moon: 'Mondphase', h_moon: 'Leer: findet sich selbst.'},
    });
  })();

  class WeatherOutlookCard extends HTMLElement {
    static getConfigElement() { return editor(); }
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
