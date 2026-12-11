/* ==========================================================
   layout.js — builds the elevator panel (navigation) and the
   footer plate on every page, so they live in one place.

   Each page marks itself with <body data-page="home|about|projects|game">
   and provides empty <header id="site-header"> / <footer id="site-footer">.
   Needs led.js loaded first.
   ========================================================== */

const REPO_URL = "https://github.com/OmarHaziyev/OmarHaziyev.github.io";

/* every page is a floor of the building */
const FLOORS = [
  { floor: "B", id: "game",     label: "Night Shift", href: "night-shift.html" },
  { floor: "1", id: "home",     label: "Home",        href: "index.html" },
  { floor: "2", id: "about",    label: "About",       href: "about.html" },
  { floor: "3", id: "projects", label: "Projects",    href: "projects.html" },
];
window.SITE_FLOORS = FLOORS;

const GITHUB_ICON = `
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38
      0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13
      -.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66
      .07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15
      -.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09
      2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15
      0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2
      0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
  </svg>`;

function buildHeader(currentPage) {
  const buttons = FLOORS.map((f) => {
    const current = f.id === currentPage;
    return `
      <li>
        <a class="floor${current ? " is-current" : ""}" href="${f.href}" data-floor="${f.floor}"
           ${current ? 'aria-current="page"' : ""}>
          <span class="floor__btn" aria-hidden="true">${f.floor}</span>
          <span class="floor__label">${f.label}</span>
        </a>
      </li>`;
  }).join("");

  return `
    <div class="panel wrap">
      <a class="panel__home" href="index.html" data-floor="1">
        <span class="panel__display" id="floor-display"></span>
        <span class="panel__name">Omar Haziyev</span>
      </a>
      <nav aria-label="Floors">
        <ol class="floors">${buttons}</ol>
      </nav>
    </div>`;
}

function buildFooter() {
  const year = new Date().getFullYear();
  return `
    <div class="plate wrap">
      <p class="plate__text">Built by Omar Haziyev for SITE 1101 at ADA University, ${year}.</p>
      <a class="plate__link" href="${REPO_URL}" target="_blank" rel="noopener">
        ${GITHUB_ICON}<span>Source code on GitHub</span>
      </a>
    </div>`;
}

function initLayout() {
  const page = document.body.dataset.page;
  const header = document.getElementById("site-header");
  const footer = document.getElementById("site-footer");

  if (header) header.innerHTML = buildHeader(page);
  if (footer) footer.innerHTML = buildFooter();

  const current = FLOORS.find((f) => f.id === page);
  const display = document.getElementById("floor-display");
  if (display && current && window.LED) window.LED.render(display, current.floor);
}

initLayout();
