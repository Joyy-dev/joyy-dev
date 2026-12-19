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
│   │   ├── contact.css
│   │   └── responsive.css
│   │
│   ├── js/
│   │   ├── main.js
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

- **Theme:** Deep mahogany and warm silk aesthetic with glassmorphism surfaces, subtle orbital accents, and section dividers
- **Color Palette:**
  - Background: `#260903` (Deep Mahogany) / `#190502` (Dark Espresso)
  - Card / Panel: `#341109` (Warm Mahogany)
  - Primary Accent: `#E4C17B` (Warm Gold) / `#F2D69B` (Champagne Gold)
  - Secondary Accent: `#D4A99A` (Soft Rose Terracotta)
  - Gold Highlight: `#C9A45C` (Antique Gold)
  - Text Primary: `#F4F2EC` (Warm Silk White)
  - Text Muted: `#CBB9B0` (Muted Warm Taupe)
- **Typography:** `Inter` (via Google Fonts)
- **CSS Architecture:** Layered cascade (`@layer global, component, utility`) with page-specific stylesheets (`home.style.css`, `about.css`, `projects.css`, `blog.css`, `contact.css`) and shared responsive rules

---

## 📱 Features & Pages

- **Home (`index.html`):**
  - Hero section with live availability status badge, quick links (GitHub, LinkedIn, Upwork), and an **interactive 3D phone mockup** featuring desktop mouse-tracking tilt, clickable task checklist, live SVG goal progress ring, and in-phone bottom navigation.
  - Core focus strip (`Flutter & Dart`, `App architecture`, `Backend integration`, `UI craft`).
  - **Services overview** covering *Flutter Apps & Architecture*, *Mobile UI & Design-to-Code*, and *Firebase & API Integration*, plus a flexible engagement strip.
  - Selected work previews, latest blog articles, and a collaboration CTA banner with direct resume download (`resume.pdf`).
  - Progressive scroll-reveal animations powered by `IntersectionObserver` (respecting `prefers-reduced-motion`).
- **Projects Showcase (`projects/`):**
  - Category filtering and an accessible **project details modal dialog** (with keyboard `Escape` support and focus restoration) alongside dedicated pages for 5 Flutter applications:
    - **LocalFixers:** Service-booking app concept built with Flutter, Provider, and Firebase.
    - **Workout Tracker:** Fitness app with profile data, workout history, and progress charts using Flutter, Provider, Firebase, and `fl_chart`.
    - **Tixora:** Event-focused dark-UI app concept using Flutter, Firebase Auth, and FCM notifications.
    - **Taskify:** In-progress task-management app with categories, priorities, due dates, and theme preferences using Flutter, GetX, and GetStorage.
    - **GS Analyzer:** System-monitoring desktop dashboard UI built with Flutter, Riverpod, and `ThemeExtension`.
- **About (`about.html`):** Developer background, orbital portrait hero, and downloadable PDF resume.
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
