import { readFileSync } from "node:fs";
import { createMusic } from "./music.js";
import { createPlayerServer } from "./server.js";

let options = {};
try {
  options = JSON.parse(readFileSync("/data/options.json", "utf8"));
} catch (error) {
  if (error.code !== "ENOENT") throw new Error("Could not read iPad Player app options.");
}

const music = createMusic({
  url: process.env.MUSIC_ASSISTANT_URL ?? options.music_assistant_url,
  token: process.env.MUSIC_ASSISTANT_TOKEN ?? options.music_assistant_token,
  readOnly: (process.env.READ_ONLY ?? String(options.read_only)) === "true",
});
const server = createPlayerServer(music);
server.listen(Number(process.env.PORT ?? 8110), process.env.HOST ?? "0.0.0.0", () => {
  console.log(`iPad Player listening on port ${server.address().port}`);
});
