import { strict as assert } from "node:assert";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { parse } from "acorn";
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
  const url = await listen(t, demoAssistant((...call) => commands.push(call)));
  const base = await listen(t, createPlayerServer(createMusic({ url, token: demoToken, ...options })));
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
  const relative = [...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map((match) => match[1]);
  assert.ok(relative.includes("./player.js"));
  for (const asset of relative) {
    assert.equal(new URL(asset, "https://ha.example/api/hassio_ingress/id/").pathname,
      `/api/hassio_ingress/id/${asset.slice(2)}`);
    assert.equal((await get(asset.slice(1))).status, 200);
  }
  const script = await (await get("/player.js")).text();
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
  assert.deepEqual(commands.at(-1), ["players/cmd/play_pause", { player_id: "kitchen" }]);
  assert.equal((await post({ ...kitchen, action: "volume", volume: 65 })).status, 200);
  assert.equal((await (await get("/api/state")).json()).volume, 65);
  assert.equal(commands.filter(([name]) => /^players\/cmd\//.test(name)).length, 2);
});

test("enforces read-only mode without calling upstream for writes", async (t) => {
  const { commands, post, get } = await setup(t, { readOnly: true });
  assert.equal((await (await get("/api/state")).json()).readOnly, true);
  const count = commands.length;
  const denied = await post({ player: "kitchen", action: "next" });
  assert.equal(denied.status, 403);
  assert.deepEqual(await denied.json(), { error: "readOnly" });
  assert.equal(commands.length, count);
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
  const version = manifest.match(/^version: "([^"]+)"$/m)[1];
  const pkg = JSON.parse(await read("../package.json"));
  const lock = JSON.parse(await read("../package-lock.json"));
  assert.equal(pkg.version, version);
  assert.equal(lock.version, version);
  assert.equal(lock.packages[""].version, version);
  assert.equal((await read("../../CHANGELOG.md")).match(/^## (.+)$/m)[1], version);
});
