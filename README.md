# Home Assistant Apps

[![CI](https://github.com/JannicSJensen/ha-apps/actions/workflows/ci.yaml/badge.svg)](https://github.com/JannicSJensen/ha-apps/actions/workflows/ci.yaml)
[![Add repository to Home Assistant](https://my.home-assistant.io/badges/supervisor_add_addon_repository.svg)](https://my.home-assistant.io/redirect/supervisor_add_addon_repository/?repository_url=https%3A%2F%2Fgithub.com%2FJannicSJensen%2Fha-apps)

One repository for independently installable Home Assistant apps. Add this URL
under **Settings > Apps > App store > Repositories**:

```text
https://github.com/JannicSJensen/ha-apps
```

Home Assistant OS or a Supervisor installation is required. Images are built
locally on amd64 or aarch64; no external image registry is needed.

| App | Purpose | Documentation |
| --- | --- | --- |
| [Dasher](dasher) | Card-based wall-tablet dashboard | [Guide](docs/dasher/README.md), [settings](dasher/DOCS.md) |
| [Dasher Apple](dasher-apple) | Apple-inspired dashboard targeting older iPads | [Guide](docs/dasher-apple/README.md), [settings](dasher-apple/DOCS.md) |
| [Clock Radio](clock-radio) | Bedside clock, music and alarms | [Guide](docs/clock-radio/README.md), [settings](clock-radio/DOCS.md) |
| [iPad Player](ipad-player) | Dedicated Music Assistant remote for older iPads | [Guide and settings](ipad-player/README.md) |
| [HUB75 Album Artwork](hub75) | Music Assistant artwork on a WLED matrix | [Guide](docs/hub75/README.md), [settings](hub75/DOCS.md) |

**Already installed from an older repository?** Adding this repository does
not migrate running apps. Follow [the migration guide](MIGRATION.md) before
uninstalling anything. Back up options, app configuration and private data.

Dasher uses host port 8099. Dasher Apple and Clock Radio both default to 8100;
assign different host ports or disable a host mapping for ingress-only access.
Direct dashboard ports have no login and must stay on a trusted LAN.
iPad Player is ingress-only by default; its optional direct port is 8110.

## Other project

[HA Dashboard](ha-dashboard) is the original standalone React/Vite/Spark web
project, imported with its history. It is not packaged as a Supervisor app and
will not appear in the app store. It is a source-only import with pre-existing
Spark build dependencies unavailable in the public package; see its README.
Its source retains the GitHub Spark template's MIT license.

## Development and releases

Run Node commands separately in `dasher/app`, `dasher-apple/app`,
`clock-radio/app` or `ipad-player/app`. Use `npm ci` and `npm test`; Clock Radio also has
`npm run check`. For HUB75, create a virtual environment at the repository root,
install `requirements-dev.txt` and run `python -m unittest discover -s tests -v`.
FFmpeg and Node.js are required for the real video-decoder tests.

Each app keeps its own version and changelog. For Node apps, run
`npm version <version> --no-git-tag-version` in the app directory, update the
matching `config.yaml`, and add a release heading in that app's `CHANGELOG.md`.
For HUB75, update `hub75/config.yaml` and `hub75/CHANGELOG.md`.
Commit the change and version together, then push to `main`.

CI runs tests, Home Assistant app linting for the Node apps, and container builds.
HUB75 validates its manifest in its
Python tests and builds both CPU architectures. App folders stay at the
repository root so Home Assistant can discover and build them independently.

## History and licenses

The five original default-branch histories are merged without rewriting
commits; original commit IDs remain ancestors of `main`. Original HUB75 tags
are retained under `ha-hub75-app/`. See [migration provenance](MIGRATION.md#source-history).

[MIT](LICENSE) covers Dasher and Clock Radio; HA Dashboard retains its
[original MIT notice](ha-dashboard/LICENSE). Bundled Apache-2.0 components,
font licenses and other attribution remain with their respective files.
