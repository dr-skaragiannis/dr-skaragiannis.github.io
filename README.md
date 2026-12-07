# S\KARAGIANNIS — Personal Research Website

**Play . Learn . Defend**  
**Παίζω . Μαθαίνω . Αμύνομαι**

Official personal and academic website of **Dr. Stylianos Karagiannis**, Postdoctoral Researcher in Cybersecurity at the Department of Informatics, Ionian University (NMSLab, Corfu, Greece).

---

## Overview

This repository contains the source code for a bilingual (English / Greek), theme-aware scientific personal website presenting:

- Research profile, biography, and academic path  
- Research areas (CTF, Game-Based Learning, Cyber Ranges, Adversary Emulation, Healthcare/IoMT Security, Privacy Pedagogy)  
- Publications and scholarly metrics  
- Research projects and prototypes (including **ZeroCrowd PhishGame**, PocketCTF, NITRO, Chidroid, and others)  
- Teaching portfolio  
- Contact and professional profiles  

The site is designed as a long-lived public presence and as a foundation for future **SaaS** educational and cybersecurity-training products under the Licensor’s Intellectual Property (see [LICENSE.md](./LICENSE.md)).

---

## Features

| Feature | Description |
|--------|-------------|
| **Bilingual UI** | Full English and Greek (Ελληνικά) interface with scientific terminology; `EN \| ΕΛ` toggle |
| **Mono theme** | Black by default with a pure-white light mode |
| **Brand lockup** | Single-line `S\KARAGIANNIS` wordmark with tagline |
| **Research catalogue** | Filterable publications, project cards, EU Horizon programme list |
| **Featured product** | ZeroCrowd PhishGame live demo and repository links |
| **Responsive layout** | Content shell at ~85% viewport width; elevated type scale (~115%) |
| **SEO** | Open Graph / Twitter cards, JSON-LD, `sitemap.xml`, `robots.txt`, web app manifest |
| **Accessibility** | Semantic structure, ARIA labels on controls, keyboard-friendly toggles |

---

## Technology stack

- Plain static **HTML + CSS + a little vanilla JS** — no framework, no bundler, no `npm install`
- Pages are generated from one content file by a dependency-free Node script
- Monochrome black & white theme; Inter Tight (display), Inter (body), JetBrains Mono (labels)

---

## Editing content

All text, links, publications and projects live in **`src/content.json`** (English and Greek under `i18n.en` / `i18n.el`).

```bash
node src/build.mjs   # regenerates the HTML pages and sitemap.xml
```

Commit the regenerated files and push; GitHub Pages serves the repository root directly.

---

## Project structure

```
├── index.html, research.html, publications.html,
│   projects.html, teaching.html, about.html, contact.html   # English pages (generated)
├── el/                        # Greek pages (generated)
├── assets/
│   ├── style.css              # Theme: colours, type, layout
│   ├── site.js                # Theme toggle, mobile menu, reveal, publication filters
│   ├── karagiannis.jpg         # Portrait (from NMSLab people page)
│   ├── nmslab.svg             # NMSLab logo, single colour
│   └── logo-dark.svg, logo-light.svg
├── src/
│   ├── content.json           # Canonical content (EN / EL)
│   ├── jsonld.html            # Structured data injected on the home page
│   └── build.mjs              # Static page generator
├── og-image.png, site.webmanifest, robots.txt, sitemap.xml
├── LICENSE.md
└── README.md
```

---

## Configuration notes

- **Theme**: dark by default; the toggle remembers the choice in `localStorage` (`sk-mode`)
- **Language**: English at `/`, Greek at `/el/`; the `EN | ΕΛ` switch links between matching pages
- **Old links**: hash URLs from the previous site (`#/research`, …) redirect to the new pages
- **Canonical identity links**: see `links` in `src/content.json`

---

## Intellectual property and commercial status

**© 2026 Dr. Stylianos Karagiannis. All rights reserved.**

This project is **proprietary software**. Full Intellectual Property rights are claimed by **Dr. Stylianos Karagiannis**.

- The Work is intended for **SaaS** and other commercial or institutional deployments; plans remain under discussion and will be governed by separate written agreements.  
- **Collaborations and investments** are welcome for branch products and related ventures, subject to written agreement.  
- **Ionian University** retains **shared benefits and exploitability options** through academic affiliation and project participation, as defined by institutional policy, grant instruments, and separate written agreements — without diminishing the Licensor’s full IP claim unless expressly agreed in writing.

See **[LICENSE.md](./LICENSE.md)** for the complete legal notice.  
Unauthorised copying, modification, distribution, hosting, or commercial exploitation is strictly prohibited.

---

## Contact

| | |
|--|--|
| **Email** | [skaragiannis@ionio.gr](mailto:skaragiannis@ionio.gr) |
| **ORCID** | [0000-0001-9571-4417](https://orcid.org/0000-0001-9571-4417) |
| **GitHub** | [github.com/dr-skaragiannis](https://github.com/dr-skaragiannis) |
| **Institution** | [Department of Informatics, Ionian University](https://di.ionio.gr/en/department/staff/1061-karagiannis/) |
| **Scholar** | [Google Scholar](https://scholar.google.com/citations?user=nldsDgQAAAAJ) |

For licensing, collaboration, investment, or deployment enquiries, please contact the Licensor directly.

---

## Acknowledgements

Academic affiliation: **Ionian University**, Department of Informatics — Networks, Multimedia and Security Systems Laboratory (**NMSLab**).  
Research contributions have been supported in part through European programmes (including Horizon initiatives such as AI4CYBER, DYNABIC, DAIS, CYBERSECPRO, SPHINX, AI4HEALTHSEC, MOORE4MEDICAL, NITRO, and related consortia), subject to their respective agreements.

---

**S\KARAGIANNIS** · Play . Learn . Defend  
Corfu, Greece
