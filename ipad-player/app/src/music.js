import QRCode from "qrcode";
import { randomUUID } from "node:crypto";
import { partyLyrics } from "./lyrics.js";

const tabs = new Map([
  ["albums", "album"], ["playlists", "playlist"], ["tracks", "track"], ["radio", "radio"], ["artists", "artist"],
]);
const types = [...tabs.values()];
const pageSize = 24;
const playableUri = /^[a-z0-9_.-]+:\/\/(?:artist|album|playlist|track|radio)\/\S{1,400}$/i;
const imageId = /^[a-f0-9]{64}$/i;
const transport = new Map([
  ["resume", "play"], ["pause", "pause"], ["stop", "stop"], ["previous", "previous"], ["next", "next"],
]);

export class RequestError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
  }
}

function serverUrl(value) {
  if (!value) return "";
  try {
    const url = new URL(value);
    if (["http:", "https:"].includes(url.protocol) && !url.username && !url.password && !url.search && !url.hash) {
      return url.origin + url.pathname.replace(/\/+$/, "");
    }
  } catch {}
  throw new Error("Music Assistant URL must be HTTP(S), without credentials, query, or fragment.");
}

function list(value) {
  if (!Array.isArray(value)) throw new RequestError(502, "upstream");
  return value;
}

function artwork(item, fallback) {
  const images = [fallback, item?.image, ...(item?.metadata?.images ?? []), ...(item?.album?.metadata?.images ?? [])];
  return images.find((image) => typeof image?.proxy_id === "string" && imageId.test(image.proxy_id))?.proxy_id ?? null;
}

function card(item) {
  const uri = item?.uri;
  if (!types.includes(item?.media_type) || item.available === false || typeof uri !== "string" ||
      !playableUri.test(uri) || /^(https?|file|ftp|data|javascript):/i.test(uri)) return null;
  return {
    uri, type: item.media_type, title: item.name || "",
    subtitle: item.artists?.map(({ name }) => name).filter(Boolean).join(", ") || item.album?.name || "",
    art: artwork(item),
  };
}

function queueItem(item) {
  if (!item) return null;
  return {
    title: item.name || item.media_item?.name || "",
    subtitle: [item.media_item?.artists?.map(({ name }) => name).filter(Boolean).join(", "),
      item.media_item?.album?.name].filter(Boolean).join(" · "),
    art: artwork(item.media_item, item.image),
    duration: Math.max(0, Number(item.duration) || 0),
  };
}

function playbackOwner(player, available) {
  const byId = new Map(available.map((entry) => [entry.player_id, entry]));
  const leader = byId.get(player.synced_to) ?? player;
  return byId.get(leader.active_group ?? player.active_group) ?? leader;
}

function playbackState(player, queue) {
  if (player.playback_state === "playing" || queue?.state === "playing") return "playing";
  return player.playback_state === "paused" || queue?.state === "paused" ? "paused" : "idle";
}

function playerArtwork(media) {
  if (typeof media?.image_url !== "string") return null;
  // Rebuild the request using the configured server, never the host in the metadata.
  return media.image_url.match(/\/imageproxy\/([a-f0-9]{64})(?=[?#]|$)/i)?.[1] ?? null;
}

function playerVolume(player) {
  return Number.isInteger(player.volume_level) && player.supported_features?.includes("volume_set")
    ? player.volume_level : null;
}

function grouping(selected, member, available) {
  const leader = playbackOwner(selected, available);
  const owner = playbackOwner(member, available);
  const grouped = member.player_id !== selected.player_id && owner.player_id === leader.player_id;
  return {
    grouped,
    canGroup: !grouped && member.player_id !== leader.player_id &&
      Boolean(leader.can_group_with?.includes(member.player_id)),
    canUngroup: grouped && member.player_id !== leader.player_id &&
      !leader.static_group_members?.includes(member.player_id),
    leader,
  };
}

export function createMusic({ url, token, readOnly = false, fetchImpl = globalThis.fetch }) {
  const base = serverUrl(url);
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  const known = new Map();
  let lastJoinUrl = null;
  let lastQr = null;
  const lyricsCache = new Map();
  const recommendationRows = new Map();
  const knownGenres = new Map();

  async function upstream(path, options) {
    if (!base || !token) throw new RequestError(503, "setup");
    try {
      const result = await fetchImpl(`${base}${path}`, {
        ...options, headers, redirect: "error", signal: AbortSignal.timeout(10_000),
      });
      if (result.status === 401 || result.status === 403) {
        await result.body?.cancel();
        throw new RequestError(502, "permission");
      }
      return result;
    } catch (error) {
      if (error instanceof RequestError) throw error;
      throw new RequestError(502, "upstream");
    }
  }

  async function call(command, args = {}) {
    const result = await upstream("/api", {
      method: "POST", body: JSON.stringify({ message_id: "ipad-player", command, args }),
    });
    if (!result.ok) {
      await result.body?.cancel();
      if (result.status === 400 && command.startsWith("party/")) throw new RequestError(503, "partyUnavailable");
      throw new RequestError(502, "upstream");
    }
    if (result.status === 204) return null;
    try { return await result.json(); } catch { throw new RequestError(502, "upstream"); }
  }

  function lyrics(track) {
    if (track?.media_type !== "track" || !track.uri) return null;
    const cached = lyricsCache.get(track.uri);
    if (cached?.until > Date.now()) return cached.value;
    const metadata = track.metadata;
    const original = partyLyrics(metadata?.lyrics, metadata?.lrc_lyrics);
    const value = original.lines.length ? Promise.resolve(original) :
      call("metadata/get_track_lyrics", { track }).then((result) =>
        Array.isArray(result) ? partyLyrics(result[0] || original.text, result[1]) : original,
      () => original);
    lyricsCache.delete(track.uri);
    lyricsCache.set(track.uri, { until: Date.now() + 5 * 60 * 1000, value });
    if (lyricsCache.size > 32) lyricsCache.delete(lyricsCache.keys().next().value);
    return value;
  }

  async function players() {
    return list(await call("players/all", { return_unavailable: false }));
  }

  function selectable(available) {
    return available.filter((player) => player.available && player.enabled !== false && !player.hide_in_ui && !player.private)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  function cards(items) {
    return registerCards(list(items).map(card).filter(Boolean));
  }

  function registerCards(items) {
    return items.map((item) => {
      known.delete(item.uri);
      known.set(item.uri, true);
      if (known.size > 2000) known.delete(known.keys().next().value);
      return item;
    });
  }

  return {
    async explore() {
      const [rows, genres] = await Promise.allSettled([
        call("music/recommendations"), call("music/genres/library_items", { limit: 100, offset: 0 }),
      ]);
      const rowsOk = rows.status === "fulfilled" && Array.isArray(rows.value);
      const genresOk = genres.status === "fulfilled" && Array.isArray(genres.value);
      if (!rowsOk && !genresOk) throw new RequestError(502, "upstream");
      const sections = [];
      if (rowsOk) {
        for (const row of rows.value) {
          if (sections.length >= 16) break;
          if (!row || row.enabled_by_default === false || typeof row.name !== "string" ||
              typeof row.provider !== "string" || !row.provider || row.provider.length > 256 ||
              typeof row.item_id !== "string" || !row.item_id || row.item_id.length > 512) continue;
          const id = randomUUID();
          recommendationRows.set(id, { provider: row.provider, item_id: row.item_id });
          if (recommendationRows.size > 2000) recommendationRows.delete(recommendationRows.keys().next().value);
          sections.push({ id, title: row.name.slice(0, 200),
            key: typeof row.translation_key === "string" ? row.translation_key : "" });
        }
      }
      const genreCards = [];
      if (genresOk) {
        for (const genre of genres.value.slice(0, 100)) {
          const id = String(genre?.item_id ?? "");
          if (!/^\d{1,12}$/.test(id) || typeof genre?.name !== "string" || !genre.name) continue;
          knownGenres.set(id, true);
          if (knownGenres.size > 2000) knownGenres.delete(knownGenres.keys().next().value);
          genreCards.push({ id, title: genre.name.slice(0, 200) });
        }
      }
      return { sections, genres: genreCards, partial: !rowsOk || !genresOk };
    },
    async exploreSection(id, offset) {
      if (!Number.isInteger(offset) || offset < 0 || offset > 10000) throw new RequestError(400, "invalid");
      const row = recommendationRows.get(id);
      if (!row) throw new RequestError(400, "invalid");
      const items = list(await call("music/recommendations/items", row)).map(card).filter(Boolean);
      return { items: registerCards(items.slice(offset, offset + pageSize)),
        next: offset + pageSize < items.length ? offset + pageSize : null };
    },
    async exploreGenre(id) {
      if (!knownGenres.has(id)) throw new RequestError(400, "invalid");
      const rows = list(await call("music/genres/overview", { item_id: id, limit: 25 }));
      return { sections: rows.slice(0, 12).filter((row) => row && typeof row.name === "string" && Array.isArray(row.items))
        .map((row) => ({ title: row.name.slice(0, 200),
          key: typeof row.translation_key === "string" ? row.translation_key : "", items: cards(row.items.slice(0, 25)) }))
        .filter((row) => row.items.length) };
    },
    async party(layout) {
      const [joinUrl, target, config] = await Promise.all([
        call("party/url"), call("party/player"), call("party/config"),
      ]);
      if (joinUrl !== null && (typeof joinUrl !== "string" || joinUrl.length > 2000)) {
        throw new RequestError(502, "upstream");
      }
      if (joinUrl) {
        try {
          const parsed = new URL(joinUrl);
          if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) throw new Error();
        } catch {
          throw new RequestError(502, "upstream");
        }
      }
      let qr = lastQr;
      if (joinUrl !== lastJoinUrl) {
        qr = joinUrl ? await QRCode.toDataURL(joinUrl, {
          width: 400, margin: 4, errorCorrectionLevel: "M",
        }) : null;
        lastQr = qr;
        lastJoinUrl = joinUrl;
      }
      let queue = null;
      if (target) {
        if (typeof target !== "string" || target.length > 256) throw new RequestError(502, "upstream");
        // The plugin may return a player ID, an active group queue ID, or a virtual queue ID.
        try { queue = await call("player_queues/get_active_queue", { player_id: target }); }
        catch (error) {
          if (!["upstream", "permission"].includes(error.message)) throw error;
        }
        if (!queue) queue = await call("player_queues/get", { queue_id: target });
      }
      const index = queue?.current_index ?? -1;
      const offset = index + 1;
      const queueItems = async (start, limit) =>
        list(await call("player_queues/items", { queue_id: queue.queue_id, limit, offset: start })).map(queueItem).filter(Boolean);
      const [upcoming, recent, words] = await Promise.all([
        queue && queue.items > offset ? queueItems(offset, layout === "queue" ? 2 : layout === "lyrics" ? 1 : 5) : [],
        layout === "queue" && index > 0 ? queueItems(Math.max(0, index - 2), Math.min(index, 2)) : [],
        layout === "lyrics" ? lyrics(queue?.current_item?.media_item) : null,
      ]);
      const started = queue?.elapsed_time_last_updated;
      const delta = queue?.state === "playing" && started ? Math.max(0, Date.now() / 1000 - started) : 0;
      return {
        name: typeof config?.party_name === "string" ? config.party_name : "",
        qrText: typeof config?.qr_text === "string" ? config.qr_text : "",
        qr, hasTarget: Boolean(target && queue), speaker: queue?.display_name || "",
        current: queueItem(queue?.current_item), state: queue?.state || "idle",
        elapsed: Math.max(0, (queue?.elapsed_time ?? 0) + delta * (queue?.playback_speed ?? 1)),
        speed: queue?.playback_speed ?? 1, upcoming, recent, lyrics: words,
      };
    },
    async state(id) {
      const available = await players();
      const choices = selectable(available);
      const player = choices.find((entry) => entry.player_id === id) ?? choices[0];
      const selection = choices.map((entry) => ({ id: entry.player_id, name: entry.name }));
      if (!player) return { players: selection, player: null, readOnly };
      const queue = await call("player_queues/get_active_queue", { player_id: player.player_id });
      const owner = playbackOwner(player, available);
      const media = owner.current_media ?? player.current_media;
      const current = queueItem(queue?.current_item) ?? (media?.title ? {
        title: media.title, subtitle: [media.artist, media.album].filter(Boolean).join(" · "),
        art: playerArtwork(media), duration: media.duration || 0,
      } : null);
      if (current && !current.art && media?.queue_item_id && media.queue_item_id === queue?.current_item?.queue_item_id) {
        current.art = playerArtwork(media);
      }
      const state = playbackState(owner, queue);
      const timing = queue?.state === state && queue.current_item ? queue : owner;
      const started = timing.elapsed_time_last_updated;
      const delta = state === "playing" && started ? Math.max(0, Date.now() / 1000 - started) : 0;
      const elapsed = Math.max(0, (timing.elapsed_time ?? 0) + delta * (timing.playback_speed ?? 1));
      return {
        players: selection, player: player.player_id, state, current, elapsed, readOnly,
        shuffle: typeof queue?.shuffle_enabled === "boolean" ? queue.shuffle_enabled : null,
        repeat: ["off", "all", "one"].includes(queue?.repeat_mode) ? queue.repeat_mode : null,
        queueLocked: Boolean(queue?.is_dynamic),
        volume: playerVolume(player),
      };
    },
    async speakers(id) {
      const available = await players();
      const choices = selectable(available);
      const selected = choices.find((entry) => entry.player_id === id);
      if (!selected) throw new RequestError(409, "playerUnavailable");
      const queues = new Map();
      function queueFor(entry) {
        const owner = playbackOwner(entry, available);
        if (!queues.has(owner.player_id)) {
          queues.set(owner.player_id, call("player_queues/get_active_queue", { player_id: owner.player_id })
            .catch(() => null));
        }
        return queues.get(owner.player_id);
      }
      const targetQueue = await queueFor(selected);
      return { readOnly, players: await Promise.all(choices.map(async (entry) => {
        const queue = await queueFor(entry);
        const owner = playbackOwner(entry, available);
        const group = grouping(selected, entry, available);
        const state = playbackState(owner, queue);
        return {
          id: entry.player_id, name: entry.name, state,
          title: queue?.current_item?.name || owner.current_media?.title || "",
          volume: playerVolume(entry), grouped: group.grouped,
          canGroup: group.canGroup, canUngroup: group.canUngroup,
          canTransfer: entry.player_id !== id && owner.player_id !== playbackOwner(selected, available).player_id &&
            Boolean(queue?.queue_id && queue.items > 0 && queue.queue_id !== targetQueue?.queue_id &&
              ["playing", "paused"].includes(state)),
        };
      })) };
    },
    async library(tab, offset) {
      if (!tabs.has(tab) || !Number.isInteger(offset) || offset < 0 || offset > 100000) {
        throw new RequestError(400, "invalid");
      }
      const endpoint = tab === "radio" ? "radios" : tab;
      const items = list(await call(`music/${endpoint}/library_items`, { limit: pageSize, offset }));
      return { items: cards(items), next: items.length === pageSize && offset + pageSize <= 100000 ? offset + pageSize : null };
    },
    async search(query) {
      if (query.length > 100) throw new RequestError(400, "invalid");
      if (query.trim().length < 2) return { items: [] };
      const result = await call("music/search", { search_query: query.trim(), media_types: types, limit: 12 });
      if (!result || Array.isArray(result) || typeof result !== "object") throw new RequestError(502, "upstream");
      return { items: [...tabs.keys()].flatMap((key) => cards(result[key] ?? [])) };
    },
    async queue(id) {
      const player = selectable(await players()).find((entry) => entry.player_id === id);
      if (!player) throw new RequestError(409, "playerUnavailable");
      const queue = await call("player_queues/get_active_queue", { player_id: id });
      const offset = (queue?.current_index ?? -1) + 1;
      if (!queue || queue.items <= offset) return { items: [] };
      const items = list(await call("player_queues/items", { queue_id: queue.queue_id, limit: 30, offset }));
      return { items: items.map(queueItem).filter(Boolean) };
    },
    async act({ player: id, action, uri, volume, target }) {
      if (readOnly) throw new RequestError(403, "readOnly");
      if (typeof id !== "string" || !id || id.length > 256) throw new RequestError(400, "invalid");
      const available = await players();
      const player = selectable(available).find((entry) => entry.player_id === id);
      if (!player) throw new RequestError(409, "playerUnavailable");
      if (["transfer", "group", "ungroup"].includes(action)) {
        if (typeof target !== "string" || target === id || target.length > 256) throw new RequestError(400, "invalid");
        const destination = selectable(available).find((entry) => entry.player_id === target);
        if (!destination) throw new RequestError(409, "playerUnavailable");
        if (action === "transfer") {
          const [sourceQueue, targetQueue] = await Promise.all([
            call("player_queues/get_active_queue", { player_id: id }),
            call("player_queues/get_active_queue", { player_id: target }),
          ]);
          if (!sourceQueue?.queue_id || !sourceQueue.items || !targetQueue?.queue_id ||
              sourceQueue.queue_id === targetQueue.queue_id ||
              playbackOwner(player, available).player_id === playbackOwner(destination, available).player_id) {
            throw new RequestError(409, "transferUnavailable");
          }
          await call("player_queues/transfer", {
            source_queue_id: sourceQueue.queue_id, target_queue_id: targetQueue.queue_id,
          });
        } else {
          const group = grouping(player, destination, available);
          if (action === "group" && group.canGroup) {
            await call("players/cmd/group", { player_id: target, target_player: group.leader.player_id });
          } else if (action === "ungroup" && group.canUngroup) {
            await call("players/cmd/ungroup", { player_id: target });
          } else throw new RequestError(409, "groupingUnavailable");
        }
      } else if (transport.has(action)) {
        await call(`players/cmd/${transport.get(action)}`, { player_id: id });
      } else if (action === "play_pause") {
        const queue = await call("player_queues/get_active_queue", { player_id: id });
        const command = playbackState(playbackOwner(player, available), queue) === "playing" ? "pause" : "play";
        await call(`players/cmd/${command}`, { player_id: id });
      } else if (action === "shuffle" || action === "repeat") {
        const queue = await call("player_queues/get_active_queue", { player_id: id });
        if (!queue?.queue_id) throw new RequestError(409, "invalid");
        if (queue.is_dynamic) throw new RequestError(409, "queueLocked");
        if (action === "shuffle" && typeof queue.shuffle_enabled === "boolean") {
          await call("player_queues/shuffle", { queue_id: queue.queue_id, shuffle_enabled: !queue.shuffle_enabled });
        } else if (action === "repeat" && ["off", "all", "one"].includes(queue.repeat_mode)) {
          const next = { off: "all", all: "one", one: "off" };
          await call("player_queues/repeat", { queue_id: queue.queue_id, repeat_mode: next[queue.repeat_mode] });
        } else {
          throw new RequestError(400, "invalid");
        }
      } else if (action === "volume" && Number.isInteger(volume) && volume >= 0 && volume <= 100 &&
          player.supported_features?.includes("volume_set")) {
        await call("players/cmd/volume_set", { player_id: id, volume_level: volume });
      } else if ((action === "play" || action === "add") && known.has(uri)) {
        const queue = await call("player_queues/get_active_queue", { player_id: id });
        await call("player_queues/play_media", {
          queue_id: queue?.queue_id ?? id, media: uri, option: action === "play" ? "play" : "add",
        });
      } else {
        throw new RequestError(400, "invalid");
      }
      return { ok: true };
    },
    async image(id) {
      if (!imageId.test(id)) throw new RequestError(404, "invalid");
      const response = await upstream(`/imageproxy/${id}?size=512&fmt=jpeg`);
      const contentType = response.headers.get("content-type")?.split(";")[0];
      const maxBytes = 2 * 1024 * 1024;
      if (!response.ok || !/^image\/(jpeg|png|gif|webp)$/.test(contentType) ||
          !response.body || Number(response.headers.get("content-length")) > maxBytes) {
        await response.body?.cancel();
        throw new RequestError(404, "invalid");
      }
      const chunks = [];
      let size = 0;
      for await (const chunk of response.body) {
        size += chunk.length;
        if (size > maxBytes) throw new RequestError(404, "invalid");
        chunks.push(chunk);
      }
      return { contentType, body: Buffer.concat(chunks, size) };
    },
  };
}
