# Architecture

- `src/core/`: shared OSC transport, connection lifecycle, live write queue, capture/recall and bandscene persistence. Uses injected socket, interface and storage ports.
- `src/domain/`: protocol schema/conversions, channel and workspace model, Monitoring profiles and stereo mapping. This code does not open sockets.
- `src/components/`, `src/App.tsx`: React console and editors.
- `desktop/`: Electron main/preload, Node UDP and atomic local files. The renderer is sandboxed with context isolation and no Node integration. IPC is limited to the main app frame.
- `src/mobile/`: Capacitor adapter, storage/library and `MobileSession`. A session combines native activity events with document visibility, discards pending writes on pause, and reconnects only a previously opened connection.
- `android/`: small Java plugin. UDP sockets bind to the Wi-Fi network, including networks without internet. Native pause closes sockets; resume notifies the shared session coordinator.
- `tests/`: domain and real loopback UDP tests, plus a local mock mixer. No mixer is required for the backend suite.

Connection, scene and profile state are separate. A profile controls the app's available UI/actions, not XR18 authentication. A bandscene is local working context, not a mixer firmware snapshot slot. A reconnect always reads the hardware; loading a scene is an explicit separate operation.
