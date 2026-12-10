import index from "./index.html";
import lenia from "./lenia.html";
import wator from "./wator.html";
import gallery from "./gallery.html";

const server = Bun.serve({
  port: Number(process.env.PORT ?? 3001),
  development: false,
  routes: { "/": index, "/lenia": lenia, "/wator": wator, "/gallery": gallery },
});
console.log(`Life at ${server.url} (magnitude Life at ${server.url}lenia, two-species at ${server.url}wator)`);
