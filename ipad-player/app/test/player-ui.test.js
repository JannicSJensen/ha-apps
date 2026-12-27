import { strict as assert } from "node:assert";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { runInNewContext } from "node:vm";

class Element {
  constructor(attributes = {}, tagName = "") {
    this.attributes = attributes;
    this.tagName = tagName;
    this.children = [];
    this.hidden = false;
    this.value = "";
    this._textContent = "";
    this.style = {};
  }
  getAttribute(name) { return this.attributes[name] ?? null; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  removeAttribute(name) { delete this.attributes[name]; }
  appendChild(child) { this.children.push(child); }
  set textContent(value) { this._textContent = value; this.children = []; }
  get textContent() { return this._textContent; }
  querySelectorAll(selector) {
    const result = [];
    for (const child of this.children) {
      if ((selector === "button" && child.tagName === "button") ||
          (selector.startsWith(".") && (child.className || "").split(" ").includes(selector.slice(1)))) result.push(child);
      result.push(...child.querySelectorAll(selector));
    }
    return result;
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
}

async function loadPlayer({ readOnly = false, queueLocked = false, storage = new Map(), deferParty = false,
  exploreData = null, deferExplore = false, libraryData = null, speakerData = null, deferSpeakers = false,
  stateData = null, storageBlocked = false } = {}) {
  const nodes = new Map();
  const element = (id) => {
    if (!nodes.has(id)) nodes.set(id, new Element());
    return nodes.get(id);
  };
  const screens = ["now", "library", "party"].map((screen) => new Element({ "data-screen": screen }));
  const views = ["explore", "albums", "playlists", "tracks", "radio", "search", "queue", "artists"].map((view) => new Element({ "data-view": view }));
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
  const exploreRequests = [];
  const speakerRequests = [];
  let now = 0;
  const current = { title: "After Hours", subtitle: "The Night Signals", duration: 198, art: null };
  const document = {
    documentElement: {}, body: new Element(), hidden: false, activeElement: null,
    getElementById: element,
    createElement: (tagName) => new Element({}, tagName),
    addEventListener: (name, callback) => { listeners[name] = callback; },
    querySelectorAll: (selector) => selector === "[data-screen]" ? screens : selector === "[data-view]" ? views : [],
  };
  for (const id of ["explore-picks", "explore-sections", "explore-genre-list"]) {
    element("explore-panel").appendChild(element(id));
  }
  element("play-on-overlay").hidden = true;
  class XHR {
    open(method, url) { this.method = method; this.url = url; }
    setRequestHeader() {}
    send(body) {
      requests.push(this.url);
      let response = {};
      if (this.url.startsWith("./api/state")) {
        response = { player: "kitchen", players: [{ id: "kitchen", name: "Kitchen" }], state: playback, current, elapsed: 42,
          volume, readOnly, shuffle, repeat, queueLocked };
        if (stateData) Object.assign(response, stateData);
      } else if (this.url.startsWith("./api/speakers")) {
        response = speakerData || { readOnly, players: [] };
        if (deferSpeakers) {
          speakerRequests.push((status = 200) => {
            this.status = status;
            this.responseText = JSON.stringify(status === 200 ? response : { error: "upstream" });
            this.onload();
          });
          return;
        }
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
      } else if (this.url === "./api/explore") {
        response = exploreData?.overview || { sections: [], genres: [], partial: false };
        if (deferExplore) {
          exploreRequests.push(() => {
            this.status = 200;
            this.responseText = JSON.stringify(response);
            this.onload();
          });
          return;
        }
      } else if (this.url.startsWith("./api/explore/section")) {
        response = this.url.includes("offset=24") ? exploreData.second : exploreData.first;
      } else if (this.url.startsWith("./api/explore/genre")) {
        response = exploreData.genre;
      } else if (this.url.startsWith("./api/library")) {
        response = libraryData || { items: [], next: null };
      } else if (this.url.startsWith("./api/queue") || this.url.startsWith("./api/search")) {
        response = libraryData || { items: [], next: null };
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
    window: { localStorage: { getItem: (key) => { if (storageBlocked) throw new Error(); return storage.get(key); },
      setItem: (key, value) => { if (storageBlocked) throw new Error(); storage.set(key, value); } },
      setInterval: (callback) => intervals.push(callback) },
  });
  return { element, screens, views, requests, actions, document, partyRequests, exploreRequests, speakerRequests,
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
  assert.ok(ui.requests.includes("./api/explore"));
  assert.equal(ui.element("explore-panel").hidden, false);
  ui.views[1].onclick();
  assert.equal(ui.element("explore-panel").hidden, true);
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

test("Library layout switches without refetching, survives navigation and reload, and preserves controls", async () => {
  const storage = new Map();
  const libraryData = { items: [{ uri: "library://album/1", title: "Record", subtitle: "Artist", art: null }], next: 24 };
  const ui = await loadPlayer({ storage, libraryData });
  assert.equal(ui.element("results").getAttribute("data-layout"), "list");
  ui.screens[1].onclick();
  assert.equal(ui.element("library-layout").hidden, true);
  ui.views[1].onclick();
  assert.equal(ui.element("library-layout").hidden, false);
  const row = ui.element("results").children[0];
  const requests = ui.requests.length;
  ui.element("layout-grid").onclick();
  assert.equal(ui.requests.length, requests);
  assert.equal(ui.element("results").children[0], row);
  assert.equal(ui.element("results").getAttribute("data-layout"), "grid");
  assert.equal(ui.element("layout-grid").getAttribute("aria-pressed"), "true");
  assert.equal(ui.element("layout-list").getAttribute("aria-pressed"), "false");
  assert.equal(ui.element("more").hidden, false);
  row.querySelectorAll("button")[0].onclick();
  row.querySelectorAll("button")[1].onclick();
  assert.deepEqual(ui.actions.map(({ action }) => action), ["play", "add"]);
  ui.views[3].onclick();
  assert.equal(ui.element("results").getAttribute("data-layout"), "grid");
  ui.views[6].onclick();
  assert.equal(ui.element("library-layout").hidden, false);
  ui.screens[2].onclick();
  assert.equal(ui.element("library-layout").hidden, true);
  const restored = await loadPlayer({ storage, libraryData, readOnly: true });
  restored.screens[1].onclick();
  restored.views[1].onclick();
  assert.equal(restored.element("results").getAttribute("data-layout"), "grid");
  assert.ok(restored.element("results").querySelectorAll("button").every((button) => button.disabled));
  restored.element("layout-list").onclick();
  assert.equal(restored.element("results").getAttribute("data-layout"), "list");
  assert.equal(storage.get("ipad-player-library-layout"), "list");
  const invalid = await loadPlayer({ storage: new Map([["ipad-player-library-layout", "unexpected"]]) });
  assert.equal(invalid.element("results").getAttribute("data-layout"), "list");
});

test("Explore navigates recommendations and genres, queues media, and ignores stale responses", async () => {
  const item = { uri: "library://album/1", title: "Record", type: "album", art: null };
  const exploreData = {
    overview: { sections: [{ id: "row", title: "Albums" }], genres: [{ id: "1", title: "Pop" }] },
    first: { items: [item], next: 24 }, second: { items: [item], next: null },
    genre: { sections: [{ title: "Albums", items: [item] }] },
  };
  const ui = await loadPlayer({ exploreData });
  ui.screens[1].onclick();
  assert.equal(ui.element("explore-featured").hidden, false);
  assert.equal(ui.element("explore-genre-list").children[0].textContent, "Pop");
  ui.element("explore-genre-list").children[0].onclick();
  assert.equal(ui.element("section-title").textContent, "Pop");
  assert.equal(ui.element("explore-sections").querySelectorAll(".explore-card").length, 1);
  ui.element("explore-back").onclick();
  const row = ui.element("explore-sections").children[0].children[0];
  row.children[0].children[1].onclick();
  assert.equal(ui.element("section-title").textContent, "Albums");
  ui.element("explore-more").onclick();
  assert.equal(ui.element("explore-sections").querySelectorAll(".explore-card").length, 2);
  ui.element("explore-sections").querySelectorAll(".explore-add")[0].onclick();
  assert.equal(ui.actions.at(-1).action, "add");
  assert.equal(ui.actions.at(-1).uri, item.uri);
  const readOnly = await loadPlayer({ exploreData, readOnly: true });
  readOnly.screens[1].onclick();
  assert.equal(readOnly.element("explore-picks").querySelector(".explore-play").disabled, true);
  const stale = await loadPlayer({ exploreData, deferExplore: true });
  stale.screens[1].onclick();
  stale.views[1].onclick();
  stale.exploreRequests[0]();
  assert.equal(stale.element("explore-genre-list").children.length, 0);
  assert.equal(stale.element("explore-panel").hidden, true);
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

test("player layout preserves the record default, persists locally, and keeps playback and Party usable", async () => {
  const storage = new Map([["ipad-player-library-layout", "grid"]]);
  const ui = await loadPlayer({ storage });
  assert.equal(ui.document.body.getAttribute("data-player-layout"), "record");
  ui.element("playback").onclick();
  ui.element("player-layout").value = "lounge";
  ui.element("player-layout").onchange();
  assert.equal(ui.document.body.getAttribute("data-player-layout"), "lounge");
  assert.equal(ui.element("now-panel").hidden, false);
  assert.equal(ui.element("collection").hidden, false);
  assert.equal(ui.element("lounge-tabs").hidden, false);
  assert.equal(ui.element("search-form").hidden, false);
  assert.equal(ui.element("record").getAttribute("data-spinning"), "false");
  assert.ok(ui.requests.includes("./api/library?tab=playlists&offset=0"));
  ui.element("next").onclick();
  assert.equal(ui.actions.at(-1).action, "next");
  ui.screens[2].onclick();
  assert.equal(ui.element("party-panel").hidden, false);
  assert.equal(ui.element("now-panel").hidden, true);
  ui.screens[1].onclick();
  assert.equal(ui.element("now-panel").hidden, false);
  const restored = await loadPlayer({ storage });
  assert.equal(restored.document.body.getAttribute("data-player-layout"), "lounge");
  restored.element("player-layout").value = "record";
  restored.element("player-layout").onchange();
  assert.equal(restored.element("collection").hidden, true);
  assert.equal(restored.element("record").getAttribute("data-spinning"), "false");
  assert.equal(restored.element("results").getAttribute("data-layout"), "grid");
  assert.equal(storage.get("ipad-player-layout"), "record");
  const invalid = await loadPlayer({ storage: new Map([["ipad-player-layout", "bad"]]) });
  assert.equal(invalid.document.body.getAttribute("data-player-layout"), "record");
  const blocked = await loadPlayer({ storageBlocked: true });
  blocked.element("player-layout").value = "lounge";
  blocked.element("player-layout").onchange();
  assert.equal(blocked.element("now-panel").hidden, false);
});

test("lounge browses artists, plays artwork, queues items and searches from any music tab", async () => {
  const item = { uri: "library://artist/1", title: "Artist", subtitle: "", art: null };
  const ui = await loadPlayer({ storage: new Map([["ipad-player-layout", "lounge"]]),
    libraryData: { items: [item], next: 24 },
    exploreData: { overview: { sections: [{ id: "row", title: "Picks" }], genres: [] },
      first: { items: [item], next: null } } });
  assert.equal(ui.element("lounge-picks").children[0].textContent, "Artist");
  ui.views.find((node) => node.getAttribute("data-view") === "artists").onclick();
  const row = ui.element("results").children[0];
  assert.ok(row.className.includes("artist-item"));
  row.querySelector(".thumb").onclick();
  row.querySelector(".item-add").onclick();
  assert.deepEqual(ui.actions.map(({ action }) => action), ["play", "add"]);
  ui.element("query").value = "Artist";
  ui.element("search-form").onsubmit({ preventDefault() {} });
  assert.ok(ui.requests.includes("./api/search?q=Artist"));
  assert.equal(ui.element("now-panel").hidden, false);
  assert.equal(ui.element("search-form").hidden, false);
  assert.equal(ui.element("more").hidden, false);
});

const speakerData = {
  readOnly: false,
  players: [
    { id: "kitchen", name: "Kitchen", volume: 35, state: "idle" },
    { id: "living-room", name: "Living room", volume: 42, state: "playing", title: "Track",
      canGroup: true, canUngroup: false, grouped: false, canTransfer: true },
  ],
};

test("lounge speaker cards and Play on control specific speakers, volume and queue transfer", async () => {
  const ui = await loadPlayer({ speakerData, storage: new Map([["ipad-player-layout", "lounge"]]),
    stateData: { state: "idle", current: null } });
  assert.equal(ui.element("artist").textContent, "Pick something to play");
  assert.equal(ui.element("move-music").textContent, "Move the music here (Living room)");
  ui.element("lounge-speakers").onclick();
  assert.equal(ui.element("speaker-panel").hidden, false);
  assert.equal(ui.element("collection-content").hidden, true);
  assert.equal(ui.element("now-panel").hidden, false);
  ui.element("open-play-on").onclick();
  assert.equal(ui.element("play-on-overlay").hidden, false);
  const card = ui.element("play-on-list").children[0];
  card.querySelector(".speaker-join").onclick();
  assert.equal(ui.actions.at(-1).action, "group");
  assert.equal(ui.actions.at(-1).player, "kitchen");
  assert.equal(ui.actions.at(-1).target, "living-room");
  const slider = ui.element("speaker-list").children[1].querySelector(".speaker-volume");
  slider.value = "67";
  slider.oninput();
  ui.poll();
  assert.equal(slider.value, "67");
  slider.onchange();
  assert.equal(ui.actions.at(-1).action, "volume");
  assert.equal(ui.actions.at(-1).player, "living-room");
  assert.equal(ui.actions.at(-1).volume, 67);
  ui.element("move-music").onclick();
  assert.equal(ui.actions.at(-1).action, "transfer");
  assert.equal(ui.actions.at(-1).player, "living-room");
  assert.equal(ui.actions.at(-1).target, "kitchen");
  ui.element("play-on-close").onclick();
  assert.equal(ui.element("play-on-overlay").hidden, true);
  ui.element("lounge-music").onclick();
  assert.equal(ui.element("collection-content").hidden, false);
});

test("lounge respects read-only mode and discards late speaker responses after changing layouts", async () => {
  const ui = await loadPlayer({ readOnly: true, speakerData,
    storage: new Map([["ipad-player-layout", "lounge"]]) });
  ui.element("lounge-speakers").onclick();
  assert.ok(ui.element("speaker-list").querySelectorAll(".speaker-action").every((button) => button.disabled));
  assert.ok(ui.element("speaker-list").querySelectorAll(".speaker-volume").every((slider) => slider.disabled));
  ui.element("speaker-list").children[1].querySelector(".speaker-join").onclick();
  ui.element("move-music").onclick();
  assert.equal(ui.actions.length, 0);
  const stale = await loadPlayer({ speakerData, deferSpeakers: true,
    storage: new Map([["ipad-player-layout", "lounge"]]) });
  stale.element("player-layout").value = "record";
  stale.element("player-layout").onchange();
  for (const reply of stale.speakerRequests) reply();
  assert.equal(stale.element("speaker-list").children.length, 0);
  assert.equal(stale.element("move-music").hidden, true);
  assert.equal(stale.element("collection").hidden, true);
});

test("failed speaker refreshes remove stale controls and a late Party response cannot reopen speakers", async () => {
  const ui = await loadPlayer({ speakerData, deferSpeakers: true,
    storage: new Map([["ipad-player-layout", "lounge"]]) });
  ui.speakerRequests[0]();
  ui.element("lounge-speakers").onclick();
  assert.equal(ui.element("speaker-list").children.length, 2);
  ui.poll();
  ui.speakerRequests.at(-1)(502);
  assert.equal(ui.element("speaker-list").children.length, 0);
  assert.equal(ui.element("move-music").hidden, true);
  assert.equal(ui.element("speaker-status").textContent, "Could not complete the Music Assistant request.");
  ui.poll();
  const late = ui.speakerRequests.at(-1);
  ui.screens[2].onclick();
  late();
  assert.equal(ui.element("speaker-list").children.length, 0);
  assert.equal(ui.element("speaker-panel").hidden, true);
  assert.equal(ui.element("party-panel").hidden, false);
  const count = ui.speakerRequests.length;
  ui.screens[1].onclick();
  assert.equal(ui.speakerRequests.length, count + 1);
  ui.speakerRequests.at(-1)();
  assert.equal(ui.element("speaker-list").children.length, 2);
});

test("themes change immediately across views without resetting playback, layouts, library items or Party", async () => {
  const storage = new Map([["ipad-player-library-layout", "grid"], ["ipad-player-party-layout", "lyrics"]]);
  const ui = await loadPlayer({ storage, speakerData,
    libraryData: { items: [{ uri: "library://album/1", title: "Record", art: null }], next: null } });
  assert.equal(ui.document.body.getAttribute("data-theme"), "default");
  ui.element("playback").onclick();
  const requests = ui.requests.length;
  ui.element("theme").value = "new-year-2027";
  ui.element("theme").onchange();
  assert.equal(ui.requests.length, requests);
  assert.equal(ui.document.body.getAttribute("data-theme"), "new-year-2027");
  assert.equal(ui.element("record").getAttribute("data-spinning"), "true");
  assert.equal(ui.element("playback-label").textContent, "Pause");
  assert.equal(ui.document.body.getAttribute("data-player-layout"), "record");
  ui.screens[1].onclick();
  ui.views[1].onclick();
  const item = ui.element("results").children[0];
  const libraryRequests = ui.requests.length;
  ui.element("theme").value = "christmas";
  ui.element("theme").onchange();
  assert.equal(ui.requests.length, libraryRequests);
  assert.equal(ui.element("results").children[0], item);
  assert.equal(ui.element("results").getAttribute("data-layout"), "grid");
  ui.element("player-layout").value = "lounge";
  ui.element("player-layout").onchange();
  assert.equal(ui.document.body.getAttribute("data-theme"), "christmas");
  ui.element("open-play-on").onclick();
  const card = ui.element("play-on-list").children[0];
  const dialogRequests = ui.requests.length;
  ui.element("theme").value = "spring";
  ui.element("theme").onchange();
  assert.equal(ui.requests.length, dialogRequests);
  assert.equal(ui.element("play-on-overlay").hidden, false);
  assert.equal(ui.element("play-on-list").children[0], card);
  ui.screens[2].onclick();
  const qr = ui.element("party-qr").getAttribute("src");
  const lyrics = ui.element("party-line-current").textContent;
  const partyRequests = ui.requests.length;
  ui.element("theme").value = "new-year-2027";
  ui.element("theme").onchange();
  assert.equal(ui.requests.length, partyRequests);
  assert.equal(ui.element("party-qr").getAttribute("src"), qr);
  assert.equal(ui.element("party-line-current").textContent, lyrics);
  assert.equal(ui.element("party-panel").getAttribute("data-layout"), "lyrics");
  assert.equal(ui.document.body.getAttribute("data-theme"), "new-year-2027");
  assert.equal(storage.get("ipad-player-theme"), "new-year-2027");
  assert.equal(storage.get("ipad-player-layout"), "lounge");
});

test("theme preferences restore independently, fall back safely and remain selectable with blocked storage or read-only", async () => {
  for (const theme of ["new-year-2027", "christmas", "spring"]) {
    const storage = new Map([["ipad-player-theme", theme], ["ipad-player-layout", "lounge"]]);
    const ui = await loadPlayer({ storage });
    assert.equal(ui.document.body.getAttribute("data-theme"), theme);
    assert.equal(ui.element("theme").value, theme);
    assert.equal(ui.element("player-layout").value, "lounge");
    ui.element("theme").value = "default";
    ui.element("theme").onchange();
    assert.equal(storage.get("ipad-player-theme"), "default");
    assert.equal(ui.document.body.getAttribute("data-theme"), "default");
    const restored = await loadPlayer({ storage });
    assert.equal(restored.element("theme").value, "default");
    assert.equal(restored.element("player-layout").value, "lounge");
  }
  for (const theme of ["unknown", "__proto__", "toString"]) {
    const ui = await loadPlayer({ storage: new Map([["ipad-player-theme", theme]]) });
    assert.equal(ui.document.body.getAttribute("data-theme"), "default");
    ui.element("theme").value = theme;
    ui.element("theme").onchange();
    assert.equal(ui.element("theme").value, "default");
  }
  const blocked = await loadPlayer({ storageBlocked: true, readOnly: true });
  blocked.element("theme").value = "spring";
  blocked.element("theme").onchange();
  assert.equal(blocked.document.body.getAttribute("data-theme"), "spring");
  assert.equal(blocked.element("playback").disabled, true);
  assert.equal(blocked.actions.length, 0);
});

test("changing themes preserves main and speaker volume drags and their CSS-driven fills", async () => {
  const ui = await loadPlayer({ speakerData, storage: new Map([["ipad-player-layout", "lounge"]]) });
  const volume = ui.element("volume");
  const card = ui.element("speaker-list").children[1];
  const slider = card.querySelector(".speaker-volume");
  volume.value = "55";
  volume.oninput();
  slider.value = "67";
  slider.oninput();
  const mainFill = volume.style.background;
  const speakerFill = slider.style.background;
  const requests = ui.requests.length;
  ui.element("theme").value = "spring";
  ui.element("theme").onchange();
  assert.equal(ui.requests.length, requests);
  assert.equal(volume.value, "55");
  assert.equal(slider.value, "67");
  assert.equal(volume.style.background, mainFill);
  assert.equal(slider.style.background, speakerFill);
  assert.match(mainFill, /var\(--theme-accent/);
  assert.match(speakerFill, /var\(--theme-accent/);
  ui.poll();
  assert.equal(volume.value, "55");
  assert.equal(ui.element("speaker-list").children[1], card);
  slider.onchange();
  assert.equal(ui.actions.at(-1).player, "living-room");
  assert.equal(ui.actions.at(-1).volume, 67);
  volume.onchange();
  assert.equal(ui.actions.at(-1).player, "kitchen");
  assert.equal(ui.actions.at(-1).volume, 55);
});
