(function () {
  "use strict";

  var labels = {
    en: {
      speaker: "Speaker", now: "Now playing", previous: "Previous", play: "Play", pause: "Pause", stop: "Stop",
      nextTrack: "Next", volume: "Volume", volumeDown: "Volume down", volumeUp: "Volume up",
      shuffle: "Shuffle", repeatOff: "Repeat off", repeatAll: "Repeat all", repeatOne: "Repeat one",
      playingOn: "Playing on", pausedOn: "Paused on", queueLocked: "Shuffle and repeat are fixed for a dynamic queue.",
      library: "Library", explore: "Explore", albums: "Albums", playlists: "Playlists", tracks: "Tracks",
      exploreBack: "Back to Explore", topPicks: "Top picks for you", browseGenres: "Browse by genre",
      showAll: "Show all", showLess: "Show less", explorePartial: "Some Explore content is unavailable.",
      recently_played: "Recently played", recently_added_albums: "Recently added albums",
      recently_added_tracks: "Recently added tracks", in_progress_items: "In progress",
      favorite_playlists: "Favorite playlists", artists: "Artists",
      radio: "Radio", search: "Search", queue: "Up next", more: "Load more", refresh: "Refresh queue",
      libraryLayout: "Library layout", listView: "List", gridView: "Grid",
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
      partyRecent: "Previous tracks", partyNoLyrics: "No lyrics available for this track.", partyLyricsSoon: "Lyrics will start shortly.",
      playerLayout: "Player layout", recordLayout: "Record", loungeLayout: "Music & speakers",
      music: "Music", speakers: "Speakers", playOn: "Play on", close: "Close", ready: "Ready",
      pickMusic: "Pick something to play", moveHere: "Move the music here", transfer: "Move here",
      joinSpeaker: "Add speaker", leaveSpeaker: "Remove speaker", selectedSpeaker: "Selected speaker",
      groupingUnavailable: "These speakers cannot be grouped.", transferUnavailable: "No active queue to move.",
      moved: "Music moved.", joined: "Speaker added.", left: "Speaker removed.",
      appearance: "Appearance", theme: "Theme", themeDefault: "Default", themeNewYear: "New Year 2027",
      themeChristmas: "Christmas", themeSpring: "Spring"
    },
    da: {
      speaker: "Højttaler", now: "Afspilles nu", previous: "Forrige", play: "Afspil", pause: "Pause", stop: "Stop",
      nextTrack: "Næste", volume: "Lydstyrke", volumeDown: "Skru ned", volumeUp: "Skru op",
      shuffle: "Bland", repeatOff: "Gentagelse fra", repeatAll: "Gentag alle", repeatOne: "Gentag ét",
      playingOn: "Afspiller på", pausedOn: "På pause på", queueLocked: "Blanding og gentagelse er låst for en dynamisk kø.",
      library: "Bibliotek", explore: "Udforsk", albums: "Album", playlists: "Playlister", tracks: "Numre",
      exploreBack: "Tilbage til Udforsk", topPicks: "Udvalgt til dig", browseGenres: "Udforsk efter genre",
      showAll: "Vis alle", showLess: "Vis færre", explorePartial: "Noget indhold i Udforsk er ikke tilgængeligt.",
      recently_played: "Senest afspillet", recently_added_albums: "Senest tilføjede album",
      recently_added_tracks: "Senest tilføjede numre", in_progress_items: "I gang",
      favorite_playlists: "Favoritplaylister", artists: "Kunstnere",
      radio: "Radio", search: "Søg", queue: "Næste i køen", more: "Indlæs flere", refresh: "Opdater kø",
      libraryLayout: "Bibliotekslayout", listView: "Liste", gridView: "Gitter",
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
      partyRecent: "Tidligere numre", partyNoLyrics: "Der er ingen sangtekst til dette nummer.", partyLyricsSoon: "Sangteksten starter snart.",
      playerLayout: "Afspillerlayout", recordLayout: "Pladespiller", loungeLayout: "Musik og højttalere",
      music: "Musik", speakers: "Højttalere", playOn: "Afspil på", close: "Luk", ready: "Klar",
      pickMusic: "Vælg noget at afspille", moveHere: "Flyt musikken hertil", transfer: "Flyt hertil",
      joinSpeaker: "Tilføj højttaler", leaveSpeaker: "Fjern højttaler", selectedSpeaker: "Valgt højttaler",
      groupingUnavailable: "Disse højttalere kan ikke grupperes.", transferUnavailable: "Ingen aktiv kø at flytte.",
      moved: "Musikken er flyttet.", joined: "Højttaleren er tilføjet.", left: "Højttaleren er fjernet.",
      appearance: "Udseende", theme: "Tema", themeDefault: "Standard", themeNewYear: "Nytår 2027",
      themeChristmas: "Jul", themeSpring: "Forår"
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
  var libraryLayoutKey = "ipad-player-library-layout";
  var partyLists = "";
  var lyricIndex = -2;
  var exploreFeatured = {};
  var exploreCount = 0;
  var exploreDetail = null;
  var exploreOffset = null;
  var nav = document.querySelectorAll("[data-view]");
  var screens = document.querySelectorAll("[data-screen]");
  var localized = document.querySelectorAll("[data-label]");
  var speakerKey = "ipad-player-speaker";
  var speakerOptions = "";
  var playerLayout = "record";
  var playerLayoutKey = "ipad-player-layout";
  var themeKey = "ipad-player-theme";
  var speakerState = null;
  var speakerRequest = 0;
  var speakerLoading = false;
  var speakerPending = false;
  var speakerEditing = null;
  var speakerSignature = "";
  var loungeRequest = 0;
  var loungePicksLoaded = false;
  var dialogFocus = null;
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
  try { setLibraryLayout(window.localStorage.getItem(libraryLayoutKey)); } catch (ignore) { setLibraryLayout("list"); }
  el("library-layout").setAttribute("aria-label", text.libraryLayout);
  el("party-layout").value = partyLayout;
  el("query").placeholder = text.search;
  el("lounge-tabs").setAttribute("aria-label", text.music + " / " + text.speakers);
  try { playerLayout = validPlayerLayout(window.localStorage.getItem(playerLayoutKey)); } catch (ignore) {}
  document.body.setAttribute("data-player-layout", playerLayout);
  el("player-layout").value = playerLayout;
  el("player-layout").setAttribute("aria-label", text.playerLayout);
  el("theme").setAttribute("aria-label", text.theme);
  el("appearance-controls").setAttribute("aria-label", text.appearance);
  try { setTheme(window.localStorage.getItem(themeKey)); } catch (ignore) { setTheme("default"); }

  function validPlayerLayout(value) { return value === "lounge" ? "lounge" : "record"; }

  function setTheme(value) {
    var theme = value === "new-year-2027" || value === "christmas" || value === "spring" ? value : "default";
    document.body.setAttribute("data-theme", theme);
    el("theme").value = theme;
  }

  function setLibraryLayout(value) {
    var layout = value === "grid" ? "grid" : "list";
    el("results").setAttribute("data-layout", layout);
    el("layout-list").setAttribute("aria-pressed", String(layout === "list"));
    el("layout-grid").setAttribute("aria-pressed", String(layout === "grid"));
  }

  function chooseLibraryLayout(value) {
    setLibraryLayout(value);
    try { window.localStorage.setItem(libraryLayoutKey, value); } catch (ignore) {}
  }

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
    el("record").setAttribute("data-spinning", String(playing && playerLayout === "record" && view === "now" && !document.hidden));
  }

  function volumeFill() {
    var value = Math.max(0, Math.min(100, Number(el("volume").value) || 0));
    el("volume").style.background = "linear-gradient(to right, var(--theme-accent, " +
      (playerLayout === "lounge" ? "#ed604d" : "#a52222") + ") " + value + "%, var(--theme-track, #393e40) " + value + "%)";
    label("volume-value", value);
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
    var disabled = !player || !state || state.readOnly || pending || speakerPending;
    var buttons = el("results").querySelectorAll("button");
    var i;
    var exploreButtons = el("explore-panel").querySelectorAll(".explore-play");
    el("speaker").disabled = !player || pending || speakerPending;
    el("open-play-on").disabled = !player || pending || speakerPending;
    el("previous").disabled = el("next").disabled = el("playback").disabled = disabled;
    el("stop").disabled = disabled;
    el("shuffle").disabled = disabled || state.shuffle == null || state.queueLocked;
    el("repeat").disabled = disabled || state.repeat == null || state.queueLocked;
    el("volume").disabled = disabled || state.volume == null;
    el("volume-down").disabled = el("volume").disabled || state.volume <= 0;
    el("volume-up").disabled = el("volume").disabled || state.volume >= 100;
    for (i = 0; i < buttons.length; i += 1) buttons[i].disabled = disabled;
    for (i = 0; i < exploreButtons.length; i += 1) exploreButtons[i].disabled = disabled;
    buttons = el("lounge-picks").querySelectorAll("button");
    for (i = 0; i < buttons.length; i += 1) buttons[i].disabled = disabled;
    speakerControls();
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
    label("artist", current && current.subtitle || (playerLayout === "lounge" && !current ? text.pickMusic : ""));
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
    art(el("square-cover"), current && current.art);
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
        speakerRequest += 1;
        speakerLoading = false;
        speakerState = null;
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
      if (playerLayout === "lounge" && view !== "party" && previous !== player) refreshSpeakers();
    });
  }

  function action(name, uri, volume) {
    if (!player || !state || state.readOnly || pending || speakerPending) return;
    pending = true;
    stateRequest += 1;
    controls();
    el("speaker").disabled = true;
    label("notice", "");
    label("explore-action-status", "");
    api("action", { player: player, action: name, uri: uri, volume: volume }, function (error) {
      pending = false;
      if (name === "volume" && state) {
        if (!error) state.volume = volume;
        el("volume").value = state.volume;
        volumeFill();
      }
      label("notice", error ? message(error) : name === "add" ? text.queued : name === "play" ? text.starting : "");
      label("explore-action-status", error ? message(error) : name === "add" ? text.queued : name === "play" ? text.starting : "");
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
    button.className = "item-" + name;
    button.onclick = function () { action(name, item.uri); };
    row.appendChild(button);
  }

  function exploreTitle(row) {
    return row.key && Object.prototype.hasOwnProperty.call(text, row.key) ? text[row.key] : row.title;
  }

  function exploreCard(item, featured, category) {
    var card = document.createElement("article");
    var cover = document.createElement("button");
    var img = document.createElement("img");
    var name = document.createElement("div");
    var sub = document.createElement("div");
    var add = document.createElement("button");
    card.className = featured ? "explore-card featured-card" : "explore-card";
    cover.type = "button";
    cover.className = "explore-cover explore-play";
    cover.setAttribute("aria-label", text.play + ": " + item.title);
    cover.onclick = function () { action("play", item.uri); };
    img.alt = "";
    art(img, item.art);
    cover.appendChild(img);
    card.appendChild(cover);
    if (featured) {
      var badge = document.createElement("div");
      badge.className = "featured-category";
      badge.textContent = category;
      card.appendChild(badge);
    }
    name.className = "explore-card-title";
    name.textContent = item.title;
    sub.className = "explore-card-subtitle";
    sub.textContent = item.subtitle || text[item.type === "radio" ? "radio" : item.type + "s"] || item.type;
    card.appendChild(name);
    card.appendChild(sub);
    add.type = "button";
    add.className = "explore-add explore-play";
    add.textContent = text.add;
    add.setAttribute("aria-label", text.add + ": " + item.title);
    add.onclick = function () { action("add", item.uri); };
    card.appendChild(add);
    return card;
  }

  function exploreRow(row, items, next, details) {
    var section = document.createElement("section");
    var heading = document.createElement("div");
    var title = document.createElement("h3");
    var grid = document.createElement("div");
    var all;
    var i;
    section.className = "explore-row";
    heading.className = "explore-heading";
    title.textContent = exploreTitle(row);
    heading.appendChild(title);
    if (next !== null && !details) {
      all = document.createElement("button");
      all.type = "button";
      all.textContent = text.showAll;
      all.onclick = function () { openExploreSection(row); };
      heading.appendChild(all);
    }
    section.appendChild(heading);
    grid.className = details ? "explore-grid" : "explore-rail";
    for (i = 0; i < items.length; i += 1) grid.appendChild(exploreCard(items[i], false, ""));
    section.appendChild(grid);
    return section;
  }

  function showExploreBack(show) {
    el("explore-back").hidden = !show;
    el("explore-featured").hidden = true;
    el("explore-genres").hidden = true;
    el("explore-more").hidden = true;
    el("explore-sections").textContent = "";
    label("explore-action-status", "");
  }

  function openExploreSection(row) {
    exploreDetail = row;
    showExploreBack(true);
    label("section-title", exploreTitle(row));
    loadExploreSection(0);
  }

  function loadExploreSection(offset) {
    var request = ++listRequest;
    var row = exploreDetail;
    el("explore-more").hidden = true;
    label("list-status", text.loading);
    api("explore/section?id=" + encodeURIComponent(row.id) + "&offset=" + offset, null, function (error, value) {
      if (request !== listRequest || view !== "explore") return;
      if (error) {
        exploreOffset = offset;
        el("explore-more").hidden = false;
        return label("list-status", message(error));
      }
      if (!offset) {
        el("explore-sections").textContent = "";
        el("explore-sections").appendChild(exploreRow(row, value.items, null, true));
      } else {
        var grid = el("explore-sections").querySelector(".explore-grid");
        var i;
        for (i = 0; i < value.items.length; i += 1) grid.appendChild(exploreCard(value.items[i], false, ""));
      }
      exploreOffset = value.next;
      el("explore-more").hidden = exploreOffset === null;
      label("list-status", value.items.length || offset ? "" : text.empty);
      controls();
    });
  }

  function openExploreGenre(genre) {
    var request = ++listRequest;
    exploreDetail = null;
    showExploreBack(true);
    label("section-title", genre.title);
    label("list-status", text.loading);
    api("explore/genre?id=" + encodeURIComponent(genre.id), null, function (error, value) {
      var i;
      if (request !== listRequest || view !== "explore") return;
      if (error) return label("list-status", message(error));
      for (i = 0; i < value.sections.length; i += 1) {
        el("explore-sections").appendChild(exploreRow(value.sections[i], value.sections[i].items, null, false));
      }
      label("list-status", value.sections.length ? "" : text.empty);
      controls();
    });
  }

  function renderGenres(genres, expanded) {
    var list = el("explore-genre-list");
    var i;
    var button;
    list.textContent = "";
    for (i = 0; i < genres.length && (expanded || i < 8); i += 1) {
      button = document.createElement("button");
      button.type = "button";
      button.className = "explore-genre";
      button.textContent = genres[i].title;
      button.onclick = (function (genre) { return function () { openExploreGenre(genre); }; }(genres[i]));
      list.appendChild(button);
    }
    el("explore-genres").hidden = !genres.length;
    el("explore-genres-more").hidden = genres.length <= 8;
    label("explore-genres-more", expanded ? text.showLess : text.showAll);
    el("explore-genres-more").onclick = function () { renderGenres(genres, !expanded); };
  }

  function loadExplore() {
    var request = ++listRequest;
    exploreDetail = null;
    exploreFeatured = {};
    exploreCount = 0;
    showExploreBack(false);
    el("explore-picks").textContent = "";
    label("section-title", text.explore);
    label("list-status", text.loading);
    api("explore", null, function (error, value) {
      var i;
      var remaining;
      var shown = 0;
      var failed = false;
      if (request !== listRequest || view !== "explore") return;
      if (error) return label("list-status", message(error));
      renderGenres(value.genres, false);
      remaining = value.sections.length;
      function finish() {
        if (remaining) return;
        label("list-status", value.partial || failed ? text.explorePartial :
          shown || value.genres.length ? "" : text.empty);
      }
      function loadRow(row) {
        var slot = document.createElement("div");
        el("explore-sections").appendChild(slot);
        api("explore/section?id=" + encodeURIComponent(row.id), null, function (rowError, result) {
          var j;
          var item;
          if (request !== listRequest || view !== "explore") return;
          remaining -= 1;
          if (rowError) failed = true;
          else if (result.items.length) {
            shown += 1;
            slot.appendChild(exploreRow(row, result.items, result.next, false));
            for (j = 0; j < result.items.length && exploreCount < 7; j += 1) {
              item = result.items[j];
              if (!Object.prototype.hasOwnProperty.call(exploreFeatured, item.uri)) {
                exploreFeatured[item.uri] = true;
                exploreCount += 1;
                el("explore-picks").appendChild(exploreCard(item, true, exploreTitle(row)));
                el("explore-featured").hidden = false;
              }
            }
            controls();
          }
          finish();
        });
      }
      for (i = 0; i < value.sections.length; i += 1) loadRow(value.sections[i]);
      finish();
    });
  }

  function renderItems(items) {
    var i;
    for (i = 0; i < items.length; i += 1) {
      var item = items[i];
      var row = document.createElement("li");
      var thumb = document.createElement(playerLayout === "lounge" && item.uri ? "button" : "div");
      var img = document.createElement("img");
      var heading = document.createElement("div");
      var subtitle = document.createElement("div");
      row.className = "item" + (view === "artists" ? " artist-item" : "");
      thumb.className = "thumb";
      if (playerLayout === "lounge" && item.uri) {
        thumb.type = "button";
        thumb.setAttribute("aria-label", text.play + ": " + item.title);
        thumb.onclick = (function (media) { return function () { action("play", media.uri); }; }(item));
      } else thumb.setAttribute("aria-hidden", "true");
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

  function loadLoungePicks() {
    var request = ++loungeRequest;
    loungePicksLoaded = true;
    el("lounge-picks").textContent = "";
    api("explore", null, function (error, value) {
      var remaining;
      var rows = [];
      var seen = {};
      var count = 0;
      var i;
      if (request !== loungeRequest || playerLayout !== "lounge") return;
      if (error) { loungePicksLoaded = false; return; }
      remaining = Math.min(3, value.sections.length);
      function finish() {
        var j;
        var k;
        var item;
        var button;
        if (remaining) return;
        for (j = 0; j < rows.length && count < 3; j += 1) {
          for (k = 0; rows[j] && k < rows[j].length && count < 3; k += 1) {
            item = rows[j][k];
            if (Object.prototype.hasOwnProperty.call(seen, item.uri)) continue;
            seen[item.uri] = true;
            count += 1;
            button = document.createElement("button");
            button.type = "button";
            button.textContent = item.title;
            button.setAttribute("aria-label", text.play + ": " + item.title);
            button.onclick = (function (media) { return function () { action("play", media.uri); }; }(item));
            el("lounge-picks").appendChild(button);
          }
        }
        controls();
      }
      function loadRow(row, position) {
        api("explore/section?id=" + encodeURIComponent(row.id), null, function (rowError, result) {
          if (request !== loungeRequest || playerLayout !== "lounge") return;
          rows[position] = rowError ? [] : result.items;
          remaining -= 1;
          finish();
        });
      }
      for (i = 0; i < Math.min(3, value.sections.length); i += 1) loadRow(value.sections[i], i);
      finish();
    });
  }

  function speakerControls() {
    var disabled = !state || !player || state.readOnly || pending || speakerPending || !speakerState || speakerState.readOnly;
    var buttons = el("speaker-list").querySelectorAll(".speaker-action");
    var dialogButtons = el("play-on-list").querySelectorAll(".speaker-action");
    var sliders = el("speaker-list").querySelectorAll(".speaker-volume");
    var dialogSliders = el("play-on-list").querySelectorAll(".speaker-volume");
    var source = null;
    var i;
    for (i = 0; i < buttons.length; i += 1) buttons[i].disabled = disabled || buttons[i].getAttribute("data-allowed") !== "true";
    for (i = 0; i < dialogButtons.length; i += 1) dialogButtons[i].disabled = disabled || dialogButtons[i].getAttribute("data-allowed") !== "true";
    for (i = 0; i < sliders.length; i += 1) sliders[i].disabled = disabled;
    for (i = 0; i < dialogSliders.length; i += 1) dialogSliders[i].disabled = disabled;
    if (speakerState && state && state.state !== "playing") {
      for (i = 0; i < speakerState.players.length; i += 1) {
        if (speakerState.players[i].state === "playing" && speakerState.players[i].canTransfer) {
          source = speakerState.players[i];
          break;
        }
      }
    }
    label("move-music", text.moveHere + (source ? " (" + source.name + ")" : ""));
    el("move-music").hidden = playerLayout !== "lounge" || view === "party" || !source;
    el("move-music").disabled = disabled || !source;
    el("move-music").onclick = function () { if (source) speakerAction(source.id, "transfer", player); };
  }

  function speakerAction(id, name, target, volume) {
    if (!state || !player || state.readOnly || !speakerState || speakerState.readOnly || pending || speakerPending) return;
    speakerPending = true;
    stateRequest += 1;
    speakerRequest += 1;
    speakerLoading = false;
    controls();
    label("play-on-status", "");
    label("speaker-status", "");
    api("action", { player: id, action: name, target: target, volume: volume }, function (error) {
      var notice = error ? message(error) : name === "transfer" ? text.moved : name === "group" ? text.joined : name === "ungroup" ? text.left : "";
      speakerPending = false;
      speakerEditing = null;
      speakerSignature = "";
      label("notice", notice);
      label("play-on-status", notice);
      label("speaker-status", notice);
      controls();
      refreshState();
      refreshSpeakers();
    });
  }

  function speakerCard(entry, dialog) {
    var card = document.createElement("article");
    var heading = document.createElement("div");
    var icon = document.createElement("span");
    var name = document.createElement("button");
    var title = document.createElement("strong");
    var subtitle = document.createElement("span");
    var join = document.createElement("button");
    var volume;
    var slider;
    var amount;
    var move;
    card.className = "speaker-card";
    heading.className = "speaker-card-heading";
    icon.className = "speaker-symbol";
    icon.innerHTML = entry.state === "playing" ?
      '<svg viewBox="0 0 24 24"><rect x="2" y="13" width="4" height="7" rx="1"/><rect x="10" y="9" width="4" height="11" rx="1"/><rect x="18" y="4" width="4" height="16" rx="1"/></svg>' :
      '<svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="7" r="1.5"/><circle cx="12" cy="15" r="3" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("data-playing", String(entry.state === "playing"));
    heading.appendChild(icon);
    name.type = "button";
    name.className = "speaker-name";
    name.setAttribute("aria-label", text.speaker + ": " + entry.name);
    title.textContent = entry.name;
    subtitle.textContent = entry.title && entry.state !== "idle" ? entry.title : text.ready;
    name.appendChild(title);
    name.appendChild(subtitle);
    name.onclick = function () {
      if (pending || speakerPending) return;
      el("speaker").value = entry.id;
      el("speaker").onchange();
      closePlayOn();
    };
    heading.appendChild(name);
    join.type = "button";
    join.className = "speaker-action speaker-join";
    join.textContent = entry.grouped ? "−" : "+";
    join.setAttribute("aria-label", (entry.grouped ? text.leaveSpeaker : text.joinSpeaker) + ": " + entry.name);
    join.setAttribute("data-allowed", String(entry.grouped ? entry.canUngroup : entry.canGroup));
    join.onclick = function () {
      if (entry.grouped ? entry.canUngroup : entry.canGroup) speakerAction(player, entry.grouped ? "ungroup" : "group", entry.id);
    };
    if (entry.id !== player) heading.appendChild(join);
    else {
      join.textContent = "✓";
      join.setAttribute("aria-label", text.selectedSpeaker);
      join.setAttribute("data-allowed", "false");
      heading.appendChild(join);
    }
    card.appendChild(heading);
    if (entry.volume != null) {
      volume = document.createElement("div");
      volume.className = "speaker-card-volume";
      slider = document.createElement("input");
      slider.type = "range";
      slider.min = "0";
      slider.max = "100";
      slider.value = entry.volume;
      slider.className = "speaker-volume";
      slider.setAttribute("aria-label", text.volume + ": " + entry.name);
      amount = document.createElement("span");
      amount.textContent = entry.volume;
      amount.setAttribute("aria-hidden", "true");
      function fill() {
        var value = Math.max(0, Math.min(100, Number(slider.value) || 0));
        slider.style.background = "linear-gradient(to right, var(--theme-accent, #ed604d) " + value +
          "%, var(--theme-track, #444) " + value + "%)";
        amount.textContent = value;
      }
      slider.oninput = function () { speakerEditing = entry.id; fill(); };
      slider.onchange = function () {
        speakerEditing = null;
        speakerAction(entry.id, "volume", null, Number(slider.value));
      };
      slider.onblur = function () { speakerEditing = null; };
      fill();
      volume.appendChild(slider);
      volume.appendChild(amount);
      card.appendChild(volume);
    }
    if (entry.canTransfer && state && state.state !== "playing") {
      move = document.createElement("button");
      move.type = "button";
      move.className = "speaker-action speaker-transfer";
      move.textContent = text.transfer;
      move.setAttribute("aria-label", text.moveHere + ": " + entry.name);
      move.setAttribute("data-allowed", "true");
      move.onclick = function () { speakerAction(entry.id, "transfer", player); };
      card.appendChild(move);
    }
    if (dialog) card.setAttribute("data-dialog", "true");
    return card;
  }

  function renderSpeakers() {
    var i;
    var focused = !el("play-on-overlay").hidden && document.activeElement &&
      document.activeElement.getAttribute && document.activeElement.getAttribute("aria-label");
    el("speaker-list").textContent = "";
    el("play-on-list").textContent = "";
    if (speakerState) {
      for (i = 0; i < speakerState.players.length; i += 1) {
        el("speaker-list").appendChild(speakerCard(speakerState.players[i], false));
        if (speakerState.players[i].id !== player) el("play-on-list").appendChild(speakerCard(speakerState.players[i], true));
      }
    }
    speakerControls();
    if (focused) {
      var buttons = el("play-on-list").querySelectorAll("button");
      var restored = false;
      for (i = 0; i < buttons.length; i += 1) {
        if (buttons[i].getAttribute("aria-label") === focused && buttons[i].focus) {
          buttons[i].focus();
          restored = true;
          break;
        }
      }
      if (!restored && el("play-on-close").focus) el("play-on-close").focus();
    }
  }

  function refreshSpeakers() {
    var request;
    if (playerLayout !== "lounge" || view === "party" || !player || speakerPending || speakerEditing) return;
    request = ++speakerRequest;
    speakerLoading = true;
    if (!speakerState) label("speaker-status", text.loading);
    api("speakers?player=" + encodeURIComponent(player), null, function (error, value) {
      var signature;
      if (request !== speakerRequest || playerLayout !== "lounge" || view === "party") return;
      speakerLoading = false;
      if (error) {
        speakerState = null;
        speakerSignature = "";
        renderSpeakers();
        label("speaker-status", message(error));
        label("play-on-status", message(error));
        return;
      }
      speakerState = value;
      if (el("speaker-status").textContent === text.loading) label("speaker-status", "");
      if (el("play-on-status").textContent === text.loading) label("play-on-status", "");
      signature = JSON.stringify(value);
      if (!speakerEditing && signature !== speakerSignature) {
        speakerSignature = signature;
        renderSpeakers();
      }
      speakerControls();
    });
  }

  function closePlayOn() {
    if (el("play-on-overlay").hidden) return;
    el("play-on-overlay").hidden = true;
    if (dialogFocus && dialogFocus.focus) dialogFocus.focus();
    dialogFocus = null;
  }

  el("theme").onchange = function () {
    setTheme(this.value);
    try { window.localStorage.setItem(themeKey, this.value); } catch (ignore) {}
  };
  el("player-layout").onchange = function () {
    playerLayout = validPlayerLayout(this.value);
    this.value = playerLayout;
    try { window.localStorage.setItem(playerLayoutKey, playerLayout); } catch (ignore) {}
    document.body.setAttribute("data-player-layout", playerLayout);
    speakerRequest += 1;
    speakerLoading = false;
    speakerState = null;
    speakerSignature = "";
    loungeRequest += 1;
    loungePicksLoaded = false;
    el("lounge-picks").textContent = "";
    volumeFill();
    if (state) renderState(state);
    switchView(view === "party" ? "party" : "now");
  };
  el("lounge-music").onclick = function () { switchView("playlists"); };
  el("lounge-speakers").onclick = function () { switchView("speakers"); };
  el("open-play-on").onclick = function () {
    if (!player || playerLayout !== "lounge") return;
    dialogFocus = document.activeElement || this;
    el("play-on-overlay").hidden = false;
    label("play-on-status", speakerState ? "" : text.loading);
    renderSpeakers();
    if (el("play-on-close").focus) el("play-on-close").focus();
    refreshSpeakers();
  };
  el("play-on-close").onclick = closePlayOn;
  el("play-on-overlay").onclick = function (event) { if (event.target === this) closePlayOn(); };
  document.addEventListener("keydown", function (event) {
    var focusable;
    var first;
    var last;
    if (el("play-on-overlay").hidden) return;
    if (event.key === "Escape" || event.keyCode === 27) { event.preventDefault(); closePlayOn(); }
    if (event.key === "Tab" || event.keyCode === 9) {
      focusable = el("play-on-dialog").querySelectorAll("button:not(:disabled), input:not(:disabled)");
      first = focusable[0];
      last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === el("play-on-dialog"))) {
        event.preventDefault(); if (last) last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); if (first) first.focus();
      }
    }
  });

  function switchView(selected) {
    var i;
    var screen;
    var lounge = playerLayout === "lounge" && selected !== "party";
    if (lounge && selected === "now") selected = "playlists";
    if (view === "party" && selected === "party") return;
    view = selected;
    screen = view === "now" ? "now" : view === "party" ? "party" : "library";
    document.body.setAttribute("data-screen", screen);
    for (i = 0; i < nav.length; i += 1) nav[i].setAttribute("aria-pressed", String(nav[i].getAttribute("data-view") === view));
    for (i = 0; i < screens.length; i += 1) screens[i].setAttribute("aria-pressed", String(screens[i].getAttribute("data-screen") === screen));
    label("section-title", text[view] || "");
    el("collection").hidden = view === "now";
    el("views").hidden = view === "party" || view === "speakers";
    el("search-form").hidden = view === "party" || view === "speakers" || (!lounge && view !== "search");
    el("refresh").hidden = view !== "queue";
    el("now-panel").hidden = view !== "now" && !lounge;
    turntable();
    el("connection").hidden = view === "party";
    el("party-layout-picker").hidden = view !== "party";
    el("library-layout").hidden = lounge || view === "now" || view === "party" || view === "explore";
    el("results").hidden = view === "party";
    el("explore-panel").hidden = view !== "explore";
    el("lounge-tabs").hidden = !lounge;
    el("speaker-panel").hidden = view !== "speakers";
    el("collection-content").hidden = view === "speakers";
    el("lounge-music").setAttribute("aria-pressed", String(view !== "speakers"));
    el("lounge-speakers").setAttribute("aria-pressed", String(view === "speakers"));
    el("lounge-picks").hidden = !lounge;
    el("open-play-on").hidden = !lounge;
    el("move-music").hidden = !lounge;
    if (lounge) {
      if (!loungePicksLoaded) loadLoungePicks();
      if (!speakerState && !speakerLoading) refreshSpeakers();
      speakerControls();
    } else {
      speakerRequest += 1;
      speakerLoading = false;
      speakerState = null;
      speakerSignature = "";
      closePlayOn();
    }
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
    if (view === "speakers") {
      listRequest += 1;
      return;
    }
    if (view === "now") {
      listRequest += 1;
      return;
    }
    if (view === "explore") {
      el("more").hidden = true;
      el("results").hidden = true;
      loadExplore();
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
    if (pending || speakerPending) return;
    preferred = el("speaker").value;
    try { window.localStorage.setItem(speakerKey, preferred); } catch (ignore) {}
    state = null;
    player = "";
    speakerState = null;
    speakerSignature = "";
    speakerRequest += 1;
    speakerLoading = false;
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
      switchView(selected === "library" ? playerLayout === "lounge" ? "playlists" : "explore" : selected);
    };
  }
  el("search-form").onsubmit = function (event) {
    event.preventDefault();
    if (view === "search") load(0);
    else switchView("search");
  };
  el("more").onclick = function () { if (nextPage !== null) load(nextPage); };
  el("refresh").onclick = function () { load(0); };
  el("layout-list").onclick = function () { chooseLibraryLayout("list"); };
  el("layout-grid").onclick = function () { chooseLibraryLayout("grid"); };
  el("explore-back").onclick = loadExplore;
  el("explore-more").onclick = function () { if (exploreDetail && exploreOffset !== null) loadExploreSection(exploreOffset); };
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
    if (playerLayout === "lounge" && view !== "party" && !speakerLoading && !speakerPending) refreshSpeakers();
  }, 5000);
  window.setInterval(function () {
    if (view === "party" && partyLayout !== "lyrics" && !partyLoading && !document.hidden) refreshParty();
  }, 15000);
  window.setInterval(function () { timeline(); partyTimeline(); }, 1000);
  window.setInterval(syncLyrics, 200);
}());
