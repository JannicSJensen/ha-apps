(function () {
  "use strict";

  var labels = {
    en: {
      speaker: "Speaker", now: "Now playing", previous: "Previous", play: "Play", pause: "Pause", stop: "Stop",
      nextTrack: "Next", volume: "Volume", volumeDown: "Volume down", volumeUp: "Volume up",
      shuffle: "Shuffle", repeatOff: "Repeat off", repeatAll: "Repeat all", repeatOne: "Repeat one",
      playingOn: "Playing on", pausedOn: "Paused on", queueLocked: "Shuffle and repeat are fixed for a dynamic queue.",
      library: "Library", albums: "Albums", playlists: "Playlists", tracks: "Tracks",
      radio: "Radio", search: "Search", queue: "Up next", more: "Load more", refresh: "Refresh queue",
      add: "Queue", nothing: "Nothing playing", noSpeakers: "No speakers available",
      setup: "Set the Music Assistant URL and token in the app configuration, then restart.",
      permission: "Check the Music Assistant token and its permissions.",
      upstream: "Could not complete the Music Assistant request.",
      playerUnavailable: "That speaker is no longer available.",
      readOnly: "Playback controls are disabled in read-only mode.",
      invalid: "Could not perform that action.", loading: "Loading...", empty: "Nothing to show.",
      searchHint: "Search for albums, playlists, tracks or stations.", searchShort: "Enter at least two characters.",
      queued: "Added to queue.", starting: "Playback requested.",
      party: "Party", partyUnavailable: "Enable the Party plugin in Music Assistant to use this view.",
      partyNoPlayer: "The Party plugin has no available player or queue.",
      partyDisabled: "Enable guest access in the Music Assistant Party plugin to show a join code.",
      partyJoin: "Scan to join the party", partyPaused: "Paused", partyEmpty: "No upcoming songs.",
      partyLayout: "Party layout", partyClassic: "Classic", partyQueue: "Queue", partyLyrics: "Lyrics",
      partyRecent: "Previous tracks", partyNoLyrics: "No lyrics available for this track.", partyLyricsSoon: "Lyrics will start shortly."
    },
    da: {
      speaker: "Højttaler", now: "Afspilles nu", previous: "Forrige", play: "Afspil", pause: "Pause", stop: "Stop",
      nextTrack: "Næste", volume: "Lydstyrke", volumeDown: "Skru ned", volumeUp: "Skru op",
      shuffle: "Bland", repeatOff: "Gentagelse fra", repeatAll: "Gentag alle", repeatOne: "Gentag ét",
      playingOn: "Afspiller på", pausedOn: "På pause på", queueLocked: "Blanding og gentagelse er låst for en dynamisk kø.",
      library: "Bibliotek", albums: "Album", playlists: "Playlister", tracks: "Numre",
      radio: "Radio", search: "Søg", queue: "Næste i køen", more: "Indlæs flere", refresh: "Opdater kø",
      add: "Sæt i kø", nothing: "Intet afspilles", noSpeakers: "Ingen højttalere tilgængelige",
      setup: "Angiv Music Assistant-adressen og tokenet i appens konfiguration, og genstart.",
      permission: "Kontrollér Music Assistant-tokenet og dets tilladelser.",
      upstream: "Music Assistant kunne ikke gennemføre anmodningen.",
      playerUnavailable: "Højttaleren er ikke længere tilgængelig.",
      readOnly: "Afspilningsknapper er slået fra i skrivebeskyttet tilstand.",
      invalid: "Handlingen kunne ikke udføres.", loading: "Indlæser...", empty: "Intet at vise.",
      searchHint: "Søg efter album, playlister, numre eller stationer.", searchShort: "Indtast mindst to tegn.",
      queued: "Tilføjet til køen.", starting: "Afspilning anmodet.",
      party: "Fest", partyUnavailable: "Aktivér Party-pluginet i Music Assistant for at bruge denne visning.",
      partyNoPlayer: "Party-pluginet har ingen tilgængelig afspiller eller kø.",
      partyDisabled: "Aktivér gæsteadgang i Music Assistants Party-plugin for at vise en tilmeldingskode.",
      partyJoin: "Scan for at deltage i festen", partyPaused: "På pause", partyEmpty: "Ingen kommende numre.",
      partyLayout: "Festlayout", partyClassic: "Klassisk", partyQueue: "Kø", partyLyrics: "Sangtekst",
      partyRecent: "Tidligere numre", partyNoLyrics: "Der er ingen sangtekst til dette nummer.", partyLyricsSoon: "Sangteksten starter snart."
    }
  };
  var language = /^da\b/i.test(navigator.language || "") ? "da" : "en";
  var text = labels[language];
  var view = "now";
  var preferred = "";
  var player = "";
  var state;
  var stateAt = 0;
  var stateRequest = 0;
  var stateLoading = false;
  var listRequest = 0;
  var pending = false;
  var editingVolume = false;
  var nextPage = null;
  var partyRequest = 0;
  var partyLoading = false;
  var partyState = null;
  var partyAt = 0;
  var partyLayout = "classic";
  var partyLayoutKey = "ipad-player-party-layout";
  var partyLists = "";
  var lyricIndex = -2;
  var nav = document.querySelectorAll("[data-view]");
  var screens = document.querySelectorAll("[data-screen]");
  var localized = document.querySelectorAll("[data-label]");
  var speakerKey = "ipad-player-speaker";
  var speakerOptions = "";
  var index;

  function el(id) { return document.getElementById(id); }
  function label(id, content) { el(id).textContent = content; }
  function message(code) { return Object.prototype.hasOwnProperty.call(text, code) ? text[code] : text.upstream; }

  document.documentElement.lang = language;
  for (index = 0; index < localized.length; index += 1) {
    localized[index].textContent = text[localized[index].getAttribute("data-label")];
  }
  try { preferred = window.localStorage.getItem(speakerKey) || ""; } catch (ignore) {}
  try { partyLayout = validPartyLayout(window.localStorage.getItem(partyLayoutKey)); } catch (ignore) {}
  el("party-layout").value = partyLayout;

  function validPartyLayout(value) {
    return value === "queue" || value === "lyrics" ? value : "classic";
  }

  function api(path, data, done) {
    var xhr = new XMLHttpRequest();
    xhr.open(data ? "POST" : "GET", "./api/" + path, true);
    xhr.timeout = 15000;
    xhr.onload = function () {
      var value;
      try { value = JSON.parse(xhr.responseText); } catch (ignore) {}
      if (xhr.status < 200 || xhr.status >= 300 || !value) return done((value && value.error) || "upstream");
      done(null, value);
    };
    xhr.onerror = xhr.ontimeout = function () { done("upstream"); };
    if (data) xhr.setRequestHeader("Content-Type", "application/json");
    xhr.send(data ? JSON.stringify(data) : null);
  }

  function art(img, id) {
    if (img.getAttribute("data-art") === (id || "")) return;
    img.setAttribute("data-art", id || "");
    img.hidden = !id;
    img.onerror = function () { img.hidden = true; };
    if (id) img.src = "./api/art/" + encodeURIComponent(id);
    else img.removeAttribute("src");
  }

  function clock(seconds) {
    var s = Math.max(0, Math.floor(seconds || 0));
    return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + s % 60;
  }

  function turntable() {
    var playing = Boolean(state && state.state === "playing");
    el("now-panel").setAttribute("data-playing", String(playing));
    el("record").setAttribute("data-spinning", String(playing && view === "now" && !document.hidden));
  }

  function volumeFill() {
    var value = Math.max(0, Math.min(100, Number(el("volume").value) || 0));
    el("volume").style.background = "linear-gradient(to right, #a52222 " + value + "%, #393e40 " + value + "%)";
  }

  function timeline() {
    var current = state && state.current;
    var duration = current && Number(current.duration);
    var elapsed;
    el("progress").hidden = el("times").hidden = !duration;
    if (!duration) return;
    elapsed = Math.min(duration, (state.elapsed || 0) + (state.state === "playing" ? (Date.now() - stateAt) / 1000 : 0));
    el("progress").max = duration;
    el("progress").value = elapsed;
    label("elapsed", clock(elapsed));
    label("duration", clock(duration));
  }

  function partyElapsed() {
    return (partyState.elapsed || 0) + (partyState.state === "playing" ?
      (Date.now() - partyAt) / 1000 * (partyState.speed || 1) : 0);
  }

  function partyTimeline() {
    var duration = partyState && partyState.current && Number(partyState.current.duration);
    var elapsed;
    el("party-progress").hidden = el("party-times").hidden = !duration;
    if (!duration) return;
    elapsed = Math.min(duration, partyElapsed());
    el("party-progress").max = duration;
    el("party-progress").value = elapsed;
    label("party-elapsed", clock(elapsed));
    label("party-duration", clock(duration));
  }

  function syncLyrics() {
    var lines = partyState && partyState.lyrics && partyState.lyrics.lines;
    var elapsed;
    var low = 0;
    var high;
    var middle;
    if (partyLayout !== "lyrics" || !lines || !lines.length || document.hidden) return;
    elapsed = partyElapsed();
    high = lines.length;
    while (low < high) {
      middle = (low + high) >> 1;
      if (lines[middle].at <= elapsed) low = middle + 1;
      else high = middle;
    }
    if (lyricIndex === low - 1) return;
    lyricIndex = low - 1;
    label("party-line-current", low ? lines[low - 1].text : text.partyLyricsSoon);
    label("party-line-next", lines[low] ? lines[low].text : "");
    label("party-line-later", lines[low + 1] ? lines[low + 1].text : "");
  }

  function renderLyrics(words) {
    var synced = Boolean(words && words.lines.length);
    var plain = words && words.text || "";
    var lyrics = partyLayout === "lyrics";
    var status = lyrics && !synced && !plain ? text.partyNoLyrics : "";
    el("party-lyrics").hidden = !lyrics;
    el("party-lines").hidden = !synced;
    el("party-lyrics-plain").hidden = synced || !plain;
    if (el("party-lyrics-plain").textContent !== plain) {
      label("party-lyrics-plain", plain);
      el("party-lyrics-plain").scrollTop = 0;
    }
    if (el("party-lyrics-status").textContent !== status) label("party-lyrics-status", status);
    lyricIndex = -2;
    syncLyrics();
  }

  function renderPartyList(id, items) {
    var list = el(id);
    var i;
    var row;
    var thumb;
    var img;
    var title;
    var subtitle;
    list.textContent = "";
    for (i = 0; i < items.length; i += 1) {
      row = document.createElement("li");
      row.className = "item";
      if (partyLayout !== "classic") {
        thumb = document.createElement("div");
        thumb.className = "thumb";
        img = document.createElement("img");
        img.alt = "";
        art(img, items[i].art);
        thumb.appendChild(img);
        row.appendChild(thumb);
      }
      title = document.createElement("div");
      title.className = "item-text";
      title.textContent = items[i].title;
      subtitle = document.createElement("div");
      subtitle.className = "item-subtitle";
      subtitle.textContent = items[i].subtitle || "";
      title.appendChild(subtitle);
      row.appendChild(title);
      list.appendChild(row);
    }
  }

  function renderParty(value) {
    var current = value.current;
    var recent = value.recent || [];
    var listKey = JSON.stringify([partyLayout, recent, value.upcoming]);
    partyState = value;
    partyAt = Date.now();
    label("party-title", current && current.title || text.nothing);
    label("party-artist", current && current.subtitle || "");
    label("party-speaker", value.speaker || "");
    label("party-status", !value.hasTarget ? text.partyNoPlayer : value.state === "paused" ? text.partyPaused : "");
    label("party-name", value.name || text.party);
    label("party-qr-text", value.qr ? value.qrText || text.partyJoin : text.partyDisabled);
    el("party-qr").hidden = !value.qr;
    el("party-qr").alt = text.partyJoin;
    if (value.qr) {
      if (el("party-qr").src !== value.qr) el("party-qr").src = value.qr;
    } else el("party-qr").removeAttribute("src");
    art(el("party-cover"), current && current.art);
    art(el("party-backdrop"), partyLayout !== "classic" && current && current.art);
    if (listKey !== partyLists) {
      renderPartyList("party-queue", value.upcoming);
      renderPartyList("party-recent", recent);
      partyLists = listKey;
    }
    el("party-recent").hidden = partyLayout !== "queue" || !recent.length;
    el("party-recent").setAttribute("aria-label", text.partyRecent);
    label("party-empty", value.upcoming.length ? "" : text.partyEmpty);
    renderLyrics(value.lyrics);
    partyTimeline();
  }

  function clearParty() {
    partyState = null;
    el("party-panel").hidden = true;
    el("party-qr").hidden = true;
    el("party-qr").removeAttribute("src");
    art(el("party-backdrop"), null);
    renderLyrics(null);
  }

  function refreshParty() {
    var request = ++partyRequest;
    partyLoading = true;
    api("party" + (partyLayout === "classic" ? "" : "?layout=" + partyLayout), null, function (error, value) {
      if (request !== partyRequest || view !== "party") return;
      partyLoading = false;
      if (error) {
        clearParty();
        label("list-status", message(error));
        return;
      }
      label("list-status", "");
      el("party-panel").hidden = false;
      renderParty(value);
    });
  }

  function controls() {
    var disabled = !player || !state || state.readOnly || pending;
    var buttons = el("results").querySelectorAll("button");
    var i;
    el("previous").disabled = el("next").disabled = el("playback").disabled = disabled;
    el("stop").disabled = disabled;
    el("shuffle").disabled = disabled || state.shuffle == null || state.queueLocked;
    el("repeat").disabled = disabled || state.repeat == null || state.queueLocked;
    el("volume").disabled = disabled || state.volume == null;
    el("volume-down").disabled = el("volume").disabled || state.volume <= 0;
    el("volume-up").disabled = el("volume").disabled || state.volume >= 100;
    for (i = 0; i < buttons.length; i += 1) buttons[i].disabled = disabled;
  }

  function renderState(value) {
    var serialized = JSON.stringify(value.players);
    var chooser = el("speaker");
    var current = value.current;
    var option;
    var i;
    if (serialized !== speakerOptions) {
      chooser.textContent = "";
      for (i = 0; i < value.players.length; i += 1) {
        option = document.createElement("option");
        option.value = value.players[i].id;
        option.textContent = value.players[i].name;
        chooser.appendChild(option);
      }
      speakerOptions = serialized;
    }
    chooser.disabled = !player || pending;
    chooser.value = player;
    label("title", current && current.title || text.nothing);
    label("artist", current && current.subtitle || "");
    label("output-status", value.state === "playing" ? text.playingOn : value.state === "paused" ? text.pausedOn : text.speaker);
    chooser.setAttribute("aria-label", text.speaker);
    el("shuffle").setAttribute("aria-pressed", String(value.shuffle === true));
    el("repeat").setAttribute("aria-pressed", String(value.repeat === "all" || value.repeat === "one"));
    label("repeat-label", value.repeat === "all" ? text.repeatAll : value.repeat === "one" ? text.repeatOne : text.repeatOff);
    el("repeat-one").hidden = value.repeat !== "one";
    label("playback-label", value.state === "playing" ? text.pause : text.play);
    if (value.state === "playing") {
      el("play-icon").setAttribute("hidden", "");
      el("pause-icon").removeAttribute("hidden");
    } else {
      el("pause-icon").setAttribute("hidden", "");
      el("play-icon").removeAttribute("hidden");
    }
    art(el("cover"), current && current.art);
    el("volume-wrap").hidden = value.volume == null;
    if (value.volume != null && !pending && !editingVolume) el("volume").value = value.volume;
    volumeFill();
    turntable();
    timeline();
    controls();
  }

  function refreshState() {
    var request = ++stateRequest;
    stateLoading = true;
    api("state?player=" + encodeURIComponent(preferred), null, function (error, value) {
      var previous = player;
      if (request !== stateRequest) return;
      stateLoading = false;
      if (error) {
        state = null;
        player = "";
        label("connection", message(error));
        el("speaker").disabled = true;
        turntable();
        controls();
        return;
      }
      state = value;
      stateAt = Date.now();
      player = value.player || "";
      if (!preferred) preferred = player;
      label("connection", !player ? text.noSpeakers : value.readOnly ? text.readOnly : "");
      renderState(value);
      if (view === "queue" && previous !== player) load(0);
    });
  }

  function action(name, uri, volume) {
    if (!player || !state || state.readOnly || pending) return;
    pending = true;
    stateRequest += 1;
    controls();
    el("speaker").disabled = true;
    label("notice", "");
    api("action", { player: player, action: name, uri: uri, volume: volume }, function (error) {
      pending = false;
      if (name === "volume" && state) {
        if (!error) state.volume = volume;
        el("volume").value = state.volume;
        volumeFill();
      }
      label("notice", error ? message(error) : name === "add" ? text.queued : name === "play" ? text.starting : "");
      controls();
      refreshState();
      if (view === "queue") load(0);
    });
  }

  function itemButton(row, item, name) {
    var button = document.createElement("button");
    button.type = "button";
    button.textContent = text[name];
    button.setAttribute("aria-label", text[name] + ": " + item.title);
    button.onclick = function () { action(name, item.uri); };
    row.appendChild(button);
  }

  function renderItems(items) {
    var i;
    for (i = 0; i < items.length; i += 1) {
      var item = items[i];
      var row = document.createElement("li");
      var thumb = document.createElement("div");
      var img = document.createElement("img");
      var heading = document.createElement("div");
      var subtitle = document.createElement("div");
      row.className = "item";
      thumb.className = "thumb";
      thumb.setAttribute("aria-hidden", "true");
      img.alt = "";
      art(img, item.art);
      thumb.appendChild(img);
      row.appendChild(thumb);
      heading.className = "item-text";
      heading.textContent = item.title;
      subtitle.className = "item-subtitle";
      subtitle.textContent = item.subtitle || "";
      heading.appendChild(subtitle);
      row.appendChild(heading);
      if (item.uri) {
        itemButton(row, item, "play");
        itemButton(row, item, "add");
      }
      el("results").appendChild(row);
    }
    controls();
  }

  function load(offset) {
    var request = ++listRequest;
    var path;
    var query;
    var priorPage = nextPage;
    if (!offset) el("results").textContent = "";
    nextPage = null;
    el("more").hidden = true;
    if (view === "search") {
      query = el("query").value.trim();
      if (query.length < 2) return label("list-status", query ? text.searchShort : text.searchHint);
      path = "search?q=" + encodeURIComponent(query);
    } else if (view === "queue") {
      if (!player) return label("list-status", text.noSpeakers);
      path = "queue?player=" + encodeURIComponent(player);
    } else {
      path = "library?tab=" + view + "&offset=" + offset;
    }
    label("list-status", text.loading);
    api(path, null, function (error, value) {
      if (request !== listRequest) return;
      if (error) {
        nextPage = offset ? priorPage : null;
        el("more").hidden = nextPage === null;
        return label("list-status", message(error));
      }
      renderItems(value.items);
      nextPage = value.next == null ? null : value.next;
      el("more").hidden = nextPage === null;
      label("list-status", el("results").children.length ? "" : text.empty);
    });
  }

  function switchView(selected) {
    var i;
    var screen;
    if (view === "party" && selected === "party") return;
    view = selected;
    screen = view === "now" ? "now" : view === "party" ? "party" : "library";
    for (i = 0; i < nav.length; i += 1) nav[i].setAttribute("aria-pressed", String(nav[i].getAttribute("data-view") === view));
    for (i = 0; i < screens.length; i += 1) screens[i].setAttribute("aria-pressed", String(screens[i].getAttribute("data-screen") === screen));
    label("section-title", text[view] || "");
    el("collection").hidden = view === "now";
    el("views").hidden = view === "party";
    el("search-form").hidden = view !== "search";
    el("refresh").hidden = view !== "queue";
    el("now-panel").hidden = view !== "now";
    el("app-header").hidden = view === "now";
    turntable();
    el("connection").hidden = view === "party";
    el("party-layout-picker").hidden = view !== "party";
    el("results").hidden = view === "party";
    if (view === "party") {
      listRequest += 1;
      el("party-panel").setAttribute("data-layout", partyLayout);
      el("more").hidden = true;
      label("list-status", text.loading);
      refreshParty();
      return;
    }
    partyRequest += 1;
    partyLoading = false;
    clearParty();
    if (view === "now") {
      listRequest += 1;
      return;
    }
    load(0);
  }

  el("party-layout").onchange = function () {
    partyLayout = validPartyLayout(this.value);
    try { window.localStorage.setItem(partyLayoutKey, partyLayout); } catch (ignore) {}
    if (view !== "party") return;
    el("party-panel").setAttribute("data-layout", partyLayout);
    if (partyState) {
      renderPartyList("party-queue", partyState.upcoming);
      partyLists = "";
      el("party-recent").hidden = true;
      art(el("party-backdrop"), partyLayout !== "classic" && partyState.current && partyState.current.art);
      renderLyrics(null);
      if (partyLayout === "lyrics") label("party-lyrics-status", text.loading);
    } else label("list-status", text.loading);
    refreshParty();
  };

  el("speaker").onchange = function () {
    preferred = el("speaker").value;
    try { window.localStorage.setItem(speakerKey, preferred); } catch (ignore) {}
    state = null;
    player = "";
    editingVolume = false;
    turntable();
    label("notice", "");
    if (view === "queue") load(0);
    controls();
    refreshState();
  };
  for (index = 0; index < nav.length; index += 1) {
    nav[index].onclick = function () { switchView(this.getAttribute("data-view")); };
  }
  for (index = 0; index < screens.length; index += 1) {
    screens[index].onclick = function () {
      var selected = this.getAttribute("data-screen");
      switchView(selected === "library" ? "albums" : selected);
    };
  }
  el("search-form").onsubmit = function (event) {
    event.preventDefault();
    load(0);
  };
  el("more").onclick = function () { if (nextPage !== null) load(nextPage); };
  el("refresh").onclick = function () { load(0); };
  el("previous").onclick = function () { action("previous"); };
  el("playback").onclick = function () { if (state) action(state.state === "playing" ? "pause" : "resume"); };
  el("next").onclick = function () { action("next"); };
  el("stop").onclick = function () { action("stop"); };
  el("shuffle").onclick = function () { action("shuffle"); };
  el("repeat").onclick = function () { action("repeat"); };
  el("volume").oninput = function () { editingVolume = true; volumeFill(); };
  el("volume").onchange = function () {
    editingVolume = false;
    action("volume", null, Number(this.value));
  };
  el("volume").onblur = function () {
    editingVolume = false;
    if (!pending && state && state.volume != null) this.value = state.volume;
    volumeFill();
  };
  el("volume-down").onclick = function () { if (state && state.volume > 0) action("volume", null, Math.max(0, state.volume - 5)); };
  el("volume-up").onclick = function () { if (state && state.volume != null && state.volume < 100) action("volume", null, Math.min(100, state.volume + 5)); };
  document.addEventListener("visibilitychange", turntable);
  refreshState();
  switchView(view);
  window.setInterval(function () {
    if (document.hidden) return;
    if (!pending && !stateLoading) refreshState();
    if (view === "party" && partyLayout === "lyrics" && !partyLoading) refreshParty();
  }, 5000);
  window.setInterval(function () {
    if (view === "party" && partyLayout !== "lyrics" && !partyLoading && !document.hidden) refreshParty();
  }, 15000);
  window.setInterval(function () { timeline(); partyTimeline(); }, 1000);
  window.setInterval(syncLyrics, 200);
}());
