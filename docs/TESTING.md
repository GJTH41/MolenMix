# Testing

Use Node.js 24+ and install the pinned development dependencies with pnpm. `pnpm test` uses real local UDP sockets and temporary files. It does not discover or connect to a real mixer.

```sh
pnpm run typecheck
pnpm test
pnpm run build
```

Desktop UI tests need Windows and a downloaded Electron runtime:

```sh
node node_modules/electron/install.js
node scripts/test-ui.mjs
node scripts/test-faders.mjs
node --experimental-strip-types scripts/test-live-ui.mjs
node --experimental-strip-types scripts/test-bands-ui.mjs
pnpm run test:gain
```

Set `MOLENMIX_EXE` to a built executable to test the packaged runtime. Each run uses its own `MOLENMIX_DATA_DIR`; tests do not replace the user's installation or preferences. Live UI tests bind the mock to an IPv4 address assigned to the test computer. Tests must never accept an arbitrary remote mixer address.

```sh
pnpm run test:mobile
```

The gain tests cover remapped analog sources, USB trim, Aux 17/18, hardware step grids, stale source/link gestures, numeric entry, readback and absence of phantom/routing/fader writes. Desktop layout checks cover 1060, 1540 and 2200 pixel windows.

The mobile test runs the app with a test-only Capacitor bridge backed by local UDP and in-memory files. It checks selection before editing, profile names, aux-name synchronization, fresh backup on return, no command replay and explicit disconnect. It also checks that personal profiles cannot edit shared gain and that Full mixer gain works after selecting the channel, at phone width. It does not use ADB or an attached phone. On Windows it uses installed Edge. The repository's test bridge exists only in the harness, not in the distributed app.

Screenshots and reports go to ignored `test-results/`. Private device checks, backups and local development investigations must stay out of public commits. To check a physical device, use a separately reviewed procedure and start read-only. Do not turn write tests into automatic hardware tests.

An optional GitHub Actions configuration is provided as ci-example.yml. A maintainer can place it in .github/workflows/ci.yml using credentials with workflow-write permission. Local tests and builds do not depend on Actions.
