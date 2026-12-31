<div align="center">

<img src="imagens/banner.png" width="100%" alt="Wakedrim: the alarm clock that adapts to you" />

[![version](https://img.shields.io/github/v/release/ramosbiro/wakedrim?label=version&color=D9601A)](https://github.com/ramosbiro/wakedrim/releases/latest) ![Android](https://img.shields.io/badge/Android-8.0%2B-3DDC84?logo=android&logoColor=white) ![Kotlin](https://img.shields.io/badge/Kotlin-Compose-7F52FF?logo=kotlin&logoColor=white) ![Languages](https://img.shields.io/badge/Languages-52-4FB3F2)

### [⬇️ Download for Android](https://github.com/ramosbiro/wakedrim/releases/latest)
**[Website](https://ramosbiro.github.io/wakedrim/?lang=en)** · [Português](./README.md) · [Version history](./CHANGELOG.md) · [Send a suggestion](https://github.com/ramosbiro/wakedrim/issues/new)

</div>

If you rely on many alarms, you know the pain: new phone, everything gone. Wakedrim was built to fix that, and to be a beautiful, flexible alarm clock you can trust.

<div align="center">

<img src="imagens/inicio.png" width="24%" alt="Home screen with next alarm and groups" /> <img src="imagens/editar.png" width="24%" alt="Editing an alarm" /> <img src="imagens/tocando.png" width="24%" alt="Alarm ringing at 6 AM" /> <img src="imagens/claro.png" width="24%" alt="Light theme" />

</div>

## Why Wakedrim
| | |
|---|---|
| ☁️ **Your alarms move with you** | Android backup saves everything to your Google account and restores it on your new phone, groups and repeats included, already set to ring. You can also save a copy to a file. |
| 🗂️ **One-tap groups** | Drag one alarm onto another. On vacation? Turn off the whole "Work" group. Turn it back on and only the ones you were using return. |
| ⏰ **Built to ring** | With the screen locked, with the volume low, and even if the phone restarts overnight, before you enter your PIN. |
| 🎨 **Make it yours** | Light, dark or system theme, ready-made combinations, a background image and any color. |
| 🔄 **Always up to date** | It checks, downloads and installs new versions by itself. |

## Features
- Type the time (0730) or spin the wheel; drag across days to select them
- Specific dates, names, duplicate, skip next, swipe to delete with undo
- Deleted alarms and groups stay 30 days in the **trash**, ready to restore; pick a color per alarm, per group or for all
- **World clock, stopwatch and timer**: drag the bar to see what time it will be in each city; several named timers at once, ringing like an alarm; laps, and a stopwatch that survives a restart
- **Weather forecast on the alarm screen**: the real sky when it rings, with the temperature and the hours ahead
- Pop-up or full screen; drag the sun to the red ball and hold to stop, sideways to snooze; volume buttons snooze
- Heads-up before ringing; speaks the time and alarm name when stopped
- 26 original sounds, device ringtones or your own music
- "Will it ring?" check with a 10-second test alarm
- Home screen widget to turn a group on or off
- **Five more widgets**: next alarm with countdown, digital, vertical digital, analog and world clock, each with its own transparency and color. <br><img src="imagens/widgets.png" width="420" alt="Widgets on the home screen and in the gallery" />
- **Wear OS watch app** (beta): vibrates on your wrist, and Snooze or Stop works on both devices. <br><img src="imagens/relogio.png" width="150" alt="Alarm ringing on the watch" />

<div align="center"><img src="imagens/cidades.png" width="30%" alt="World clock" /> <img src="imagens/cronometro.png" width="30%" alt="Stopwatch with laps" /> <img src="imagens/programado.png" width="30%" alt="Programmed stopwatch" /> <img src="imagens/timer.png" width="30%" alt="Three timers" /></div>

<div align="center"><img src="imagens/grupo.png" width="24%" alt="Alarm group" /> <img src="imagens/quando-tocar.png" width="24%" alt="Ringing options" /> <img src="imagens/vai-tocar.png" width="24%" alt="Will it ring check" /> <img src="imagens/cores.png" width="24%" alt="Color picker" /></div>

## Privacy
No ads, no sign-up, no data collection. The app only goes online to check GitHub for a new version and, if you pick an area, to fetch the weather forecast. Only the approximate area is sent, nothing that identifies you. Forecast by [MET Norway](https://www.met.no/) (CC BY 4.0).

## Technology
- **Stack:** Kotlin Multiplatform, Compose Multiplatform, kotlinx-datetime, AlarmManager, Wear OS Data Layer and a weather service on Cloudflare Workers.
- **Architecture:** rules and screens live in a shared module. Every change goes through a single write path, which saves, reschedules the alarms and updates the widgets.
- **Reliability:** each alarm has its own schedule in the system, and the data can be read before the first unlock.
- **Quality:** 44 automated tests of the rules, including daylight saving time, run on every release. Sounds are synthesized by code for the app.

Architecture, decisions, numbers and limits: **[TECHNOLOGY.md](./TECHNOLOGY.md)**.

## Support
This project is made by one person, in free time, and it is free, with no ads and no accounts. If it was useful to you, your support, of any amount, helps the work to go on. **[Support](https://ramosbiro.github.io/apoio/?lang=en)** (Pix, for Brazilian banks). A star or a report also helps.

---
<div align="center">

Made by [Leandro Ramos](https://github.com/ramosbiro) · [LinkedIn](https://www.linkedin.com/in/ramosbiro)

© 2026 Leandro Ramos. All rights reserved. The app's source code is not hosted here.

</div>
