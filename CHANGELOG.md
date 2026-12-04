# Changelog

## 0.7.0-alpha.1

- Channel-strip GAIN shortcut and Input/Preamp tab with a source-aware slider, numeric dB entry, fine step buttons and input meter.
- Analog mic/line gain follows the assigned physical input; USB sources use their own digital trim. Analog Aux 17/18 has separate left/right gain controls.
- Shared-source and native preamp-link indicators, read-only 48V status, and channel polarity/lowcut controls.
- Gain commands validate source/routing/link context before transmission, use the hardware step grid and read back the result. A changed source discards an unfinished numeric draft.
- Android Full mixer gain with select-before-edit; personal Monitoring profiles cannot change shared preamp gain.
- Local UDP, desktop and mobile-bridge regression checks for the new controls. No automated write tests connect to a physical mixer.

## 0.6.0-alpha.1

- General Full mixer profile, neutral simulator aux names and router instructions.
- Backward-compatible migration of earlier built-in names; saved L/R assignments and custom labels remain intact.
- Actual channel/bus labels are received from the mixer and propagated into mobile Monitoring choices.
- Android reconnects and reads a new complete snapshot/backup after screen unlock or returning to the app. Previous live control resumes only for the same mixer, after synchronization. Manual disconnect/stop cancels resume intent; old commands are discarded.
- Automatic foreground reconnect can be disabled in the connection menu.
- MIT-licensed public repository, local test dependencies and community build instructions.

## 0.5.0-alpha.1

- Direct native stereo toggles and equal absolute L/R source sends.
- Mobile select-before-edit and narrower strips.
- Bandscenes with logos, separate saved/working states and import/export.
- Group volume range −90 to +10 dB and actual aux names in Monitoring choices.

## Earlier alpha versions

- Windows console, configurable layers and groups, read-only synchronization and backups.
- Controlled live faders/processing, preset library, meters and shared hardware names/colours.
- First Android Monitoring implementation and Windows installer improvements.
