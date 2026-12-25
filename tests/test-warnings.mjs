// weather-outlook-card: official warnings (DWD, NINA, MeteoAlarm)
import {hassOf, card, $, $$, text, ok, done, NOW} from './setup.mjs';
const TAG = 'weather-outlook-card', iso = h => new Date(NOW + h * 36e5).toISOString(), W = {'weather.home': ['sunny', undefined, undefined, 'Home', {temperature: 1, temperature_unit: '°C'}]};
const dwd = (...w) => [w.length ? Math.max(...w.map(x => x[1])) : 0, undefined, undefined, 'Level', Object.assign({warning_count: w.length}, ...w.map(([name, level, a, b], i) => ({[`warning_${i + 1}_name`]: name, [`warning_${i + 1}_level`]: level, [`warning_${i + 1}_start`]: iso(a), [`warning_${i + 1}_end`]: iso(b)})))];
const E = {'sensor.stufe': {platform: 'dwd_weather_warnings', translation_key: 'current_warning_level'}, 'sensor.vor': {platform: 'dwd_weather_warnings', translation_key: 'advance_warning_level'}};
for (const n of [1, 2]) { E[`binary_sensor.n_${n}`] = {platform: 'nina', translation_key: 'warning', device_id: 'd'}; for (const p of ['headline', 'sender', 'severity', 'expires']) E[`sensor.${p}_${n}`] = {platform: 'nina', translation_key: p, device_id: 'd'}; }
const nina = (n, head, sender, sev) => ({[`binary_sensor.n_${n}`]: ['on', undefined, 'safety', 'Warning'], [`sensor.headline_${n}`]: [head], [`sensor.sender_${n}`]: [sender], [`sensor.severity_${n}`]: [sev]});
const make = (S, o = {}) => card(TAG, {entity: 'weather.home', header: false, sections: ['warnings']}, hassOf({...W, ...S}, {entities: E, lang: 'de', ...o}));
const rows = c => $$(c, '.li').map(r => [r.className.replace('li', '').trim(), text(r.querySelector('.x')), text(r.querySelector('.v')), r.dataset.e].join('|'));

let c = make({'sensor.stufe': dwd()});
ok(!$(c, '.li') && c.hidden, 'without warnings the card is not there');
c = make({'sensor.stufe': dwd(['FROST', 1, -2, 1], ['FROST', 2, 1, 5], ['STURMBÖEN', 1, -9, -1]), 'sensor.vor': dwd(['ORKANBÖEN', 3, 30, 40])});
ok(!c.hidden && rows(c).join(', ') === 'bad|Frostmarkantes Wetter|bis 21:40|sensor.stufe, |OrkanböenVorabinformation|ab Do 22:40|sensor.vor', 'DWD: a renewed warning is one row, an expired one is gone, an advance one has no colour', rows(c));
c = make({'sensor.stufe': dwd(['GLÄTTE', 1, 2, 5])});
ok(rows(c)[0] === 'poor|GlätteWetterwarnung|ab 18:40|sensor.stufe', 'one that has not begun says from when', rows(c));
c = make({'sensor.stufe': dwd(), ...nina(1, 'Sirenentest', 'Landkreis', 'minor'), ...nina(2, 'Amtliche WARNUNG', 'Deutscher Wetterdienst', 'severe')});
ok(rows(c).join() === 'poor|SirenentestHinweis||sensor.headline_1', "NINA; the DWD's warnings in it are left out while its own sensors are there", rows(c));
c = make(nina(2, 'Amtliche WARNUNG', 'Deutscher Wetterdienst', 'severe'));
ok(rows(c).join() === 'bad|Amtliche WARNUNGGefahr||sensor.headline_2', 'without those sensors they are shown', rows(c));
const MA = {'binary_sensor.ma': {platform: 'meteoalarm'}}, ma = (level, sev, more = {}) => ({'binary_sensor.ma': ['on', undefined, 'safety', 'MeteoAlarm', {event: 'Wind warning', headline: 'Yellow wind', severity: sev, awareness_level: level, onset: iso(-1), expires: iso(4), ...more}]});
c = make(ma('2; yellow; Moderate', 'Moderate'), {entities: MA, lang: 'en'});
ok(rows(c).join() === 'poor|Wind warningWarning|until 8:40 PM|binary_sensor.ma', 'MeteoAlarm yellow', rows(c));
ok(rows(make(ma('4; red; Extreme', 'Extreme'), {entities: MA}))[0].startsWith('bad|'), 'MeteoAlarm red');
ok(make(ma('3; orange; Severe', 'Severe', {expires: iso(-1)}), {entities: MA}).hidden, 'an expired one is left out');
c = card(TAG, {entity: 'weather.home', header: false, sections: [{type: 'warnings', entities: ['binary_sensor.own']}]}, hassOf({...W, 'binary_sensor.own': ['on', undefined, 'safety', 'Flood gauge']}));
ok(rows(c).join() === 'bad|Flood gaugeWarning||binary_sensor.own', 'any other binary sensor by its name', rows(c));
c = card(TAG, {entity: 'weather.home', header: false, sections: [{type: 'warnings', entities: ['binary_sensor.own']}]}, hassOf({...W, 'binary_sensor.own': ['on', undefined, 'safety', '<img src=x>']}));
ok(!$(c, 'img'), 'texts are escaped');
done('test-warnings');
