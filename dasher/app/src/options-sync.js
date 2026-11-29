import { isDeepStrictEqual } from "node:util";
import { BUILTIN_MENU_ITEMS } from "../web/js/lib/menu.js";

export function completeMenuOptions(items, pages) {
  if (!Array.isArray(items)) throw new Error("Supervisor menu_items is not a list");
  const builtins = new Set(BUILTIN_MENU_ITEMS.map(({ id }) => id));
  const present = new Set(items.flatMap((item) => {
    if (typeof item?.id !== "string") return [];
    const id = item.id.trim();
    return [builtins.has(id) || id.startsWith("page:") ? id : `page:${id}`];
  }));
  const missing = [
    ...pages.map(({ id }) => `page:${id}`),
    ...BUILTIN_MENU_ITEMS.map(({ id }) => id),
  ].filter((id) => !present.has(id));
  return missing.length ? [...items, ...missing.map((id) => ({ id, visibility: "default" }))] : null;
}

export function completeEntityOptions(items, entities) {
  if (!Array.isArray(items)) throw new Error("Supervisor entity_map is not a list");
  const present = new Set(items.flatMap((item) => typeof item?.from === "string" ? [item.from.trim()] : []));
  const missing = [...new Set(entities)].filter((id) => !present.has(id)).sort();
  return missing.length ? [...items, ...missing.map((from) => ({ from }))] : null;
}

/** Populate the Supervisor's saved options without changing existing settings. */
export class OptionsSync {
  constructor({ token, logger, fetchImpl = globalThis.fetch, supervisorUrl = "http://supervisor", retryMs = 30_000 }) {
    this.token = token;
    this.log = logger;
    this.fetch = fetchImpl;
    this.url = `${supervisorUrl}/addons/self`;
    this.retryMs = retryMs;
    this.pages = null;
    this.entities = null;
    this.running = false;
    this.pending = false;
    this.timer = null;
  }

  update(current) {
    if (!current?.config) return;
    this.pages = current.config.pages;
    this.entities = [...current.mappingEntities];
    this.pending = true;
    clearTimeout(this.timer);
    this.timer = null;
    if (!this.running) void this.run();
  }

  async request(path, init = {}) {
    const response = await this.fetch(`${this.url}${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${this.token}`, ...init.headers },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`Supervisor ${path} answered HTTP ${response.status}`);
    const body = await response.json();
    if (body.result !== "ok") throw new Error(`Supervisor ${path} failed: ${body.message ?? "invalid response"}`);
    return body.data;
  }

  async run() {
    this.running = true;
    try {
      while (this.pending) {
        this.pending = false;
        const info = await this.request("/info");
        if (!info?.options || typeof info.options !== "object" || Array.isArray(info.options)) {
          throw new Error("Supervisor did not return app options");
        }
        const items = completeMenuOptions(info.options.menu_items ?? [], this.pages);
        const entities = completeEntityOptions(info.options.entity_map ?? [], this.entities);
        if (!items && !entities) continue;
        const options = { ...info.options };
        if (items) options.menu_items = items;
        if (entities) options.entity_map = entities;
        // The Supervisor replaces the whole options object, so re-read if it changed during preparation.
        const latest = await this.request("/info");
        if (!isDeepStrictEqual(latest?.options, info.options)) {
          this.pending = true;
          continue;
        }
        await this.request("/options", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ options }),
        });
        this.log.info(`Added dashboard ${[items && "menu items", entities && "entity mapping fields"].filter(Boolean).join(" and ")} to the app configuration`);
      }
    } catch (err) {
      this.log.warn(`Could not synchronize dashboard options with app configuration: ${err.message}`);
      this.pending = true;
      this.timer = setTimeout(() => {
        this.timer = null;
        void this.run();
      }, this.retryMs);
      this.timer.unref?.();
    } finally {
      this.running = false;
    }
  }
}
