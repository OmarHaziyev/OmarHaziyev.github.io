/* ==========================================================
   elevator.js — moving between pages rides the elevator:
   the doors close, the LED counts the floors, the next page
   opens its doors. Skipped entirely for reduced motion.
   Needs led.js and layout.js loaded first.
   ========================================================== */

(function () {
  const ORDER = ["B", "1", "2", "3"];
  const STORAGE_KEY = "elevator-arriving";
  const STEP_MS = 320;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  const floors = window.SITE_FLOORS || [];
  const currentPage = document.body.dataset.page;
  const here = floors.find((f) => f.id === currentPage);
  if (!here) return;

  /* ---------- the doors ---------- */

  const doors = document.createElement("div");
  doors.className = "doors";
  doors.setAttribute("aria-hidden", "true");
  doors.innerHTML = `
    <div class="doors__leaf doors__leaf--left"></div>
    <div class="doors__leaf doors__leaf--right"></div>`;
  document.body.appendChild(doors);

  const display = document.getElementById("floor-display");

  function showFloor(floor) {
    if (display && window.LED) window.LED.render(display, floor);
  }

  /* ---------- arriving ---------- */

  function arrive() {
    if (sessionStorage.getItem(STORAGE_KEY) !== here.floor) return;
    sessionStorage.removeItem(STORAGE_KEY);
    doors.classList.add("is-shut", "no-anim");
    void doors.offsetWidth;            // apply the shut state before animating
    doors.classList.remove("no-anim");
    setTimeout(() => doors.classList.remove("is-shut"), 120);
  }

  arrive();

  // coming back with the browser's back button restores the old page: reopen it
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      doors.classList.remove("is-shut");
      showFloor(here.floor);
    }
  });

  /* ---------- leaving ---------- */

  function ride(target, href) {
    const from = ORDER.indexOf(here.floor);
    const to = ORDER.indexOf(target);
    const dir = to > from ? 1 : -1;

    doors.classList.add("is-shut");

    let i = from;
    const timer = setInterval(() => {
      i += dir;
      showFloor(ORDER[i]);
      if (i === to) {
        clearInterval(timer);
        sessionStorage.setItem(STORAGE_KEY, target);
        setTimeout(() => { window.location.href = href; }, 260);
      }
    }, STEP_MS);
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link || event.defaultPrevented) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    if (link.target === "_blank") return;

    const file = link.getAttribute("href").split("#")[0];
    const dest = floors.find((f) => f.href === file);
    if (!dest || dest.floor === here.floor) return;

    event.preventDefault();
    ride(dest.floor, link.href);
  });
})();
