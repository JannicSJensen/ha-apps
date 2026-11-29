import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import { test } from "node:test";
import { parseConfig } from "../src/config.js";
import { parseEntityMapOption } from "../src/mapping.js";
import { completeEntityOptions, completeMenuOptions, OptionsSync } from "../src/options-sync.js";
import { BUILTIN_MENU_ITEMS } from "../web/js/lib/menu.js";

const yaml = "pages:\n  - { id: home }\n  - { id: music }\n";
const pages = [{ id: "home" }, { id: "music" }];
const builtins = BUILTIN_MENU_ITEMS.map(({ id }) => id);
const current = (selectedPages = pages, ids = []) => ({ config: { pages: selectedPages }, mappingEntities: new Set(ids) });

async function settled(sync) {
  for (let i = 0; i < 100 && sync.running; i++) await setImmediate();
  assert.equal(sync.running, false, "synchronization did not finish");
}

test("adds every built-in and custom page without altering existing overrides", () => {
  const existing = [{ id: "home", visible: false, title: "Main" }, { id: "music", order: 2 }];
  const result = completeMenuOptions(existing, pages);
  assert.deepEqual(result.slice(0, 2), existing);
  assert.deepEqual(result.slice(2).map(({ id }) => id), ["page:music", ...builtins.filter((id) => id !== "music")]);
  assert.equal(completeMenuOptions(result, pages), null);
  assert.throws(() => completeMenuOptions({}, pages), /not a list/);
});

test("adds one blank mapping field per dashboard entity without changing existing rows", () => {
  const existing = [{ from: "light.keep", to: "light.real" }, { from: "sensor.manual", to: "sensor.real" }];
  const entities = new Set(["sensor.new", "light.keep", "light.new", "sensor.new"]);
  const result = completeEntityOptions(existing, entities);
  assert.deepEqual(result, [...existing, { from: "light.new" }, { from: "sensor.new" }]);
  assert.equal(completeEntityOptions(result, entities), null);
  assert.throws(() => completeEntityOptions({}, entities), /not a list/);
});

test("new placeholder rows preserve all existing dashboard and legacy switch behavior", () => {
  const options = completeMenuOptions([], pages);
  assert.ok(options.every((item) => item.visibility === "default"));
  for (const settings of [
    {},
    { family: { enabled: true }, calendarPage: true },
  ]) {
    const text = `${yaml}music: false\nareas: false\nenergy: false\n`;
    const before = parseConfig(text, settings);
    const after = parseConfig(text, { ...settings, menuItems: options });
    assert.deepEqual(after.errors, []);
    assert.deepEqual({ ...after.config, menu_items: [] }, before.config);
  }
});

test("visibility choices hide and show items, or restore inherited behavior", () => {
  const text = `${yaml}calendar: false\n`;
  const hidden = parseConfig(text, { menuItems: [{ id: "home", visibility: "hide" }, { id: "calendar", visibility: "show" }] });
  assert.deepEqual(hidden.config.menu_items, [{ id: "page:home", visible: false }, { id: "calendar", visible: true }]);
  assert.equal(hidden.config.calendar.enabled, true);
  const inherited = parseConfig(text, { menuItems: [{ id: "calendar", visible: true, visibility: "default" }] });
  assert.equal(inherited.config.calendar.enabled, false);
  const legacy = parseConfig(text, { menuItems: [{ id: "calendar", visible: true }] });
  assert.equal(legacy.config.calendar.enabled, true);
  assert.match(parseConfig(text, { menuItems: [{ id: "home", visibility: "invalid" }] }).errors[0], /visibility/);
});

test("sync adds menu and mapping fields together while preserving saved options", async () => {
  let saved = {
    menu_items: [{ id: "home", visible: false }],
    entity_map: [{ from: "light.old", to: "light.real" }],
    plex_token: "!secret plex_token", read_only: true,
  };
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    if (init.method === "POST") saved = JSON.parse(init.body).options;
    return { ok: true, json: async () => ({ result: "ok", data: init.method === "POST" ? null : { options: saved } }) };
  };
  const logs = [];
  const sync = new OptionsSync({ token: "test-token", fetchImpl, logger: { info: (s) => logs.push(s), warn: (s) => logs.push(s) } });
  sync.update(current(pages, ["light.old", "sensor.missing"]));
  await settled(sync);
  assert.equal(calls.length, 3);
  assert.equal(calls[0].url, "http://supervisor/addons/self/info");
  assert.equal(calls[1].url, "http://supervisor/addons/self/info");
  assert.equal(calls[2].url, "http://supervisor/addons/self/options");
  assert.equal(saved.plex_token, "!secret plex_token");
  assert.equal(saved.read_only, true);
  assert.deepEqual(saved.menu_items[0], { id: "home", visible: false });
  assert.ok(saved.menu_items.some((item) => item.id === "page:music"));
  assert.deepEqual(saved.entity_map, [{ from: "light.old", to: "light.real" }, { from: "sensor.missing" }]);
  sync.update(current(pages, ["light.old", "sensor.missing"]));
  await settled(sync);
  assert.equal(calls.length, 4);
  assert.equal(logs.length, 1);
});

test("sync preserves options saved while new rows are being prepared", async () => {
  let saved = { menu_items: [], entity_map: [{ from: "light.old", to: "light.before" }], read_only: false };
  let reads = 0;
  const fetchImpl = async (_url, init) => {
    if (init.method === "POST") saved = JSON.parse(init.body).options;
    else if (++reads === 2) {
      saved.entity_map[0].to = "light.after";
      saved.read_only = true;
    }
    const snapshot = structuredClone(saved);
    return { ok: true, json: async () => ({ result: "ok", data: { options: snapshot } }) };
  };
  const sync = new OptionsSync({ token: "test-token", fetchImpl, logger: { info() {}, warn() {} } });
  sync.update(current(pages, ["light.old", "sensor.new"]));
  await settled(sync);
  assert.equal(saved.read_only, true);
  assert.deepEqual(saved.entity_map, [{ from: "light.old", to: "light.after" }, { from: "sensor.new" }]);
});

test("dashboard changes add fields and saved replacements apply without editing the dashboard", async () => {
  let saved = { menu_items: [], entity_map: [] };
  const fetchImpl = async (_url, init) => {
    if (init.method === "POST") saved = JSON.parse(init.body).options;
    return { ok: true, json: async () => ({ result: "ok", data: { options: saved } }) };
  };
  const sync = new OptionsSync({ token: "test-token", fetchImpl, logger: { info() {}, warn() {} } });
  const dashboard = "pages:\n  - id: home\n    tiles:\n      - { type: toggle, entity: light.missing }\n";
  sync.update(parseConfig(dashboard));
  await settled(sync);
  assert.deepEqual(saved.entity_map, [{ from: "light.missing" }]);
  saved.entity_map[0].to = "light.real";
  const configured = parseConfig(dashboard, { entityMap: parseEntityMapOption(saved.entity_map).map });
  assert.equal(configured.config.pages[0].tiles[0].entity, "light.real");

  const changed = dashboard + "      - { type: toggle, entity: light.new }\n";
  sync.update(parseConfig(changed));
  await settled(sync);
  assert.deepEqual(saved.entity_map, [{ from: "light.missing", to: "light.real" }, { from: "light.new" }]);
  assert.match(dashboard, /entity: light\.missing/, "the dashboard source stays unchanged");
});

test("changes during an in-flight write synchronize both lists without losing overrides", async () => {
  let saved = { menu_items: [], entity_map: [{ from: "light.old", to: "light.real" }] };
  let release;
  const blocked = new Promise((resolve) => { release = resolve; });
  let writes = 0;
  const fetchImpl = async (_url, init) => {
    if (init.method === "POST") {
      writes++;
      if (writes === 1) await blocked;
      saved = JSON.parse(init.body).options;
    }
    return { ok: true, json: async () => ({ result: "ok", data: { options: saved } }) };
  };
  const sync = new OptionsSync({ token: "test-token", fetchImpl, logger: { info() {}, warn() {} } });
  sync.update(current(pages, ["light.old", "sensor.first"]));
  await setImmediate();
  sync.update(current([...pages, { id: "garage" }], ["light.old", "sensor.first", "sensor.second"]));
  release();
  await settled(sync);
  assert.equal(writes, 2);
  assert.ok(saved.menu_items.some(({ id }) => id === "page:garage"));
  assert.deepEqual(saved.entity_map, [
    { from: "light.old", to: "light.real" }, { from: "sensor.first" }, { from: "sensor.second" },
  ]);
});

test("errors are logged and retried, and invalid dashboard configurations are ignored", async () => {
  let requests = 0;
  const warnings = [];
  const sync = new OptionsSync({
    token: "test-token", retryMs: 60_000,
    fetchImpl: async () => { requests++; return { ok: false, status: 503 }; },
    logger: { info() {}, warn: (message) => warnings.push(message) },
  });
  sync.update(null);
  sync.update({ config: null, mappingEntities: new Set() });
  assert.equal(requests, 0);
  sync.update(current());
  await settled(sync);
  assert.match(warnings[0], /HTTP 503/);
  assert.ok(sync.timer);
  clearTimeout(sync.timer);
});
