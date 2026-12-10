// Generates the static site from src/content.json.
// Usage: node src/build.mjs   (no dependencies)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const C = JSON.parse(readFileSync(join(ROOT, "src/content.json"), "utf8"));
const JSONLD = readFileSync(join(ROOT, "src/jsonld.html"), "utf8");
const NMS_LOGO = readFileSync(join(ROOT, "assets/nmslab.svg"), "utf8").trim().replace("<svg ", '<svg aria-hidden="true" ');
const L = C.links;
const LANGS = ["en", "el"];
const PAGES = ["home", "research", "publications", "projects", "teaching", "about", "contact"];
const FILE = { home: "index.html" };
const file = (p) => FILE[p] || `${p}.html`;

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ext = (href, label, cls = "") => `<a${cls ? ` class="${cls}"` : ""} href="${esc(href)}" target="_blank" rel="noopener">${label}</a>`;

const ICON = {
  github: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>',
  moon: '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>',
  sun: '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
};
const arrow = '<span class="arrow" aria-hidden="true">→</span>';

const UI = {
  en: { skip: "Skip to content", ghButton: "View on GitHub", theme: "Toggle light / dark theme", langLabel: "Language", pageTitle: "Cybersecurity Research", ogLocale: "en_GB" },
  el: { skip: "Μετάβαση στο περιεχόμενο", ghButton: "Προβολή στο GitHub", theme: "Εναλλαγή φωτεινού / σκοτεινού θέματος", langLabel: "Γλώσσα", pageTitle: "Έρευνα στην Κυβερνοασφάλεια", ogLocale: "el_GR" },
};

function layout(lang, page, title, description, body) {
  const t = C.i18n[lang];
  const u = UI[lang];
  const base = lang === "en" ? "" : "../";
  const url = (l, p) => `${C.site}/${l === "en" ? "" : "el/"}${p === "home" ? "" : file(p)}`;
  const href = (p) => (p === "home" ? "./" : file(p));
  const other = (l) => (l === lang ? href(page) : `${l === "en" ? "../" : "el/"}${page === "home" ? "" : file(page)}` || "./");
  const fullTitle = page === "home"
    ? `${t.profile.name} — ${u.pageTitle} | Play. Learn. Defend.`
    : `${title} — ${t.profile.name}`;

  const nav = PAGES.map((p) => `<a href="${href(p)}"${p === page ? ' aria-current="page"' : ""}>${esc(t.nav[p])}</a>`).join("");
  const legacy = page === "home" && lang === "en"
    ? `\n    <script>(function(){var h=location.hash.match(/^#\\/(research|publications|projects|teaching|about|contact)/);if(h)location.replace(h[1]+".html");})();</script>`
    : "";

  return `<!doctype html>
<html lang="${lang}" data-theme="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="google-site-verification" content="GoQuJJfhtF8kzM-O8OG0sGvR3-h_YIa6cpaqpIRuRI0" />
    <title>${esc(fullTitle)}</title>
    <meta name="description" content="${esc(description)}" />
    <meta name="author" content="Dr. Stylianos Karagiannis" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <meta name="theme-color" content="#000000" />
    <link rel="canonical" href="${url(lang, page)}" />
    <link rel="alternate" hreflang="en" href="${url("en", page)}" />
    <link rel="alternate" hreflang="el" href="${url("el", page)}" />
    <link rel="alternate" hreflang="x-default" href="${url("en", page)}" />
    <meta property="og:type" content="profile" />
    <meta property="og:site_name" content="S\\KARAGIANNIS — Cybersecurity Research" />
    <meta property="og:title" content="${esc(fullTitle)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${url(lang, page)}" />
    <meta property="og:image" content="${C.site}/og-image.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:locale" content="${u.ogLocale}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(fullTitle)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <meta name="twitter:image" content="${C.site}/og-image.png" />
    <link rel="me" href="https://orcid.org/${L.orcid}" />
    <link rel="me" href="${L.github}" />
    <link rel="me" href="${L.researchgate}" />
    <link rel="me" href="${L.scholar}" />
    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect fill='%23000' width='64' height='64' rx='14'/%3E%3Ctext x='32' y='41' text-anchor='middle' font-family='Arial Black,Arial,sans-serif' font-weight='900' font-size='24' fill='%23fff'%3ES%5C%3C/text%3E%3C/svg%3E" />
    <link rel="apple-touch-icon" href="${base}og-image.png" />
    <link rel="manifest" href="${base}site.webmanifest" />
    <script>try{var t=localStorage.getItem("sk-mode");if(t==="light")document.documentElement.setAttribute("data-theme","light")}catch(e){}</script>${legacy}
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Inter+Tight:wght@600;700;800&family=JetBrains+Mono:wght@500;600&display=swap" />
    <link rel="stylesheet" href="${base}assets/style.css" />
${page === "home" ? JSONLD : ""}  </head>
  <body>
    <a class="skip" href="#main">${esc(u.skip)}</a>
    <header class="site-header">
      <div class="wrap site-header__inner">
        <a class="brand" href="./" aria-label="${esc(t.profile.name)}">
          <span class="brand__mark">S\\KARAGIANNIS</span>
          <span class="brand__tag">${esc(t.common.tagline)}</span>
        </a>
        <nav class="nav" aria-label="Main">${nav}</nav>
        <div class="tools">
          <div class="pill-group" role="group" aria-label="${esc(u.langLabel)}">
            <a href="${other("en")}" hreflang="en" lang="en"${lang === "en" ? ' aria-current="true"' : ""}>EN</a>
            <a href="${other("el")}" hreflang="el" lang="el"${lang === "el" ? ' aria-current="true"' : ""}>ΕΛ</a>
          </div>
          <button class="icon-btn theme-toggle" type="button" aria-label="${esc(u.theme)}">${ICON.moon}${ICON.sun}</button>
          <a class="gh-button" href="${L.github}" target="_blank" rel="noopener me" aria-label="${esc(u.ghButton)}">${ICON.github}<span class="gh-button__label">${esc(u.ghButton)}</span></a>
          <button class="icon-btn menu-btn" type="button" aria-label="${esc(t.common.menu)}" aria-expanded="false">${ICON.menu}</button>
        </div>
      </div>
    </header>
    <main id="main">
${body}
    </main>
${footer(lang, href)}
    <script src="${base}assets/site.js" defer></script>
  </body>
</html>
`;
}

function footer(lang, href) {
  const t = C.i18n[lang];
  const year = new Date().getFullYear();
  return `    <footer class="site-footer">
      <div class="wrap">
        <div class="site-footer__grid">
          <div>
            <div class="site-footer__mark">S\\KARAGIANNIS</div>
            <p>${esc(t.common.footerRights)}<br />${esc(t.common.footerLab)}</p>
            ${nmsBadge(t, "nms-badge--footer")}
          </div>
          <div>
            <h4>${esc(t.common.navigate)}</h4>
            <ul>${PAGES.map((p) => `<li><a href="${href(p)}">${esc(t.nav[p])}</a></li>`).join("")}</ul>
          </div>
          <div>
            <h4>${esc(t.common.connect)}</h4>
            <ul>
              <li>${ext(L.github, "GitHub")}</li>
              <li>${ext(L.scholar, "Google Scholar")}</li>
              <li>${ext(`https://orcid.org/${L.orcid}`, "ORCID")}</li>
              <li>${ext(L.researchgate, "ResearchGate")}</li>
              <li>${ext(L.linkedin, "LinkedIn")}</li>
              <li><a href="mailto:${L.email}">Email</a></li>
            </ul>
          </div>
        </div>
        <div class="site-footer__base">
          <span>© ${year} ${esc(t.profile.name)}</span>
          <span>${esc(t.common.playLearnDefend)}</span>
        </div>
      </div>
    </footer>`;
}

const pageHero = (eyebrow, title, desc) => `      <section class="page-hero">
        <div class="wrap page-hero__inner">
          <span class="eyebrow">${esc(eyebrow)}</span>
          <h1>${esc(title)}</h1>
          ${desc ? `<p>${desc}</p>` : ""}
        </div>
      </section>`;

const sectionHead = (eyebrow, title, link = "") => `<div class="section__head reveal">
            <div><span class="eyebrow">${esc(eyebrow)}</span><h2 class="section__title">${esc(title)}</h2></div>
            ${link}
          </div>`;

const pad = (n) => String(n + 1).padStart(2, "0");

const areaCards = (t) => t.researchAreas.map((a, i) => `<article class="card reveal">
              <div class="card__top">${areaIcon(a.id)}<span class="card__num">${pad(i)}</span></div>
              <h3>${esc(a.title)}</h3>
              <p>${esc(a.description)}</p>
            </article>`).join("\n            ");

const typeLabel = (t, type) => ({ journal: t.publications.filters.journal, conference: t.publications.filters.conference, book: t.publications.filters.book, thesis: t.publications.filters.thesis })[type] || type;

const pubItem = (t, p) => `<article class="list__item" data-type="${p.type}">
              <div class="list__year">${p.year}</div>
              <div>
                <h3 class="list__title">${esc(p.title)}</h3>
                <p class="list__sub">${esc(p.authors)}</p>
                <p class="list__venue">${esc(p.venue)}${p.pages ? ` · ${esc(p.pages)}` : ""}</p>
                <div class="list__badges"><span class="tag">${esc(typeLabel(t, p.type))}</span>${p.citations ? `<span class="tag">${p.citations} ${esc(t.common.cites)}</span>` : ""}</div>
              </div>
            </article>`;

const projectCard = (t, i) => {
  const p = C.projects[i];
  const c = t.projectsList[i];
  const links = [p.demo && ext(p.demo, esc(t.common.liveDemo)), p.github && ext(p.github, `${esc(t.common.github)} →`)].filter(Boolean).join("");
  return `<article class="card card--media reveal">
              ${cover(c.name)}
              <span class="card__meta">${esc(c.role)}</span>
              <h3>${esc(c.name)}</h3>
              <p class="card__meta" style="text-transform:none;letter-spacing:0;font-family:inherit;font-size:15px;color:var(--text);font-weight:600">${esc(c.full)}</p>
              <p>${esc(c.description)}</p>
              <div class="tags">${p.tags.map((x) => `<span class="tag">${esc(x)}</span>`).join("")}</div>
              ${links ? `<div class="card__links">${links}</div>` : ""}
            </article>`;
};

const featured = (t, showRepo = true) => {
  const i = C.projects.findIndex((p) => p.featured);
  const p = C.projects[i];
  const c = t.projectsList[i];
  return `<div class="featured reveal">
            <div>
              <span class="eyebrow">${esc(t.common.featuredLive)} · ${esc(c.role)}</span>
              <h3>${esc(c.name)}</h3>
              <p class="featured__sub">${esc(c.full)}</p>
              <p>${esc(c.description)}</p>
              <div class="btn-row">
                ${ext(p.demo, `${esc(t.common.launchDemo)} ${arrow}`, "btn btn--solid")}
                ${showRepo ? ext(p.github, `${ICON.github.replace("<svg", '<svg width="18" height="18"')} ${esc(t.common.viewGithub)}`, "btn") : ""}
              </div>
            </div>
            <ul>${(c.highlights || []).map((h) => `<li>${esc(h)}</li>`).join("")}</ul>
          </div>`;
};

const chips = () => `<div class="chips reveal">${C.euProgrammes.map((x) => ext(x.url, `${esc(x.name)} <span aria-hidden="true">↗</span>`, "chip")).join("")}</div>`;

const cta = (t, href) => `      <section class="cta">
        <div class="wrap reveal">
          <span class="eyebrow">${esc(t.common.collaborate)}</span>
          <h2 style="margin-top:18px">${esc(t.home.ctaTitle)}</h2>
          <div class="btn-row">
            <a class="btn btn--solid" href="${href("contact")}">${esc(t.common.getInTouch)} ${arrow}</a>
            ${ext(L.github, `${ICON.github.replace("<svg", '<svg width="18" height="18"')} GitHub`, "btn")}
          </div>
        </div>
      </section>`;

const nmsBadge = (t, cls = "") => `<a class="nms-badge ${cls}" href="${L.nmslab}" target="_blank" rel="noopener">${NMS_LOGO}<span><strong>NMSLab</strong><small>${esc(t.profile.lab)}</small></span></a>`;

const AREA_ICON = {
  ctf: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  gbl: '<rect x="2.5" y="7" width="19" height="10" rx="5"/><path d="M7 10.5v3M5.5 12h3"/><circle cx="16" cy="11" r=".9" fill="currentColor"/><circle cx="18" cy="13" r=".9" fill="currentColor"/>',
  "cyber-ranges": '<circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="18" r="2.2"/><circle cx="19" cy="18" r="2.2"/><path d="M11 7l-5 9M13 7l5 9M7.2 18h9.6"/>',
  adversary: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1.5v5M12 17.5v5M1.5 12h5M17.5 12h5"/>',
  healthcare: '<path d="M2 12h4l2-5 4 10 2-5h8"/>',
  privacy: '<rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5"/><path d="M8 10.5V7a4 4 0 018 0v3.5"/><circle cx="12" cy="15.5" r="1.4" fill="currentColor"/>',
};
const areaIcon = (id) => `<span class="card__icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${AREA_ICON[id] || ""}</svg></span>`;

// Deterministic generative cover art per project (mono, uses currentColor)
function cover(name) {
  let h = 2166136261;
  for (const ch of name) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
  const kind = Math.floor(rnd() * 4);
  let g = "";
  if (kind === 0) {
    const cx = 240 + rnd() * 120, cy = 40 + rnd() * 100;
    for (let r = 20; r < 420; r += 22) g += `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${r}" opacity="${(1 - r / 440).toFixed(2)}"/>`;
  } else if (kind === 1) {
    for (let x = 14; x < 400; x += 22) for (let y = 14; y < 200; y += 22) {
      const v = rnd();
      g += v > .8 ? `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" rx="2" fill="currentColor" stroke="none"/>` : `<circle cx="${x}" cy="${y}" r="1.6" fill="currentColor" stroke="none" opacity=".45"/>`;
    }
  } else if (kind === 2) {
    const amp = 10 + rnd() * 22, f = .015 + rnd() * .02;
    for (let i = 0; i < 14; i++) {
      let d = `M0 ${20 + i * 13}`;
      for (let x = 0; x <= 400; x += 10) d += ` L${x} ${(20 + i * 13 + Math.sin(x * f + i * .5) * amp * (i / 14)).toFixed(1)}`;
      g += `<path d="${d}" opacity="${(.25 + i / 20).toFixed(2)}"/>`;
    }
  } else {
    const pts = Array.from({ length: 16 }, () => [20 + rnd() * 360, 20 + rnd() * 160]);
    pts.forEach((a, i) => pts.slice(i + 1).forEach((b) => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 120) g += `<line x1="${a[0].toFixed(0)}" y1="${a[1].toFixed(0)}" x2="${b[0].toFixed(0)}" y2="${b[1].toFixed(0)}" opacity=".45"/>`; }));
    pts.forEach(([x, y]) => (g += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="3.5" fill="currentColor" stroke="none"/>`));
  }
  const mono = name.replace(/[^A-Za-z0-9 -]/g, "").split(/[\s-]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return `<div class="cover" aria-hidden="true"><svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width="1.2">${g}</svg><span class="cover__mono">${esc(mono)}</span></div>`;
}

function pubChart(t) {
  const years = C.publications.map((p) => p.year);
  const min = Math.min(...years), max = Math.max(...years);
  const rows = [];
  for (let y = min; y <= max; y++) rows.push([y, years.filter((v) => v === y).length]);
  const peak = Math.max(...rows.map((r) => r[1]));
  const label = t.home.stats.publications;
  return `<figure class="chart reveal">
            <figcaption class="chart__cap"><span class="eyebrow">${esc(label)} / ${min}–${max}</span><strong>${C.publications.length}</strong></figcaption>
            <div class="chart__plot" role="img" aria-label="${esc(label)}: ${rows.map(([y, n]) => `${y}: ${n}`).join(", ")}">
              ${rows.map(([y, n]) => `<div class="chart__col" tabindex="0" data-tip="${y} · ${n}"><div class="chart__bar" style="height:${n ? Math.max(4, (n / peak) * 100) : 0}%">${n === peak ? `<span class="chart__peak">${n}</span>` : ""}</div><span class="chart__year">'${String(y).slice(2)}</span></div>`).join("")}
            </div>
            <table class="sr-only"><caption>${esc(label)}</caption><tbody>${rows.map(([y, n]) => `<tr><th scope="row">${y}</th><td>${n}</td></tr>`).join("")}</tbody></table>
          </figure>`;
}

const marquee = () => {
  const items = C.euProgrammes.map((x) => ext(x.url, esc(x.name), "marquee__item")).join("");
  return `<div class="marquee reveal"><div class="marquee__track">${items}<span aria-hidden="true" class="marquee__dup">${items.replaceAll("<a ", "<a tabindex=\"-1\" ")}</span></div></div>`;
};

// Rust-CICFlow spotlight (home page). Numbers come from the repo's Evaluation-Results.md.
function rustSection(t) {
  const R = C.rustCicflow;
  const r = t.rust;
  const num = (n, d = 0) => new Intl.NumberFormat(r.locale, { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
  const unitMb = R.memory[R.memory.length - 1].mb;
  const peakSlice = Math.max(...R.defcon.slices);
  const rustShare = (R.defcon.rustSeconds / (R.defcon.pythonHours * 3600)) * 100;
  const table = (cols, rows, cls = "") => `<table class="${cls}">
              <thead><tr>${cols.map((c, i) => `<th scope="col"${i === cols.length - 1 && cls.includes("rcf-compare") ? ' class="is-rust"' : ""}>${esc(c)}</th>`).join("")}</tr></thead>
              <tbody>${rows.map((row) => `<tr>${row.map((c, i) => (i === 0 ? `<th scope="row">${esc(c)}</th>` : `<td${i === row.length - 1 && cls.includes("rcf-compare") ? ' class="is-rust"' : ""}>${esc(c)}</td>`)).join("")}</tr>`).join("")}</tbody>
            </table>`;

  return `      <section class="section rcf" id="rust-cicflow" aria-labelledby="rcf-title">
        <div class="wrap">
          <div class="rcf__head">
            <div class="reveal">
              <span class="eyebrow">${esc(r.eyebrow)}</span>
              <h2 class="rcf__title" id="rcf-title">Rust-CICFlow</h2>
              <p class="rcf__sub">${esc(r.subtitle)}</p>
              <p class="rcf__lead">${esc(r.lead)}</p>
              <div class="btn-row">
                ${ext(R.github, `${ICON.github.replace("<svg", '<svg width="18" height="18"')} ${esc(t.common.viewGithub)}`, "btn btn--solid")}
                ${ext(R.evaluation, esc(r.evaluation), "btn")}
                ${ext(R.architecture, esc(r.architecture), "btn")}
              </div>
            </div>
            <figure class="term reveal">
              <figcaption class="term__bar"><i></i><i></i><i></i><span>${esc(r.terminal.title)}</span></figcaption>
              <pre><code><span class="term__p">$</span> cicflowmeter -r defcon26-ctf.pcapng -o ./flows \\
    --format csv --threads 1 --min-packets 2
${r.terminal.lines.map((l) => `<span class="term__c"># ${esc(l)}</span>`).join("\n")}</code></pre>
            </figure>
          </div>
          <div class="rcf__kpis">
            ${r.kpis.map((k) => `<div class="rcf__kpi reveal"><div class="rcf__kpi-v">${esc(k.v)}</div><p>${esc(k.l)}</p></div>`).join("\n            ")}
          </div>
          <figure class="race reveal" data-race>
            <figcaption class="race__cap">
              <div><h3>${esc(r.race.title)}</h3><p>${esc(r.race.caption)}</p></div>
              <button class="btn race__replay" type="button" data-race-replay hidden>${esc(r.race.replay)}</button>
            </figcaption>
            <div class="race__lanes">
              ${R.race.map((l) => `<div class="race__lane${l.rust ? " is-rust" : ""}" data-t="${l.seconds}">
                <div class="race__meta"><span class="race__name">${esc(l.name)}</span><span class="race__rate">${num(l.rate)} ${esc(r.race.unit)}</span></div>
                <div class="race__track"><div class="race__fill"></div></div>
                <span class="race__time">${num(l.seconds, 3)} s</span>
              </div>`).join("\n              ")}
            </div>
          </figure>
          <div class="rcf__pair">
            <figure class="rcf-panel reveal">
              <h3>${esc(r.memory.title)}</h3>
              <p class="rcf-panel__cap">${esc(r.memory.caption)}</p>
              <div class="mem">
                ${R.memory.map((m) => `<div class="mem__row${m.rust ? " is-rust" : ""}">
                  <div class="mem__meta"><span>${esc(m.name)}</span><strong>${num(m.mb, 1)} MB</strong></div>
                  <div class="mem__blocks" aria-hidden="true">${"<i></i>".repeat(Math.max(1, Math.round(m.mb / unitMb)))}</div>
                </div>`).join("\n                ")}
              </div>
            </figure>
            <figure class="rcf-panel reveal">
              <h3>${esc(r.defcon.title)}</h3>
              <p class="rcf-panel__cap">${esc(r.defcon.body)}</p>
              <div class="dc">
                <div class="dc__row"><div class="mem__meta"><span>Python cicflowmeter</span><strong>${esc(r.defcon.python)}</strong></div><div class="dc__track"><div class="dc__fill" style="width:100%"></div></div></div>
                <div class="dc__row is-rust"><div class="mem__meta"><span>Rust-CICFlow</span><strong>${esc(r.defcon.rust)}</strong></div><div class="dc__track"><div class="dc__fill" style="width:${rustShare.toFixed(2)}%"></div></div></div>
              </div>
              <p class="dc__sub">${esc(r.defcon.slicesTitle)}</p>
              <div class="dc__slices">
                ${R.defcon.slices.map((s, i) => `<div class="dc__slice"><span>${esc(r.defcon.slices[i])}</span><div class="dc__mini"><div style="width:${((s / peakSlice) * 100).toFixed(1)}%"></div></div><strong>${num(Math.round(s))}×</strong></div>`).join("\n                ")}
              </div>
            </figure>
          </div>
          <div class="rcf__block">
            ${sectionHead(r.compare.eyebrow, r.compare.title)}
            <div class="rcf-scroll reveal" role="region" aria-label="${esc(r.compare.title)}" tabindex="0">
              ${table(["", ...r.compare.cols], r.compare.rows, "rcf-compare")}
            </div>
          </div>
          <div class="rcf__block">
            ${sectionHead(r.pipeline.eyebrow, r.pipeline.title)}
            <ol class="pipe">
              ${r.pipeline.steps.map((s, i) => `<li class="pipe__step reveal"><span class="pipe__num">${pad(i)}</span><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join("\n              ")}
            </ol>
          </div>
          <div class="rcf__block split">
            <div class="reveal">
              <span class="eyebrow">${esc(r.fidelity.eyebrow)}</span>
              <h2 class="section__title">${esc(r.fidelity.title)}</h2>
            </div>
            <div class="reveal">
              <div class="prose"><p>${esc(r.fidelity.body).replace("--compat", "<code>--compat</code>")}</p></div>
              <div class="rcf-scroll" role="region" aria-label="${esc(r.fidelity.eyebrow)}" tabindex="0">
                ${table(r.fidelity.cols, r.fidelity.rows, "rcf-dev")}
              </div>
              <p class="rcf__result">${esc(r.fidelity.result)}</p>
            </div>
          </div>
          <div class="rcf__extras reveal">
            <span class="eyebrow">${esc(r.extrasTitle)}</span>
            <div class="tags">${r.extras.map((x) => `<span class="tag">${esc(x)}</span>`).join("")}</div>
          </div>
        </div>
      </section>`;
}

const RENDER = {
  home(t, href) {
    const pubs = [...C.publications].sort((a, b) => b.year - a.year).slice(0, 5);
    const stats = [["479+", t.home.stats.citations], [String(C.publications.length), t.home.stats.publications], [String(C.euProgrammes.length), t.home.stats.euProjects], ["2022", t.home.stats.phd]];
    const selected = C.projects.map((p, i) => i).filter((i) => !C.projects[i].featured).slice(0, 3);
    return `      <section class="hero">
        <div class="wrap hero__inner">
          <a class="hero__badge" href="${L.nmslab}" target="_blank" rel="noopener">${esc(t.home.affiliation)}</a>
          <h1 class="hero__title">S\\KARAGIANNIS</h1>
          <p class="hero__tagline">${esc(t.common.tagline)}</p>
          <p class="hero__lead">${esc(t.home.heroLead)} <strong>${esc(t.home.heroEmph)}</strong>.</p>
          <div class="btn-row">
            <a class="btn btn--solid" href="${href("research")}">${esc(t.common.exploreResearch)} ${arrow}</a>
            <a class="btn" href="${href("publications")}">${esc(t.common.publications)}</a>
            ${ext(L.scholar, esc(t.common.scholar), "btn")}
          </div>
        </div>
      </section>
      <section class="stats wrap" aria-label="Metrics">
        ${stats.map(([v, l]) => `<div class="stat reveal"><div class="stat__value">${esc(v)}</div><span class="eyebrow">${esc(l)}</span></div>`).join("\n        ")}
      </section>
      <section class="section">
        <div class="wrap split">
          <div class="reveal"><span class="eyebrow">${esc(t.home.aboutEyebrow)}</span><h2 class="section__title">${esc(t.home.aboutTitle)}</h2></div>
          <div class="prose reveal">
            <p>${esc(t.profile.bio)}</p>
            <p>${esc(t.home.aboutBody2Prefix)} <a class="inline-link" href="${L.nmslab}" target="_blank" rel="noopener"><strong>${esc(t.profile.lab)}</strong></a>${esc(t.home.aboutBody2Suffix)}</p>
            <div class="btn-row" style="margin-top:32px"><a class="link-arrow" href="${href("about")}">${esc(t.common.fullBiography)} →</a></div>
          </div>
        </div>
      </section>
${rustSection(t)}
      <section class="section section--soft">
        <div class="wrap">
          ${sectionHead(t.home.focusEyebrow, t.home.focusTitle, `<a class="link-arrow" href="${href("research")}">${esc(t.common.viewAll)}</a>`)}
          <div class="grid grid--3">
            ${areaCards(t)}
          </div>
        </div>
      </section>
      <section class="section">
        <div class="wrap">
          ${sectionHead(t.home.systemsEyebrow, t.home.systemsTitle, `<a class="link-arrow" href="${href("projects")}">${esc(t.common.allProjects)}</a>`)}
          ${featured(t, false)}
          <div class="grid grid--3" style="margin-top:16px">
            ${selected.map((i) => projectCard(t, i)).join("\n            ")}
          </div>
        </div>
      </section>
      <section class="section section--soft">
        <div class="wrap">
          ${sectionHead(t.home.scholarshipEyebrow, t.home.scholarshipTitle, `<a class="link-arrow" href="${href("publications")}">${esc(t.common.fullList)}</a>`)}
          ${pubChart(t)}
          <div class="list reveal">
            ${pubs.map((p) => pubItem(t, p)).join("\n            ")}
          </div>
        </div>
      </section>
      <section class="section">
        <div class="wrap">
          ${sectionHead(t.home.euEyebrow, t.home.euTitle)}
        </div>
        ${marquee()}
        <div class="wrap">
        </div>
      </section>
${cta(t, href)}`;
  },

  research(t, href) {
    const r = t.research;
    return `${pageHero(r.eyebrow, r.title, esc(r.description))}
      <section class="section">
        <div class="wrap">
          <div class="grid grid--3">
            ${areaCards(t)}
          </div>
        </div>
      </section>
      <section class="section section--soft">
        <div class="wrap split">
          <div class="reveal"><span class="eyebrow">${esc(r.approach)}</span><h2 class="section__title">${esc(r.approachTitle)}</h2></div>
          <div>
            <div class="prose reveal"><p>${esc(r.approachBody)}</p></div>
            <div class="grid grid--2" style="margin-top:36px">
              ${r.pillars.map((p, i) => `<article class="card reveal"><span class="card__num">${pad(i)}</span><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p></article>`).join("\n              ")}
            </div>
          </div>
        </div>
      </section>
      <section class="section">
        <div class="wrap">
          ${sectionHead(r.artefacts, r.artefactsTitle, `<a class="link-arrow" href="${href("projects")}">${esc(r.detailedProjects)}</a>`)}
          <div class="grid grid--3">
            ${C.projects.map((p, i) => i).slice(0, 6).map((i) => projectCard(t, i)).join("\n            ")}
          </div>
        </div>
      </section>
      <section class="section">
        <div class="wrap">
          ${sectionHead(r.euHorizon, r.programmeTitle)}
          <div class="prose reveal" style="max-width:46rem;margin-bottom:32px"><p>${esc(r.programmeBody)}</p></div>
          ${chips()}
        </div>
      </section>
${cta(t, href)}`;
  },

  publications(t) {
    const p = t.publications;
    const pubs = [...C.publications].sort((a, b) => b.year - a.year);
    const filters = ["all", "journal", "conference", "book", "thesis"];
    return `${pageHero(p.eyebrow, p.title, `${esc(p.descriptionPrefix)} ${L.citations}${esc(p.descriptionSuffix)}`)}
      <section class="section">
        <div class="wrap">
          <div class="filters">
            <div class="pill-group" role="group" aria-label="Filter">
              ${filters.map((f) => `<button type="button" data-filter="${f}" aria-pressed="${f === "all"}">${esc(p.filters[f])}</button>`).join("")}
            </div>
            <input class="search" type="search" placeholder="${esc(p.searchPlaceholder)}" aria-label="${esc(p.searchPlaceholder)}" />
          </div>
          ${pubChart(t)}
          <p class="count">${esc(t.common.showing)} <span data-count>${pubs.length}</span> ${esc(t.common.of)} ${pubs.length} ${esc(t.common.works)}</p>
          <div class="list" data-pubs>
            ${pubs.map((x) => pubItem(t, x)).join("\n            ")}
          </div>
          <p class="empty" hidden>${esc(t.common.noPubs)}</p>
          <div class="btn-row" style="margin-top:48px">
            <p style="flex-basis:100%;color:var(--muted)">${esc(p.footerNote)}</p>
            ${ext(L.scholar, `Google Scholar ${arrow}`, "btn btn--solid")}
            ${ext(L.researchgate, "ResearchGate", "btn")}
            ${ext(`https://orcid.org/${L.orcid}`, esc(p.orcid), "btn")}
          </div>
        </div>
      </section>`;
  },

  projects(t, href) {
    const p = t.projects;
    return `${pageHero(p.eyebrow, p.title, esc(p.description))}
      <section class="section">
        <div class="wrap">
          ${featured(t)}
          <p class="reveal" style="margin:48px 0 32px;font:700 clamp(1.3rem,2.6vw,2rem)/1.2 var(--font-display);letter-spacing:-.03em;max-width:36ch">${esc(p.principle)}</p>
          ${sectionHead(t.common.researchSystems, t.common.allProjectsTitle)}
          <div class="grid grid--3">
            ${C.projects.map((x, i) => i).filter((i) => !C.projects[i].featured).map((i) => projectCard(t, i)).join("\n            ")}
          </div>
        </div>
      </section>
      <section class="section">
        <div class="wrap">
          ${sectionHead(p.repos.eyebrow, p.repos.title, ext(L.github, `${esc(t.common.github)} →`, "link-arrow"))}
          <div class="list repos reveal">
            ${C.repositories.map((r) => `<article class="list__item">
              <div class="list__year">${esc(r.language)}</div>
              <div>
                <h3 class="list__title">${ext(r.url, esc(r.name))}</h3>
                ${r.description ? `<p class="list__sub">${esc(r.description)}</p>` : ""}
                ${r.site ? `<div class="card__links">${ext(r.site, `${esc(p.repos.site)} ↗`)}</div>` : ""}
              </div>
            </article>`).join("\n            ")}
          </div>
        </div>
      </section>
      <section class="section section--soft">
        <div class="wrap">
          ${sectionHead(t.common.methodologicalThemes, t.common.collaborativeProgrammes)}
          <div class="grid grid--3">
            ${p.themes.map((x, i) => `<article class="card reveal"><span class="card__num">${pad(i)}</span><h3>${esc(x.t)}</h3><p>${esc(x.d)}</p></article>`).join("\n            ")}
          </div>
        </div>
      </section>
      <section class="section">
        <div class="wrap">
          ${sectionHead(t.common.euContext, t.home.euTitle)}
          <div class="prose reveal" style="max-width:46rem;margin-bottom:32px"><p>${esc(t.common.euContextBody)}</p></div>
          ${chips()}
        </div>
      </section>
${cta(t, href)}`;
  },

  teaching(t, href) {
    const p = t.teaching;
    return `${pageHero(p.eyebrow, p.title, esc(p.description))}
      <section class="section">
        <div class="wrap">
          ${sectionHead(p.curriculum, p.current)}
          <div class="grid grid--3">
            ${t.courses.map((c) => `<article class="card reveal"><span class="card__num">${esc(c.code)}</span><h3>${esc(c.name)}</h3><span class="tag" style="align-self:flex-start">${esc(p.levels[c.levelKey])}</span></article>`).join("\n            ")}
          </div>
        </div>
      </section>
      <section class="section section--soft">
        <div class="wrap split">
          <div class="reveal"><span class="eyebrow">${esc(p.philosophy)}</span><h2 class="section__title">${esc(p.philosophyTitle)}</h2></div>
          <div class="prose reveal"><p>${esc(p.philosophyBody)}</p></div>
        </div>
      </section>
      <section class="section">
        <div class="wrap">
          ${sectionHead(p.topics, p.themesTitle)}
          <div class="grid grid--2">
            ${p.pillars.map((x, i) => `<article class="card reveal"><span class="card__num">${pad(i)}</span><h3>${esc(x.t)}</h3><p>${esc(x.d)}</p></article>`).join("\n            ")}
          </div>
        </div>
      </section>
      <section class="section">
        <div class="wrap split">
          <div class="reveal"><span class="eyebrow">${esc(t.common.collaborate)}</span><h2 class="section__title">${esc(p.supervision)}</h2></div>
          <div class="prose reveal"><p>${esc(p.supervisionBody)}</p><div class="btn-row" style="margin-top:32px"><a class="btn btn--solid" href="${href("contact")}">${esc(t.common.getInTouch)} ${arrow}</a></div></div>
        </div>
      </section>`;
  },

  about(t, href) {
    const p = t.about;
    return `${pageHero(p.eyebrow, p.title, esc(p.description))}
      <section class="section">
        <div class="wrap split">
          <div class="reveal"><span class="eyebrow">${esc(p.profile)}</span><h2 class="section__title">${esc(t.profile.name)}</h2><p style="margin-top:14px;color:var(--muted)">${esc(t.profile.title)}</p></div>
          <div class="prose reveal"><p>${esc(t.profile.bio)}</p><p>${esc(t.profile.bioExtended)}</p></div>
        </div>
      </section>
      <section class="section section--soft">
        <div class="wrap split">
          <div class="reveal"><span class="eyebrow">${esc(p.experience)}</span><h2 class="section__title">${esc(p.experience)}</h2></div>
          <div class="timeline">
            ${t.experience.map((x) => `<article class="timeline__item reveal"><div class="timeline__when">${esc(x.period)}<br />${esc(x.location)}</div><div><h3>${esc(x.role)}</h3><p class="timeline__org">${esc(x.org)}</p><ul>${x.points.map((pt) => `<li>${esc(pt)}</li>`).join("")}</ul></div></article>`).join("\n            ")}
          </div>
        </div>
      </section>
      <section class="section">
        <div class="wrap split">
          <div class="reveal"><span class="eyebrow">${esc(p.education)}</span><h2 class="section__title">${esc(p.education)}</h2></div>
          <div class="timeline">
            ${t.education.map((x) => `<article class="timeline__item reveal"><div class="timeline__when">${esc(x.year)}</div><div><h3>${esc(x.degree)}</h3><p class="timeline__org">${esc(x.institution)}</p><p>${esc(x.detail)}</p></div></article>`).join("\n            ")}
          </div>
        </div>
      </section>
      <section class="section">
        <div class="wrap split">
          <div class="reveal"><span class="eyebrow">${esc(p.identifiers)}</span><h2 class="section__title">${esc(p.identifiers)}</h2></div>
          <dl class="kv reveal">
            <div><dt>ORCID</dt><dd>${ext(`https://orcid.org/${L.orcid}`, L.orcid)}</dd></div>
            <div><dt>Google Scholar</dt><dd>${ext(L.scholar, `${L.citations}+ ${esc(t.common.citations)}`)}</dd></div>
            <div><dt>GitHub</dt><dd>${ext(L.github, "dr-skaragiannis")}</dd></div>
            <div><dt>${esc(p.institution)}</dt><dd>${ext(L.ionio, esc(t.profile.affiliation))}</dd></div>
            <div><dt>NMSLab</dt><dd>${ext(L.nmslab, "nmslab.di.ionio.gr")}</dd></div>
          </dl>
        </div>
      </section>
${cta(t, href)}`;
  },

  contact(t) {
    const p = t.contact;
    const socials = [["GitHub", L.github], ["LinkedIn", L.linkedin], ["Google Scholar", L.scholar], ["ResearchGate", L.researchgate], ["ORCID", `https://orcid.org/${L.orcid}`], ["Instagram", L.instagram], ["Facebook", L.facebook]];
    return `${pageHero(p.eyebrow, p.title, esc(p.description))}
      <section class="section">
        <div class="wrap">
          <div class="reveal">
            <span class="eyebrow">${esc(p.email)}</span><br />
            <a class="contact-email" href="mailto:${L.email}">${L.email}</a>
            <p style="margin-top:20px;max-width:40rem;color:var(--muted)">${esc(p.emailNote)}</p>
          </div>
        </div>
      </section>
      <section class="section section--soft">
        <div class="wrap">
          ${sectionHead(p.social, t.common.connect)}
          <div class="socials reveal">
            ${socials.map(([n, h]) => ext(h, `${esc(n)} <span aria-hidden="true">↗</span>`)).join("\n            ")}
          </div>
        </div>
      </section>
      <section class="section">
        <div class="wrap split">
          <div class="reveal"><span class="eyebrow">${esc(p.affiliation)}</span><h2 class="section__title">${esc(t.profile.affiliation)}</h2></div>
          <dl class="kv reveal">
            <div><dt>${esc(p.institution)}</dt><dd>${ext(L.nmslab, esc(t.profile.lab))}</dd></div>
            <div><dt>${esc(p.location)}</dt><dd>${esc(t.profile.location)}</dd></div>
            <div><dt>${esc(p.also)}</dt><dd>${ext(L.ionio, esc(p.staffPage))}</dd></div>
          </dl>
        </div>
      </section>`;
  },
};

const DESC = (t, page) => ({
  home: `${t.profile.name}, ${t.profile.title}, ${t.profile.affiliation}. ${t.research.description}`,
  research: t.research.description,
  publications: `${t.publications.descriptionPrefix} ${L.citations}${t.publications.descriptionSuffix}`,
  projects: t.projects.description,
  teaching: t.teaching.description,
  about: t.about.description,
  contact: t.contact.description,
})[page];

const sitemap = [];
for (const lang of LANGS) {
  const t = C.i18n[lang];
  const outDir = lang === "en" ? ROOT : join(ROOT, "el");
  mkdirSync(outDir, { recursive: true });
  const href = (p) => (p === "home" ? "./" : file(p));
  for (const page of PAGES) {
    const html = layout(lang, page, t.nav[page], DESC(t, page), RENDER[page](t, href));
    writeFileSync(join(outDir, file(page)), html);
    sitemap.push(`${C.site}/${lang === "en" ? "" : "el/"}${page === "home" ? "" : file(page)}`);
  }
}

// Project sites served from the same host (other repos' GitHub Pages)
for (const r of C.repositories) if (r.site && r.site.startsWith(`${C.site}/`)) sitemap.push(r.site);

writeFileSync(join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map((u) => `  <url><loc>${u}</loc><changefreq>monthly</changefreq><priority>${u.endsWith(".io/") ? "1.0" : "0.8"}</priority></url>`).join("\n")}
</urlset>
`);
console.log(`Built ${LANGS.length * PAGES.length} pages.`);
