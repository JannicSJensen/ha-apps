import { once } from "node:events";
import { createMusic } from "../src/music.js";
import { createPlayerServer } from "../src/server.js";
import { demoAssistant, demoToken } from "./fixture.js";

const assistant = demoAssistant().listen(0, "127.0.0.1");
await once(assistant, "listening");
const url = `http://127.0.0.1:${assistant.address().port}`;
const server = createPlayerServer(createMusic({ url, token: demoToken }));
server.listen(Number(process.env.PORT ?? 8110), "127.0.0.1", () => {
  console.log(`iPad Player demo: http://127.0.0.1:${server.address().port}/`);
});
