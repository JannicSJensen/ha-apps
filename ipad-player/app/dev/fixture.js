import { createServer } from "node:http";
import { readFileSync } from "node:fs";

export const demoToken = "demo-only";
export const demoArt = "a".repeat(64);
const image = readFileSync(new URL("./demo-cover.png", import.meta.url));

function item(type, number, name) {
  return {
    uri: `library://${type}/${number}`, media_type: type, name,
    artists: [{ name: "The Night Signals" }],
  };
}

export function demoAssistant(record = () => {}, party = {}) {
  const players = [
    { player_id: "kitchen", name: "Kitchen", available: true, volume_level: 35, supported_features: ["volume_set"], can_group_with: ["living-room"] },
    { player_id: "living-room", name: "Living Room", available: true, volume_level: 45, supported_features: ["volume_set"], can_group_with: ["kitchen"] },
    { player_id: "private", name: "Private player", available: true, private: true },
    { player_id: "offline", name: "Offline speaker", available: false },
  ];
  const catalog = {
    albums: Array.from({ length: 25 }, (_, index) => item("album", index + 1, index ? `Night Sessions ${index + 1}` : "Night Sessions")),
    playlists: [item("playlist", 1, "Evening Favorites")],
    artists: [item("artist", 1, "The Night Signals")],
    tracks: [item("track", 1, "After Hours"), item("track", 2, "City Lights"), item("track", 3, "Moonrise")],
    radio: Array.from({ length: 25 }, (_, index) =>
      item("radio", index + 1, index ? `Station ${index + 1}` : "Midnight FM")),
  };
  catalog.radio[0].uri = "radio_browser://radio/example-station";
  catalog.albums[0].metadata = { images: [{ path: "https://example.invalid/cover", proxy_id: demoArt }] };
  catalog.tracks[0].metadata = catalog.albums[0].metadata;
  for (const track of catalog.tracks) track.album = { name: "Night Sessions" };
  const queues = new Map([
    ["kitchen", { entries: [...catalog.tracks], index: 0, state: "paused", shuffle: false, repeat: "off" }],
    ["living-room", { entries: [], index: null, state: "idle", shuffle: false, repeat: "off" }],
  ]);
  const toQueueItem = (media) => media ? { name: media.name, media_item: media, duration: 198 } : null;
  const send = (res, status, data) => res.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(data));

  return createServer(async (req, res) => {
    if (req.headers.authorization !== `Bearer ${demoToken}`) return send(res, 401, { details: "Wrong demo token" });
    if (req.url === `/imageproxy/${demoArt}?size=512&fmt=jpeg`) {
      return res.writeHead(200, { "Content-Type": "image/png" }).end(image);
    }
    if (req.method !== "POST" || req.url !== "/api") return send(res, 404, {});
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const { command, args } = JSON.parse(Buffer.concat(chunks));
    record(command, args);
    const id = args.player_id ?? args.queue_id?.replace(/^queue-/, "");
    const selectedPlayer = players.find((player) => player.player_id === id);
    const owner = selectedPlayer?.synced_to ?? id;
    const selected = queues.get(owner);
    if (command.startsWith("party/") && party.missing) return send(res, 400, {});
    if (command === "party/url") return send(res, 200, party.url === undefined ? "http://music-assistant.local:8095/?join=demo-party" : party.url);
    if (command === "party/player") return send(res, 200, party.target === undefined ? "kitchen" : party.target);
    if (command === "party/config") return send(res, 200, { party_name: "Demo Party", qr_text: "Scan to join the party" });
    if (command === "music/recommendations") return send(res, 200, [
      { provider: "recommendations", item_id: "recently_played", name: "Recently played", translation_key: "recently_played", enabled_by_default: true },
      { provider: "sample-music", item_id: "made_for_you", name: "Playlists Made for You", enabled_by_default: true },
      { provider: "recommendations", item_id: "recently_added_albums", name: "Recently added albums", translation_key: "recently_added_albums", enabled_by_default: true },
      { provider: "recommendations", item_id: "disabled", name: "Disabled", enabled_by_default: false },
    ]);
    if (command === "music/recommendations/items") {
      if (args.provider === "recommendations" && args.item_id === "recently_played") {
        return send(res, 200, [catalog.tracks[0], catalog.radio[0], catalog.albums[0], catalog.playlists[0]]);
      }
      if (args.provider === "sample-music" && args.item_id === "made_for_you") return send(res, 200, catalog.playlists);
      if (args.provider === "recommendations" && args.item_id === "recently_added_albums") return send(res, 200, catalog.albums);
      return send(res, 404, {});
    }
    if (command === "music/genres/library_items") return send(res, 200, [
      { item_id: "1", name: "Pop" }, { item_id: "2", name: "Rock" },
    ]);
    if (command === "music/genres/overview" && args.item_id === "1") return send(res, 200, [
      { name: "Albums", translation_key: "albums", items: catalog.albums.slice(0, 3) },
      { name: "Tracks", translation_key: "tracks", items: catalog.tracks },
    ]);
    if (command === "music/genres/overview" && args.item_id === "2") return send(res, 200, []);
    if (command === "metadata/get_track_lyrics") {
      if (args.track.uri === "library://track/1") return send(res, 200, [null,
        "[offset:100]\n[00:40.00]City lights are fading\n[00:44.00][01:25.00]The last train rolls away\n[00:48.00]Morning finds the river"]);
      if (args.track.uri === "library://track/2") return send(res, 200, ["Windows glow across the square\nFootsteps echo on the stairs", null]);
      return send(res, 404, {});
    }
    if (command === "players/all") {
      for (const player of players) {
        const queue = queues.get(player.synced_to ?? player.player_id);
        player.playback_state = queue?.state ?? "idle";
        player.current_media = queue?.entries[queue.index] ? { title: queue.entries[queue.index].name } : null;
      }
      return send(res, 200, players);
    }
    if (command === "player_queues/get_active_queue" && args.player_id?.startsWith("queue-")) return send(res, 403, {});
    if ((command === "player_queues/get_active_queue" || command === "player_queues/get") && selected) {
      return send(res, 200, {
        queue_id: `queue-${owner}`, state: selected.state, items: selected.entries.length,
        display_name: players.find((player) => player.player_id === id)?.name,
        current_index: selected.index, current_item: toQueueItem(selected.entries[selected.index]), elapsed_time: 42,
        shuffle_enabled: selected.shuffle, repeat_mode: selected.repeat,
      });
    }
    if (command === "player_queues/items" && selected) {
      return send(res, 200, selected.entries.slice(args.offset, args.offset + args.limit).map(toQueueItem));
    }
    if (command === "player_queues/shuffle" && selected) {
      selected.shuffle = args.shuffle_enabled;
      return send(res, 200, null);
    }
    if (command === "player_queues/repeat" && selected) {
      selected.repeat = args.repeat_mode;
      return send(res, 200, null);
    }
    if (command === "player_queues/transfer") {
      const source = queues.get(args.source_queue_id.replace(/^queue-/, ""));
      const target = queues.get(args.target_queue_id.replace(/^queue-/, ""));
      if (!source || !target || source === target || !source.entries.length) return send(res, 400, {});
      Object.assign(target, source);
      Object.assign(source, { entries: [], index: null, state: "idle", shuffle: false, repeat: "off" });
      return send(res, 200, null);
    }
    if (command === "players/cmd/group" && selectedPlayer) {
      selectedPlayer.synced_to = args.target_player;
      return send(res, 200, null);
    }
    if (command === "players/cmd/ungroup" && selectedPlayer) {
      selectedPlayer.synced_to = null;
      return send(res, 200, null);
    }
    if (command === "player_queues/play_media" && selected) {
      const media = Object.values(catalog).flat().find((entry) => entry.uri === args.media);
      if (!media) return send(res, 404, {});
      if (args.option === "play") {
        selected.index = (selected.index ?? -1) + 1;
        selected.entries.splice(selected.index, 0, media);
        selected.state = "playing";
      } else {
        selected.entries.push(media);
      }
      return send(res, 200, null);
    }
    if (command.startsWith("players/cmd/") && selected) {
      if (command === "players/cmd/play_pause") selected.state = selected.state === "playing" ? "paused" : "playing";
      if (command === "players/cmd/play") selected.state = "playing";
      if (command === "players/cmd/pause") selected.state = "paused";
      if (command === "players/cmd/stop") selected.state = "idle";
      if (command === "players/cmd/previous") selected.index = Math.max(0, selected.index - 1);
      if (command === "players/cmd/next") selected.index = Math.min(selected.entries.length - 1, selected.index + 1);
      if (command === "players/cmd/volume_set") players.find((player) => player.player_id === id).volume_level = args.volume_level;
      return send(res, 200, null);
    }
    const tab = command.split("/")[1];
    const libraryTab = tab === "radios" ? "radio" : tab;
    if (command === `music/${tab}/library_items` && tab !== "radio" && catalog[libraryTab]) {
      return send(res, 200, catalog[libraryTab].slice(args.offset, args.offset + args.limit));
    }
    if (command === "music/search") {
      const query = args.search_query.toLowerCase();
      return send(res, 200, Object.fromEntries(Object.entries(catalog).map(([key, entries]) =>
        [key, entries.filter((entry) => entry.name.toLowerCase().includes(query)).slice(0, args.limit)])));
    }
    return send(res, 404, {});
  });
}
