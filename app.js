const $ = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const touchScreen = matchMedia("(pointer: coarse) and (max-width: 1024px)");
const coverSource = src => touchScreen.matches || innerWidth <= 760
  ? src.replace("assets/", "assets/mobile-") : src;
const classic = document.body.classList.contains("classic");
if (!classic) {
  $("#museum").replaceWith($("#museum").content);
}
const load = async (url) => (await fetch(url)).json();
async function loadPrints() {
  const prints = new Map();
  const sources = JSON.parse($("#prints")?.textContent || "{}");
  await Promise.allSettled(Object.entries(sources).map(async ([src, data]) => {
    const img = new Image();
    img.src = data;
    await img.decode();
    prints.set(src, img);
  }));
  return prints;
}
const [projects, profile, track, prints] = await Promise.all([
  load("projects.json"),
  load("assets/profile.json"),
  classic ? null : load("film/track.json"),
  classic ? null : loadPrints(),
]);
const modal = $("dialog"),
  details = $("#details");
const number = (i) => String(i + 1).padStart(2, "0");
const sections = [
  {
    id: "about",
    label: "About me",
    room: "The study",
    photo: "assets/study.webp",
  },
  ...(classic
    ? []
    : [
        {
          id: "resume",
          label: "Résumé",
          room: "The archive",
          photo: "assets/resume-library.webp",
        },
      ]),
  {
    id: "services",
    label: "Services",
    room: "The library",
    photo: "assets/books.webp",
  },
  {
    id: "testimonials",
    label: "Client notes",
    room: "The guestbook",
    photo: "assets/writing.webp",
  },
  {
    id: "contact",
    label: "Let’s work together",
    room: "The writing desk",
    photo: "assets/desk.webp",
  },
];
const tour = [...projects, ...sections];
const plainLabel = entry => entry?.id === "resume" || entry?.id === "contact";
const caption = (i) =>
  tour[i].room || `Selected work  /  ${number(i)} of ${projects.length}`;
const caseLink = (id, label) => {
  const i = projects.findIndex((p) => p.id === id);
  return i < 0
    ? label
    : `<button data-study="${i}" aria-haspopup="dialog">${label}</button>`;
};
const linkMark = classic ? "" : " ↗";
function projectLinks(p) {
  const links = [[p.url, "Visit website"]];
  if (p.appStore) links.unshift([p.appStore, "View on App Store"]);
  return links.map(([url, label]) =>
    `<a href="${url}" target="_blank" rel="noopener">${label}${linkMark}</a>`
  ).join("");
}
function screenshot(p, loading = "lazy") {
  const small = touchScreen.matches || innerWidth <= 760;
  const source = small ? `srcset="assets/preview-${p.slug}.webp"` : "";
  return `<img loading="${loading}" decoding="async" ${source} src="${p.preview}"
    width="1440" height="${p.previewHeight ?? 1100}" alt="${p.alt}">`;
}
// A missing mobile derivative should still show the original website screenshot.
document.addEventListener("error", event => {
  const img = event.target;
  if (img instanceof HTMLImageElement && img.srcset.startsWith("assets/preview-"))
    img.removeAttribute("srcset");
}, true);
const special = {
  about: `
 <div class="author"><img src="${profile.about.portrait}" alt="Rafael Mercado" loading="lazy">
 <div><h2>About me</h2><span>Based in ${profile.about.location}.<br>Working remotely.</span></div></div>
 <div class="bio">${profile.about.paragraphs.map((text) => `<p>${text.replace(/\[([^\]]+)\]\(([\w-]+)\)/g, (_, label, id) => caseLink(id, label))}</p>`).join("")}
 <details class="tools"><summary>Tools I use</summary><dl>${profile.tools.map(([group, , tools]) => `<dt>${group}</dt><dd>${tools.join(", ")}</dd>`).join("")}</dl></details>
 <div class="links">${classic ? '<a href="assets/resume.pdf" target="_blank" rel="noopener">Résumé</a>' : '<button data-go="resume">Résumé</button>'}<button data-go="contact">Contact me</button></div></div>
`,
  resume: `<section class="cv-card" aria-labelledby="cv-title">
  <div class="cv-cover">
   <small>Rafael L. Mercado</small><h2 id="cv-title">Résumé</h2>
   <p>Full-stack development, technical SEO and GoHighLevel</p>
   <div class="cv-actions"><a href="assets/resume.pdf" target="_blank" rel="noopener">View PDF</a><a href="assets/resume.pdf" download="Rafael-Mercado-Resume.pdf">Download</a></div>
  </div>
  <div class="cv-history"><h3>Experience</h3>
   <ol>${profile.resume.roles.map(([company, role, dates]) => `<li><div>${role}<span>${company}</span></div><time>${dates}</time></li>`).join("")}</ol>
   <h3>Education</h3><p>${profile.resume.degree}<br><span>${profile.resume.school}</span></p>
  </div>
 </section>`,
  services: `<div class="copy"><small>Services</small><h2>How I can <i>help</i></h2>
 ${profile.services.map(([name, text], j) => `<details name="service" ${j === 0 ? "open" : ""}><summary><em>${number(j)}</em>${name}</summary><p>${text}</p></details>`).join("")}</div>
 <div class="side process"><small>How I work</small><ol>${profile.process.map(([name, text], j) => `<li><span>${number(j)}</span><h3>${name}</h3><p>${text}</p></li>`).join("")}</ol></div>`,
  testimonials: `<div class="copy"><small>The guestbook</small><h2>Client <i>notes</i></h2>
 <div class="signatures">${profile.quotes.map(([, n], i) => `<button data-page="${i}"><em>${number(i)}</em>${n}${classic ? "" : '<span aria-hidden="true">→</span>'}</button>`).join("")}</div></div>
 <div class="side guestbook"><div class="notes" aria-live="polite">${profile.quotes.map(([q, n, topic], j) => `<figure ${j ? "hidden" : ""}><small>${topic}</small><p>${q}</p><figcaption>${n}</figcaption></figure>`).join("")}
 </div><div class="pages"><button aria-label="Previous testimonial">←</button><small></small><button aria-label="Next testimonial">→</button></div></div>`,
  contact: `<div class="copy"><small>Contact</small><h2>Let’s work <i>together</i></h2>
 <p>Tell me about your project and when you’d like to launch. I’ll reply within 24 hours.</p>
 <a class="email" href="mailto:rafaellmrcs@gmail.com">rafaellmrcs@gmail.com</a>
 <span class="location">Asia/Davao · UTC+8</span>
 <div class="links"><a href="https://www.linkedin.com/in/rafael-mercado-5539b326b/">LinkedIn</a><a href="https://www.facebook.com/fraeel/">Facebook</a></div></div>
 <form class="side"><small>Project inquiry</small><div class="pair"><label>Name<input name="name" autocomplete="name" placeholder="Your name" maxlength="100" required></label>
 <label>Email<input type="email" name="email" placeholder="you@example.com" autocomplete="email" maxlength="250" required></label></div>
 <label>What do you need?<select required name="service"><option value="">Select a service</option>${profile.options.map((o) => `<option>${o}</option>`).join("")}</select></label>
 <label>Message<textarea name="message" placeholder="Project details and timeline" rows="3" maxlength="5000" required></textarea></label>
 <button>Send inquiry</button><p role="status"></p></form>`,
};
function presentation(p, i) {
  if (special[p.id]) return special[p.id];

  return `<div class="copy"><small>${caption(i)}${p.featured ? " · Featured" : ""}</small>
 <h2>${p.label}</h2><div class="meta">${p.tags.join("  /  ")}</div>
 <p>${p.description}</p>
 ${p.work.length ? `<h4>My contribution</h4><p>${p.work.join(" ")}</p>` : ""}
 ${p.details.Outcome ? `<h4>Result</h4><p>${p.details.Outcome}</p>` : ""}
 <div class="links"><a href="/work/${p.slug}" data-study="${i}" aria-haspopup="dialog">Full case study</a>${projectLinks(p)}</div>
 </div><div class="side"><button class="shot" data-study="${i}">${screenshot(p)}</button>
 <p class="caption">${p.details.Stack || p.title}</p></div>`;
}
const filters = `<div class="filters">${Object.entries({
  all: "All work",
  featured: "Featured",
  website: "Websites",
  cms: "CMS",
  automation: "Automation",
  seo: "SEO",
  apps: "Apps",
})
  .map(
    ([v, k]) =>
      `<button data-filter="${v}" aria-pressed="${v === "all"}">${k}</button>`,
  )
  .join("")}</div>`;
function portfolioPage() {
  const section = (id) =>
    `<article id="${id}" tabindex="-1">${special[id]}</article>`;
  const work = projects
    .map(
      (p, i) => `<a href="/work/${p.slug}" class="work" data-study="${i}" aria-haspopup="dialog">
 <span class="preview">${screenshot(p, i < 2 ? "eager" : "lazy")}</span>
 <span class="work-title">${p.label}</span>
 <span class="tags">${p.tags.join(" · ")}</span>
 <span class="summary">${p.summary}</span></a>`,
    )
    .join("");
  return `<section class="masthead" id="top">
 <div class="introduction">
 <small>Full-stack developer</small>
 <h1>Rafael <i>Mercado</i></h1>
 <p>I build websites and web apps, improve search visibility with technical SEO, and automate lead follow-up in GoHighLevel.</p>
 <div class="actions"><a href="#work">Explore work</a><a href="assets/resume.pdf" target="_blank" rel="noopener">Résumé</a></div>
 <div class="byline">${profile.about.location} <time id="local"></time></div>
 </div>
 <section class="spotlight" aria-label="Featured projects" aria-roledescription="carousel">
 <button class="feature-image" aria-haspopup="dialog"><img alt="" fetchpriority="high"></button>
 <div class="feature-bar"><button class="feature-name" aria-live="polite" aria-haspopup="dialog"></button>
 <div class="feature-controls"><button aria-label="Previous project" data-step="-1">←</button><span></span><button aria-label="Next project" data-step="1">→</button></div></div>
 </section>
 </section>
 <section id="work"><div class="work-head"><h2>Selected <i>work</i></h2>
 <div class="view-options" role="group" aria-label="Project layout">
 <button data-layout="grid" aria-pressed="true"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 1h5v5H1zM10 1h5v5h-5zM1 10h5v5H1zM10 10h5v5h-5z"/></svg>Grid</button>
 <button data-layout="list" aria-pressed="false"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 2h14M1 8h14M1 14h14"/></svg>List</button></div></div>
 ${filters}<div class="works" data-layout-mode="grid">${work}</div></section>
 ${section("about")}
 ${section("services")}${section("testimonials")}${section("contact")}
 <footer><span>© Rafael Mercado</span><a href="#top">Back to top</a></footer>`;
}
$("#chapters").innerHTML = classic
  ? portfolioPage()
  : tour
      .map(
        (p, i) => `<div class="path" aria-hidden="true"></div>
 <div class="stop"><article id="${p.id}" tabindex="-1">${presentation(p, i)}
 <button class="next" data-next="${i + 1}">${tour[i + 1] ? "Next · " + tour[i + 1].label + (plainLabel(p) || plainLabel(tour[i + 1]) ? "" : " ↓") : "Back to entrance"}</button></article></div>`,
      )
      .join("");
function setupPortfolio() {
  const gallery = $(".spotlight");
  const featured = projects
    .map((p, i) => i)
    .filter((i) => projects[i].featured);
  if (!featured.length && projects.length) featured.push(0);
  const frame = $(".feature-image"),
    name = $(".feature-name");
  let current = 0, request = 0;
  function setCaption(i) {
    name.dataset.study = frame.dataset.study = i;
    name.textContent = projects[i].label;
    frame.setAttribute("aria-label", "Open " + projects[i].label + " case study");
    $(".feature-controls span").textContent =
      number(current) + " / " + number(featured.length - 1);
  }
  async function move(step) {
    const ticket = ++request;
    current = (current + step + featured.length) % featured.length;
    const i = featured[current],
      p = projects[i];
    // Reserve the first caption's space before the cover arrives. On swipes,
    // keep the previous caption until its replacement image is ready.
    if (ticket === 1) setCaption(i);
    const image = new Image();
    image.alt = "";
    image.fetchPriority = "high";
    image.style.objectPosition = (p.focusX ?? 0.5) * 100 + "% center";
    image.src = coverSource(p.photo);
    try {
      await image.decode();
    } catch {
      if (ticket !== request) return;
      image.src = p.preview;
      image.alt = p.alt;
      await image.decode().catch(() => {});
    }
    if (ticket !== request) return;
    frame.replaceChildren(image);
    if (ticket !== 1) setCaption(i);
  }
  gallery.hidden = !featured.length;
  $(".feature-controls").hidden = featured.length < 2;
  if (featured.length) move(0);
  for (const b of all("[data-step]"))
    b.onclick = () => move(Number(b.dataset.step));
  gallery.onkeydown = (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      move(e.key === "ArrowRight" ? 1 : -1);
    }
  };
  let touch;
  frame.ontouchstart = (e) => {
    touch = e.touches[0];
  };
  frame.ontouchend = (e) => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    if (
      Math.abs(dx) > 45 &&
      Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - touch.clientY) * 1.5
    ) {
      if (e.cancelable) e.preventDefault();
      move(dx < 0 ? 1 : -1);
    }
    touch = null;
  };
  for (const b of all("[data-layout]"))
    b.onclick = () => {
      $(".works").dataset.layoutMode = b.dataset.layout;
      all("[data-layout]").forEach((el) =>
        el.setAttribute("aria-pressed", el === b),
      );
    };
}
if (classic) {
  setupPortfolio();
  const time = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    hour: "numeric",
    minute: "2-digit",
  });
  const updateClock = () => ($("#local").textContent = time.format(new Date()));
  updateClock();
  setInterval(updateClock, 15000);
}
const paths = all(".path"),
  pages = all("article"),
  stops = all(".stop");
function travel(y, animated = true) {
  modal.close();
  window.scrollTo({
    top: y,
    behavior: animated && !reduce.matches ? "smooth" : "instant",
  });
}
function open(title, content) {
  details.innerHTML = `<h2 id="title">${title}</h2>${content}`;
  modal.classList.toggle("catalog", title === "Index");
  modal.showModal();
  modal.scrollTop = 0;
}
function study(i) {
  const p = projects[i];
  open(
    p.title,
    `<p>${p.summary}</p><img src="${p.preview}" alt="${p.alt}"><p>${p.description}</p>
 <dl>${p.work.length ? `<dt>My contribution</dt><dd>${p.work.join(" ")}</dd>` : ""}
 ${Object.entries(p.details)
   .map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`)
   .join("")}</dl>
 <div class="links"><a href="/work/${p.slug}">Open project page</a>
 <button data-copy-link aria-live="polite">Copy project link</button>
 ${projectLinks(p)}</div>`,
  );
  const copy = details.querySelector("[data-copy-link]");
  const url = new URL("/work/" + p.slug, $('link[rel="canonical"]').href).href;
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(url);
      copy.textContent = "Link copied";
    } catch {
      window.prompt("Copy this project link", url);
    }
  };
}
$("#menu").onclick = () => {
  open(
    "Index",
    `<nav aria-label="Sections"><button data-home>${classic ? "Top" : "Entrance"}</button>${classic ? '<button data-go="work">Work</button>' : ""}${sections.map((p) => `<button data-go="${p.id}">${p.id === "contact" ? "Contact" : p.label}</button>`).join("")}${classic ? '<a href="assets/resume.pdf" target="_blank" rel="noopener">Résumé</a>' : ""}</nav><div class="collection"><small>Selected work</small>
 ${filters}<div class="entries">
 ${projects.map((p, i) => `<button class="link" data-jump="${i}"><em>${number(i)}</em>${p.label}</button>`).join("")}</div></div>`,
  );
};
$("#close").onclick = () => modal.close();
modal.onclick = (e) => {
  if (e.target === modal && !modal.matches(":hover")) modal.close();
};
document.addEventListener("click", (e) => {
  const btn = e.target.closest("button, a[data-study]");
  if (btn?.matches("a")) {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
  }
  if (!btn) return;
  const d = btn.dataset;
  if (d.study != null) study(+d.study);
  if (d.go) {
    modal.close();
    const section = $("#" + d.go);
    travel(
      classic
        ? section.offsetTop - $("header").offsetHeight
        : section.parentElement.offsetTop,
      false,
    );
    requestAnimationFrame(() => section.focus({ preventScroll: true }));
  }
  if (d.jump != null) {
    if (classic) {
      modal.close();
      study(+d.jump);
    } else jump(+d.jump);
  }
  if (d.next != null) jump(+d.next, true);
  if (d.home != null || btn.id === "home") travel(0, false);
  if (d.filter) {
    const root = btn.closest(".collection, #work");
    root
      .querySelectorAll("[data-filter]")
      .forEach((el) => el.setAttribute("aria-pressed", el === btn));
    root
      .querySelectorAll("[data-jump], .work")
      .forEach(
        (el, i) =>
          (el.hidden = !(
            d.filter === "all" ||
            (d.filter === "featured"
              ? projects[i].featured
              : projects[i].categories.includes(d.filter))
          )),
      );
  }
});
let page = 0;
function turn(n) {
  const figures = all(".notes figure");
  page = (page + n + figures.length) % figures.length;
  figures.forEach((f, i) => (f.hidden = i !== page));
  all("[data-page]").forEach((b, i) =>
    b.setAttribute("aria-pressed", i === page),
  );
  $(".pages small").textContent =
    number(page) + " / " + number(figures.length - 1);
}
turn(0);
all("[data-page]").forEach((b, i) => (b.onclick = () => turn(i - page)));
all(".pages button").forEach((b, i) => (b.onclick = () => turn(i ? 1 : -1)));
$("form").onsubmit = async (e) => {
  e.preventDefault();
  const form = e.target,
    data = Object.fromEntries(new FormData(form)),
    status = form.querySelector("p"),
    submit = form.querySelector("button");
  submit.disabled = true;
  status.textContent = "Sending…";
  try {
    const r = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!r.ok || !(await r.json()).ok) throw Error();
    status.textContent = "Thank you. Your inquiry was sent.";
    form.reset();
  } catch {
    status.innerHTML =
      `Delivery unavailable. <a>Open this inquiry in your email app</a>`;
    status.querySelector("a").href =
      "mailto:rafaellmrcs@gmail.com?subject=" +
      encodeURIComponent(data.service) +
      "&body=" +
      encodeURIComponent(data.message + "\n\n" + data.name + "\n" + data.email);
  } finally {
    submit.disabled = false;
  }
};

const jump = classic ? null : startExhibition();
if (classic && location.hash) {
  const target = document.getElementById(location.hash.slice(1));
  if (target) target.scrollIntoView({ behavior: "instant" });
} else if (!classic) {
  const followExhibit = () => {
    const index = tour.findIndex(entry => entry.id === location.hash.slice(1));
    if (index >= 0) travel(stops[index].offsetTop, false);
  };
  window.addEventListener("hashchange", followExhibit);
  if (location.hash) document.fonts.ready.then(followExhibit);
}
function startExhibition() {
  for (const img of all(".shot img, .author img")) {
    const print = prints.get(img.getAttribute("src"));
    if (!print || (img.complete && img.naturalWidth)) continue;
    const holder = img.closest(".shot") || img;
    holder.style.backgroundImage = `url("${print.src}")`;
    img.addEventListener("load", () => holder.style.removeProperty("background-image"), { once: true });
  }
  function jump(i, animate = false) {
    if (!tour[i]) return travel(0, false);
    if (animate && !reduce.matches)
      travel(paths[i].offsetTop + (i ? 0 : filmDistance));
    else travel(coverPosition(i), false);
  }
  function coverPosition(i) {
    const start = paths[i].offsetTop + (i === 0 ? filmDistance : 0);
    return start + (stops[i].offsetTop - height - start) * 0.94;
  }
  function read(i) {
    travel(stops[i].offsetTop);
    const focus = () => {
      if (Math.abs(scrollY - stops[i].offsetTop) < 2)
        pages[i].focus({ preventScroll: true });
    };
    if (reduce.matches) requestAnimationFrame(focus);
    else document.addEventListener("scrollend", focus, { once: true });
  }
  // Each packet contains twelve independently decodable frames. Keep compressed
  // packets for reverse travel; keep only a short working set in decoded memory.
  const packets = new Map(),
    cache = new Map(),
    pending = new Set(),
    badFrames = new Set(),
    failed = new Set();
  let current = 0,
    shown = -1,
    direction = 1,
    scheduled = false,
    lastTime = 0;
  let width = 0,
    height = 0,
    range = 0;
  const portrait = matchMedia("(max-aspect-ratio: 74/100)");
  let phone = portrait.matches, generation = 0;
  const end = track.length - 1,
    group = 12;
  function packet(index, retry = false) {
    if (
      packets.has(index) ||
      index < 0 ||
      index > Math.floor(end / group) ||
      (failed.has(index) && !retry)
    )
      return;
    packets.set(index, null);
    const version = generation, variant = phone ? "phone" : "wide";
    fetch("film/" + variant + index + ".bin")
      .then((res) => {
        if (!res.ok) throw Error(res.status);
        return res.arrayBuffer();
      })
      .then((buf) => {
        if (version !== generation) return;
        const view = new DataView(buf),
          parts = [];
        for (let cursor = 0; cursor < buf.byteLength; ) {
          const size = view.getUint32(cursor, true);
          cursor += 4;
          parts.push(
            new Blob([new Uint8Array(buf, cursor, size)], {
              type: "image/webp",
            }),
          );
          cursor += size;
        }
        packets.set(index, parts);
        if (failed.delete(index) && !failed.size) $("#notice").textContent = "";
        schedule();
      })
      .catch(() => {
        if (version !== generation) return;
        packets.delete(index);
        failed.add(index);
        if (!retry) {
          setTimeout(() => {
            if (version === generation && failed.has(index)) packet(index, true);
          }, 1000);
        } else if (Math.floor(current / group) === index) {
          $("#notice").textContent = "Connection interrupted · Refresh to retry";
        }
      });
  }
  function decode(index) {
    if (index < 0 || index > end || cache.has(index) || pending.has(index) || badFrames.has(index))
      return;
    const blob = packets.get(Math.floor(index / group))?.[index % group];
    if (!blob) return;
    pending.add(index);
    const version = generation;
    createImageBitmap(blob)
      .then((bitmap) => {
        if (version !== generation) return bitmap.close();
        cache.set(index, bitmap);
        if (cache.size > (phone ? 9 : 12)) {
          let far = -1;
          for (const k of cache.keys())
            if (
              k !== shown &&
              (far < 0 || Math.abs(k - current) > Math.abs(far - current))
            )
              far = k;
          cache.get(far).close();
          cache.delete(far);
        }
      })
      .catch(() => {
        if (version !== generation) return;
        // A corrupt frame must not trigger an endless decode loop.
        badFrames.add(index);
      })
      .finally(() => {
        if (version !== generation) return;
        pending.delete(index);
        schedule();
      });
  }
  function prepare(index) {
    const part = Math.floor(index / group);
    packet(part);
    packet(part + direction);
    packet(part - direction);
    if (!reduce.matches) packet(part + direction * 2);
    if (pending.size < 3) decode(index);
    if (reduce.matches) return;
    for (const step of [1, -1, 2, -2, 3, -3, 4, -4]) {
      if (pending.size >= 3) break;
      decode(index + direction * step);
    }
  }

  const canvas = $("canvas"),
    ctx = canvas.getContext("2d", { alpha: false }),
    stage = $(".stage");
  const cl = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(v, hi));
  const smooth = (v) => cl(v) ** 2 * (3 - 2 * cl(v));
  const mix = (a, b, t) => a + (b - a) * t;
  const images = new Map();
  const previews = new Map(projects.map(p => [p.photo, p.preview]));
  function image(src, priority = "auto") {
    if (!images.has(src)) {
      const img = new Image();
      img.decoding = "async";
      img.fetchPriority = priority;
      img.onload = schedule;
      const sources = [...new Set([coverSource(src), src, previews.get(src)].filter(Boolean))];
      img.onerror = () => {
        if (images.get(src) !== img) return;
        if (sources.length) img.src = sources.shift();
        else schedule();
      };
      images.set(src, img);
      img.src = sources.shift();
    }
    const img = images.get(src);
    if (priority === "high" && img.fetchPriority !== "high") img.fetchPriority = "high";
    return img.complete && img.naturalWidth ? img : prints.get(src);
  }
  window.addEventListener("online", () => {
    failed.clear();
    $("#notice").textContent = "";
    for (const [src, img] of images)
      if (img.complete && !img.naturalWidth) images.delete(src);
    schedule();
  });
  const hits = Array.from({ length: 3 }, () => {
    const el = document.createElement("button");
    el.hidden = true;
    $("#frames").append(el);
    return el;
  });
  let filmDistance,
    offsets = [],
    scene = -1,
    pos = scrollY;
  let bounds = [];
  let anchor;
  function layout() {
    const rotated = width && (width > height) !== (stage.clientWidth > stage.clientHeight);
    // The portrait film is cropped. Never reuse its coordinates or frames after rotation.
    if (phone !== portrait.matches) {
      phone = portrait.matches;
      generation++;
      for (const bitmap of cache.values()) bitmap.close();
      cache.clear();
      badFrames.clear();
      packets.clear();
      pending.clear();
      failed.clear();
      shown = -1;
      pos = scrollY;
    }
    width = stage.clientWidth;
    height = stage.clientHeight;
    const dpr = Math.min(devicePixelRatio, phone ? 1.7 : 1.3, 1920 / width);
    if (
      canvas.width !== Math.round(width * dpr) ||
      canvas.height !== Math.round(height * dpr)
    ) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    offsets = paths.map((p) => p.offsetTop);
    bounds = stops.map((stop) => {
      const top = stop.offsetTop;
      return { top, last: top + Math.max(0, stop.offsetHeight - height) };
    });
    filmDistance = reduce.matches
      ? 0
      : paths[0].offsetHeight - paths[1].offsetHeight;
    range = document.documentElement.scrollHeight - innerHeight;
    // Rotation changes every preceding chapter's height. Restore the same
    // part of the film, approach, cover or reading page in the new layout.
    if (rotated && anchor) {
      const [from, to] = segment(anchor.index, anchor.part);
      pos = mix(from, to, anchor.progress);
      window.scrollTo({ top: pos, behavior: "instant" });
    }
    schedule();
  }
  function segment(index, part) {
    const { top, last } = bounds[index];
    if (part === "film") return [0, filmDistance];
    if (part === "page") return [top, last];
    if (part === "transition") return [top - height, top];
    return [index ? offsets[index] - height : filmDistance, top - height];
  }
  // Recalculate the reading range when an accordion or image changes height.
  const measure = new ResizeObserver(layout);
  stops.forEach((stop) => measure.observe(stop));
  window.addEventListener("resize", layout);
  portrait.addEventListener("change", layout);
  reduce.addEventListener("change", layout);
  function schedule() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(render);
    }
  }
  window.addEventListener("scroll", schedule, { passive: true });
  $("#enter").onclick = () => travel(reduce.matches ? height : filmDistance);
  $("#discover").onclick = () => travel(coverPosition(scene));
  $("#view").onclick = () => read(scene);
  function show(el, opacity, enabled) {
    el.style.opacity = opacity;
    el.inert = !enabled;
  }
  // Pages follow native scrolling. Only the backdrop and text opacity dissolve.
  function dissolve(y) {
    let paper = 0;
    for (const [j, page] of pages.entries()) {
      const { top, last } = bounds[j];
      const distance = Math.max(top - y, y - last, 0) / height;
      const background = reduce.matches
        ? +(distance < 0.5)
        : 1 - smooth((distance - 0.2) / 0.52);
      paper = Math.max(paper, background);
      const alpha = reduce.matches
        ? background
        : 1 - smooth((distance - 0.03) / 0.42);
      if (!alpha && page.style.visibility === "hidden") continue;
      page.style.visibility = alpha ? "visible" : "hidden";
      page.style.opacity = alpha;
      page.style.pointerEvents = alpha > 0.6 ? "auto" : "none";
    }
    stage.style.setProperty("--paper", paper);
    return paper;
  }
  function render(now) {
    scheduled = false;
    const dt = cl(now - lastTime, 1, 50);
    lastTime = now;
    const y = Math.max(0, scrollY);
    const i = Math.max(
      0,
      offsets.findLastIndex((t) => t <= y + height - 1),
    );
    const part = y < filmDistance ? "film"
      : y >= bounds[i].top ? "page"
      : y >= bounds[i].top - height ? "transition" : "approach";
    const [from, to] = segment(i, part);
    anchor = { index: i, part, progress: cl((y - from) / Math.max(1, to - from)) };
    const delta = y - pos;
    const touch = touchScreen.matches;
    const limit = height * (touch ? 0.12 : 0.28);
    pos =
      reduce.matches || i !== scene || Math.abs(delta) < 0.3
        ? y
        : y - cl(delta, -limit, limit) * Math.exp(-dt / (touch ? 62 : 91));
    if (pos !== y) schedule();
    if (i !== scene) {
      scene = i;
      $("#discover small").textContent = caption(i);
      $("#discover span").textContent = tour[i].label + (plainLabel(tour[i]) ? "" : " ↓");
      image(tour[i].photo, "high");
      const shot = pages[i].querySelector(".shot img");
      if (shot) shot.loading = "eager";
      $("#cover small").textContent = caption(i);
      $("#cover h2").textContent = tour[i].label;
      $("#view").innerHTML =
        (tour[i].id === "resume"
          ? "View résumé"
          : tour[i].room
            ? "Explore"
            : "View project") + (plainLabel(tour[i]) ? "" : " <span>↓</span>");
    }
    const start = offsets[i] + (i ? 0 : filmDistance);
    const t = cl(
      (pos - start) / Math.max(1, bounds[i].top - start - height),
    );
    const approach = reduce.matches ? 1 : cl(pos / filmDistance);
    const intro = reduce.matches
      ? +(i === 0 && y < height * 0.45)
      : 1 - smooth(approach * 3.4);
    const zoom = reduce.matches ? 1 - intro : smooth((t - 0.04) / 0.74);
    const title = reduce.matches ? 1 - intro : smooth((t - 0.68) / 0.18);
    const paper = dissolve(y);
    const lettering = 1 - smooth(paper / 0.38);
    const reading = paper > 0.3;
    const discovery = reduce.matches
      ? 0
      : smooth((approach - 0.75) / 0.23) * (1 - smooth(t / 0.32));
    show(
      $("#discover"),
      discovery * lettering,
      discovery * lettering > 0.4 && y >= offsets[i] - height * 0.25,
    );
    const dark = paper > 0.45;
    $("header").classList.toggle("dark", dark);
    $("#progress").style.transform = "scaleX(" + cl(y / range) + ")";
    show($("#intro"), intro, intro > 0.45);
    show($("#cover"), title * lettering, title * lettering > 0.55 && !reading);
    stage.style.setProperty(
      "--shade",
      0.28 + 0.72 * Math.max(title, intro, discovery * 0.65),
    );
    // Warm both neighbors while the reader is on the project page.
    if (paper === 1) {
      stage.classList.add("ready");
      for (const k of [i - 1, i + 1])
        if (tour[k]) image(tour[k].photo, "low");
      return;
    }
    const frame = approach * end;
    direction = frame < current ? -1 : frame > current ? 1 : direction;
    current = frame;
    let idx = end,
      background = image("assets/end.webp");
    if (approach < 1 && !reduce.matches) {
      prepare(Math.round(frame));
      idx = -1;
      for (const k of cache.keys())
        if (idx === -1 || Math.abs(frame - k) < Math.abs(frame - idx)) idx = k;
      if (idx >= 0 && (frame > 0 || idx === 0)) background = cache.get(idx);
      else {
        idx = 0;
        background = $("picture img");
        if (background.complete && !background.naturalWidth) return;
      }
    }
    shown = idx;
    if (!background || background.complete === false) {
      if (background) background.onload = schedule;
      return;
    }
    const mobileCrop = phone && approach < 1;
    const span = mobileCrop ? 403.2 : 960,
      left = mobileCrop ? 291 : 0;
    const rects = track[idx],
      slot = i % 3,
      base = i - slot;
    const [l, top, r, b] = rects[slot];
    const centerX = (l + r) / 2,
      centerY = (top + b) / 2;
    const initial = Math.max(width / (phone ? 365 : 885), height / 540);
    // After the entrance, start near the previous print and pan toward its neighbor.
    const previous = rects[Math.max(0, slot - 1)];
    const drift = i && !reduce.matches ? 1 - smooth(t / 0.41) : 0;
    const target = Math.max(
      (width / (r - l)) * 1.11,
      (height / (b - top)) * 1.08,
    );
    // Interpolate camera distance exponentially; keep the chosen print centered as it fills the view.
    const scale = initial * (target / initial) ** zoom * (1 + 0.28 * drift);
    // A narrow viewport can only feature one print. Frame the named exhibit
    // by the time its caption appears, including when scrolling backwards.
    const origin = phone
      ? mix(488 + 21 * smooth(approach), centerX, smooth((approach - 0.54) / 0.21))
      : mix(480, (previous[0] + previous[2]) / 2, drift * 0.65);
    const pan = smooth(zoom * 2.6);
    const x = cl(
      width / 2 - (mix(origin, centerX, pan) - left) * scale,
      width - span * scale,
      0,
    );
    const y0 = cl(
      height / 2 - mix(270, centerY, pan) * scale,
      height - 540 * scale,
      0,
    );
    if (zoom < 1 || !image(tour[i].photo))
      ctx.drawImage(background, x, y0, span * scale, 540 * scale);
    const keep = new Set(["assets/end.webp"]);
    rects.forEach(([a, c, d, e], j) => {
      const k = base + j,
        p = tour[k],
        hit = hits[j];
      hit.hidden = true;
      if (!p) return;
      keep.add(p.photo);
      const photo = image(p.photo);
      let w = (d - a) * scale,
        h = (e - c) * scale;
      let X = x + (a - left) * scale,
        Y = y0 + c * scale;
      if (X >= width || X + w < 0 || Y >= height || Y + h < 0) return;
      if (!photo) return;
      ctx.fillStyle = "#161313";
      ctx.fillRect(X, Y, w, h);
      X += w * 0.029;
      Y += h * 0.017;
      w *= 0.942;
      h *= 0.966;
      // Use one crop throughout. Rounding in resized images can otherwise
      // move a focal point by several pixels at full zoom.
      const geometry = prints.get(p.photo) || photo;
      const fit = Math.max(
        Math.min(w, width) / geometry.width,
        Math.min(h, height) / geometry.height,
      );
      const dw = geometry.width * fit,
        dh = geometry.height * fit;
      ctx.save();
      ctx.beginPath();
      ctx.rect(X, Y, w, h);
      ctx.clip();
      ctx.globalAlpha = 0.83 + 0.17 * zoom;
      ctx.drawImage(
        photo,
        X + (w - dw) * (p.focusX ?? 0.5),
        Y + (h - dh) / 2,
        dw,
        dh,
      );
      ctx.restore();
      if (approach > 0.65 && zoom < 0.7 && !reading && !reduce.matches) {
        hit.hidden = false;
        hit.setAttribute("aria-label", "Explore " + p.label);
        hit.style.cssText = `left:${X}px;top:${Y}px;width:${w}px;height:${h}px`;
        hit.onclick = () => travel(coverPosition(k), k === i);
      }
    });
    // Keep the adjacent prints available when reversing across a wall boundary.
    for (let k = base - 3; k < base + 6; k++)
      if (tour[k]) keep.add(tour[k].photo);
    if (slot === 2 || (slot === 0 && i > 0)) {
      const adjacent = slot === 2 ? base + 3 : base - 3;
      for (const p of tour.slice(adjacent, adjacent + 3)) image(p.photo, "low");
    }
    for (const key of images.keys()) if (!keep.has(key)) images.delete(key);
    stage.classList.add("ready");
  }
  layout();

  return jump;
}
