import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { RequestError } from "./music.js";

const files = new Map([
  ["/", ["index.html", "text/html"]],
  ["/index.html", ["index.html", "text/html"]],
  ["/player.css", ["player.css", "text/css"]],
  ["/themes.css", ["themes.css", "text/css"]],
  ["/player.js", ["player.js", "application/javascript"]],
  ["/icon.svg", ["icon.svg", "image/svg+xml"]],
  ["/vinyl.svg", ["vinyl.svg", "image/svg+xml"]],
  ["/touch-icon.png", ["touch-icon.png", "image/png"]],
]);

function send(res, status, body, type = "application/json; charset=utf-8", cache = "no-store") {
  res.writeHead(status, { "Content-Type": type, "Cache-Control": cache, "X-Content-Type-Options": "nosniff" });
  res.end(Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

async function jsonBody(req) {
  if (req.headers["content-type"]?.split(";")[0] !== "application/json" ||
      req.headers["sec-fetch-site"] === "cross-site") throw new RequestError(415, "invalid");
  const chunks = [];
  let length = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    length += chunk.length;
    if (length > 4096) throw new RequestError(413, "invalid");
    chunks.push(chunk);
  }
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
    return body;
  } catch {
    throw new RequestError(400, "invalid");
  }
}

export function createPlayerServer(music) {
  return createServer(async (req, res) => {
    try {
      const { pathname: path, searchParams: params } = new URL(req.url, "http://localhost");
      if (req.method === "GET") {
        const file = files.get(path);
        if (file) {
          const body = await readFile(new URL(`../web/${file[0]}`, import.meta.url));
          return send(res, 200, body, file[1]);
        }
        if (path === "/api/state") return send(res, 200, await music.state(params.get("player")));
        if (path === "/api/speakers") return send(res, 200, await music.speakers(params.get("player")));
        if (path === "/api/explore") return send(res, 200, await music.explore());
        if (path === "/api/explore/section") {
          const offset = params.get("offset") ?? "0";
          if (!/^\d{1,5}$/.test(offset)) throw new RequestError(400, "invalid");
          return send(res, 200, await music.exploreSection(params.get("id"), Number(offset)));
        }
        if (path === "/api/explore/genre") return send(res, 200, await music.exploreGenre(params.get("id")));
        if (path === "/api/party") {
          const layout = params.get("layout") ?? "classic";
          if (!["classic", "queue", "lyrics"].includes(layout)) throw new RequestError(400, "invalid");
          return send(res, 200, await music.party(layout));
        }
        if (path === "/api/library") {
          const offset = params.get("offset") ?? "0";
          if (!/^\d{1,6}$/.test(offset)) throw new RequestError(400, "invalid");
          return send(res, 200, await music.library(params.get("tab"), Number(offset)));
        }
        if (path === "/api/search") return send(res, 200, await music.search(params.get("q") ?? ""));
        if (path === "/api/queue") return send(res, 200, await music.queue(params.get("player")));
        if (path.startsWith("/api/art/")) {
          const { contentType, body } = await music.image(path.slice("/api/art/".length));
          return send(res, 200, body, contentType, "private, max-age=3600");
        }
      }
      if (req.method === "POST" && path === "/api/action") {
        return send(res, 200, await music.act(await jsonBody(req)));
      }
      return send(res, 404, { error: "invalid" });
    } catch (error) {
      req.resume();
      return send(res, error.status ?? 500, { error: error instanceof RequestError ? error.message : "upstream" });
    }
  });
}
