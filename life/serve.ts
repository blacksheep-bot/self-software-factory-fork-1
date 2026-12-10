import index from "./index.html";

const server = Bun.serve({ port: Number(process.env.PORT ?? 3001), routes: { "/": index } });
console.log(`Life at ${server.url}`);
