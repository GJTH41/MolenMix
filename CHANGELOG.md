# Changelog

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
