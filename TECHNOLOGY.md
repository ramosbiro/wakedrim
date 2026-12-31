# Wakedrim: technology

[Português](./TECNOLOGIA.md) · [Back to the README](./README.en.md)

Wakedrim is an alarm clock for Android phones, with a companion app for Wear OS watches. The hard part is not drawing a clock. It is ringing at the right minute on a system that suspends apps to save battery, restarts on its own overnight and keeps user data encrypted until the first unlock. The application is closed source, so this page describes the architecture and the decisions, without code excerpts.

## Stack

| Layer | Technology | Why it was chosen |
|---|---|---|
| Rules and screens | Kotlin Multiplatform, Compose Multiplatform, Material 3 | Scheduling rules and interface live in one module that does not import Android APIs |
| Dates and time zones | kotlinx-datetime | Computes the next ring by calendar date and time zone, including daylight saving time |
| Data | kotlinx-serialization (JSON) and atomic files | One readable document, easy to back up and to keep compatible across versions |
| Reactive state | kotlinx-coroutines (StateFlow) | Screens follow the data without manual refresh |
| Ringing | AlarmManager, foreground service, full-screen notification | These are the system's own mechanisms for alarm clocks |
| Widgets | AppWidget and RemoteViews | The system draws and advances the clocks, without keeping the app running |
| Watch | Wear OS and the Wearable Data Layer | State is stored and delivered when the connection returns |
| Weather | A small JavaScript service on Cloudflare Workers | Caches answers and keeps the phone from calling the data source directly |
| Tooling | Gradle, Python and Bash scripts | Generate translations, sounds and version history, and publish the release |

## Architecture

```mermaid
flowchart TD
    UI["Shared screens (Compose)"] --> Store["Single data store"]
    Rules["Shared rules: next ring, groups, trash"] --> Store
    Store --> Sched["Scheduler"]
    Sched --> AM["Android AlarmManager"]
    AM --> Ring["Ringing service"]
    Boot["Restart, time or time zone change"] --> Sched
    Ring --> Lock["Screen over the lock screen"]
    Ring --> Watch["Wear OS app"]
    Watch -->|"Snooze or Stop"| Ring
    Store --> Widgets["Home screen widgets"]
    Server["Weather service"] --> Lock
    MET["MET Norway"] --> Server
```

The shared module holds the data model, the pure functions that transform it and almost all screens. The Android module holds what depends on the system: scheduling, sound, notifications, widgets, backup and updates. The watch app is a separate and small module, with native views and no Compose.

Every change goes through a single write path. It saves the document, recalculates all schedules and redraws the widgets. No screen can therefore change an alarm and forget to reschedule it.

## Engineering decisions

### 1. One system schedule per alarm
- **Problem:** with a single schedule for "the next alarm", one failure silences all of them.
- **Solution:** each alarm has its own entry in AlarmManager, of the alarm clock type, which is exempt from battery saving. Snoozes, early notices and timers are handled separately.
- **Result:** a failure in one alarm does not affect the others, and the system shows the alarm icon in the status bar.

### 2. Ringing before the first unlock
- **Problem:** after a restart, ordinary app data stays encrypted until the person enters the PIN. An alarm clock that depends on it stays silent.
- **Solution:** alarms, preferences and the last forecast are kept in device-protected storage, and the ringing components are allowed to start before the unlock.
- **Result:** alarms are rescheduled as soon as the system starts. An alarm missed less than 20 minutes earlier rings right away. An older one becomes a missed alarm notice.

### 3. A sound that has a fallback
- **Problem:** the chosen music file may have been deleted, or the alarm volume may be at zero.
- **Solution:** the player tries the chosen sound, then a sound from the app and then the system ringtone. The service sets its own alarm volume and restores the previous one at the end.
- **Result:** a missing file does not turn into a silent alarm. During a phone call the volume drops to the minimum level.

### 4. The phone is in charge, the watch asks
- **Problem:** two devices ringing at the same time can disagree, and the connection between them can drop.
- **Solution:** the phone publishes a single state item: ringing or not, and the next alarm. The watch only displays it and sends two requests, Snooze and Stop. An old ringing state expires on the watch.
- **Result:** when the connection returns, the watch receives the current state and stops vibrating for an alarm that has already been stopped.

### 5. Backup that comes back ready to ring
- **Problem:** Android discards the whole backup of an app that exceeds its size limit, and restored data does not schedule alarms by itself.
- **Solution:** alarms always go first, and photos enter only up to a budget below the limit. When the restore finishes, the app schedules everything.
- **Result:** alarms return on a new phone without the need to open the app first.

### 6. Translations checked by a generator
- **Problem:** with 52 languages, a missing text or a lost placeholder is easy to overlook.
- **Solution:** each language is one text file. A script compares keys and placeholders with the original, stops on any difference and generates the app tables and the system texts. Dates, weekdays and units come from Android's own data.
- **Result:** no release leaves with an incomplete language. Arabic, Hebrew, Persian and Urdu use a right-to-left layout.

### 7. Widgets that do not consume the app
- **Problem:** updating a clock every minute from the app would cost battery and could lag.
- **Solution:** time and countdown use the system's clock components. The app redraws a widget only when an alarm, a size or a style changes. Style is stored per widget.
- **Result:** clocks advance on their own, and two widgets of the same type can have different looks.

## Numbers

Counted in the source code of version 0.15.0.

| Item | Value | What was counted |
|---|---|---|
| Automated tests | 44 | Test functions in the shared module |
| Languages | 52 | Translation files |
| Texts per language | 314 | Entries in each file, except the language name |
| Built-in sounds | 26 | Audio files synthesized by script |
| Widget types | 6 | Group, next alarm, digital, vertical, analog and world clock |
| Hand-written Kotlin | about 4,600 lines | All modules, without tests or generated files |
| Shared code | about 68% | Share of those lines in the common module |
| Phone installer | 3.9 MB | Size published for version 0.15.0 |

## Quality and release

- The 44 tests cover the next ring, daylight saving time, skipped alarms, groups, trash, timers, programmed stopwatch, language choice and reading data from older versions.
- One script runs the tests, builds the two installers, checks version and signature and prepares the release. A GitHub Actions workflow creates the release with the files.
- The tests run in the publishing script, not in a continuous integration service.
- The script downloads the published files and compares their SHA-256. Only then does it update the version file that phones consult.
- The app checks that file, downloads the installer, verifies size and SHA-256 and hands it to the Android installer, which also verifies the signature.
- From Android 12 on, the update can install without a question. It never starts while an alarm is ringing or less than 3 minutes before one.

## Privacy and security

There are no ads, accounts or analytics tools. Alarms stay on the device, in the Android backup and in the files the person exports.

| What uses the network | What is sent |
|---|---|
| Version check | A request to GitHub, without alarm data |
| Weather, only if an area is chosen | Coordinates rounded to two decimal places, about 1 km |
| City search and place name | The typed text or the location goes to the Android geocoding service of the device |
| Watch | The ringing state and the next alarm, through the Wear OS connection |

The weather service keeps answers by rounded area, without recording who asked. Platform logging is turned off.

| Main permission | Reason |
|---|---|
| Exact alarm | Ring at the set minute |
| Full-screen notification | Show the alarm over the lock screen |
| Start with the system | Reschedule after a restart |
| Foreground service | Keep sound and the programmed stopwatch running |
| Display over other apps | Open the full screen while the phone is in use, if the person chooses it |
| Approximate location | Optional, only to choose the forecast area |
| Install packages | Only in the version downloaded from the website, for its own update |

## Known limits

- The app is in beta. The watch app is also in beta and needs the phone.
- With the phone turned off, no app can ring. The alarm is handled when the phone starts.
- An app that was force stopped only rings again after it is opened. This is an Android rule.
- If the system denies exact alarms, the app uses an approximate schedule and the "Will it ring?" screen shows the problem.
- The shared module was prepared for iPhone, but today only the Android target is built.
- Alarms are not synchronized between two phones. The backup only restores them.

## License and credits

© 2026 Leandro Ramos. All rights reserved. The application source code is not public.

- Kotlin, Compose Multiplatform, kotlinx and AndroidX: Apache License 2.0.
- Google Play services (Wearable): used for the connection with the watch.
- Weather data: [MET Norway](https://www.met.no/), CC BY 4.0.
- Sounds and drawings: made for Wakedrim. The sounds are synthesized by code, without third-party recordings.
- Font of the website: Jost, [SIL Open Font License 1.1](docs/fontes).
