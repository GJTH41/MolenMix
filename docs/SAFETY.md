# Audio and control behaviour

MolenMix is an alpha controller. Muting, changing level or linking real mixer channels can immediately affect audio. This document describes implemented boundaries, not a guarantee of harmless operation or manufacturer certification.

- Connection validates the model/firmware and completes a local mixer backup before enabling live writes. Simulator state is never sent on connect.
- Ordinary writes use an allowlist, bounded values and hardware step grids. Rapid edits coalesce by path. Values are read back; valid competing values from other controllers are accepted without corrective replay. Invalid or missing replies disable live control.
- Input gain uses a dedicated command that resolves the active analog/USB source. It checks the source, routing and native preamp-link configuration again before transmission and rejects stale queued gestures. Generic writes still cannot set gain or phantom power. Gain edits use hardware ranges/step grids and readback; they do not send routing, fader or 48V changes. These checks cannot make concurrent UDP edits atomic.
- Physical input gain is shared across its consumers and affects their audio immediately. Native linked preamps may also change together. Android personal Monitoring profiles cannot change shared gain; the Full mixer profile can. The 48V indicator in Input/Preamp is read-only.
- Firmware upload, factory reset and network configuration writes are not exposed.
- Stereo links use only fixed XR18 odd/even pairs. A direct toggle sends one link command; the hardware can copy settings according to its link configuration. The app rereads affected nodes, including sends.
- Android pause cancels writes and closes sockets. Automatic foreground recovery always reads a fresh complete mixer state and backup. Previous live authorization is limited to the same identified mixer and this app process. Manual disconnect, live stop or a changed profile cancels it. A network fault does not authorize replaying earlier moves.
- Recall is explicit, backed up and checked. It is not atomic: already confirmed changes can remain after an interruption. Protected gain/phantom/routing/algorithm settings are excluded unless selected deliberately.
- Scene autosave writes local files only. A different mixer state or a failed recall detaches autosave until a deliberate choice, preserving the previous working state.
- Personal Monitoring restrictions are app controls, not XR18 access control. Other mixer clients can still change shared settings.
- JSON files are checksum/schema validated and written atomically. Names, file paths and logo sizes are bounded. The app does not automatically delete backups to free space.

Automated write tests use a local mock. Physical listening, Wi-Fi roaming, long rehearsals, accesspoint behaviour and different firmware need practical validation before a 1.0 release. New foreground behaviour has automated Android-bridge tests; these do not substitute for a physical lock/unlock trial on every phone.
