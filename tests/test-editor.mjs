// The visual editor: every option of the README, both languages, and nothing changes that you did not change
import {hassOf, ok, done, X} from './setup.mjs';
import {open, check, documented, same} from './editor-check.mjs';
const hass = hassOf({'weather.home': ['sunny', undefined, undefined, 'Home', {temperature: 3}], 'sensor.pm': [12, 'µg/m³', 'pm25', 'PM2.5'], 'sensor.warn': [1]});
const tag = 'weather-outlook-card', sections = [{type: 'now', title: 'Now', items: ['humidity', {item: 'pressure', name: 'Baro', icon: 'mdi:gauge'}, {entity: ['sensor.pm', 'sensor.pm2'], combine: 'min', limits: [1, 2]}, {entity: 'sensor.pm', limits: false}]},
  'daily', {type: 'hourly', hours: 6, title: false}, {type: 'daily', days: 3}, {type: 'warnings', entities: ['sensor.warn']}, {type: 'sensors', entities: ['sensor.pm', {entity: 'sensor.pm', name: 'P'}], graph_height: 40, hours_to_show: 12}, {type: 'sun', items: ['sunrise']}];
const config = {type: `custom:${tag}`, entity: 'weather.home', sections, popup: {title: 'Weather', sections: ['daily']}, sun: 'sun.sun', moon: 'sensor.moon', tap_action: {action: 'more-info'}};
const names = await check(ok, [{tag, config}, {tag, config: {type: config.type, entity: 'weather.home', popup: false, header: false}}], hass);
const all = [...documented(), 'items', 'hours', 'days', 'entities', 'graphs', 'graph_height', 'hours_to_show', 'title'].filter(n => !'now hourly daily warnings sensors'.split(' ').includes(n));
ok(!all.some(n => !names.has(n)), 'the editor has every option of the README', all.filter(n => !names.has(n)));

let e = await open(tag, config, hass);
ok(same(e.set('days', 5).sections.map((s, i) => (same(s, sections[i]) ? 0 : s)).filter(Boolean), [{type: 'daily', days: 5}]), 'one option of one section, nothing else');
e.close(); e = await open(tag, {type: config.type, entity: 'weather.home'}, hass);
ok(e.list('sections').length > 0 && e.out.length === 0, 'without sections the editor lists the ones the card shows by itself');
done('test-editor');
