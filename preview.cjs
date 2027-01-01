const { createServer } = require("node:http");
const { readFile } = require("node:fs/promises");
const built = import("./build.js");
const mime = {
  jpg: "image/jpeg",
  txt: "text/plain",
  xml: "application/xml",
  html: "text/html;charset=utf-8",
  js: "text/javascript",
  css: "text/css",
  woff2: "font/woff2",
  png: "image/png",
  webp: "image/webp",
  json: "application/json",
  pdf: "application/pdf",
  bin: "application/octet-stream",
};
async function forwardInquiry(req, res) {
  res.setHeader("Content-Type", "application/json");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.writeHead(405).end('{"error":"Method not allowed"}');
  }
  if (req.headers["content-type"]?.split(";")[0] !== "application/json")
    return res.writeHead(415).end('{"error":"Expected JSON"}');

  try {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 32768) return res.writeHead(413).end('{"error":"Inquiry too large"}');
      chunks.push(chunk);
    }
    const response = await fetch("https://www.workwithraf.fyi/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: Buffer.concat(chunks),
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    const result = await response.json();
    res.writeHead(response.status).end(JSON.stringify(result));
  } catch {
    res.writeHead(502).end('{"error":"Contact service unreachable"}');
  }
}

createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://localhost").pathname;
    if (path === "/api/contact") return forwardInquiry(req, res);
    await built;
    const view = new URL(req.url, "http://localhost").searchParams.get("view");
    if (path === "/" && view === "portfolio")
      return res.writeHead(301, { Location: "/portfolio" }).end();
    const file = path === "/" ? "index.html"
      : /^\/(portfolio|work\/[a-z0-9-]+)$/.test(path) ? path.slice(1) + ".html"
      : path.slice(1);
    if (
      !/^(index\.html|portfolio\.html|case\.css|robots\.txt|sitemap\.xml|work\/[a-z0-9-]+\.html|share\/[a-z0-9-]+\.jpg|app\.js|style\.css|projects\.json|(assets|film)\/[\w.-]+)$/.test(
        file,
      )
    )
      throw Error();
    const bytes = await readFile(__dirname + "/dist/" + file);
    res.setHeader(
      "Content-Type",
      mime[file.split(".").pop()] || "application/octet-stream",
    );
    res.end(bytes);
  } catch {
    res.writeHead(404).end();
  }
}).listen(4175, "127.0.0.1", () => console.log("http://127.0.0.1:4175/"));

