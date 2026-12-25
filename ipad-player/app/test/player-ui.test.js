import { strict as assert } from "node:assert";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { runInNewContext } from "node:vm";

class Element {
  constructor(attributes = {}) {
    this.attributes = attributes;
    this.children = [];
    this.hidden = false;
    this.value = "";
    this.textContent = "";
    this.style = {};
  }
  getAttribute(name) { return this.attributes[name] ?? null; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  removeAttribute(name) { delete this.attributes[name]; }
  appendChild(child) { this.children.push(child); }
  querySelectorAll() { return []; }
}

async function loadPlayer({ readOnly = false, queueLocked = false, storage = new Map(), deferParty = false } = {}) {
  const nodes = new Map();
  const element = (id) => {
    if (!nodes.has(id)) nodes.set(id, new Element());
    return nodes.get(id);
  };
  const screens = ["now", "library", "party"].map((screen) => new Element({ "data-screen": screen }));
  const views = ["albums", "playlists", "tracks", "radio", "search", "queue"].map((view) => new Element({ "data-view": view }));
  const actions = [];
  const requests = [];
  let volume = 35;
  let playback = "paused";
  let shuffle = false;
  let repeat = "off";
  let failed = false;
  const listeners = {};
  const intervals = [];
  const partyRequests = [];
  let now = 0;
  const current = { title: "After Hours", subtitle: "The Night Signals", duration: 198, art: null };
  const document = {
    documentElement: {}, hidden: false, activeElement: null,
    getElementById: element,
    createElement: () => new Element(),
    addEventListener: (name, callback) => { listeners[name] = callback; },
    querySelectorAll: (selector) => selector === "[data-screen]" ? screens : selector === "[data-view]" ? views : [],
  };
  class XHR {
    open(method, url) { this.method = method; this.url = url; }
    setRequestHeader() {}
    send(body) {
      requests.push(this.url);
      let response = {};
      if (this.url.startsWith("./api/state")) {
        response = { player: "kitchen", players: [{ id: "kitchen", name: "Kitchen" }], state: playback, current, elapsed: 42,
          volume, readOnly, shuffle, repeat, queueLocked };
      } else if (this.url === "./api/action") {
        const action = JSON.parse(body);
        actions.push(action);
        if (action.action === "volume") volume = action.volume;
        if (action.action === "resume") playback = "playing";
        if (action.action === "pause") playback = "paused";
        if (action.action === "stop") playback = "idle";
        if (action.action === "shuffle") shuffle = !shuffle;
        if (action.action === "repeat") repeat = { off: "all", all: "one", one: "off" }[repeat];
        response = { ok: true };
      } else if (this.url.startsWith("./api/library")) {
        response = { items: [], next: null };
      } else if (this.url.startsWith("./api/party")) {
        response = { name: "Party", hasTarget: true, current, state: playback, elapsed: 42, upcoming: [], qr: "data:image/png;base64,abc" };
        if (this.url.endsWith("layout=lyrics")) {
          response.lyrics = { lines: [{ at: 42, text: "First line" }, { at: 44, text: "Second line" }], text: "" };
        }
        if (deferParty) {
          partyRequests.push(() => {
            this.status = 200;
            this.responseText = JSON.stringify(response);
            this.onload();
          });
          return;
        }
      }
      this.status = failed && this.url.startsWith("./api/state") ? 502 : 200;
      this.responseText = JSON.stringify(response);
      this.onload();
    }
  }
  const source = await readFile(new URL("../web/player.js", import.meta.url), "utf8");
  runInNewContext(source, {
    document, navigator: { language: "en" }, XMLHttpRequest: XHR, Date: { now: () => now },
    window: { localStorage: { getItem: (key) => storage.get(key), setItem: (key, value) => storage.set(key, value) },
      setInterval: (callback) => intervals.push(callback) },
  });
  return { element, screens, views, requests, actions, document, partyRequests,
    tick: (ms) => { now += ms; intervals.at(-1)(); },
    poll: () => intervals[0](), setVolume: (value) => { volume = value; },
    failState: () => { failed = true; }, visibility: (hidden) => { document.hidden = hidden; listeners.visibilitychange(); } };
}

test("starts in now playing, switches views, and adjusts volume without losing Party", async () => {
  const ui = await loadPlayer();
  assert.equal(ui.element("title").textContent, "After Hours");
  assert.equal(ui.element("now-panel").hidden, false);
  assert.equal(ui.element("collection").hidden, true);
  assert.equal(ui.element("app-header").hidden, false);
  assert.equal(ui.screens[0].getAttribute("aria-pressed"), "true");
  assert.equal(ui.requests.some((url) => url.startsWith("./api/library")), false);
  ui.element("volume-up").onclick();
  ui.element("volume-down").onclick();
  assert.deepEqual(ui.actions.map((action) => action.volume), [40, 35]);
  ui.screens[1].onclick();
  assert.equal(ui.element("now-panel").hidden, true);
  assert.equal(ui.element("collection").hidden, false);
  assert.equal(ui.element("app-header").hidden, false);
  assert.equal(ui.screens[1].getAttribute("aria-pressed"), "true");
  assert.equal(ui.screens[0].getAttribute("aria-pressed"), "false");
  assert.ok(ui.requests.some((url) => url.startsWith("./api/library?tab=albums")));
  ui.screens[2].onclick();
  assert.equal(ui.element("party-panel").hidden, false);
  assert.equal(ui.element("party-title").textContent, "After Hours");
  ui.screens[0].onclick();
  assert.equal(ui.element("now-panel").hidden, false);
  assert.equal(ui.element("collection").hidden, true);
  assert.equal(ui.element("app-header").hidden, false);
  assert.equal(ui.screens[0].getAttribute("aria-pressed"), "true");
  assert.equal(ui.screens[2].getAttribute("aria-pressed"), "false");
  assert.equal(ui.element("party-qr").getAttribute("src"), null);
});

test("Party layout is local, survives a reload, and ignores late responses from another layout or view", async () => {
  const storage = new Map();
  const { element, screens, requests, partyRequests, tick } = await loadPlayer({ storage, deferParty: true });
  element("playback").onclick();
  screens[2].onclick();
  assert.equal(element("party-layout-picker").hidden, false);
  assert.equal(element("party-layout").value, "classic");
  const picker = element("party-layout");
  picker.value = "lyrics";
  picker.onchange();
  assert.equal(requests.at(-1), "./api/party?layout=lyrics");
  partyRequests[1]();
  assert.equal(element("party-panel").getAttribute("data-layout"), "lyrics");
  assert.equal(element("party-line-current").textContent, "First line");
  assert.equal(element("party-line-next").textContent, "Second line");
  tick(2100);
  assert.equal(element("party-line-current").textContent, "Second line");
  partyRequests[0]();
  assert.equal(element("party-line-current").textContent, "Second line");
  picker.value = "queue";
  picker.onchange();
  screens[0].onclick();
  partyRequests[2]();
  assert.equal(element("party-layout-picker").hidden, true);
  assert.equal(element("party-panel").hidden, true);
  const restored = await loadPlayer({ storage });
  restored.screens[2].onclick();
  assert.equal(restored.element("party-layout").value, "queue");
  assert.equal(restored.requests.at(-1), "./api/party?layout=queue");
});

test("volume buttons remain disabled in read-only mode", async () => {
  const ui = await loadPlayer({ readOnly: true });
  assert.equal(ui.element("volume-up").disabled, true);
  assert.equal(ui.element("volume-down").disabled, true);
  assert.equal(ui.element("shuffle").disabled, true);
  assert.equal(ui.element("repeat").disabled, true);
  ui.element("volume-up").onclick();
  ui.element("shuffle").onclick();
  ui.element("repeat").onclick();
  assert.equal(ui.actions.length, 0);
});

test("the record spins only while playing and visible, and stops on pause, stop or a lost connection", async () => {
  const { element, screens, visibility, poll, failState } = await loadPlayer();
  const spinning = () => element("record").getAttribute("data-spinning");
  assert.equal(spinning(), "false");
  element("playback").onclick();
  assert.equal(spinning(), "true");
  assert.equal(element("output-status").textContent, "Playing on");
  screens[1].onclick();
  assert.equal(spinning(), "false");
  screens[0].onclick();
  assert.equal(spinning(), "true");
  visibility(true);
  assert.equal(spinning(), "false");
  visibility(false);
  assert.equal(spinning(), "true");
  element("playback").onclick();
  assert.equal(spinning(), "false");
  assert.equal(element("output-status").textContent, "Paused on");
  element("playback").onclick();
  element("stop").onclick();
  assert.equal(spinning(), "false");
  element("playback").onclick();
  failState();
  poll();
  assert.equal(spinning(), "false");
  assert.equal(element("playback").disabled, true);
});

test("shuffle and repeat reflect confirmed queue settings and disable for dynamic queues", async () => {
  const { element, actions } = await loadPlayer();
  element("shuffle").onclick();
  assert.equal(element("shuffle").getAttribute("aria-pressed"), "true");
  element("shuffle").onclick();
  assert.equal(element("shuffle").getAttribute("aria-pressed"), "false");
  for (const [label, pressed, oneHidden] of [
    ["Repeat all", "true", true], ["Repeat one", "true", false], ["Repeat off", "false", true],
  ]) {
    element("repeat").onclick();
    assert.equal(element("repeat-label").textContent, label);
    assert.equal(element("repeat").getAttribute("aria-pressed"), pressed);
    assert.equal(element("repeat-one").hidden, oneHidden);
  }
  assert.deepEqual(actions.map(({ action }) => action), ["shuffle", "shuffle", "repeat", "repeat", "repeat"]);
  const locked = await loadPlayer({ queueLocked: true });
  assert.equal(locked.element("shuffle").disabled, true);
  assert.equal(locked.element("repeat").disabled, true);
  assert.equal(locked.element("playback").disabled, false);
});

test("the visible SVG and action switch between play and pause, with independent stop", async () => {
  const { element, actions } = await loadPlayer();
  element("playback").onclick();
  assert.equal(element("playback-label").textContent, "Pause");
  assert.equal(element("play-icon").getAttribute("hidden"), "");
  assert.equal(element("pause-icon").getAttribute("hidden"), null);
  element("playback").onclick();
  assert.equal(element("playback-label").textContent, "Play");
  assert.equal(element("pause-icon").getAttribute("hidden"), "");
  assert.equal(element("play-icon").getAttribute("hidden"), null);
  element("playback").onclick();
  element("stop").onclick();
  assert.equal(element("playback-label").textContent, "Play");
  assert.deepEqual(actions.map(({ action }) => action), ["resume", "pause", "resume", "stop"]);
});

test("volume polling respects a slider drag but updates a focused slider after it ends", async () => {
  const { document, element, poll, setVolume, actions } = await loadPlayer();
  const slider = element("volume");
  document.activeElement = slider;
  slider.value = "61";
  slider.oninput();
  setVolume(78);
  poll();
  assert.equal(slider.value, "61");
  slider.onchange();
  assert.equal(actions.at(-1).volume, 61);
  setVolume(99);
  poll();
  assert.equal(slider.value, 99);
  element("volume-up").onclick();
  assert.equal(actions.at(-1).volume, 100);
  assert.equal(element("volume-up").disabled, true);
});
