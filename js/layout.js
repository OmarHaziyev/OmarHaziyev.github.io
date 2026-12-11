/* ==========================================================
   layout.js — builds the navbar and footer on every page,
   so they live in one place instead of being copy-pasted.

   Each page marks itself with <body data-page="home|about|projects|game">
   and provides empty <header id="site-header"> / <footer id="site-footer">.
   ========================================================== */

const REPO_URL = "https://github.com/OmarHaziyev/OmarHaziyev.github.io";

const NAV_ITEMS = [
  { id: "home",     label: "Home",          href: "index.html" },
  { id: "about",    label: "About",         href: "about.html" },
  { id: "projects", label: "Projects",      href: "projects.html" },
  { id: "game",     label: "▶ Night Shift", href: "night-shift.html", game: true },
];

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
  const links = NAV_ITEMS.map((item) => {
    const classes = ["nav__link"];
    if (item.game) classes.push("nav__link--game");
    if (item.id === currentPage) classes.push("is-active");
    const current = item.id === currentPage ? ' aria-current="page"' : "";
    return `<li><a class="${classes.join(" ")}" href="${item.href}"${current}>${item.label}</a></li>`;
  }).join("");

  return `
    <nav class="nav container" aria-label="Main">
      <a class="nav__brand" href="index.html">
        <span class="nav__rec" aria-hidden="true"></span>
        OMAR.H
      </a>
      <button class="nav__toggle" aria-expanded="false" aria-controls="nav-links">MENU</button>
      <ul class="nav__links" id="nav-links">${links}</ul>
    </nav>`;
}

function buildFooter() {
  const year = new Date().getFullYear();
  return `
    <div class="footer container">
      <span>© ${year} Omar Haziyev · SITE 1101 · ADA University</span>
      <div class="footer__links">
        <a class="icon-link" href="${REPO_URL}" target="_blank" rel="noopener"
           aria-label="Source code on GitHub">
          ${GITHUB_ICON}<span>Source</span>
        </a>
      </div>
    </div>`;
}

function setupMobileMenu() {
  const toggle = document.querySelector(".nav__toggle");
  const links = document.getElementById("nav-links");
  if (!toggle || !links) return;

  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "CLOSE" : "MENU";
  });
}

function initLayout() {
  const page = document.body.dataset.page;
  const header = document.getElementById("site-header");
  const footer = document.getElementById("site-footer");

  if (header) header.innerHTML = buildHeader(page);
  if (footer) footer.innerHTML = buildFooter();
  setupMobileMenu();
}

initLayout();
