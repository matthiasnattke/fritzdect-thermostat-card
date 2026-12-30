<p align="center">
  <img src="https://raw.githubusercontent.com/matthiasnattke/fritzdect-thermostat-card/main/images/icon.png" alt="" width="96" height="96">
</p>

# FRITZ!DECT Thermostat Card

<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=fritzdect-thermostat-card&category=plugin"><img src="https://img.shields.io/badge/Home%20Assistant-Marketplace-41BDF5?style=for-the-badge&logo=homeassistant&logoColor=white" alt="Home Assistant Marketplace"></a>
  <a href="https://github.com/matthiasnattke/fritzdect-thermostat-card/releases/latest"><img src="https://img.shields.io/github/v/release/matthiasnattke/fritzdect-thermostat-card?style=for-the-badge&label=Release" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/matthiasnattke/fritzdect-thermostat-card?style=for-the-badge" alt="License"></a>
  <a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a-coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>
</p>

A radiator thermostat as a big dial – made for **AVM FRITZ!DECT** thermostats (301, 302, Comet DECT), and usable with any `climate` entity.

![Preview](images/preview.png)

- Room temperature in the middle, target as an arc; the arc pulses while heating.
- **−/+** buttons (0.5 °C steps, debounced), **Comfort / Eco / Off** presets with their temperatures.
- Chips for **window open**, **summer mode**, **holiday mode** and **low battery**.
- **Next scheduled change** (“From 18:00: Eco 17.0°”).
- **24-hour chart** of room and target temperature.
- Several thermostats in one room via `members`.
- Texts in **all languages of Home Assistant**, following the user's language.

## Installation

### 1. Home Assistant Marketplace (recommended)

1. Click the button below, or open **Settings > Marketplace** and search for **FRITZ!DECT Thermostat Card**.
2. Click **Download** and confirm.
3. Reload the browser (in the app: pull down to refresh).
4. Edit a dashboard → **Add card** → search for **FRITZ!DECT Thermostat Card**. It starts with an example config.

<a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=fritzdect-thermostat-card&category=plugin"><img src="https://my.home-assistant.io/badges/marketplace_repository.svg" alt="Open your Home Assistant instance and open this repository in the Marketplace."></a>

> [!TIP]
> Updates then appear under **Settings > Updates**, next to the Home Assistant updates.

### 2. Manual installation

1. Download [`fritzdect-thermostat-card.js`](https://github.com/matthiasnattke/fritzdect-thermostat-card/raw/main/fritzdect-thermostat-card.js) and, for languages other than English and German, [`fritzdect-thermostat-card-lang.js`](https://github.com/matthiasnattke/fritzdect-thermostat-card/raw/main/fritzdect-thermostat-card-lang.js).
2. Copy both to the same folder, `<config>/www/`. Only the first one is added as a resource.
3. **Settings > Dashboards** → ⋮ → **Resources** → add `/local/fritzdect-thermostat-card.js` as *JavaScript module*.
4. Reload the browser.

## Options

All common options can be set in the **visual editor**. From Home Assistant 2026.6 on, the card is also **suggested** when you add a card *by entity* and pick a thermostat of the FRITZ!SmartHome integration.

| Option | Description |
|---|---|
| `entity` | Climate entity (required) |
| `title` | Card title (default: friendly name) |
| `members` | Further climate entities in the same room (temperature, window, battery listed below) |
| `room_temp` | Own temperature sensor in the room: shown as a line of its own in the history and below the dial |
| `battery_low` | Battery warning threshold in % (default 15, `-1` = no warning) |
| `prefix` | Entity-ID prefix of the extra sensors (default: object ID of `entity`) |
| `sensors` | Explicit sensors if your IDs differ: `battery`, `eco`, `comfort`, `next_time`, `next_temp`, `next_preset`, `window`, `summer`, `holiday` |

The card finds the extra FRITZ!SmartHome sensors automatically in German and English installations (e.g. `sensor.<name>_battery` / `sensor.<name>_batterie`, `binary_sensor.<name>_open_window_detected` / `…_offenes_fenster_erkannt`).

```yaml
type: custom:fritzdect-thermostat-card
entity: climate.living_room
```

```yaml
type: custom:fritzdect-thermostat-card
entity: climate.office
sensors:
  window: binary_sensor.office_window
```

The history shows the last 24 hours or 7 days: room sensor, thermostats, target temperature and, shaded, the times in which it was heating. Enlarge it with ⤢ or by tapping it, then tap or drag on the curve to read values.

```yaml
type: custom:fritzdect-thermostat-card
entity: climate.living_room
members: [climate.living_room_window, climate.living_room_door]
room_temp: sensor.living_room_temperature
```

## Deutsch

FRITZ!DECT-Heizkörperregler als Drehknopf: Raum- und Zieltemperatur, Komfort/Eco/Aus, Fenster offen, Sommer- und Urlaubsmodus, Batterie, nächste Zeitplan-Änderung und Verlauf über 24 Stunden oder 7 Tage, auf Wunsch mit eigenem Raumsensor (`room_temp`). Funktioniert mit deutschen und englischen Entitätsnamen.

## Accessibility and languages

- Everything that can be tapped also works with the keyboard (Tab, Enter, Space) and shows a visible focus.
- Drawings and fields have names for screen readers.
- Animations stop when the system asks for reduced motion.
- Text contrast is checked in the light and dark default theme (WCAG AA).
- Temperatures use the unit and the step size of the thermostat; numbers and times follow your Home Assistant profile.
- Texts are available in all 65 languages and variants Home Assistant offers. English and German are maintained by the author; the others were translated by an AI (Claude) and still need a native speaker's eye. **Something sounds odd? [Improving a translation](TRANSLATING.md) takes two minutes and no programming.**

## ☕ Support this project

I build these cards in my free time. If one of them makes your dashboard nicer, you are welcome to buy me a coffee – completely voluntary, and thank you!

<a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>

## License

MIT – see [LICENSE](LICENSE).
