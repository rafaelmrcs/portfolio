const { createServer } = require("node:http");
const { readFile } = require("node:fs/promises");
const mime = {
  html: "text/html;charset=utf-8",
  js: "text/javascript",
  css: "text/css",
  woff2: "font/woff2",
  webp: "image/webp",
  json: "application/json",
  pdf: "application/pdf",
  bin: "application/octet-stream",
};
createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://localhost").pathname;
    const file = path === "/" ? "index.html" : path.slice(1);
    if (
      !/^(index\.html|app\.js|style\.css|projects\.json|(assets|film)\/[\w.-]+)$/.test(
        file,
      )
    )
      throw Error();
    const bytes = await readFile(__dirname + "/" + file);
    res.setHeader(
      "Content-Type",
      mime[file.split(".").pop()] || "application/octet-stream",
    );
    res.end(bytes);
  } catch {
    res.writeHead(404).end();
  }
}).listen(4175, "127.0.0.1", () => console.log("http://127.0.0.1:4175/"));

