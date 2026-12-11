/* ==========================================================
   office.js — doors, door lights, and the logic-gate locks.

   Closing a door means solving a tiny circuit (Project 1):
   flip inputs A/B until the gate's output is 1.
   Opening a door is free. The 3D world reads game.doors to
   animate the shutters and switch the corridor lights.
   ========================================================== */

import { GATES, WALKERS } from "./config.js";
import { sfx } from "./audio.js";

const GATE_LOGIC = {
  AND: (a, b) => a && b,
  OR:  (a, b) => a || b,
  XOR: (a, b) => a !== b,
  NOT: (a) => !a,
};

/* starting inputs that make each gate output 0 */
const GATE_STARTS = {
  AND: [[false, false], [true, false], [false, true]],
  OR:  [[false, false]],
  XOR: [[false, false], [true, true]],
  NOT: [[true, false]],
};

/* standard logic-gate symbols, drawn in a 120×80 box */
const GATE_BODIES = {
  AND: '<path class="body" d="M30 10 H62 A30 30 0 0 1 62 70 H30 Z"/>',
  OR:  '<path class="body" d="M26 10 Q58 10 92 40 Q58 70 26 70 Q40 40 26 10 Z"/>',
  XOR: '<path class="body" d="M30 10 Q62 10 94 40 Q62 70 30 70 Q44 40 30 10 Z"/><path class="wire" d="M20 10 Q34 40 20 70"/>',
  NOT: '<path class="body" d="M30 12 L80 40 L30 68 Z"/><circle class="body" cx="87" cy="40" r="7"/>',
};

function gateSVG(type, a, b) {
  const inputs = type === "NOT"
    ? `<path class="wire ${a ? "on" : ""}" d="M0 40 H30"/>`
    : `<path class="wire ${a ? "on" : ""}" d="M0 25 H${type === "AND" ? 30 : 34}"/>
       <path class="wire ${b ? "on" : ""}" d="M0 55 H${type === "AND" ? 30 : 34}"/>`;
  const out = GATE_LOGIC[type](a, b);
  return `
    <svg viewBox="0 0 120 80" aria-hidden="true">
      ${inputs}
      <path class="wire ${out ? "on" : ""}" d="M${type === "NOT" ? 94 : 92} 40 H120"/>
      ${GATE_BODIES[type]}
    </svg>`;
}

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const SIDES = ["left", "right"];

export function createOffice(game) {
  const el = {
    panels: {},
    doorBtn: {},
    lightBtn: {},
    gate:   document.getElementById("gate"),
    gateName: document.getElementById("gate-name"),
    gateSymbol: document.getElementById("gate-symbol"),
    gateA:  document.getElementById("gate-a"),
    gateB:  document.getElementById("gate-b"),
    gateOut: document.getElementById("gate-out"),
  };

  SIDES.forEach((side) => {
    el.panels[side] = document.querySelector(`.ns-panel[data-side="${side}"]`);
    el.doorBtn[side] = document.querySelector(`[data-action="door"][data-side="${side}"]`);
    el.lightBtn[side] = document.querySelector(`[data-action="light"][data-side="${side}"]`);
  });

  let gate = null; // { side, type, a, b }

  /* ---------- doors ---------- */

  function setDoor(side, closed) {
    if (game.doors[side].closed === closed) return;
    game.doors[side].closed = closed;
    closed ? sfx.doorClose(side) : sfx.doorOpen(side);
    render();
  }

  function onDoorButton(side) {
    if (game.powerOut || game.paused) return;
    if (game.doors[side].closed) {
      setDoor(side, false);
      return;
    }
    if (gate && gate.side === side) closeGate();
    else openGate(side);
  }

  /* ---------- lights ---------- */

  function setLight(side, on) {
    if (on && (game.powerOut || game.camOpen)) return;
    SIDES.forEach((s) => { game.doors[s].lit = s === side ? on : false; });
    if (on) {
      sfx.lightOn();
      const visitor = visitorAt(side);
      const pan = side === "left" ? -0.8 : 0.8;
      if (visitor === "robot") sfx.motor(pan);
      if (visitor === "graders") sfx.whisper(pan);
    }
    render();
  }

  /* who is standing in this doorway, if anyone */
  function visitorAt(side) {
    return Object.keys(WALKERS).find((id) => {
      const cfg = WALKERS[id];
      return cfg.door === side && game.walkers[id]?.step === cfg.path.length - 1;
    });
  }

  /* ---------- logic-gate lock ---------- */

  function openGate(side) {
    const type = pick(GATES);
    const [a, b] = pick(GATE_STARTS[type]);
    gate = { side, type, a, b };
    el.gate.hidden = false;
    el.gate.classList.remove("is-left", "is-right");
    el.gate.classList.add(`is-${side}`);
    el.gateName.textContent = type;
    el.gateB.hidden = type === "NOT";
    renderGate();
    sfx.click();
  }

  function closeGate() {
    gate = null;
    el.gate.hidden = true;
  }

  function flip(input) {
    if (!gate) return;
    if (input === "b" && gate.type === "NOT") return;
    gate[input] = !gate[input];
    sfx.click();
    renderGate();

    if (GATE_LOGIC[gate.type](gate.a, gate.b)) {
      const side = gate.side;
      setTimeout(() => {
        closeGate();
        if (!game.powerOut && !game.paused) setDoor(side, true);
      }, 160);
    }
  }

  function renderGate() {
    const out = GATE_LOGIC[gate.type](gate.a, gate.b);
    el.gateA.classList.toggle("is-on", gate.a);
    el.gateB.classList.toggle("is-on", gate.b);
    el.gateA.setAttribute("aria-label", `Input A is ${gate.a ? 1 : 0}`);
    el.gateB.setAttribute("aria-label", `Input B is ${gate.b ? 1 : 0}`);
    el.gateSymbol.innerHTML = gateSVG(gate.type, gate.a, gate.b);
    el.gateOut.classList.toggle("is-on", out);
    el.gateOut.setAttribute("aria-label", `Output ${out ? 1 : 0}`);
  }

  /* ---------- rendering ---------- */

  function render() {
    SIDES.forEach((side) => {
      const door = game.doors[side];
      el.doorBtn[side].classList.toggle("is-on", door.closed);
      el.lightBtn[side].classList.toggle("is-on", door.lit);
      el.doorBtn[side].disabled = game.powerOut;
      el.lightBtn[side].disabled = game.powerOut;
      el.doorBtn[side].setAttribute("aria-pressed", String(door.closed));
      el.lightBtn[side].setAttribute("aria-pressed", String(door.lit));
    });
  }

  /* keep the HTML buttons sitting on the 3D steel plates as you look around */
  function positionPanels(anchors) {
    SIDES.forEach((side) => {
      const a = anchors[side];
      const panel = el.panels[side];
      panel.style.left = `${a.x}%`;
      panel.style.top = `${a.y}%`;
      panel.style.visibility = a.visible && !game.camOpen ? "visible" : "hidden";
    });
  }

  /* ---------- hooks used by other modules ---------- */

  function onCamerasToggled(open) {
    if (open) {
      closeGate();
      SIDES.forEach((s) => { game.doors[s].lit = false; });
      render();
    }
  }

  function powerOut() {
    closeGate();
    SIDES.forEach((s) => {
      game.doors[s].closed = false;
      game.doors[s].lit = false;
    });
    sfx.doorOpen("left");
    sfx.doorOpen("right");
    render();
  }

  function reset() {
    closeGate();
    SIDES.forEach((s) => { game.doors[s] = { closed: false, lit: false }; });
    render();
  }

  /* ---------- input ---------- */

  SIDES.forEach((side) => {
    el.doorBtn[side].addEventListener("click", () => onDoorButton(side));
    el.lightBtn[side].addEventListener("click", () => setLight(side, !game.doors[side].lit));
  });
  el.gateA.addEventListener("click", () => flip("a"));
  el.gateB.addEventListener("click", () => flip("b"));

  return {
    render, flip, closeGate, onCamerasToggled, powerOut, reset, visitorAt, positionPanels,
    isGateOpen: () => !!gate,
  };
}
