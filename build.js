import { cp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import sharp from "sharp";

const origin = "https://www.workwithraf.fyi";
const read = file => readFile(file, "utf8");
const save = (path, data) => writeFile("dist/" + path, data);
const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const template = await read("index.html");
const profile = JSON.parse(await read("assets/profile.json"));
const projects = JSON.parse(await read("projects.json"));
const paths = ["/", "/portfolio"];
for (const p of projects) {
  p.slug ??= p.label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug) || paths.includes("/work/" + p.slug))
    throw Error("Provide a unique URL slug for " + p.label);
  paths.push("/work/" + p.slug);
}

const person = {
  "@type": "Person", "@id": origin + "/#rafael", name: "Rafael Mercado",
  url: origin + "/", image: origin + "/" + profile.about.portrait,
  jobTitle: "Full-stack developer", homeLocation: { "@type": "City", name: "Davao, Philippines" },
  knowsAbout: profile.services.map(([name]) => name),
  sameAs: ["https://www.linkedin.com/in/rafael-mercado-5539b326b/", "https://www.facebook.com/fraeel/"]
};
const author = { "@id": person["@id"] };
const website = {
  "@type": "WebSite", "@id": origin + "/#site", url: origin + "/",
  name: person.name, publisher: author, inLanguage: "en"
};

function structuredData(url, title, description, image, project) {
  const page = {
    "@type": project ? "WebPage" : "CollectionPage",
    "@id": url + "#page", url, name: title, description, image,
    author, inLanguage: "en", isPartOf: { "@id": website["@id"] }
  };
  const graph = [website, person, page];
  if (project) {
    page.breadcrumb = {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: person.name, item: origin + "/" },
        { "@type": "ListItem", position: 2, name: "Portfolio", item: origin + "/portfolio" },
        { "@type": "ListItem", position: 3, name: project.label, item: url }
      ]
    };
    page.mainEntity = {
      "@type": "CreativeWork", "@id": url + "#case-study",
      name: project.title, url, author, description, image, keywords: project.tags,
      about: project.appStore ? {
        "@type": "MobileApplication", name: project.label, url: project.url,
        downloadUrl: project.appStore, operatingSystem: ["iOS", "iPadOS"],
        screenshot: origin + "/" + project.preview
      } : { "@type": "WebSite", name: project.label, url: project.url }
    };
  } else {
    page.mainEntity = {
      "@type": "ItemList", name: "Selected work", numberOfItems: projects.length,
      itemListElement: projects.map((p, index) => {
        const link = origin + "/work/" + p.slug;
        return {
          "@type": "ListItem", position: index + 1,
          item: { "@type": "CreativeWork", "@id": link + "#case-study", url: link, name: p.title }
        };
      })
    };
    page.about = [author, ...profile.services.map(([name, description]) => ({
      "@type": "Service", name, description, provider: author,
      url: origin + "/portfolio#services"
    }))];
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

function metadata(path, title, description, project) {
  const url = origin + path;
  const image = origin + (project ? "/share/" + project.slug + ".jpg" : "/assets/exhibition-share.jpg");
  const alt = project?.alt || "Rafael Mercado’s web development, SEO and GoHighLevel exhibition";
  const schema = structuredData(url, title, description, image, project);
  return `<title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}">
    <meta name="robots" content="max-image-preview:large">
    <link rel="canonical" href="${url}">
    <meta property="og:site_name" content="Rafael Mercado">
    <meta property="og:type" content="${project ? 'article' : 'website'}">
    <meta property="og:url" content="${url}">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:image" content="${image}">
    <meta property="og:image:type" content="image/jpeg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${esc(alt)}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${esc(title)}">
    <meta name="twitter:description" content="${esc(description)}">
    <meta name="twitter:image" content="${image}">
    <meta name="twitter:image:alt" content="${esc(alt)}">
    <script type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>`;
}

const overview = `<div class="overview">
  <h1>Rafael Mercado</h1>
  <p>Full-stack developer based in Davao, Philippines. I work remotely with clients on websites, technical SEO and GoHighLevel automation.</p>
  <h2>Selected work</h2>
  ${projects.map(p => `<p><a href="/work/${p.slug}">${esc(p.title)}</a><br>${esc(p.summary)}</p>`).join("\n")}
  <h2>Services</h2>
  ${profile.services.map(([s, d]) => `<h3>${esc(s)}</h3><p>${esc(d)}</p>`).join("\n")}
  <a href="/assets/resume.pdf">Résumé</a> · <a href="mailto:rafaellmrcs@gmail.com">Contact Rafael</a>
</div>`;

function study(p, next) {
  const head = metadata("/work/" + p.slug, p.title + " | Rafael Mercado", p.summary, p);
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${head}
<link rel="icon" href="/assets/rm-64.png"><link rel="stylesheet" href="/case.css"></head>
<body><nav><a href="/">Rafael Mercado</a><a href="/portfolio#work">All projects</a></nav>
<main><div class="hero"><div>
<small>${p.tags.map(esc).join(" · ")}</small>
<h1>${esc(p.title)}</h1><p>${esc(p.summary)}</p>
<div class="project-links">
${p.appStore ? `<a href="${esc(p.appStore)}">View on App Store ↗</a>` : ""}
<a href="${esc(p.url)}">Visit website ↗</a></div></div>
<img src="/${esc(p.preview)}" alt="${esc(p.alt)}"></div>
<section><h2>Project overview</h2><p>${esc(p.description)}</p>
${p.work.length ? `<h2>My contribution</h2><p>${esc(p.work.join(" "))}</p>` : ""}
<dl>${Object.entries(p.details).map(([key,value]) => `<dt>${esc(key)}</dt><dd>${esc(value)}</dd>`).join("")}</dl></section></main>
<nav><a href="/portfolio#contact">Contact Rafael</a><a href="/work/${next.slug}">Next · ${esc(next.label)}</a></nav></body></html>`;
}

await mkdir("dist", {recursive:true});
for (const dir of ["work", "share"]) {
  await rm("dist/" + dir, {force:true, recursive:true});
  await mkdir("dist/" + dir);
}
for (const name of ["assets","film","app.js","style.css","case.css"])
  await cp(name,"dist/" + name,{recursive:true});
// Keep the original aspect ratio so the canvas can use the same focal points.
const covers = new Set([
  ...projects.map(p => p.photo), "assets/study.webp", "assets/resume-library.webp",
  "assets/books.webp", "assets/writing.webp", "assets/desk.webp", "assets/end.webp"
]);
// Bundle low-resolution copies in the exhibition only, including direct jumps.
const prints = {};
for (const src of [...covers, ...projects.map(p => p.preview), profile.about.portrait]) {
  const width = src === "assets/end.webp" ? 720 : covers.has(src) ? 224 : 144;
  const bytes = await sharp(src).resize({width, withoutEnlargement: true})
    .webp({quality: 48}).toBuffer();
  prints[src] = "data:image/webp;base64," + bytes.toString("base64");
}
for (const src of covers) {
  const width = src === "assets/end.webp" ? 1920 : 1440;
  await sharp(src).resize({width, height: 1200, fit: "inside", withoutEnlargement: true})
    .webp({quality: 73}).toFile("dist/" + src.replace("assets/", "assets/mobile-"));
}
await save("projects.json", JSON.stringify(projects));
// Deliver both faces with the one-page stylesheet so the first layout already
// has the final glyph widths. The exhibition keeps its separate font requests.
let portfolioCSS = await read("style.css");
for (const style of ["normal", "italic"]) {
  const file = `assets/eb-garamond-latin-wght-${style}.woff2`;
  const font = await readFile(file, "base64");
  portfolioCSS = portfolioCSS.replace(`url(${file})`, `url(data:font/woff2;base64,${font}) format("woff2")`);
}
await save("assets/portfolio.css", portfolioCSS.replaceAll("font-display: swap", "font-display: optional"));
for (const [file, path, title, description] of [
  ["index.html", "/", "Rafael Mercado | Full-Stack Developer, SEO & GoHighLevel", "Explore Rafael Mercado’s interactive exhibition of websites, web apps, technical SEO projects and GoHighLevel automations from Davao, Philippines."],
  ["portfolio.html", "/portfolio", "Web Development & SEO Portfolio | Rafael Mercado", "Browse Rafael Mercado’s case studies, services and client notes. See work in WordPress, Webflow, full-stack development, technical SEO and GoHighLevel."]
]) {
  const page = template.replace("<!-- metadata -->", () => metadata(path,title,description))
    .replace("<!-- overview -->", () => overview);
  await save(file, path === "/" ? page
    .replace("</body>", () => `<script type="application/json" id="prints">${JSON.stringify(prints).replaceAll("<", "\\u003c")}</script></body>`)
    .replace("<!-- exhibition preload -->", `
    <link rel="preload" href="/film/phone.webp" as="image" media="(max-aspect-ratio: 74/100)">
    <link rel="preload" href="/film/wide.webp" as="image" media="not all and (max-aspect-ratio: 74/100)">
    <link rel="preload" href="/assets/eb-garamond-latin-wght-italic.woff2" as="font" type="font/woff2" crossorigin>`) : page
    .replace(/<link\s+rel="preload"[^>]+>/, "")
    .replace('href="style.css"', 'href="/assets/portfolio.css"')
    .replace("<body>", '<body class="classic">')
    .replace("<header>", '<header class="dark">')
    .replace("Back to entrance", "Back to top")
    .replace('<a class="switch" href="/portfolio">One-page portfolio', `<div class="shortcuts"><a href="#work">Work</a><a href="#about">About</a><a href="#services">Services</a><a href="#testimonials">Client notes</a><a href="#contact">Contact</a></div><a class="switch" href="/">Exhibition`));
}
for (const [i,p] of projects.entries()) {
  await sharp(p.preview).resize({width: 864, withoutEnlargement: true})
    .webp({quality: 84}).toFile("dist/assets/preview-" + p.slug + ".webp");
  await save("work/" + p.slug + ".html", study(p,projects[(i+1)%projects.length]));
  await sharp(p.preview).resize(1200,630,{position:"top"}).jpeg({quality:88}).toFile("dist/share/" + p.slug + ".jpg");
}
await save("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
await save("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path => `  <url><loc>${origin}${path}</loc></url>`).join("\n")}
</urlset>\n`);
