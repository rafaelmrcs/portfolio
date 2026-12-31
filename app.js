const $ = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const classic =
  new URLSearchParams(location.search).get("view") === "portfolio";
if (classic) {
  document.body.classList.add("classic");
  document.title = "Rafael Mercado — Portfolio";
  $("header").classList.add("dark");
  $("#home").setAttribute("aria-label", "Back to top");
  $(".switch").href = "./";
  $(".switch").textContent = "Exhibition ↗";
  $(".switch").insertAdjacentHTML(
    "beforebegin",
    '<div class="shortcuts"><a href="#work">Work</a><a href="#about">About</a><a href="#services">Services</a><a href="#testimonials">Client notes</a><a href="#contact">Contact</a></div>',
  );
} else {
  $("#museum").replaceWith($("#museum").content);
}
const load = async (url) => (await fetch(url)).json();
const [projects, profile, track] = await Promise.all([
  load("projects.json"),
  load("assets/profile.json"),
  classic ? null : load("film/track.json"),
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
const caption = (i) =>
  tour[i].room || `Selected work  /  ${number(i)} of ${projects.length}`;
const caseLink = (id, label) => {
  const i = projects.findIndex((p) => p.id === id);
  return i < 0
    ? label
    : `<button data-study="${i}" aria-haspopup="dialog">${label}</button>`;
};
const special = {
  about: `
 <div class="author"><img src="${profile.about.portrait}" alt="Rafael Mercado" loading="lazy">
 <div><h2>About me</h2><span>Based in ${profile.about.location}.<br>Working remotely.</span></div></div>
 <div class="bio">${profile.about.paragraphs.map((text) => `<p>${text.replace(/\[([^\]]+)\]\(([\w-]+)\)/g, (_, label, id) => caseLink(id, label))}</p>`).join("")}
 <details class="tools"><summary>Tools I use</summary><dl>${profile.tools.map(([group, , tools]) => `<dt>${group}</dt><dd>${tools.join(", ")}</dd>`).join("")}</dl></details>
 <div class="links"><a href="assets/resume.pdf" target="_blank" rel="noopener">Résumé ↗</a><button data-go="contact">Contact me</button></div></div>
`,
  services: `<div class="copy"><small>Services</small><h2>How I can <i>help</i></h2>
 ${profile.services.map(([name, text], j) => `<details name="service" ${j === 0 ? "open" : ""}><summary><em>${number(j)}</em>${name}</summary><p>${text}</p></details>`).join("")}</div>
 <div class="side process"><small>How I work</small><ol>${profile.process.map(([name, text], j) => `<li><span>${number(j)}</span><h3>${name}</h3><p>${text}</p></li>`).join("")}</ol></div>`,
  testimonials: `<div class="copy"><small>The guestbook</small><h2>Client <i>notes</i></h2>
 <div class="signatures">${profile.quotes.map(([, n], i) => `<button data-page="${i}"><em>${number(i)}</em>${n}<span aria-hidden="true">→</span></button>`).join("")}</div></div>
 <div class="side guestbook"><div class="notes" aria-live="polite">${profile.quotes.map(([q, n, topic], j) => `<figure ${j ? "hidden" : ""}><small>${topic}</small><p>${q}</p><figcaption>${n}</figcaption></figure>`).join("")}
 </div><div class="pages"><button aria-label="Previous testimonial">←</button><small></small><button aria-label="Next testimonial">→</button></div></div>`,
  contact: `<div class="copy"><small>Contact</small><h2>Let’s work <i>together</i></h2>
 <p>Tell me about your project and when you’d like to launch. I’ll reply within 24 hours.</p>
 <a class="email" href="mailto:rafaellmrcs@gmail.com">rafaellmrcs@gmail.com ↗</a>
 <span class="location">Asia/Davao · UTC+8</span>
 <div class="links"><a href="https://www.linkedin.com/in/rafael-mercado-5539b326b/">LinkedIn ↗</a><a href="https://www.facebook.com/fraeel/">Facebook ↗</a></div></div>
 <form class="side"><small>Project inquiry</small><div class="pair"><label>Name<input name="name" autocomplete="name" placeholder="Your name" maxlength="100" required></label>
 <label>Email<input type="email" name="email" placeholder="you@example.com" autocomplete="email" maxlength="250" required></label></div>
 <label>What do you need?<select required name="service"><option value="">Select a service</option>${profile.options.map((o) => `<option>${o}</option>`).join("")}</select></label>
 <label>Message<textarea name="message" placeholder="Project details and timeline" rows="3" maxlength="5000" required></textarea></label>
 <button>Send inquiry ↗</button><p role="status"></p></form>`,
};
function presentation(p, i) {
  if (special[p.id]) return special[p.id];

  return `<div class="copy"><small>${caption(i)}${p.featured ? " · Featured" : ""}</small>
 <h2>${p.label}</h2><div class="meta">${p.tags.join("  /  ")}</div>
 <p>${p.description}</p>
 ${p.work.length ? `<h4>My contribution</h4><p>${p.work.join(" ")}</p>` : ""}
 ${p.details.Outcome ? `<h4>Result</h4><p>${p.details.Outcome}</p>` : ""}
 <div class="links"><button data-study="${i}">Full case study</button><a href="${p.url}" target="_blank" rel="noopener">Visit website ↗</a></div>
 </div><div class="side"><button class="shot" data-study="${i}"><img loading="lazy" decoding="async" src="${p.preview}" alt="${p.alt}"></button>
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
      (p, i) => `<button class="work" data-study="${i}" aria-haspopup="dialog">
 <span class="preview"><img loading="${i < 2 ? "eager" : "lazy"}" decoding="async" src="${p.preview}" alt="${p.alt}"></span>
 <span class="work-title">${p.label}</span>
 <span class="tags">${p.tags.join(" · ")}</span>
 <span class="summary">${p.summary}</span>
 <span class="open-work" aria-hidden="true">↗</span></button>`,
    )
    .join("");
  return `<section class="masthead" id="top">
 <div class="byline"><span>Full-stack developer</span><span>${profile.about.location} &nbsp; <time id="local"></time></span></div>
 <h1>Rafael <i>Mercado</i></h1>
 <div class="intro-line"><p>I build websites and web apps, work on technical SEO, and connect forms and bookings to GoHighLevel.</p>
 <div class="actions"><a href="#work">View work ↓</a><a href="assets/resume.pdf" target="_blank" rel="noopener">Résumé ↗</a></div></div>
 </section>
 <section id="work"><div class="work-head"><h2>Selected work</h2>${filters}</div>
 <div class="works">${work}</div></section>
 ${section("about")}
 ${section("services")}${section("testimonials")}${section("contact")}
 <footer><span>© Rafael Mercado</span><a href="#top">Back to top ↑</a></footer>`;
}
$("#chapters").innerHTML = classic
  ? portfolioPage()
  : tour
      .map(
        (p, i) => `<div class="path" aria-hidden="true"></div>
 <article id="${p.id}" tabindex="-1">${presentation(p, i)}
 <button class="next" data-next="${i + 1}">${tour[i + 1] ? "Next · " + tour[i + 1].label + " ↓" : "Back to entrance ↑"}</button></article>`,
      )
      .join("");
if (classic) {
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
  pages = all("article");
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
 <a class="link" href="${p.url}" target="_blank" rel="noopener">Visit website ↗</a>`,
  );
}
$("#menu").onclick = () => {
  open(
    "Index",
    `<nav aria-label="Sections"><button data-home>${classic ? "Top" : "Entrance"}</button>${classic ? '<button data-go="work">Work</button>' : ""}${sections.map((p) => `<button data-go="${p.id}">${p.id === "contact" ? "Contact" : p.label}</button>`).join("")}<a href="assets/resume.pdf" target="_blank" rel="noopener">Résumé ↗</a></nav><div class="collection"><small>Selected work</small>
 ${filters}<div class="entries">
 ${projects.map((p, i) => `<button class="link" data-jump="${i}"><em>${number(i)}</em>${p.label}</button>`).join("")}</div></div>`,
  );
};
$("#close").onclick = () => modal.close();
modal.onclick = (e) => {
  if (e.target === modal && !modal.matches(":hover")) modal.close();
};
document.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const d = btn.dataset;
  if (d.study != null) study(+d.study);
  if (d.go) {
    modal.close();
    const section = $("#" + d.go);
    travel(section.offsetTop - (classic ? $("header").offsetHeight : 0), false);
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
      "Delivery unavailable. <a>Open this inquiry in your email app ↗</a>";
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
}
function startExhibition() {
  function jump(i, animate = false) {
    if (!tour[i]) return travel(0, false);
    if (animate && !reduce.matches)
      travel(paths[i].offsetTop + (i ? 0 : filmDistance));
    else travel(coverPosition(i), false);
  }
  function coverPosition(i) {
    const start = paths[i].offsetTop + (i === 0 ? filmDistance : 0);
    return start + (pages[i].offsetTop - height - start) * 0.94;
  }
  function read(i) {
    travel(pages[i].offsetTop);
    const focus = () => {
      if (Math.abs(scrollY - pages[i].offsetTop) < 2)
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
    failed = new Set();
  let current = 0,
    shown = -1,
    direction = 1,
    scheduled = false,
    lastTime = 0;
  let width = 0,
    height = 0,
    range = 0;
  const phone = innerWidth / innerHeight <= 0.74,
    variant = phone ? "phone" : "wide",
    end = track.length - 1,
    group = 12;
  const budget = phone ? 9 : 12;
  function packet(index) {
    if (
      packets.has(index) ||
      index < 0 ||
      index > Math.floor(end / group) ||
      failed.has(index)
    )
      return;
    packets.set(index, null);
    fetch("film/" + variant + index + ".bin")
      .then((res) => {
        if (!res.ok) throw Error(res.status);
        return res.arrayBuffer();
      })
      .then((buf) => {
        const view = new DataView(buf),
          parts = [];
        for (let cursor = 0; cursor < buf.byteLength;) {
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
        schedule();
      })
      .catch(() => {
        failed.add(index);
        $("#notice").textContent = "Connection interrupted · Refresh to retry";
      });
  }
  function decode(index) {
    if (index < 0 || index > end || cache.has(index) || pending.has(index))
      return;
    const blob = packets.get(Math.floor(index / group))?.[index % group];
    if (!blob) return;
    pending.add(index);
    createImageBitmap(blob)
      .then((bitmap) => {
        cache.set(index, bitmap);
        if (cache.size > budget) {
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
        $("#notice").textContent = "Frame unavailable";
      })
      .finally(() => {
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
  function image(src) {
    if (!images.has(src)) {
      const img = new Image();
      img.decoding = "async";
      img.onload = schedule;
      img.src = src;
      images.set(src, img);
    }
    const img = images.get(src);
    return img.naturalWidth ? img : null;
  }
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
  function layout() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    const dpr = Math.min(devicePixelRatio, phone ? 1.7 : 1.3, 1920 / width);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    offsets = paths.map((p) => p.offsetTop);
    filmDistance = reduce.matches
      ? 0
      : paths[0].offsetHeight - paths[1].offsetHeight;
    range = document.documentElement.scrollHeight - innerHeight;
    schedule();
  }
  new ResizeObserver(layout).observe($("#chapters"));
  window.addEventListener("resize", layout);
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
  // Pin the first and last viewport of a page during the dissolve.
  // Any content between them scrolls normally, including expanded panels.
  function dissolve(y) {
    let paper = 0;
    for (const page of pages) {
      const top = page.offsetTop;
      const last = Math.max(top, top + page.offsetHeight - height);
      const shift = y - cl(y, top, last);
      const depth = Math.abs(shift) / height;
      const alpha = reduce.matches
        ? +(depth < 0.5)
        : 1 - smooth((depth - 0.14) / 0.76);
      if (!alpha && page.style.visibility === "hidden") continue;
      page.style.visibility = alpha ? "visible" : "hidden";
      page.style.transform =
        alpha && shift ? "translateY(" + shift + "px)" : "";
      page.style.opacity = alpha;
      page.style.pointerEvents = alpha > 0.6 ? "auto" : "none";
      page.style.setProperty("--detail", smooth((alpha - 0.58) / 0.42));
      paper = Math.max(paper, alpha);
    }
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
    const delta = y - pos;
    pos =
      reduce.matches || i !== scene || Math.abs(delta) < 0.3
        ? y
        : y - cl(delta, -height * 0.28, height * 0.28) * Math.exp(-dt / 91);
    if (pos !== y) schedule();
    if (i !== scene) {
      scene = i;
      $("#discover small").textContent = caption(i);
      $("#discover span").textContent = tour[i].label;
      $("#cover small").textContent = caption(i);
      $("#cover h2").textContent = tour[i].label;
      $("#view").innerHTML =
        (tour[i].room ? "Explore" : "View project") + " <span>↓</span>";
    }
    const start = offsets[i] + (i ? 0 : filmDistance);
    const t = cl(
      (pos - start) / Math.max(1, pages[i].offsetTop - start - height),
    );
    const approach = reduce.matches ? 1 : cl(pos / filmDistance);
    const intro = reduce.matches
      ? +(i === 0 && y < height * 0.45)
      : 1 - smooth(approach * 3.4);
    const zoom = reduce.matches ? 1 - intro : smooth((t - 0.04) / 0.74);
    const title = reduce.matches ? 1 - intro : smooth((t - 0.68) / 0.18);
    const paper = dissolve(y);
    const lettering = 1 - smooth(paper / 0.42);
    const reading = paper > 0.3;
    const discovery = reduce.matches
      ? 0
      : smooth((approach - 0.75) / 0.23) * (1 - smooth(t / 0.32));
    show(
      $("#discover"),
      discovery * lettering,
      discovery * lettering > 0.4 && y >= offsets[i] - height * 0.25,
    );
    const dark = paper > 0.55;
    $("header").classList.toggle("dark", dark);
    $("#progress").style.transform = "scaleX(" + cl(y / range) + ")";
    show($("#intro"), intro, intro > 0.45);
    show($("#cover"), title * lettering, title * lettering > 0.55 && !reading);
    stage.style.setProperty(
      "--shade",
      0.28 + 0.72 * Math.max(title, intro, discovery * 0.65),
    );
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
      if (idx >= 0) background = cache.get(idx);
      else {
        idx = 0;
        background = $("picture img");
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
    const origin = mix(
      phone ? 488 + 21 * smooth(approach) : 480,
      (previous[0] + previous[2]) / 2,
      drift * 0.65,
    );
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
    if (zoom < 1 || !images.get(tour[i].photo)?.naturalWidth)
      ctx.drawImage(background, x, y0, span * scale, 540 * scale);
    canvas.style.opacity = 1;
    const keep = new Set(["assets/end.webp"]);
    rects.forEach(([a, c, d, e], j) => {
      const k = base + j,
        p = tour[k],
        hit = hits[j];
      hit.hidden = true;
      if (!p) return;
      keep.add(p.photo);
      const photo = image(p.photo);
      if (!photo) return;
      let w = (d - a) * scale,
        h = (e - c) * scale;
      let X = x + (a - left) * scale,
        Y = y0 + c * scale;
      if (X >= width || X + w < 0 || Y >= height || Y + h < 0) return;
      ctx.fillStyle = "#161313";
      ctx.fillRect(X, Y, w, h);
      X += w * 0.029;
      Y += h * 0.017;
      w *= 0.942;
      h *= 0.966;
      const fit = Math.max(
        Math.min(w, width) / photo.width,
        Math.min(h, height) / photo.height,
      );
      const dw = photo.width * fit,
        dh = photo.height * fit;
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
    if (t > 0.48 && tour[base + 3]) {
      keep.add(tour[base + 3].photo);
      image(tour[base + 3].photo);
    }
    for (const key of images.keys()) if (!keep.has(key)) images.delete(key);
  }
  layout();

  return jump;
}
