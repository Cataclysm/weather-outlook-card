// weather-outlook-card: header, sections, forecast, frost, sensors, redraws, the pop-up
import fs from 'fs';
import {hassOf, card, $, $$, text, sleep, throws, ok, done, at, NOW, X} from './setup.mjs';
const TAG = 'weather-outlook-card', w = window, H = 36e5, iso = t => new Date(t).toISOString();
ok(X.VERSION === JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url))).version, 'one version number everywhere');
ok(Object.keys(X.TEXT.en).join() === Object.keys(X.TEXT.de).join(), 'every text in both languages');

const WX = {temperature: 3.26, apparent_temperature: -0.4, humidity: 81, dew_point: 0.3, pressure: 1014.4, cloud_coverage: 60, uv_index: 0.4, wind_speed: 14.4, wind_gust_speed: 31, wind_bearing: 232,
  temperature_unit: '°C', pressure_unit: 'hPa', wind_speed_unit: 'km/h', precipitation_unit: 'mm', supported_features: 3};
const S = (more = {}, a = {}) => ({'weather.home': ['partlycloudy', undefined, undefined, 'Home', {...WX, ...a}],
  'sun.sun': ['below_horizon', undefined, undefined, 'Sun', {next_rising: '2027-01-21T07:12:00Z', next_setting: '2027-01-21T15:42:00Z'}],
  'sensor.moon': ['waxing_gibbous', undefined, 'enum', 'Moon'], ...more});
const E = {'sensor.moon': {platform: 'moon', translation_key: 'phase'}};
const conn = () => { const c = {subs: [], off: 0, subscribeMessage: async (cb, m) => { c.subs.push({cb, m}); return () => { c.off++; }; }, push: (type, forecast) => c.subs.filter(s => s.m.forecast_type === type).at(-1).cb({type, forecast})}; return c; };
const rows = c => $$(c, '.li').map(r => `${text(r.querySelector('.lg') || r.querySelector('.x'))}|${text(r.querySelector('.v'))}`);

// now
let c = card(TAG, {entity: 'weather.home', sections: ['now']}, hassOf(S(), {entities: E}));
ok(text($(c, '.hdr .n')) === '3.3°' && text($(c, '.hdr .n2')) === 'Partly cloudy · feels like -0.4°', 'header: temperature, condition, feels like', text($(c, '.hdr')));
ok(rows(c).join(', ') === 'Humidity|81 %, Wind|SW 14 km/h, Pressure|1,014 hPa, UV index|0, Sunrise|7:12 AM, Sunset|3:42 PM, Waxing gibbous|, Day length|8:30 h', 'the values now', rows(c));
c = card(TAG, {entity: 'weather.home', sections: ['now', {type: 'now', title: 'X', items: ['visibility', {item: 'moon', name: 'Mond'}]}]}, hassOf(S(), {entities: E, lang: 'de'}));
ok(rows(c).join(', ') === 'Luftfeuchte|81 %, Wind|SW 14 km/h, Luftdruck|1.014 hPa, UV-Index|0, Aufgang|07:12, Untergang|15:42, Zunehmender Mond|, Tageslänge|8:30 h, Sichtweite|–, Mond|Zunehmender Mond', 'German; a listed item stays also without a value', rows(c));
ok($$(c, '.sub').map(text).join() === 'Jetzt,X' && text($(c, '.hdr .m')) === 'Vorhersage ›', 'section labels, and the way to the pop-up');
c = card(TAG, {entity: 'weather.home', sections: ['now']}, hassOf(S({}, {uv_index: undefined, wind_bearing: 'NNE'}), {lang: 'fr'}));
ok(!rows(c).some(r => /UV|Moon/.test(r)) && rows(c)[1] === 'Wind|NNE 14 km/h', 'a value the integration does not have is left out; a bearing as text', rows(c));
c = card(TAG, {entity: 'weather.home', sections: ['now']}, hassOf({...S(), 'weather.home': ['unavailable', undefined, undefined, 'Home', {supported_features: 3}]}, {entities: E}));
ok(text($(c, '.hdr .n')) === '–' && text($(c, '.hdr .n2')) === 'not available' && rows(c)[0] === 'Humidity|–' && rows(c).length === 8, 'unavailable: dashes, the same rows', rows(c));
c = card(TAG, {entity: 'weather.none'}, hassOf(S()));
ok(/weather\.none/.test(text($(c, '.warn'))), 'a missing entity is named');

// other entities as values
const pm = (v, dc = 'pm25') => [v, 'µg/m³', dc, 'Station'], air = (o, more) => { const k = card(TAG, {entity: 'weather.home', sections: [{type: 'now', items: [o]}]}, hassOf(S(more))); return {t: rows(k)[0], cls: $(k, '.li').className.trim(), e: $(k, '.li').dataset.e}; };
let a = air({entity: ['sensor.a', 'sensor.b'], combine: 'min'}, {'sensor.a': pm(60), 'sensor.b': pm(22)});
ok(a.t === 'Fine dust PM2.5|22 µg/m³' && a.cls === 'li' && a.e === 'sensor.b', 'the lowest of several stations, and a click opens that one', a);
a = air({entity: ['sensor.a', 'sensor.b']}, {'sensor.a': pm(60), 'sensor.b': pm(44)});
ok(a.t.endsWith('52 µg/m³') && a.cls === 'li bad', 'the mean by default; very poor is red', a);
a = air({entity: ['sensor.a', 'sensor.b'], combine: 'max', name: 'Dust'}, {'sensor.a': pm(60, 'pm10'), 'sensor.b': pm('unavailable', 'pm10')});
ok(a.t === 'Dust|60 µg/m³' && a.cls === 'li poor', 'a station that is gone does not count; PM10 has limits of its own', a);
ok(air({entity: 'sensor.a'}, {'sensor.a': pm('unknown')}).t === 'Fine dust PM2.5|–' && air({entity: 'sensor.a', limits: false}, {'sensor.a': pm(90)}).cls === 'li', 'no reading is a dash; limits can be off');

// forecast
const base = Date.UTC(2027, 0, 20, 15), hours = Array.from({length: 20}, (_, i) => ({datetime: iso(base + i * H), condition: 'snowy', temperature: 2 - i * .5, precipitation: i === 2 ? .4 : 0}));
const day = (n, lo, hi, more = {}) => ({datetime: iso(Date.UTC(2027, 0, 20 + n, 11)), condition: 'rainy', temperature: hi, templow: lo, precipitation: 0, ...more});
let k = conn(), h = hassOf(S(), {conn: k});
c = card(TAG, {entity: 'weather.home', sections: ['hourly', 'daily']}, h);
ok(k.subs.map(s => s.m.forecast_type).join() === 'daily,hourly' && /Loading/.test(text($(c, '.note'))), 'subscribes to both forecasts');
k.push('hourly', hours); k.push('daily', [day(-1, 0, 9), day(0, -4, 4, {precipitation: 1.24}), day(1, -2, 0), day(2, 1, 6)]);
ok($$(c, '.hrs > div').length === 12 && text($$(c, '.hrs .h')[0]) === '4 pm', 'twelve hours from the present one', $$(c, '.hrs .h').map(text));
ok($$(c, '.hrs > div').findIndex(x => x.classList.contains('frost')) === 3 && $$(c, '.hrs b').map(text)[3] === '0.0°', 'frost starts at 0 °C');
ok($$(c, '.dy .d').map(text).join() === 'Today,Thu,Fri' && text($$(c, '.sub')[1]) === '3 days', 'a day that is over is left out', $$(c, '.dy .d').map(text));
ok($$(c, '.dy .p').map(text)[0] === '1.2 mm' && $$(c, '.rb b').length === 3 && $$(c, '.rb b').every(z => z.style.left === '40%'), 'the 0 °C line, at the same place in every row');
ok($$(c, '.dy .t.frost').length === 3 && $$(c, '.dy .t ha-icon').length === 3, 'a snowflake at temperatures of 0 °C and below');
let c2 = card(TAG, {entity: 'weather.home', sections: ['daily']}, h);
ok(k.subs.length === 2 && $$(c2, '.dy').length === 3, 'a second card shares the forecast');
h = {...h, states: {...h.states, 'weather.home': {...h.states['weather.home'], state: 'unavailable'}}}; c.hass = h;
ok($$(c, '.dy').length === 3, 'the last forecast stays while the entity is unavailable');
h = {...h, states: {...h.states, 'weather.home': {...h.states['weather.home'], state: 'sunny', last_changed: iso(NOW)}}}; c.hass = h; await sleep();
ok(k.subs.length === 4 && k.off === 2, 'back again: subscribed again, the old subscriptions ended');
at(NOW + 24 * H); c.update();
ok($$(c, '.dy .d').map(text).join() === 'Today,Fri', 'after midnight the days move on'); at(NOW);
// °F, probability only, day and night forecast
X.SRC.clear(); k = conn();
c = card(TAG, {entity: 'weather.home', sections: ['daily', 'hourly']}, hassOf(S({}, {temperature_unit: '°F', supported_features: 4}), {conn: k}));
ok(k.subs.map(s => s.m.forecast_type).join() === 'twice_daily', 'a service with only day and night forecasts');
const half = (n, hr, d, t, p) => ({datetime: iso(Date.UTC(2027, 0, 20 + n, hr)), is_daytime: d, temperature: t, precipitation_probability: p, condition: 'sunny'});
k.push('twice_daily', [half(0, 18, false, 25, 10), half(1, 6, true, 50, 40), half(1, 18, false, 28, 90)]);
ok($$(c, '.dy').map(r => [...r.querySelectorAll('.d, .p, .t')].map(text).join(' ')).join('|') === 'Today 10 % 25.0° 25.0°|Thu 40 % 28.0° 50.0°', 'day and night make one row; probability without an amount', $$(c, '.dy').map(text));
ok($$(c, '.dy .t.frost').length === 3 && $(c, '.rb b').title === '32 °F', 'the freezing point in °F');
X.SRC.clear(); c = card(TAG, {entity: 'weather.home', sections: ['daily', 'hourly']}, hassOf(S({}, {supported_features: 0}), {conn: conn()}));
ok(text($(c, '.note')) === 'No forecast available' && $$(c, '.sec').length === 1, 'a service without a forecast');
ok(X.tempColor('°C', true)(21) === 'rgb(102,187,106)' && X.tempColor('°F', true)(70) === 'rgb(102,187,106)' && X.tempColor('°C', true)(-50) === 'rgb(149,117,255)', 'temperature colours');

// sensors, with and without the graph card
const T = {'sensor.t': [-1.24, '°C', 'temperature', 'Garden'], 'sensor.r': [3, 'mm', 'precipitation', 'Rain']}, sens = {entity: 'weather.home', sections: [{type: 'sensors', entities: ['sensor.t', {entity: 'sensor.r', name: 'Gauge'}, 'sensor.x']}]};
c = card(TAG, sens, hassOf(S(T)));
ok(rows(c).join(', ') === 'Garden|-1.2°, Gauge|3 mm, sensor.x|–' && !$(c, '.gr'), 'outdoor sensors; without the graph card only the values', rows(c));
w.customElements.define('spark-graph-card', class extends w.HTMLElement { setConfig(x) { this.c = x; } set hass(x) { this.h = x; } });
await sleep(); const g = $(c, '.gr > *');
ok(g?.c.entity === 'sensor.t' && g.c.header === false && $$(c, '.gr > *').length === 2, 'the curves appear once the graph card is loaded');
c.hass = hassOf(S({...T, 'sensor.t': [5, '°C', 'temperature', 'Garden']}));
ok($(c, '.gr > *') === g && rows(c)[0] === 'Garden|5.0°' && g.h === c.hass, 'a graph stays the same element');

// redraws, clicks
let n = 0; const up = c.update; c.update = function () { n++; up.call(this); };
const h1 = c.hass; c.hass = {...h1, states: {...h1.states, 'light.x': {state: 'on'}}};
ok(n === 0, 'a state the card does not show draws nothing');
let ev = null; c.addEventListener('hass-more-info', e => { ev = e.detail.entityId; }); $(c, '.li').click();
ok(ev === 'sensor.t', 'a row opens its entity');
// in a box, with a tap action
const box = document.createElement('div'); let head = null; box.addEventListener('dash-header', e => { head = e.detail; e.preventDefault(); }); document.body.append(box);
c = document.createElement(TAG); c.setConfig({entity: 'weather.home', tap_action: {action: 'navigate', navigation_path: '#w'}}); box.append(c); c.hass = hassOf(S());
ok(!$(c, '.hdr') && head.name === '3.3°' && head.items[0].text === 'Forecast' && head.items[0].tap_action.navigation_path === '#w' && !$(c, '[data-f]'), 'a box shows the header', head);

// the pop-up
document.querySelectorAll(TAG).forEach(x => x.remove());
c = card(TAG, {entity: 'weather.home'}, hassOf(S(), {entities: E})); const pop = () => document.querySelector('weather-outlook-popup.open');
$(c, '[data-f]').click();
const inner = pop()?.shadowRoot.querySelector(TAG);
ok(inner && $(inner, '.hdr') === null && rows(inner).some(r => r.startsWith('Dew point')) && $$(inner, '.sub').map(text).join() === 'Now,5 days,Sun'.replace('5', '7'), 'a click on Forecast opens the details', inner && $$(inner, '.sub').map(text));
c.hass = hassOf(S({}, {humidity: 50}), {entities: E}); ok(rows(inner)[0] === 'Humidity|50 %', 'the pop-up follows the state');
pop().shadowRoot.querySelector('button').click(); await sleep(50); ok(!pop() && !c._pop, 'closed with its button');
c.openPopup(); w.dispatchEvent(new w.KeyboardEvent('keydown', {key: 'Escape'})); await sleep(50); ok(!pop(), 'closed with Esc');
c.openPopup(); w.history.back(); await sleep(50); ok(!pop(), 'closed with the back button');
w.dispatchEvent(new w.CustomEvent('ll-custom', {detail: {action: 'fire-dom-event', weather_outlook: c._key}})); ok(!!pop(), 'opened from the header of a box');
c.remove(); ok(!pop(), 'closed when its card leaves the page');
c = card(TAG, {entity: 'weather.home', popup: false}, hassOf(S())); ok(!$(c, '[data-f]'), 'popup: false');
c = card(TAG, {entity: 'weather.home', popup: {title: 'Out', sections: ['sun']}}, hassOf(S())); c.openPopup();
ok(text(pop().shadowRoot.querySelector('.n')) === 'Out' && rows(pop().shadowRoot.querySelector(TAG)).length === 2, 'its own title and sections');

// configuration
ok(/weather entity/.test(throws(() => c.setConfig({entity: 'sensor.x'}))) && /section 1.*"x"/.test(throws(() => c.setConfig({entity: 'weather.a', sections: ['x']}))) && /"y"/.test(throws(() => c.setConfig({entity: 'weather.a', sections: [{type: 'now', items: ['y']}]})))
  && /"days".*16/.test(throws(() => c.setConfig({entity: 'weather.a', sections: [{type: 'daily', days: 99}]}))) && /limits/.test(throws(() => c.setConfig({entity: 'weather.a', sections: [{type: 'now', items: [{entity: 'sensor.a', limits: 3}]}]})))
  && /popup/.test(throws(() => c.setConfig({entity: 'weather.a', popup: 3}))) && /section 1/.test(throws(() => c.setConfig({entity: 'weather.a', popup: {sections: ['x']}}))), 'wrong settings are explained');
ok(customElements.get(TAG).getStubConfig(hassOf(S())).entity === 'weather.home' && !throws(() => c.setConfig(Object.freeze({entity: 'weather.a'}))), 'stub; a frozen configuration');
done('test-card');
