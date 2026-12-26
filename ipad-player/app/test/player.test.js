import { strict as assert } from "node:assert";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { parse } from "acorn";
import jsQR from "jsqr";
import { PNG } from "pngjs";
import { demoArt, demoAssistant, demoToken } from "../dev/fixture.js";
import { createMusic } from "../src/music.js";
import { createPlayerServer } from "../src/server.js";

async function listen(t, server) {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  return `http://127.0.0.1:${server.address().port}`;
}

async function setup(t, options = {}) {
  const commands = [];
  const { party, ...musicOptions } = options;
  const url = await listen(t, demoAssistant((...call) => commands.push(call), party));
  const base = await listen(t, createPlayerServer(createMusic({ url, token: demoToken, ...musicOptions })));
  return {
    commands, base,
    get: (path) => fetch(base + path),
    post: (data, headers = {}) => fetch(`${base}/api/action`, {
      method: "POST", body: JSON.stringify(data), headers: { "Content-Type": "application/json", ...headers },
    }),
  };
}

test("serves an ingress-relative UI whose active script parses as ES5", async (t) => {
  const { get } = await setup(t);
  const html = await (await get("/")).text();
  assert.match(html, /<title>Jukebox<\/title>/);
  assert.match(html, /<h1>Jukebox<\/h1>/);
  const relative = [...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map((match) => match[1]);
  assert.ok(relative.includes("./player.js"));
  for (const asset of relative) {
    assert.equal(new URL(asset, "https://ha.example/api/hassio_ingress/id/").pathname,
      `/api/hassio_ingress/id/${asset.slice(2)}`);
    assert.equal((await get(asset.slice(1))).status, 200);
  }
  const script = await (await get("/player.js")).text();
  const vinyl = await get("/vinyl.svg");
  assert.equal(vinyl.status, 200);
  assert.equal(vinyl.headers.get("content-type"), "image/svg+xml");
  parse(script, { ecmaVersion: 5 });
  assert.match(script, /"\.\/api\/"/);
  assert.equal((await get("/src/index.js")).status, 404);
  assert.doesNotMatch(script + html, new RegExp(demoToken));
});

test("selects visible speakers, polls playback and reads the active queue", async (t) => {
  const { commands, get } = await setup(t);
  const state = await (await get("/api/state")).json();
  assert.deepEqual(state.players.map(({ id }) => id), ["kitchen", "living-room"]);
  assert.equal(state.player, "kitchen");
  assert.equal(state.state, "paused");
  assert.equal(state.current.title, "After Hours");
  assert.equal(state.current.subtitle, "The Night Signals · Night Sessions");
  assert.equal(state.elapsed, 42);
  assert.equal(state.volume, 35);
  const upcoming = await (await get("/api/queue?player=kitchen")).json();
  assert.deepEqual(upcoming.items.map(({ title }) => title), ["City Lights", "Moonrise"]);
  assert.deepEqual(commands.at(-1), ["player_queues/items", { queue_id: "queue-kitchen", limit: 30, offset: 1 }]);
  assert.equal((await (await get("/api/state?player=living-room")).json()).player, "living-room");
  assert.equal((await get("/api/queue?player=private")).status, 409);
});

test("pages the library, searches, and serves only Music Assistant proxy artwork", async (t) => {
  const { commands, get } = await setup(t);
  const first = await (await get("/api/library?tab=albums")).json();
  assert.equal(first.items.length, 24);
  assert.equal(first.next, 24);
  assert.equal(first.items[0].art, demoArt);
  assert.doesNotMatch(JSON.stringify(first), /example\.invalid/);
  const second = await (await get(`/api/library?tab=albums&offset=${first.next}`)).json();
  assert.equal(second.items.length, 1);
  assert.equal(second.next, null);
  const search = await (await get("/api/search?q=Midnight")).json();
  assert.deepEqual(search.items.map(({ type, title }) => [type, title]), [["radio", "Midnight FM"]]);
  assert.equal((await get("/api/library?tab=bad")).status, 400);
  assert.equal((await get("/api/library?tab=tracks&offset=-1")).status, 400);
  const count = commands.length;
  assert.deepEqual(await (await get("/api/search?q=x")).json(), { items: [] });
  assert.equal(commands.length, count);
  const cover = await get(`/api/art/${demoArt}`);
  assert.equal(cover.status, 200);
  assert.equal(cover.headers.get("content-type"), "image/png");
  assert.equal((await get("/api/art/https:%2F%2Fexample.invalid")).status, 404);
});

test("artist browsing registers playable items and speaker cards expose only selectable players", async (t) => {
  const { get, post, commands } = await setup(t);
  const artists = await (await get("/api/library?tab=artists")).json();
  assert.equal(artists.items[0].type, "artist");
  assert.deepEqual(commands.at(-1), ["music/artists/library_items", { limit: 24, offset: 0 }]);
  assert.equal((await post({ player: "kitchen", action: "play", uri: artists.items[0].uri })).status, 200);
  assert.equal(commands.at(-1)[1].media, artists.items[0].uri);
  const speakers = await (await get("/api/speakers?player=living-room")).json();
  assert.deepEqual(speakers.players.map(({ id }) => id), ["kitchen", "living-room"]);
  assert.equal(speakers.players[0].volume, 35);
  assert.equal(speakers.players[0].canGroup, true);
  assert.equal(speakers.players[0].canTransfer, true);
  assert.equal((await get("/api/speakers?player=private")).status, 409);
});

test("speaker grouping, independent volume and transfer use validated Music Assistant targets", async (t) => {
  const { get, post, commands } = await setup(t);
  assert.equal((await post({ player: "kitchen", action: "group", target: "living-room" })).status, 200);
  assert.deepEqual(commands.at(-1), ["players/cmd/group", { player_id: "living-room", target_player: "kitchen" }]);
  let cards = await (await get("/api/speakers?player=kitchen")).json();
  assert.equal(cards.players[1].grouped, true);
  assert.equal(cards.players[1].canUngroup, true);
  assert.equal(cards.players[1].canTransfer, false);
  assert.equal((await post({ player: "kitchen", action: "transfer", target: "living-room" })).status, 409);
  assert.equal((await post({ player: "kitchen", action: "ungroup", target: "living-room" })).status, 200);
  assert.deepEqual(commands.at(-1), ["players/cmd/ungroup", { player_id: "living-room" }]);
  assert.equal((await post({ player: "living-room", action: "volume", volume: 62 })).status, 200);
  assert.equal((await (await get("/api/state?player=kitchen")).json()).volume, 35);
  assert.equal((await (await get("/api/state?player=living-room")).json()).volume, 62);
  await post({ player: "kitchen", action: "resume" });
  assert.equal((await post({ player: "kitchen", action: "transfer", target: "living-room",
    source_queue_id: "forged", target_queue_id: "forged" })).status, 200);
  assert.deepEqual(commands.at(-1), ["player_queues/transfer", {
    source_queue_id: "queue-kitchen", target_queue_id: "queue-living-room",
  }]);
  const source = await (await get("/api/state?player=kitchen")).json();
  const target = await (await get("/api/state?player=living-room")).json();
  assert.equal(source.state, "idle");
  assert.equal(source.current, null);
  assert.equal(target.state, "playing");
  assert.equal(target.current.title, "After Hours");
  assert.equal(target.elapsed, 42);
  cards = await (await get("/api/speakers?player=kitchen")).json();
  assert.equal(cards.players[1].canTransfer, true);
  const writeCount = commands.filter(([name]) => /transfer|cmd\/(group|ungroup)/.test(name)).length;
  for (const [player, target] of [["kitchen", "private"], ["kitchen", "offline"], ["kitchen", "kitchen"], ["kitchen", "missing"]]) {
    assert.notEqual((await post({ player, target, action: "group" })).status, 200);
  }
  assert.equal((await post({ player: "kitchen", target: "living-room", action: "transfer" })).status, 409);
  assert.equal(commands.filter(([name]) => /transfer|cmd\/(group|ungroup)/.test(name)).length, writeCount);
});

test("speaker actions respect read-only and grouping capabilities, including static members", async (t) => {
  const readOnly = await setup(t, { readOnly: true });
  for (const action of ["group", "ungroup", "transfer", "volume"]) {
    assert.equal((await readOnly.post({ player: "kitchen", target: "living-room", action, volume: 40 })).status, 403);
  }
  assert.equal(readOnly.commands.length, 0);
  assert.equal((await (await readOnly.get("/api/speakers?player=kitchen")).json()).readOnly, true);
  const leader = { player_id: "leader", name: "Leader", available: true, can_group_with: [], static_group_members: ["member"] };
  const member = { player_id: "member", name: "Member", available: true };
  const writes = [];
  const music = createMusic({ url: "http://music.example", token: demoToken, async fetchImpl(url, options) {
    const { command, args } = JSON.parse(options.body);
    if (command === "players/all") return Response.json([leader, member]);
    if (command === "player_queues/get_active_queue") return Response.json(null);
    writes.push([command, args]);
    return Response.json(null);
  } });
  await assert.rejects(music.act({ player: "leader", target: "member", action: "group" }), /groupingUnavailable/);
  member.synced_to = "leader";
  await assert.rejects(music.act({ player: "leader", target: "member", action: "ungroup" }), /groupingUnavailable/);
  assert.equal(writes.length, 0);
});

test("queue transfer preserves a paused source, queue modes and upcoming tracks", async (t) => {
  const { post, get } = await setup(t);
  await post({ player: "kitchen", action: "shuffle" });
  await post({ player: "kitchen", action: "repeat" });
  assert.equal((await post({ player: "kitchen", target: "living-room", action: "transfer" })).status, 200);
  const state = await (await get("/api/state?player=living-room")).json();
  assert.equal(state.state, "paused");
  assert.equal(state.current.title, "After Hours");
  assert.equal(state.elapsed, 42);
  assert.equal(state.shuffle, true);
  assert.equal(state.repeat, "all");
  const queue = await (await get("/api/queue?player=living-room")).json();
  assert.deepEqual(queue.items.map(({ title }) => title), ["City Lights", "Moonrise"]);
});

test("Explore loads enabled Music Assistant recommendations, paginates playable rows and browses genres", async (t) => {
  const { get, post, commands } = await setup(t);
  const response = await get("/api/explore");
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  const explore = await response.json();
  assert.deepEqual(explore.sections.map(({ title }) => title), [
    "Recently played", "Playlists Made for You", "Recently added albums",
  ]);
  assert.deepEqual(explore.genres.map(({ title }) => title), ["Pop", "Rock"]);
  const id = explore.sections[2].id;
  const first = await (await get(`/api/explore/section?id=${id}`)).json();
  assert.equal(first.items.length, 24);
  assert.equal(first.next, 24);
  assert.ok(commands.some(([name, args]) => name === "music/recommendations/items" &&
    args.provider === "recommendations" && args.item_id === "recently_added_albums"));
  const second = await (await get(`/api/explore/section?id=${id}&offset=24`)).json();
  assert.equal(second.items.length, 1);
  assert.equal(second.next, null);
  const uri = first.items[0].uri;
  assert.equal((await post({ player: "kitchen", action: "play", uri })).status, 200);
  assert.deepEqual(commands.at(-1), ["player_queues/play_media", { queue_id: "queue-kitchen", media: uri, option: "play" }]);
  const genre = await (await get("/api/explore/genre?id=1")).json();
  assert.deepEqual(genre.sections.map(({ title }) => title), ["Albums", "Tracks"]);
  assert.equal(genre.sections[0].items[0].title, "Night Sessions");
  assert.equal((await post({ player: "kitchen", action: "add", uri: genre.sections[1].items[0].uri })).status, 200);
  assert.equal(commands.at(-1)[1].option, "add");
  const before = commands.length;
  assert.equal((await get("/api/explore/section?id=forged")).status, 400);
  assert.equal((await get("/api/explore/genre?id=999")).status, 400);
  assert.equal((await get(`/api/explore/section?id=${id}&offset=-1`)).status, 400);
  assert.equal(commands.length, before);
});

test("Explore remains usable when one data source fails and playback stays read-only", async (t) => {
  const { get, post } = await setup(t, { readOnly: true, async fetchImpl(url, options) {
    const body = JSON.parse(options.body);
    if (body.command === "music/genres/library_items") return new Response(null, { status: 500 });
    if (body.command === "music/recommendations") return Response.json([
      { provider: "recommendations", item_id: "recently_played", name: "Recent", enabled_by_default: true },
    ]);
    if (body.command === "music/recommendations/items") return Response.json([
      { media_type: "track", uri: "library://track/1", name: "Track" },
      { media_type: "track", uri: "https://unsafe.example/track/1", name: "Unsafe" },
      { media_type: "podcast", uri: "library://podcast/1", name: "Unsupported" },
    ]);
    throw new Error("Unexpected upstream call");
  } });
  const explore = await (await get("/api/explore")).json();
  assert.equal(explore.partial, true);
  assert.deepEqual(explore.genres, []);
  const section = await (await get(`/api/explore/section?id=${explore.sections[0].id}`)).json();
  assert.deepEqual(section.items.map(({ title }) => title), ["Track"]);
  assert.equal((await post({ player: "kitchen", action: "play", uri: section.items[0].uri })).status, 403);
});

test("loads radio pages from Music Assistant's radios API and plays or queues returned stations", async (t) => {
  const { commands, get, post } = await setup(t);
  const firstResponse = await get("/api/library?tab=radio");
  assert.equal(firstResponse.status, 200);
  const first = await firstResponse.json();
  assert.equal(first.items.length, 24);
  assert.equal(first.next, 24);
  assert.deepEqual(commands.at(-1), ["music/radios/library_items", { limit: 24, offset: 0 }]);
  const uri = first.items[0].uri;
  assert.equal(uri, "radio_browser://radio/example-station");
  const second = await (await get("/api/library?tab=radio&offset=24")).json();
  assert.equal(second.items.length, 1);
  assert.equal(second.next, null);
  assert.deepEqual(commands.at(-1), ["music/radios/library_items", { limit: 24, offset: 24 }]);
  assert.equal((await post({ player: "kitchen", action: "play", uri: "radio_browser://radio/unknown" })).status, 400);
  for (const [action, option] of [["play", "play"], ["add", "add"]]) {
    assert.equal((await post({ player: "kitchen", action, uri })).status, 200);
    assert.deepEqual(commands.at(-1), ["player_queues/play_media", { queue_id: "queue-kitchen", media: uri, option }]);
  }
  const state = await (await get("/api/state?player=kitchen")).json();
  assert.equal(state.state, "playing");
  assert.equal(state.current.title, "Midnight FM");
});

test("only sends allow-listed playback actions with validated targets and media", async (t) => {
  const { commands, post, get } = await setup(t);
  const kitchen = { player: "kitchen" };
  assert.equal((await post({ ...kitchen, action: "play", uri: "library://album/1" })).status, 400);
  assert.equal((await post({ player: "private", action: "next" })).status, 409);
  assert.equal((await post({ ...kitchen, action: "volume", volume: 101 })).status, 400);
  assert.equal((await post({ ...kitchen, action: "next" }, { "Content-Type": "text/plain" })).status, 415);
  assert.equal((await post({ ...kitchen, action: "next" }, { "Sec-Fetch-Site": "cross-site" })).status, 415);
  assert.equal((await post({ ...kitchen, action: "next", extra: "x".repeat(4096) })).status, 413);
  const { items } = await (await get("/api/library?tab=tracks")).json();
  const uri = items[1].uri;
  assert.equal((await post({ ...kitchen, action: "play", uri, queue_id: "override" })).status, 200);
  assert.deepEqual(commands.at(-1), ["player_queues/play_media", { queue_id: "queue-kitchen", media: uri, option: "play" }]);
  assert.equal((await post({ ...kitchen, action: "add", uri })).status, 200);
  assert.deepEqual(commands.at(-1), ["player_queues/play_media", { queue_id: "queue-kitchen", media: uri, option: "add" }]);
  assert.equal((await post({ ...kitchen, action: "play_pause" })).status, 200);
  assert.deepEqual(commands.at(-1), ["players/cmd/pause", { player_id: "kitchen" }]);
  assert.equal((await post({ ...kitchen, action: "volume", volume: 65 })).status, 200);
  assert.equal((await (await get("/api/state")).json()).volume, 65);
  assert.equal(commands.filter(([name]) => /^players\/cmd\//.test(name)).length, 2);
});

test("resume, pause, stop, previous and next drive the selected speaker's queue", async (t) => {
  const { commands, post, get } = await setup(t);
  for (const [action, command, state, title] of [
    ["resume", "play", "playing", "After Hours"],
    ["next", "next", "playing", "City Lights"],
    ["previous", "previous", "playing", "After Hours"],
    ["pause", "pause", "paused", "After Hours"],
    ["resume", "play", "playing", "After Hours"],
    ["stop", "stop", "idle", "After Hours"],
  ]) {
    assert.equal((await post({ player: "kitchen", action })).status, 200);
    assert.deepEqual(commands.at(-1), [`players/cmd/${command}`, { player_id: "kitchen" }]);
    const value = await (await get("/api/state?player=kitchen")).json();
    assert.equal(value.state, state);
    assert.equal(value.current.title, title);
  }
  assert.equal((await (await get("/api/state?player=living-room")).json()).state, "idle");
});

test("uses the group owner's playing state when the queue is stale, with same-track artwork fallback", async () => {
  const commands = [];
  const queue = { state: "idle", current_item: { name: "Track", queue_item_id: "item" } };
  const owner = { player_id: "group", name: "Group", available: true, playback_state: "playing",
    elapsed_time: 12, current_media: { title: "Track", queue_item_id: "item",
      image_url: `http://stream-host/imageproxy/${demoArt}?size=256` } };
  const music = createMusic({ url: "http://music.example", token: demoToken, async fetchImpl(url, options) {
    const { command } = JSON.parse(options.body);
    commands.push(command);
    if (command === "players/all") return Response.json([
      { player_id: "speaker", name: "Speaker", available: true, active_group: "group", playback_state: "idle" }, owner,
    ]);
    if (command === "player_queues/get_active_queue") return Response.json(queue);
    return Response.json(null);
  } });
  const value = await music.state("speaker");
  assert.equal(value.state, "playing");
  assert.equal(value.elapsed, 12);
  assert.equal(value.current.art, demoArt);
  await music.act({ player: "speaker", action: "play_pause" });
  assert.equal(commands.at(-1), "players/cmd/pause");
  owner.current_media.queue_item_id = "different";
  assert.equal((await music.state("speaker")).current.art, null);
});

test("shuffle toggles and repeat cycles the selected active queue without accepting a queue override", async (t) => {
  const { commands, post, get } = await setup(t);
  for (const [action, args, field, value] of [
    ["shuffle", { shuffle_enabled: true }, "shuffle", true],
    ["shuffle", { shuffle_enabled: false }, "shuffle", false],
    ["repeat", { repeat_mode: "all" }, "repeat", "all"],
    ["repeat", { repeat_mode: "one" }, "repeat", "one"],
    ["repeat", { repeat_mode: "off" }, "repeat", "off"],
  ]) {
    assert.equal((await post({ player: "kitchen", action, queue_id: "queue-living-room" })).status, 200);
    assert.deepEqual(commands.at(-1), [`player_queues/${action}`, { queue_id: "queue-kitchen", ...args }]);
    assert.equal((await (await get("/api/state?player=kitchen")).json())[field], value);
  }
  const other = await (await get("/api/state?player=living-room")).json();
  assert.equal(other.shuffle, false);
  assert.equal(other.repeat, "off");
});

test("queue modes reject missing, unsupported and dynamic queues without writing upstream", async () => {
  const writes = [];
  let queue;
  const music = createMusic({ url: "http://music.example", token: demoToken, async fetchImpl(url, options) {
    const { command, args } = JSON.parse(options.body);
    if (command === "players/all") return Response.json([{ player_id: "speaker", name: "Speaker", available: true }]);
    if (command === "player_queues/get_active_queue") return Response.json(queue);
    writes.push([command, args]);
    return Response.json(null);
  } });
  for (const unsupported of [null, { queue_id: "group" }, {
    queue_id: "group", shuffle_enabled: true, repeat_mode: "off", is_dynamic: true,
  }]) {
    queue = unsupported;
    for (const action of ["shuffle", "repeat"]) {
      await assert.rejects(music.act({ player: "speaker", action }),
        (error) => error.message === (queue?.is_dynamic ? "queueLocked" : "invalid"));
    }
  }
  assert.deepEqual(writes, []);
  queue = { queue_id: "active-group", shuffle_enabled: true, repeat_mode: "one" };
  await music.act({ player: "speaker", action: "shuffle" });
  assert.deepEqual(writes.at(-1), ["player_queues/shuffle", { queue_id: "active-group", shuffle_enabled: false }]);
});

test("enforces read-only mode without calling upstream for writes", async (t) => {
  const { commands, post, get } = await setup(t, { readOnly: true });
  assert.equal((await (await get("/api/state")).json()).readOnly, true);
  const count = commands.length;
  for (const action of ["next", "shuffle", "repeat"]) {
    const denied = await post({ player: "kitchen", action });
    assert.equal(denied.status, 403);
    assert.deepEqual(await denied.json(), { error: "readOnly" });
  }
  assert.equal(commands.length, count);
});

test("Party follows the plugin queue and returns a scannable local QR, including in read-only mode", async (t) => {
  const partyOptions = { url: "https://music.example/?remote_id=abc&join=guest-code", target: "queue-kitchen" };
  const { commands, get } = await setup(t, { party: partyOptions, readOnly: true });
  const response = await get("/api/party");
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  const value = await response.json();
  assert.equal(value.name, "Demo Party");
  assert.equal(value.speaker, "Kitchen");
  assert.equal(value.current.title, "After Hours");
  assert.equal(value.state, "paused");
  assert.deepEqual(value.upcoming.map((item) => item.title), ["City Lights", "Moonrise"]);
  const image = PNG.sync.read(Buffer.from(value.qr.split(",")[1], "base64"));
  const decoded = jsQR(new Uint8ClampedArray(image.data), image.width, image.height);
  assert.equal(decoded.data, partyOptions.url);
  assert.ok(commands.some(([command, args]) => command === "player_queues/get" && args.queue_id === "queue-kitchen"));
  assert.ok(!JSON.stringify(value).includes(demoToken));
});

test("Party refreshes changed and disabled guest links and handles missing player", async (t) => {
  const options = { url: "http://music.local/?join=one", target: null };
  const { get } = await setup(t, { party: options });
  const first = await (await get("/api/party")).json();
  assert.equal(first.hasTarget, false);
  assert.equal(first.current, null);
  assert.deepEqual(first.upcoming, []);
  options.url = "http://music.local/?join=two";
  const second = await (await get("/api/party")).json();
  assert.notEqual(first.qr, second.qr);
  options.url = null;
  const disabled = await (await get("/api/party")).json();
  assert.equal(disabled.qr, null);
  options.missing = true;
  const unavailable = await get("/api/party");
  assert.equal(unavailable.status, 503);
  assert.deepEqual(await unavailable.json(), { error: "partyUnavailable" });
});

test("Party Queue shows the surrounding tracks from the configured queue and keeps the same QR", async (t) => {
  const { commands, get, post } = await setup(t, { party: { target: "queue-kitchen" } });
  const classic = await (await get("/api/party")).json();
  await post({ player: "kitchen", action: "next" });
  const queue = await (await get("/api/party?layout=queue")).json();
  assert.equal(queue.qr, classic.qr);
  assert.equal(queue.current.title, "City Lights");
  assert.deepEqual(queue.recent.map(({ title, art }) => [title, art]), [["After Hours", demoArt]]);
  assert.deepEqual(queue.upcoming.map(({ title }) => title), ["Moonrise"]);
  const count = commands.length;
  assert.equal((await get("/api/party?layout=unknown")).status, 400);
  assert.equal(commands.length, count);
});

test("Party Lyrics uses only the current track, caches lookups, and falls back without hiding the invitation", async (t) => {
  const { commands, get, post } = await setup(t);
  const load = async () => (await get("/api/party?layout=lyrics")).json();
  const first = await load();
  assert.deepEqual(first.lyrics.lines, [
    { at: 40.1, text: "City lights are fading" },
    { at: 44.1, text: "The last train rolls away" },
    { at: 48.1, text: "Morning finds the river" },
    { at: 85.1, text: "The last train rolls away" },
  ]);
  assert.deepEqual((await load()).lyrics, first.lyrics);
  assert.equal(commands.filter(([name]) => name === "metadata/get_track_lyrics").length, 1);
  await post({ player: "kitchen", action: "next" });
  const plain = await load();
  assert.deepEqual(plain.lyrics, { lines: [], text: "Windows glow across the square\nFootsteps echo on the stairs" });
  await post({ player: "kitchen", action: "next" });
  const missing = await load();
  assert.deepEqual(missing.lyrics, { lines: [], text: "" });
  assert.equal(missing.qr, first.qr);
  assert.equal(missing.current.title, "Moonrise");
});

test("Party rejects unsafe guest links and never exposes them as markup", async (t) => {
  const options = { url: "javascript:alert(1)" };
  const { get } = await setup(t, { party: options });
  const invalid = await get("/api/party");
  assert.equal(invalid.status, 502);
  assert.deepEqual(await invalid.json(), { error: "upstream" });
});

test("shows setup and token errors without exposing upstream details", async (t) => {
  const configured = await setup(t, { token: "bad" });
  const rejected = await configured.get("/api/state");
  assert.equal(rejected.status, 502);
  assert.deepEqual(await rejected.json(), { error: "permission" });
  const base = await listen(t, createPlayerServer(createMusic({})));
  const unconfigured = await fetch(`${base}/api/state`);
  assert.equal(unconfigured.status, 503);
  assert.deepEqual(await unconfigured.json(), { error: "setup" });
});

test("keeps initial release metadata in sync", async () => {
  const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
  const manifest = await read("../../config.yaml");
  assert.match(manifest, /^name: Jukebox$/m);
  assert.match(manifest, /^panel_title: Jukebox$/m);
  const version = manifest.match(/^version: "([^"]+)"$/m)[1];
  const pkg = JSON.parse(await read("../package.json"));
  const lock = JSON.parse(await read("../package-lock.json"));
  assert.equal(pkg.version, version);
  assert.equal(lock.version, version);
  assert.equal(lock.packages[""].version, version);
  assert.equal((await read("../../CHANGELOG.md")).match(/^## (.+)$/m)[1], version);
});
