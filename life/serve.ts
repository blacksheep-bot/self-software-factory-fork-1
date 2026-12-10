import index from "./index.html";
import lenia from "./lenia.html";

const server = Bun.serve({
  port: Number(process.env.PORT ?? 3001),
  development: false,
  routes: { "/": index, "/lenia": lenia },
});
console.log(`Life at ${server.url} (magnitude Life at ${server.url}lenia)`);
