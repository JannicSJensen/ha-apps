# Unified Home Assistant app repository

The installable apps are `dasher/`, `dasher-apple/`, `clock-radio/` and `hub75/`.
Keep them at the repository root. `ha-dashboard/` is a standalone web project,
not a Supervisor app. App code is independent; do not introduce shared runtime
dependencies simply because the projects now share a repository.

See `README.md` for commands and `MIGRATION.md` for installation identity,
storage and rollback constraints. Detailed guides and screenshots are under
`docs/<app>/`; Clock Radio's shared HA examples are under `examples/`.
Dasher Apple's specific compatibility rules are in `dasher-apple/AGENTS.md`.

For Node apps, run `npm ci` and `npm test` from `<app>/app`; Clock Radio also
requires `npm run check`. HUB75 uses `requirements-dev.txt` and the root
`tests/`, with FFmpeg and Node.js for decoder tests. Build containers from the
respective root app folders. CI is `.github/workflows/ci.yaml`.

For an app release, synchronize its `config.yaml` version and changelog;
Node apps must also synchronize `app/package.json` and both root package-lock
version fields using `npm version <version> --no-git-tag-version`.
Commit the feature and version together and push completed releases.

Never overwrite edited user dashboards, change configured slugs as part of
maintenance, or publish live credentials/configuration. Keep ingress URLs
relative and credentials server-side.
