// Nav: solid on scroll, progress bar, mobile menu
const nav = document.getElementById("nav"), bar = document.getElementById("bar");
const menu = document.getElementById("menu"), burger = document.getElementById("burger");
addEventListener("scroll", () => {
  const h = document.documentElement;
  bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + "%";
  nav.classList.toggle("scrolled", scrollY > 60);
}, { passive: true });
burger.onclick = () => { menu.classList.toggle("open"); burger.classList.toggle("open"); };
menu.querySelectorAll("a").forEach(a => a.onclick = () => { menu.classList.remove("open"); burger.classList.remove("open"); });

// Scroll reveal with gentle stagger
document.querySelectorAll(".reveal").forEach((el, i) => el.style.transitionDelay = (i % 3) * 110 + "ms");
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: .12 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

// Count-up numbers
const co = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  const b = e.target, to = +b.dataset.n, dec = +(b.dataset.d || 0), t0 = performance.now();
  (function tick(now) {
    const p = Math.min((now - t0) / 1800, 1);
    b.textContent = (to * (1 - Math.pow(1 - p, 4))).toFixed(dec);
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
  co.unobserve(b);
}), { threshold: .6 });
document.querySelectorAll("[data-n]").forEach(b => co.observe(b));

// Subtle parallax on hero photo
const photo = document.querySelector(".arch");
addEventListener("mousemove", e => {
  if (innerWidth < 900) return;
  const x = (e.clientX / innerWidth - .5) * 14, y = (e.clientY / innerHeight - .5) * 10;
  photo.style.transform = `translate(${x}px,${y}px)`;
});

// Highlight the current section in the nav
const spy = [...document.querySelectorAll("#menu a:not(.cv)")];
const so = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) spy.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
spy.forEach(a => { const s = document.querySelector(a.getAttribute("href")); if (s) so.observe(s); });

// Shevella photo gallery: uses any images found in images/shevella-1..3.jpg, otherwise keeps the colour bars
addEventListener("load", () => {
  const all = [...document.querySelectorAll("#shevGallery .slide")];
  const slides = all.filter(i => i.naturalWidth > 0);
  all.filter(i => !slides.includes(i)).forEach(i => i.remove());
  if (!slides.length) return;
  document.getElementById("shevGallery").classList.add("has-photos");
  let n = 0; slides[0].classList.add("on");
  if (slides.length > 1) setInterval(() => {
    const old = slides[n]; n = (n + 1) % slides.length;
    old.classList.add("prev"); old.classList.remove("on"); slides[n].classList.add("on");
    setTimeout(() => old.classList.remove("prev"), 1300);
  }, 3500);
});

// Fit the rotating badge text exactly around its ring, whatever font is loaded
const fitBadge = () => {
  const t = document.querySelector(".badge text");
  if (!t) return;
  t.style.letterSpacing = "0px";
  const ls = (2 * Math.PI * 47 - t.getComputedTextLength()) / t.textContent.length;
  t.style.letterSpacing = ls - 0.15 + "px";
};
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(fitBadge);

// Colour mode: Ocean (default) or Dark, remembered on this device
(() => {
  const root = document.documentElement, meta = document.querySelector('meta[name="theme-color"]');
  const paint = () => { if (meta) meta.content = root.dataset.theme === "dark" ? "#050708" : "#082633"; };
  paint();
  document.querySelectorAll(".theme button").forEach(b => b.addEventListener("click", () => {
    root.classList.add("theming");
    if (b.dataset.mode === "dark") root.setAttribute("data-theme", "dark"); else root.removeAttribute("data-theme");
    try { localStorage.setItem("theme", b.dataset.mode); } catch (e) {}
    paint();
    setTimeout(() => root.classList.remove("theming"), 650);
  }));
})();

// Opening screen: name appears, counter runs to 100, then the screen slides away
(() => {
  const root = document.documentElement, loader = document.getElementById("loader");
  if (!loader) { root.classList.remove("loading"); return; }
  const count = document.getElementById("lcount"), bar = document.getElementById("lbar");
  let loaded = document.readyState === "complete", finished = false;
  addEventListener("load", () => { loaded = true; });
  const finish = () => {
    if (finished) return; finished = true;
    loader.classList.add("done");
    setTimeout(() => root.classList.remove("loading"), 600);
    setTimeout(() => loader.remove(), 1500);
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { loader.remove(); root.classList.remove("loading"); return; }
  const t0 = performance.now(), DUR = 2300;
  (function tick(now) {
    const p = Math.min((now - t0) / DUR, 1), e = 1 - Math.pow(1 - p, 3);
    let v = Math.round(e * 100);
    if (p === 1 && !loaded) v = 99;
    count.textContent = v; bar.style.transform = "scaleX(" + v / 100 + ")";
    if (v < 100) requestAnimationFrame(tick); else setTimeout(finish, 400);
  })(t0);
  setTimeout(finish, 9000);
})();

// Bubble that trails the mouse arrow (only on devices with a mouse)
if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const dot = document.createElement("div");
  dot.className = "dot-cursor"; dot.setAttribute("aria-hidden", "true"); dot.innerHTML = "<i></i>";
  document.body.appendChild(dot);
  const ease = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0.16;
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener("mousemove", e => {
    x = e.clientX; y = e.clientY; dot.classList.add("on");
    dot.classList.toggle("grow", !!(e.target.closest && e.target.closest("a, button, .skill, .row, .cert, .chips span, .proj-item, .tool")));
  }, { passive: true });
  document.documentElement.addEventListener("mouseleave", () => dot.classList.remove("on"));
  addEventListener("mousedown", () => dot.classList.add("press"));
  addEventListener("mouseup", () => dot.classList.remove("press"));
  (function follow() {
    cx += (x - cx) * ease; cy += (y - cy) * ease;
    dot.style.transform = "translate(" + cx + "px," + cy + "px)";
    requestAnimationFrame(follow);
  })();
}

// ===== Icons, tools, instruments and projects. Edit the lists below to change what the site shows. =====
const svgIcon = key => {
  const d = (window.ICONS || {})[key]; if (!d) return "";
  return d.t === "f"
    ? '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + d.m + '</svg>'
    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d.m + '</svg>';
};
const lum = hex => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; };

// Skills: ["Name", "icon-key"]. Icon keys live in icons.js (si- = brand logos, lu- = line icons).
const SKILLS = [
  { cat: "Research & Data", color: "#1F8A9E", items: [["Python", "si-python"], ["Google Colab", "si-googlecolab"], ["Data analysis", "lu-chart-column"], ["Data handling", "lu-file-spreadsheet"], ["Remote sensing", "lu-satellite"], ["Satellite data", "lu-earth"], ["Earth observation", "lu-globe"], ["netCDF data", "lu-database"], ["Maps & scientific figures", "lu-map"], ["Scientific documentation", "lu-file-text"]] },
  { cat: "Lab & Field Instruments", color: "#2B7BC4", items: [["CTD", "lu-gauge"], ["Multiparameter probe", "lu-test-tube-diagonal"], ["Algal torch", "lu-flashlight"], ["Plankton net", "lu-funnel"], ["Muffle furnace", "lu-flame"], ["Nutrient analyzer", "lu-flask-conical"], ["TDS analyzer", "lu-droplets"], ["Secchi disk", "lu-circle-dot"], ["ADCP", "lu-radar"], ["Tidal gauges", "lu-ruler"], ["Sediment corers & grab samplers", "lu-shovel"]] },
  { cat: "AI & Technology", color: "#6B5BD2", items: [["Artificial intelligence", "lu-brain"], ["Generative AI", "lu-sparkles"], ["AI agents", "lu-bot"], ["Claude Code", "si-claude"], ["AI-assisted coding", "lu-code"], ["Model Context Protocol", "si-modelcontextprotocol"], ["Hugging Face", "si-huggingface"]] },
  { cat: "Web & Business", color: "#B4414F", items: [["React", "si-react"], ["TypeScript", "si-typescript"], ["Tailwind CSS", "si-tailwindcss"], ["Cloudflare", "si-cloudflare"], ["GitHub", "si-github"], ["Telegram alerts", "si-telegram"], ["E-commerce", "lu-shopping-bag"], ["Order & payment setup", "lu-credit-card"], ["Digital marketing", "lu-megaphone"], ["Meta Ads", "si-meta"]] },
  { cat: "Networking", color: "#2F855A", items: [["Networking fundamentals", "lu-network"], ["SONiC", "lu-router"], ["Structured cabling", "lu-cable"], ["AI infrastructure", "lu-server"]] },
  { cat: "People & Communication", color: "#B7791F", items: [["Teaching", "lu-graduation-cap"], ["Public speaking", "lu-mic"], ["Team coordination", "lu-users"], ["Event logistics", "lu-calendar-check"], ["Customer service", "lu-headset"], ["Academic communication", "lu-book-open"]] },
  { cat: "Tools & Languages", color: "#4A5568", items: [["Microsoft Word", "lu-file-text"], ["Excel", "lu-file-spreadsheet"], ["PowerPoint", "lu-presentation"], ["Apple iWork", "si-apple"], ["Windows & macOS", "lu-laptop"], ["Bangla (native)", "lu-languages"], ["English (professional)", "lu-languages"]] }
];

// Projects: add a new { ... } block to this list and it appears in the Projects section.
// image: a screenshot in images/projects/ (fallback is used if the file is missing).
const PROJECTS = [
  {
    title: "Shevella Online Store",
    role: "Founder & Developer",
    status: "Live",
    pinned: true,
    image: "images/projects/shevella.jpg",
    fallback: "images/shevella-2.jpg",
    desc: "A complete online store for the Shevella brand: product pages, cart and wishlist, a two-step checkout with bKash and Nagad payment options, and an admin dashboard with order tracking and instant Telegram alerts.",
    tags: ["React", "TypeScript", "Tailwind CSS", "Cloudflare Pages"],
    links: [{ label: "Visit the Project", url: "https://shevellabd.pages.dev" }]
  }
];

// Icons that keep scrolling under the hero
const STRIP = [["Python", "si-python"], ["CTD", "lu-gauge"], ["React", "si-react"], ["Nutrient analyzer", "lu-flask-conical"], ["TypeScript", "si-typescript"], ["ADCP", "lu-radar"], ["Tailwind CSS", "si-tailwindcss"], ["Plankton net", "lu-funnel"], ["Claude", "si-claude"], ["Sediment sampler", "lu-shovel"], ["Hugging Face", "si-huggingface"], ["Algal torch", "lu-flashlight"], ["Cloudflare", "si-cloudflare"], ["TDS analyzer", "lu-droplets"], ["NVIDIA", "si-nvidia"], ["Tidal gauges", "lu-ruler"], ["NASA", "si-nasa"], ["Secchi disk", "lu-circle-dot"], ["Google Colab", "si-googlecolab"], ["Muffle furnace", "lu-flame"], ["GitHub", "si-github"], ["Multiparameter probe", "lu-test-tube-diagonal"], ["Telegram", "si-telegram"], ["Meta", "si-meta"], ["Google", "si-google"]];

// Dhaka time in the hero
(() => {
  const el = document.getElementById("clock"); if (!el) return;
  const fmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Dhaka" });
  const tick = () => { el.textContent = fmt.format(new Date()); };
  tick(); setInterval(tick, 20000);
})();

// Icon strip (kept narrow so every browser can draw it)
(() => {
  const track = document.getElementById("imTrack"); if (!track) return;
  const one = STRIP.map(([n, k]) => '<span class="im-item" title="' + n + '">' + svgIcon(k) + '</span>').join("");
  track.innerHTML = one + one + one;
  const fit = () => {
    const dist = track.scrollWidth / 3;
    if (!dist) return;
    track.style.setProperty("--dist", dist + "px");
    track.style.setProperty("--dur", Math.round(dist / 45) + "s");
  };
  fit(); addEventListener("load", fit); addEventListener("resize", fit);
})();

// About: instrument chips with icons
(() => {
  const box = document.getElementById("aboutInst"), lab = SKILLS.find(c => c.cat.indexOf("Lab") === 0);
  if (!box || !lab) return;
  box.textContent = "";
  lab.items.forEach(([n, k]) => { const s = document.createElement("span"); s.innerHTML = svgIcon(k); s.appendChild(document.createTextNode(n)); box.appendChild(s); });
})();

// Tools I work with
(() => {
  const tabs = document.getElementById("skTabs"), grid = document.getElementById("toolGrid"), foot = document.getElementById("skFoot");
  if (!tabs || !grid) return;
  const total = SKILLS.reduce((n, c) => n + c.items.length, 0);
  if (foot) foot.textContent = total + " skills and tools across " + SKILLS.length + " categories";
  const show = idx => {
    const cat = SKILLS[idx];
    tabs.querySelectorAll("button").forEach((b, i) => b.classList.toggle("on", i === idx));
    grid.textContent = "";
    cat.items.forEach(([name, key], i) => {
      const d = (window.ICONS || {})[key] || {}, color = d.c || cat.color;
      const tool = document.createElement("div"); tool.className = "tool";
      tool.style.setProperty("--i", i); tool.style.setProperty("--ic", color); tool.style.setProperty("--tb", color + "1f");
      if (d.c && lum(d.c) < 0.3) tool.classList.add("low");
      const ti = document.createElement("span"); ti.className = "ti"; ti.innerHTML = svgIcon(key);
      const nm = document.createElement("span"); nm.textContent = name;
      tool.append(ti, nm); grid.appendChild(tool);
    });
  };
  SKILLS.forEach((c, i) => {
    const b = document.createElement("button"); b.type = "button"; b.appendChild(document.createTextNode(c.cat));
    const n = document.createElement("b"); n.textContent = c.items.length; b.appendChild(n);
    b.addEventListener("click", () => show(i)); tabs.appendChild(b);
  });
  show(0);
})();

// Projects: list on the left, details on the right
(() => {
  const list = document.getElementById("projList"), panel = document.getElementById("projPanel");
  if (!list || !panel) return;
  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const setImg = (img, p) => { img.alt = p.title + " preview"; img.onerror = () => { img.onerror = null; if (p.fallback) img.src = p.fallback; }; img.src = p.image; };
  const stClass = p => "st" + (/develop/i.test(p.status) ? " dev" : "");
  const items = [];
  const show = (i, scroll) => {
    const p = PROJECTS[i];
    items.forEach((el, k) => el.classList.toggle("on", k === i));
    panel.textContent = ""; panel.classList.remove("swap"); void panel.offsetWidth; panel.classList.add("swap");
    const imgBox = mk("div", "pp-img"), img = new Image(); setImg(img, p); imgBox.appendChild(img);
    const body = mk("div", "pp-body");
    const tags = mk("p", "chips pp-tags"); p.tags.forEach(t => tags.appendChild(mk("span", "", t)));
    const links = mk("div", "pp-links");
    (p.links || []).forEach((l, k) => { const a = mk("a", "btn " + (k === 0 ? "solid dark" : "line-btn dk"), l.label + " \u2197"); a.href = l.url; a.target = "_blank"; a.rel = "noopener"; links.appendChild(a); });
    body.append(mk("span", stClass(p), p.status), mk("p", "pp-role", p.role), mk("h3", "", p.title), mk("p", "pp-desc", p.desc), tags, links);
    panel.append(imgBox, body);
    if (scroll && matchMedia("(max-width:1000px)").matches) panel.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  PROJECTS.forEach((p, i) => {
    const el = mk("div", "proj-item"); el.tabIndex = 0; el.setAttribute("role", "button"); el.setAttribute("aria-label", "Show details: " + p.title);
    const img = new Image(); setImg(img, p);
    const top = mk("div", "pi-top"); top.append(mk("span", "pi-no", String(i + 1).padStart(2, "0")), mk("h3", "", p.title));
    if (p.pinned) top.appendChild(mk("span", "badge-pin", "Featured"));
    const info = mk("div"); info.append(top, mk("p", "pi-role", p.role), mk("span", stClass(p), p.status));
    el.append(img, info); list.appendChild(el); items.push(el);
    el.addEventListener("click", () => show(i, true));
    el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(i, true); } });
    el.addEventListener("mouseenter", () => { if (matchMedia("(hover: hover)").matches && !el.classList.contains("on")) show(i, false); });
  });
  if (PROJECTS.length) show(0, false);
})();

// Certificates: cards, filter tabs and the details window
(() => {
  const CERTS = [
    { title: "Fundamentals of Remote Sensing", issuer: "NASA ARSET", kind: "Certificate of completion", cat: "earth", short: "Dec 2026", date: "December 7, 2026", img: "images/certificates/nasa-arset-remote-sensing.jpg", pdf: "files/certificates/nasa-arset-remote-sensing.pdf", tag: "Certificate", desc: "Completed the Fundamentals of Remote Sensing training from the NASA Applied Remote Sensing Training (ARSET) Program.", skills: ["Remote Sensing", "Earth Observation", "Satellite Data"] },
    { title: "AI for All: From Basics to GenAI Practice", issuer: "NVIDIA", kind: "Certificate of completion", cat: "ai", short: "Dec 2026", date: "December 9, 2026", img: "images/certificates/nvidia-ai-for-all.jpg", pdf: "files/certificates/nvidia-ai-for-all.pdf", tag: "Certificate", desc: "Completed the course AI for All: From Basics to GenAI Practice, awarded by NVIDIA.", skills: ["Artificial Intelligence", "Generative AI"] },
    { title: "Fundamentals of Agents", issuer: "Hugging Face", kind: "Certificate of achievement", cat: "ai", short: "Dec 2026", date: "December 8, 2026", img: "images/certificates/huggingface-agents-fundamentals.jpg", pdf: "files/certificates/huggingface-agents-fundamentals.pdf", tag: "Certificate", desc: "Completed Unit 1, Foundations of Agents, in the Hugging Face Agents Course.", skills: ["AI Agents", "Agent Foundations"] },
    { title: "Claude Code in Action", issuer: "Claude Academy", kind: "Course completion badge", cat: "ai", short: "Dec 2026", date: "December 7, 2026", img: "images/certificates/claude-code-in-action.jpg", pdf: "files/certificates/claude-code-in-action.pdf", verify: "https://academy.claude.com/verify/12b6405245ca4348160f6d4213b123af", tag: "Course badge", desc: "Course completion badge from Claude Academy for Claude Code in Action.", skills: ["Claude Code", "AI-assisted Coding"] },
    { title: "Introduction to Model Context Protocol", issuer: "Claude Academy", kind: "Course completion badge", cat: "ai", short: "Dec 2026", date: "December 8, 2026", img: "images/certificates/claude-intro-to-mcp.jpg", pdf: "files/certificates/claude-intro-to-mcp.pdf", verify: "https://academy.claude.com/verify/e5242900daa7fe6172922042299bf8b0", tag: "Course badge", desc: "Course completion badge from Claude Academy for Introduction to Model Context Protocol.", skills: ["Model Context Protocol", "AI Integrations"] },
    { title: "Introduction to Networking", issuer: "NVIDIA", kind: "Certificate of completion", cat: "ai", short: "Dec 2026", date: "December 9, 2026", img: "images/certificates/nvidia-intro-networking.jpg", pdf: "files/certificates/nvidia-intro-networking.pdf", tag: "Certificate", desc: "Completed the course Introduction to Networking, awarded by NVIDIA.", skills: ["Networking Fundamentals"] },
    { title: "SONiC Essentials", issuer: "NVIDIA", kind: "Certificate of completion", cat: "ai", short: "Dec 2026", date: "December 9, 2026", img: "images/certificates/nvidia-sonic-essentials.jpg", thumb: "images/certificates/nvidia-sonic-essentials-card.jpg", pdf: "files/certificates/nvidia-sonic-essentials.pdf", tag: "Certificate", desc: "Completed the course SONiC Essentials by NVIDIA.", skills: ["Networking", "SONiC"] },
    { title: "Structured Cabling for AI Factories", issuer: "NVIDIA", kind: "Certificate of completion", cat: "ai", short: "Dec 2026", date: "December 9, 2026", img: "images/certificates/nvidia-structured-cabling.jpg", pdf: "files/certificates/nvidia-structured-cabling.pdf", tag: "Certificate", desc: "Completed the course Structured Cabling for AI Factories, awarded by NVIDIA.", skills: ["Structured Cabling", "AI Infrastructure"] },
    { title: "Fundamentals of digital marketing", issuer: "Google", kind: "Certificate of completion", cat: "marketing", short: "Dec 2026", date: "December 10, 2026", img: "images/certificates/google-digital-marketing-fundamentals.jpg", pdf: "files/certificates/google-digital-marketing-fundamentals.pdf", tag: "Certificate", desc: "Completed the Fundamentals of digital marketing course by Google. Completion ID: 493250269.", skills: ["Digital Marketing", "Online Marketing Basics"] },
    { title: "Grow your audience with Advantage+ app campaigns", issuer: "Meta Blueprint", kind: "Certificate", cat: "marketing", short: "Dec 2026", date: "December 8, 2026", img: "images/certificates/meta-advantage-plus.jpg", pdf: "files/certificates/meta-advantage-plus.pdf", tag: "Certificate", desc: "Meta Blueprint certificate for the course Grow your audience with Advantage+ app campaigns.", skills: ["Digital Marketing", "Meta Ads", "App Campaigns"] }
  ];
  const CATS = [["all", "All"], ["ai", "AI & Technology"], ["earth", "Earth Observation"], ["marketing", "Digital Marketing"]];
  const grid = document.getElementById("certGrid"), tabs = document.getElementById("certTabs"), modal = document.getElementById("certModal");
  if (!grid || !tabs || !modal) return;
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  let lastFocus = null, closing = 0;

  const openModal = (c, from) => {
    clearTimeout(closing); lastFocus = from;
    $("mImg").src = c.img; $("mImg").alt = c.title + " certificate";
    $("mOpen").href = c.pdf;
    const v = $("mVerify"); if (c.verify) { v.href = c.verify; v.hidden = false; } else v.hidden = true;
    $("mTag").textContent = c.tag; $("mTitle").textContent = c.title;
    $("mSub").textContent = c.issuer + " \u00B7 " + c.date; $("mDesc").textContent = c.desc;
    const s = $("mSkills"); s.textContent = ""; c.skills.forEach(k => s.appendChild(el("span", "", k)));
    modal.hidden = false; document.documentElement.classList.add("modal-open");
    requestAnimationFrame(() => { modal.classList.add("open"); $("mClose").focus(); });
  };
  const closeModal = () => {
    if (modal.hidden) return;
    modal.classList.remove("open"); document.documentElement.classList.remove("modal-open");
    closing = setTimeout(() => { modal.hidden = true; }, 300);
    if (lastFocus) lastFocus.focus();
  };
  $("mClose").addEventListener("click", closeModal);
  modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
  addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

  const cards = CERTS.map((c, i) => {
    const card = el("article", "cert reveal"); card.dataset.cat = c.cat; card.tabIndex = 0;
    card.setAttribute("role", "button"); card.setAttribute("aria-label", "View details: " + c.title);
    const box = el("div", "cert-img"), img = new Image(); img.src = c.thumb || c.img; img.alt = c.title + " certificate"; img.loading = "lazy";
    box.style.cssText = "position:relative;overflow:hidden;display:block;padding:0;aspect-ratio:16/10";
    img.style.cssText = "position:absolute;left:16px;top:16px;width:calc(100% - 32px);height:calc(100% - 32px);max-width:none;max-height:none;object-fit:contain;border-radius:0;box-shadow:none;background:none;filter:drop-shadow(0 6px 12px rgba(0,0,0,.2))";
    box.appendChild(img);
    const body = el("div", "cert-body"), meta = el("div", "cert-meta"), iss = el("span", "cert-issuer");
    iss.appendChild(el("i")); iss.appendChild(document.createTextNode(c.issuer)); meta.append(iss, el("time", "", c.short));
    const foot = el("div", "cert-foot"); foot.append(el("span", "", "Details"), el("b", "", "\u2197"));
    body.append(meta, el("h3", "", c.title), el("p", "cert-org", c.kind), foot);
    card.append(box, body); grid.appendChild(card);
    card.addEventListener("click", () => openModal(c, card));
    card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal(c, card); } });
    card.style.transitionDelay = (i % 3) * 90 + "ms"; io.observe(card);
    return card;
  });

  CATS.forEach(([key, label], n) => {
    const count = key === "all" ? CERTS.length : CERTS.filter(c => c.cat === key).length;
    if (!count) return;
    const b = el("button", n === 0 ? "on" : "", label); b.type = "button"; b.appendChild(el("b", "", String(count)));
    b.addEventListener("click", () => {
      tabs.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
      cards.forEach(card => { const show = key === "all" || card.dataset.cat === key; card.hidden = !show; if (show) card.classList.add("in"); });
    });
    tabs.appendChild(b);
  });
})();

// Soft glow behind whatever the mouse is over, or whatever a finger is touching on a phone
(() => {
  document.querySelectorAll("section, .skill, .row, .fact, .steps li, .meta div, .shev, .cert, .proj-panel, .tools").forEach(el => el.classList.add("gl"));
  let active = new Set(), queued = false, px = 0, py = 0, target = null, touching = false, hideTimer = 0;

  const paint = (x, y, t) => {
    const next = new Set();
    let n = t && t.closest ? t.closest(".gl") : null;
    while (n) { next.add(n); n = n.parentElement ? n.parentElement.closest(".gl") : null; }
    next.forEach(el => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", x - r.left + "px");
      el.style.setProperty("--my", y - r.top + "px");
      el.classList.add("glowing");
    });
    active.forEach(el => { if (!next.has(el)) el.classList.remove("glowing"); });
    active = next;
  };
  const clearAll = () => { active.forEach(el => el.classList.remove("glowing")); active = new Set(); };
  const schedule = () => {
    if (queued) return; queued = true;
    requestAnimationFrame(() => { queued = false; paint(px, py, target); });
  };

  // Mouse (laptop / PC)
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    addEventListener("mousemove", e => { px = e.clientX; py = e.clientY; target = e.target; schedule(); }, { passive: true });
    document.documentElement.addEventListener("mouseleave", clearAll);
  }

  // Finger (phone / tablet): glow follows the touch point, also while the page scrolls under the finger
  const touchPoint = e => {
    const t = e.touches && e.touches[0]; if (!t) return;
    px = t.clientX; py = t.clientY; target = document.elementFromPoint(px, py);
  };
  addEventListener("touchstart", e => { clearTimeout(hideTimer); touching = true; touchPoint(e); schedule(); }, { passive: true });
  addEventListener("touchmove", e => { touchPoint(e); schedule(); }, { passive: true });
  addEventListener("scroll", () => { if (touching) { target = document.elementFromPoint(px, py); schedule(); } }, { passive: true });
  const release = () => { touching = false; clearTimeout(hideTimer); hideTimer = setTimeout(clearAll, 450); };
  addEventListener("touchend", release, { passive: true });
  addEventListener("touchcancel", release, { passive: true });
})();
