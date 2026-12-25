# Weather Outlook Card

A weather card for Home Assistant dashboards: what it is like now, the hours and days ahead with frost clearly marked,
official warnings, and your own outdoor sensors. A click on **Forecast** opens a pop-up with the details.

<img src="images/card-dark.png" alt="The card: temperature and condition, eight values, five days with temperature bars and a line at 0 °C, three outdoor sensors with curves" width="460">

<img src="images/popup-dark.png" alt="The pop-up: a warning, the values now, twelve hours with the frosty ones marked, seven days, sun" width="600">

<details><summary>Light theme</summary>

<img src="images/card-light.png" alt="The card in a light theme" width="460">

<img src="images/popup-light.png" alt="The pop-up in a light theme" width="600">
</details>

<sub>The previews use made-up data.</sub>

- **Frost at a glance:** hours at or below freezing are tinted, days get a snowflake, and the temperature bars share one
  line at 0 °C (32 °F).
- **Official warnings** from [DWD Weather Warnings](https://www.home-assistant.io/integrations/dwd_weather_warnings/),
  [NINA](https://www.home-assistant.io/integrations/nina/) and
  [MeteoAlarm](https://www.home-assistant.io/integrations/meteoalarm/), found by themselves and shown only while there are
  any.
- **Pop-up built in:** a dialog on a computer, a sheet from below on a phone. Or open anything else instead.
- **Your own sensors:** outdoor temperatures with their curves, fine dust with its limits.
- Works with every weather integration that offers a forecast: hourly, daily, or by day and night. °C and °F.
- Follows your theme, units, number and time format. Visual editor for every option. English and German texts built in, other languages use
  English and Home Assistant's own words for weather and moon.
- One JavaScript file, no build step.

<!-- ha-marketplace:exclude-start -->
## Installation

[![Open your Home Assistant instance and open a repository in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Cataclysm&repository=weather-outlook-card&category=plugin)

### Marketplace (Home Assistant 2026.11 and later)

1. Click the button above, or go to **Settings** → **Marketplace** → **Add from link**, enter
   `Cataclysm/weather-outlook-card` and select **Add**.
2. Install **Weather Outlook Card**.
3. For the curves of your sensors, add and install `Cataclysm/spark-graph-card` the same way.
4. Reload the browser.

The Marketplace adds the dashboard resources for you. On older Home Assistant versions with HACS, add the repositories
under HACS → ⋮ → **Custom repositories** with type **Dashboard**.

### Manual

1. Copy `weather-outlook-card.js` to `/config/www/weather-outlook-card.js`.
2. Settings → Dashboards → ⋮ → **Resources** → add `/local/weather-outlook-card.js` as **JavaScript module**.
3. Reload the browser.
<!-- ha-marketplace:exclude-end -->

## Use

```yaml
type: custom:weather-outlook-card
entity: weather.home
```

This shows the present weather and five days; the pop-up shows everything. The card in the picture:

```yaml
type: custom:weather-outlook-card
entity: weather.home
sections:
  - type: now
    title: false
  - type: daily
    days: 5
  - type: sensors
    entities:
      - sensor.garden_temperature
      - entity: sensor.terrace_temperature
        name: Terrace
      - sensor.roof_temperature
```

| Option | Default | Description |
| --- | --- | --- |
| `entity` | required | The weather entity. |
| `sections` | `now` and `daily` with 5 days | What the card shows, in this order. See below. |
| `popup` | everything | `false` for none, or `title` and `sections` of the pop-up. |
| `tap_action` | the pop-up | Another [action](https://www.home-assistant.io/dashboards/actions/) for "Forecast"; `none` removes the text. |
| `header` | `true` | `false` hides temperature, condition and "Forecast". |
| `sun` | `sun.sun` | The sun entity. |
| `moon` | found by itself | The sensor of the [Moon](https://www.home-assistant.io/integrations/moon/) integration. |

### Sections

A section is its name, or a map with `type` and its options. `title` changes its label, `title: false` hides it.

| `type` | Options | Shows |
| --- | --- | --- |
| `now` | `items` | Values in two columns: the first half on the left, the second on the right. |
| `hourly` | `hours` (12, up to 48) | A strip of hours. |
| `daily` | `days` (7, up to 16) | A row per day: rain or snow, low, bar, high. |
| `warnings` | `entities` | Official warnings, only while there are any. |
| `sensors` | `entities`, `graphs` (`true`), `graph_height` (36), `hours_to_show` (24) | Your sensors with their curves. |
| `sun` | `items` | Sunrise and sunset. |

**Items** of `now`: `humidity`, `dew_point`, `apparent_temperature`, `pressure`, `cloud_coverage`, `visibility`,
`uv_index`, `wind`, `wind_gust`, `sunrise`, `sunset`, `daylight`, `moon`. Without `items`, the card leaves out what your
weather integration doesn't have; what you list always stays. An item can also be any entity:

```yaml
type: custom:weather-outlook-card
entity: weather.home
popup:
  sections:
    - warnings
    - type: now
      items:
        - humidity
        - wind
        - item: pressure
          name: Barometer
        - entity:                       # two stations nearby that measure the same
            - sensor.station_1_pm2_5
            - sensor.station_2_pm2_5
          combine: min
    - hourly
    - daily
```

| Item option | Default | Description |
| --- | --- | --- |
| `item` or `entity` | | One of the names above, or an entity or a list of entities. |
| `name`, `icon` | | |
| `combine` | `mean` | With several entities: `min`, `max` or `mean`. One that is unavailable doesn't count. |
| `limits` | for PM2.5 `[25, 50]`, for PM10 `[50, 100]` | Orange above the first value, red above the second. `false` for none. |

### Warnings

Without `entities` the card finds the entities of the three integrations by itself. NINA and MeteoAlarm also pass on the
warnings of the DWD; while DWD Weather Warnings is set up, those are left out, so that nothing appears twice. The names of
the warnings come from the services, in their language.

With `entities` you choose. Any `binary_sensor` works: while it is on, the card shows its `headline` or `event` attribute, or
its name, with `severity`, `onset` and `expires` if it has them.

### Curves

The curves come from [Spark Graph Card](https://github.com/Cataclysm/spark-graph-card). Without it the sensors show their
values only.

## In a box, with a pop-up of your own

Inside a `custom:dash-stack` of [Dash Pop-up](https://github.com/Cataclysm/dash-popup) (1.2.0 or later) the box shows the
header, so this card and others can share one frame. To put more cards into the pop-up, define it with `custom:dash-popup`
and send "Forecast" there:

```yaml
type: custom:weather-outlook-card
entity: weather.home
tap_action:
  action: navigate
  navigation_path: "#weather"
```

```yaml
type: custom:dash-popup
hash: "#weather"
name: Weather
icon: mdi:weather-partly-cloudy
cards:
  - type: custom:weather-outlook-card
    entity: weather.home
    header: false
    sections: [warnings, now, hourly, daily, sun]
  - type: map
    entities: [zone.home]
```

## Theme variables

| Variable | Default (dark / light) |
| --- | --- |
| `--weather-outlook-frost-color` | `#a0dcff` / `#0277bd` |
| `--weather-outlook-rain-color` | `#7fb8ff` / `#1976d2` |

## Development

```sh
npm install
npm test
```

The tests run the card in [jsdom](https://github.com/jsdom/jsdom) with a fake Home Assistant and a fixed date.

`tests/test-design.mjs` checks the design rules these cards share with the other Cataclysm cards: one type scale, colours from
the theme with a default, clickable things that light up under the pointer, nothing nudged into place by pixels.

## Licence

[MIT](LICENSE)
