# joyy_dev · Flutter & Mobile UI Developer Portfolio

A responsive developer portfolio and showcase for **Joy (joyy_dev)**, built with semantic HTML, modular CSS, and vanilla JavaScript to highlight mobile development expertise in Flutter, Dart, Firebase, REST APIs, and mobile UI engineering.

---

## 📁 Project Structure

```text
portfolio/
│
├── index.html
├── about.html
├── contact.html
├── 404.html
├── favicon.svg
├── robots.txt
├── sitemap.xml
│
├── projects/
│   ├── index.html
│   ├── localfixers.html
│   ├── workout-tracker.html
│   ├── tixora.html
│   ├── taskify.html
│   └── gs-analyzer.html
│
├── blog/
│   ├── index.html
│   ├── flutter-project-structure/
│   │   └── index.html
│   ├── flutter-state-management/
│   │   └── index.html
│   └── lessons-from-building-taskify/
│       └── index.html
│
├── assets/
│   ├── css/
│   │   ├── style.css
│   │   ├── home.style.css
│   │   ├── about.css
│   │   ├── projects.css
│   │   ├── blog.css
│   │   └── contact.css
│   │
│   ├── js/
│   │   ├── main.js
│   │   ├── motion.js          # built file, do not edit
│   │   ├── src/motion.js      # motion layer source
│   │   ├── projects.js
│   │   ├── blog.js
│   │   └── contact.js
│   │
│   ├── images/
│   │   ├── background.jpg
│   │   ├── profile/
│   │   │   ├── Joy.png
│   │   │   ├── joy-cutout.png
│   │   │   ├── joy-portrait.jpg
│   │   │   └── profile.webp
│   │   ├── projects/
│   │   │   ├── localfixers.webp
│   │   │   ├── workout-tracker.webp
│   │   │   ├── tixora.webp
│   │   │   ├── taskify.webp
│   │   │   └── gs-analyzer.webp
│   │   └── blog/
│   │       ├── flutter-project-structure.webp
│   │       └── flutter-state-management.webp
│   │
│   ├── icons/
│   │   ├── joyy-dev-wordmark.svg
│   │   └── joyy-dev-symbol.svg
│   │
│   └── files/
│       └── resume.pdf
│
└── README.md
```

---

## 🎨 Design System & Aesthetic

- **Theme:** Motion-led and cinematic: a live 3D metal version of the Joy logo knot over deep oxblood, blush, and clay stages, with device-framed app screens
- **Surfaces:** dark by default; add `.light` or `.blush` to a section and every component inside adapts through shared tokens (`--bg`, `--fg`, `--mut`, `--line`, `--acc`)
- **Color Palette:**
  - Oxblood: `#2A0B07` / deep `#1B0604` / raised `#3C1510`
  - Blush: `#F3C9B9`
  - Clay accent: `#B8462F`
  - Paper: `#FDFBFA`
- **Typography:** `Host Grotesk` (via Google Fonts)
- **CSS Architecture:** `style.css` holds tokens, base, and shared components (buttons, header, footer, phone frames); each page adds one stylesheet (`home.style.css`, `about.css`, `projects.css`, `blog.css`, `contact.css`) with its own breakpoints

---

## 🎬 Motion Layer

`assets/js/src/motion.js` drives the 3D knot (Three.js), scroll scenes (GSAP ScrollTrigger and SplitText), and smooth scrolling (Lenis). It is bundled into `assets/js/motion.js`, which every page loads, so the site itself needs no build step.

After editing the source, rebuild the bundle:

```bash
npm install --no-save three@0.170.0 gsap@3.13.0 lenis@1.1.18 esbuild
npx esbuild assets/js/src/motion.js --bundle --minify --format=iife --target=es2020 --legal-comments=eof --outfile=assets/js/motion.js
```

- Knot shapes per page are the `POSES` at the top of the source; a page picks one with `data-pose`.
- The 3D scene lowers its own resolution when frames run slow.
- Visitors who prefer reduced motion, or whose browser fails to load the script, get a complete static layout (`html:not(.motion)` rules).

---

## 📱 Features & Pages

- **Home (`index.html`):**
  - Pinned opening scene: a **draggable 3D logo knot** that opens into rings orbiting an **interactive phone mockup** (clickable task checklist, live progress ring).
  - Core focus strip (`Flutter & Dart`, `App architecture`, `Backend integration`, `UI craft`).
  - **Services overview** covering *Flutter Apps & Architecture*, *Mobile UI & Design-to-Code*, and *Firebase & API Integration*, plus a flexible engagement strip.
  - Horizontal project reel on desktop (swipeable on phones), an exploded app-layer illustration for services, latest blog articles, and a collaboration CTA banner with direct resume download (`resume.pdf`).
- **Projects Showcase (`projects/`):**
  - Category filtering and an accessible **project details modal dialog** (with keyboard `Escape` support and focus restoration) alongside dedicated pages for 5 Flutter applications:
    - **LocalFixers:** Service-booking app concept built with Flutter, Provider, and Firebase.
    - **Workout Tracker:** Fitness app with profile data, workout history, and progress charts using Flutter, Provider, Firebase, and `fl_chart`.
    - **Tixora:** Event-focused dark-UI app concept using Flutter, Firebase Auth, and FCM notifications.
    - **Taskify:** In-progress task-management app with categories, priorities, due dates, and theme preferences using Flutter, GetX, and GetStorage.
    - **GS Analyzer:** System-monitoring desktop dashboard UI built with Flutter, Riverpod, and `ThemeExtension`.
- **About (`about.html`):** Developer background, split portrait hero, and downloadable PDF resume.
- **Engineering Blog (`blog/`):**
  - Live search and category filtering on the blog index, plus one-click copy buttons on article code blocks.
  - Technical articles on Flutter project structure, state management selection, and lessons from building Taskify.
- **Contact (`contact.html`):**
  - Asynchronous contact form powered by Web3Forms with validation, loading state, and inline status feedback.
  - One-click direct email copy button (with clipboard fallback) and links to GitHub, LinkedIn, and Upwork.
- **Accessible Navigation:** Keyboard navigation support, skip-to-content links, ARIA attributes, scroll-aware sticky header, and responsive mobile drawer.

---

## 🚀 Running Locally

Preview the portfolio with any local static HTTP server:

```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx serve .
```

Then open `http://localhost:8000` in your browser.
