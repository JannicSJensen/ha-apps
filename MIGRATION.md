# Migrating existing Home Assistant installations

The new repository is:

```text
https://github.com/JannicSJensen/ha-apps
```

## What changes

Home Assistant identifies a custom app using a repository-derived prefix plus
its configured slug. Moving to a different repository therefore creates a
different installed app, even though the app's own slug is unchanged.
Adding the new repository does not move options, configuration or private data.
A normal restore of the old app's backup restores its old identity, not the new
one. Do not edit Supervisor's internal metadata to try to change that identity.

The original GitHub repositories are archived, not deleted. Existing
installations can keep running, but their old repositories receive no further
updates. Keep the original repositories registered until migration is complete.

| Old repository | App | Unchanged app slug | New version |
| --- | --- | --- | --- |
| `ha-dasher-addon` | Dasher | `dasher` | 0.54.1 |
| `ha-dasher-apple` | Dasher Apple | `dasher_apple` | 0.2.1 |
| `ha-clock-radio` | Clock Radio | `clock_radio` | 0.31.1 |
| `ha-hub75-app` | HUB75 Album Artwork | `hub75_album_art` | 0.10.1 |

`ha-dashboard` is a standalone web project, not an installed Supervisor app.
There is no Supervisor installation to migrate for that project.

## Safe switch-over

1. Create and download a Home Assistant backup that includes the old app and
   its data. Keep the backup emergency kit if encryption is enabled. Also copy
   the old app's **Configuration > Edit in YAML** options to a safe location;
   they can contain passwords and tokens and must not be published.
2. Add the new repository and install the matching app, but leave it stopped.
   Identify the old and new full app IDs from their Home Assistant app-page
   URLs. Verify which repository each belongs to; do not infer IDs from names.
3. Disable **Start on boot** and **Watchdog** for the old app, then stop it.
   Keep it installed for rollback. Do not run both copies against the same
   devices during migration.
4. Paste the old options into the new app's Configuration tab and save them.
   Copy its Network settings separately, resolving host-port conflicts before
   starting any app. Enable the desired sidebar, boot and watchdog settings
   on the new app separately.
5. Transfer the old app's public configuration and private data as described
   below. Options alone do not preserve everything.
6. Start the new app. Check logs, dashboards, saved settings and device
   controls. For Clock Radio, check existing alarms without recreating or
   enabling schedules; test at a safe time. For HUB75, check the WLED output.
7. Update sidebar/ingress bookmarks and any URLs containing the old full app
   ID. A direct tablet URL can stay unchanged if the same host port is reused.
   Browser-local preferences and offline snapshots may not follow a changed
   ingress URL; revisit settings on each tablet.
8. Keep the stopped original until the new app has been verified and backed
   up. Only then uninstall the old app and remove its old repository.
   Uninstallation deletes the old app's stored data.

For rollback, stop the new app before starting the old one, restore its boot
and watchdog settings, and return clients to the old URLs. Do not let both
copies write to shared Home Assistant resources.

## Configuration and private data

Dasher, Dasher Apple and Clock Radio use an app-specific public configuration
folder mounted at `/config` inside their containers. In Samba or a suitably
configured file/SSH app, this is usually exposed under `addon_configs` or
`app_configs`, with a folder named after each full app ID.

With both copies stopped, copy **the entire contents**, including hidden files
and subdirectories, from the old public configuration folder into the new
folder. This preserves `dashboard.yaml`, mappings, assets and other saved
configuration. Do not copy the shared Home Assistant configuration directory
over an app's configuration folder.

The private `/data` folder is separate and is not normally accessible through
File Editor or Samba. Dasher-derived apps can keep persistent state there, so
copying only `dashboard.yaml` is not a complete migration.

### Complete transfer with host access

This requires a Home Assistant OS **host** shell (not an ordinary SSH app's
container shell), or equivalent host access on your installation. Make a backup
first. Locate Supervisor's real data root and the old/new app directories:
older systems use `addons/data` and `addon_configs`; newer systems may use
`apps/data` and `app_configs`. On HA OS the Supervisor data root is commonly
`/mnt/data/supervisor`. Confirm the actual paths on your system before copying.

The following is a template, not a command with ready-to-use paths. Replace all
four placeholders with confirmed existing directories. Both apps must be
stopped, and the target directories must belong to the new app:

```sh
cp -a /OLD/PUBLIC_CONFIG/. /NEW/PUBLIC_CONFIG/
cp -a /OLD/PRIVATE_DATA/. /NEW/PRIVATE_DATA/
```

Copying private data includes `options.json`; the old and new versions in this
migration have the same option schema. Copy/save Configuration through HA as
well, so Supervisor's saved options agree with that file. Do not copy container
images, `apps.json`/`addons.json`, or other Supervisor metadata. Do not delete
the old directories.

### Without host access

You can copy Configuration options through the HA UI and public configuration
files through Samba or a suitable file app. That covers HUB75's options and
the dashboards' public configuration, but **does not transfer private data**.
Keep the old installation and backup if you need its private state; arrange
host access for a complete transfer rather than assuming an ordinary backup
restore will map it to the new app.

HUB75 has no public app-config mount and stores no durable user state beyond
its options; generated artwork and video caches are recreated. Do not run both
copies at once: they would compete for the WLED display and audio-sync port.

Clock Radio's HA alarm packages, helpers and automations live in the shared
Home Assistant configuration, not the app's private folder. Leave those
resources in place. Its Kiosk Satellite alarms are stored on the kiosk.
Moving the app does not migrate, disable or cancel either kind of alarm.

## Source history

| Original repository | Imported default-branch commit | Current location |
| --- | --- | --- |
| `ha-dasher-addon` | `9ad0c74c885dace26f4e3f393a2e821439f25997` | `dasher/`, `docs/dasher/` |
| `ha-dasher-apple` | `e6dcabcb80b83f80c7ccc28099dafa1a9cfd2749` | `dasher-apple/`, `docs/dasher-apple/` |
| `ha-clock-radio` | `ede97bb174daa08386ea6290957c95a02a1699cb` | `clock-radio/`, `docs/clock-radio/`, `examples/` |
| `ha-hub75-app` | `5a0bde53fe9c48fea4127e86c773da74d7d22507` | `hub75/`, `docs/hub75/`, `tests/` |
| `ha-dashboard` | `5187c9927e815ef82844bf31c09ddf4e1aa476f8` | `ha-dashboard/` |

Original commits are preserved as merge ancestors, not rewritten into the
new directory paths. Use the original commit IDs to inspect pre-migration
trees. The app runtimes, schemas and configured slugs are unchanged; migration
releases update packaging URLs and documentation only.

## References

- [Supervisor custom repository identity](https://github.com/home-assistant/supervisor/blob/main/supervisor/store/repository.py)
- [Supervisor app configuration and private data paths](https://github.com/home-assistant/supervisor/blob/main/supervisor/apps/app.py)
- [Example of migrating apps between repositories](https://github.com/Poeschl-HomeAssistant-Addons/repository/blob/main/docs/migrate_from_Poeschl_repository.md)
