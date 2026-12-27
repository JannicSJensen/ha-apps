# Jukebox

A touch-friendly Music Assistant jukebox for older iPads, built on the same
approach as [Dasher Apple](../dasher-apple): a small Node server and a
framework-free Safari UI using ES5 and XHR. The compatibility target is
Safari on iOS 12.5.8. Music plays on a selected **Music Assistant speaker**,
not on the iPad itself.

The Now playing screen uses a red turntable with a grooved vinyl record and
tonearm. Album artwork appears on the record label, with a colorful fallback
when no artwork is available. The record spins only while playing and the
screen is visible; reduced-motion preferences disable spinning.
Use **Player layout** to keep this **Record** layout or select **Music & speakers**.
The choice is saved on each device; Record remains the default.

**Music & speakers** keeps the player visible beside the library in landscape.
It includes recommendation shortcuts, search, artwork grids for playlists,
albums, artists, tracks and radio, and a **Speakers** tab. Tap a cover to play
or **Queue** to add it. In portrait on narrow screens, the library appears below
the player. **Party** remains available in both layouts.

Use **Play on** beside the room selector to open speaker controls without
leaving the music. Speaker cards have independent volume sliders; **+** joins
a compatible speaker to the selected room and **−** removes a joined speaker.
Music Assistant determines grouping compatibility; unsupported grouping and
fixed group members cannot be changed here. When another room is playing,
**Move the music here** transfers its queue and playback position to the
selected room, replacing that room's queue and clearing the source queue.
Read-only mode disables all volume, grouping and transfer commands.

### Design themes

Use the **Theme** dropdown in the header to choose **Default**, **New Year 2027**
(midnight blue, champagne gold and fireworks), **Christmas** (pine green,
berry red and warm gold), or **Spring** (light cream, sage green and pastel
flowers). Themes apply throughout Jukebox: both player layouts, Library and
Explore, speaker controls, the Play on dialog, and every Party layout.

The selection is saved on each device, independently of player and library
layouts. Changes take effect immediately without restarting or interrupting
playback, including in read-only mode. **Default** restores the original
design. Artwork and Party QR codes retain their original colors; seasonal
decorations are static and do not add animations or external assets.

## Install and configure

1. Add the [Home Assistant Apps repository](../README.md) to the app store.
   Install **Jukebox**.
2. In Music Assistant, create a long-lived access token under **Settings >
   Profile**. The token's user needs access to the library, players and queues;
   playback also requires player and queue control permissions.
3. In the app's **Configuration** tab, set `music_assistant_url` to the server's
   reachable base URL, for example `http://192.168.1.10:8095`. Use a direct
   Music Assistant URL reachable **from the app**, not its Home Assistant
   ingress link. Set `music_assistant_token` to the token and start or restart
   the app. The server uses the [Music Assistant HTTP API](https://www.music-assistant.io/api/);
   the first release targets the 2.11 API and artwork format.
4. Select **Open Web UI** in Home Assistant, then choose your speaker on the
   Now playing screen. Open **Library** to browse or search. **Play** plays the selection now;
   **Queue** adds it to the queue. **Up next** shows the next 30 items.
   In Library, choose **List** or **Grid** for the browsing, search and queue
   views. The choice is saved on the device.

The main controls include previous, play/pause, next, shuffle and repeat.
Repeat cycles through **off → all → one → off**. Shuffle and repeat follow
the selected speaker's active Music Assistant queue and are disabled for
dynamic queues. **Stop** remains available beside the speaker selector.
Use the top navigation to switch between **Now playing**, **Library** and **Party**.
The volume slider and minus/plus buttons control the selected speaker.

**Library → Explore** shows Music Assistant's enabled recommendation rows,
featured picks and library genres. Tap a cover to play or use **Queue** to add
it. Rows and genres depend on the configured providers and library; unsupported
media types are omitted. Explore is available in read-only mode for browsing.

The app is **ingress-only by default**. If your iPad cannot load the Home
Assistant frontend, optionally enable the `8110/tcp` host mapping under
**Configuration > Network** and open `http://<home-assistant-ip>:8110/` in
Safari. For a kiosk shortcut, use Safari's **Add to Home Screen**.

### Party view

Enable the [Music Assistant Party plugin](https://www.music-assistant.io/plugins/party/)
and its **Enable Guest Access via QR Code** option, then open **Party** in
Jukebox. The view follows the player or queue configured in the plugin
(including Auto mode), not the speaker selected elsewhere in this app. It
shows the current track, upcoming songs and the plugin's guest invitation.
The QR is generated locally and refreshed periodically; the Music Assistant
token and invitation are not sent to any QR-code service. The Party plugin
determines the link's address and expiry, so guests need network access to
that address. Its access token must have provider, player and queue read
permissions.

Use **Party layout** to choose **Classic** (the original view), **Queue**
(a large join code beside recent, current and upcoming tracks), or **Lyrics**
(a small join code, prominent lyrics and a compact track preview). The
selection is saved in the browser for that device. Lyrics follow playback
when Music Assistant provides timestamps; otherwise the view shows plain
lyrics when available. If neither is available, the track and join code
remain visible.

**Anyone who can scan the QR code can join your party.** Guest requests are
governed by the Party plugin's settings, not this app's `read_only` option.
Opening the view may create a guest join code in Music Assistant, including
in read-only mode; disabling guest access in Music Assistant revokes it.

**Direct access has no login or TLS.** Only enable it on a trusted LAN;
do not forward the port to the internet. Anyone who can open that address can
see the connected account's library and control its available speakers.
Set `read_only: true` to disable playback commands server-side as well as in
the UI. The token is stored in app options and never sent to the browser.
Use a dedicated Music Assistant user with access limited to the speakers
you want to expose. Changes to options require an app restart.

## Development

With Node.js 20 or newer:

```sh
cd ipad-player/app
npm ci
npm test
npm run dev
```

The demo uses local sample data and is available at `http://127.0.0.1:8110/`;
override the port with `PORT` when needed. To run against a real server, export
`MUSIC_ASSISTANT_URL` and `MUSIC_ASSISTANT_TOKEN`, then run `npm start`.
You can set `HOST=127.0.0.1` to bind a standalone instance to localhost only.
