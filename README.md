# MolenMix

An independent Behringer XR18 controller for **Windows** and **Android**, focused on a clear console view and personal Monitoring mixes. The interface is currently in Dutch.

**Early alpha:** MolenMix is usable for the implemented controls, but is not yet a complete replacement for X AIR Edit or Mixing Station. It is not affiliated with or certified by Behringer.

## Download

Get the Windows installer, portable executable or Android test APK from [GitHub Releases](https://github.com/GJTH41/MolenMix/releases).

- **Windows:** run Setup, or run the Portable executable without installing. Builds are unsigned.
- **Android:** copy the APK to your phone, open it in your file manager, and allow installation from that source if prompted. Choose Update when replacing an existing MolenMix installation. The APK is development-signed; release signing and store distribution are not implemented yet.

## Features

- Full console view, protected built-in layers, custom channel order and visible-channel selections.
- Shared mixer channel/bus names and all 16 hardware colour codes, including inverted colours.
- Faders with a linear dB display, numeric entry and desktop double-click to 0 dB.
- Input/Preamp gain with a channel-strip shortcut, slider, numeric entry, fine step buttons and source meter. The control follows the actual analog/USB input routing.
- EQ, gate, compressor, bus GEQ, sends, mute and local volume/mute groups.
- Native stereo links for supported fixed channel/bus pairs.
- Monitoring profiles for Aux 1–6, plus a general **Volledige mixer** profile. Stereo Monitoring pairs are configurable independently of native mixer links.
- One source fader can set both selected Monitoring sends to the same dB value without changing their bus master volumes.
- Scenes with a name/logo, an automatically saved working state and a separately saved restore point; channel/block presets and copy/paste through the library.
- Android: select a channel before changing it; narrow strips; automatic resynchronization when returning from screen lock or another app.

## Connect to a mixer

1. Connect the XR18 and your computer/phone to the same local network. Ethernet from the mixer to a router is supported; a phone can use Wi-Fi. Internet access is not required.
2. Open **Verbinding**, select the connection mode, and enter the mixer address or discover it. XR18 accesspoint mode includes instructions; the app does not configure the mixer's SSID/password.
3. Connecting always reads **mixer → app** and stores a complete local backup before enabling writes. It never pushes simulator values or automatically recalls a scene.
4. Choose **Verbinden en live gereedmaken** with the live checkbox enabled to control the mixer after synchronization. Alternatively, start read-only and enable live control later.

Hardware labels take precedence over local labels. Unnamed buses show `Aux 1`, `Aux 2`, etc. Offline profile choices can show the last received bus names; these are updated on the next connection. New installations use a neutral Aux 1/2 stereo Monitoring example. Existing installations retain their saved channel selections and left/right wiring during migration.

### Returning to Android

**Automatisch verbinden na ontgrendelen** is enabled by default and can be changed in the connection menu. An explicitly opened session reconnects when the app returns to the foreground. The app first obtains a new complete mixer snapshot and backup. A previously live session can resume control only after this succeeds for the same identified mixer. Read-only sessions stay read-only. Manual Disconnect or Stop live cancels the corresponding resume intent.

No old fader commands are replayed. A normal network outage still invalidates live control. Android may suspend networking while asleep; MolenMix restores the session on return rather than promising a permanent background connection. Cold startup starts offline; the app does not persist live authorization across process death.

### Working with scenes

Open the scene badge at the top. Create a band scene from the current connected mixer and optionally upload a logo. Changes are automatically saved to a **working state**. **Opgeslagen versie bijwerken** deliberately replaces the saved restore point. Loading either version is an explicit app → mixer action with a change preview, backup and confirmation.

If the mixer differs from the stored working state after reconnecting, the app keeps the previous working state and asks which to use. It never silently overwrites the mixer. Export/import transfers both versions, logo and workspace; files are not automatically shared across devices. Storage is bounded to 2 MB per file and 128 MB per library; nothing is automatically deleted.

### Setting input gain

Click **GAIN** on a channel strip, or select a channel and open **Input / Preamp**. Use the slider, enter a dB value (comma or decimal point), or use the +/− buttons. Analog inputs 1–16 support −12 to +60 dB in 0.5 dB steps. The analog Aux 17/18 input has separate left/right gain controls from −12 to +20 dB. An active USB source shows USB trim from −18 to +18 dB in 0.25 dB steps. The panel also shows the source meter, 48V status and, on input channels, polarity and lowcut controls.

Gain affects the source used by Main and every Monitoring mix, including other channels routed to the same physical input. Native links can couple preamps according to the XR18 link configuration. On Android, gain is available in **Volledige mixer**; personal Monitoring profiles cannot change shared input gain. Select the channel before editing it. Read-only mode displays values without enabling edits.

The app verifies the current source/link settings before sending a gain change and reads the result back. Gain controls do not toggle 48V or change routing. Complete scenes and connection backups include physical preamp gain; a channel-only preset contains channel processing and USB trim, but does not include physical headamp gain.

## Build from source

Prerequisites: Node.js 24+, pnpm 11.25.0, Windows for desktop packaging. Android additionally needs JDK 21, Android SDK platform 36/build-tools 36.0.0, and a configured `ANDROID_HOME` or local `android/local.properties`. The current Android project targets API 37 and compiles against API 36.

```sh
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
pnpm run build
```

Dependency install scripts are disabled in this repository. Before launching Electron from source, explicitly install its runtime:

```sh
node node_modules/electron/install.js
pnpm start
```

Build Windows Setup and Portable executables:

```sh
pnpm run package
```

Build the Android test APK on Windows:

```sh
pnpm run build
pnpm exec cap sync android
android\gradlew.bat -p android assembleDebug :app:lintDebug
```

Outputs: `release/` for Windows; `android/app/build/outputs/apk/debug/app-debug.apk` for Android. Never move `@capacitor/android` to production dependencies: it can pull generated Android build files into a Windows installer. A mandatory packaging check rejects unpacked dependencies and unexpected Android build paths.

## Tests and contributions

See [testing](docs/TESTING.md), [architecture](docs/ARCHITECTURE.md), [audio/control behaviour](docs/SAFETY.md), and [changelog](CHANGELOG.md). Pull requests and reproducible issues are welcome. Use the local mock for automated write tests; do not point them at a live mixer. Do not attach private mixer backups, device IDs or credentials to public issues.

Still to implement: complete routing/USB editors, named parameters for all FX algorithms, complete DCA/mute-group editing, solo/PFL/AFL, RTA, broader hardware validation and long rehearsal tests. Only XR18 is currently accepted by the connection validator.

## License and acknowledgements

MolenMix source is available under the [MIT License](LICENSE). Third-party components retain their own licenses; see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md). XR18 protocol metadata was adapted from [xair-scene-manager](https://github.com/stblassitude/xair-scene-manager). X AIR Edit and Mixing Station were workflow references; their proprietary source or binaries are not included.
