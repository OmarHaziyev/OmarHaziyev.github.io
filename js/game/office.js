/* ==========================================================
   office.js — doors, door lights, and the logic-gate locks.

   Closing a door means solving a tiny circuit (Project 1):
   flip inputs A/B until the gate's output is 1.
   Opening a door is free.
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

const pick = (list) => list[Math.floor(Math.random() * list.length)];

export function createOffice(game, sprites) {
  const SIDES = ["left", "right"];
  const el = {
    doors:  {},
    threat: {},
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
    el.doors[side] = document.querySelector(`.ns-door--${side}`);
    el.threat[side] = el.doors[side].querySelector(".ns-door__threat");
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
    // door is open → closing needs the circuit
    if (gate && gate.side === side) {
      closeGate();
    } else {
      openGate(side);
    }
  }

  /* ---------- lights ---------- */

  function setLight(side, on) {
    if (on && (game.powerOut || game.camOpen)) return;
    SIDES.forEach((s) => {
      game.doors[s].lit = s === side ? on : false; // only one light at a time
    });
    if (on) {
      sfx.lightOn();
      const visitor = visitorAt(side);
      if (visitor === "robot") sfx.motor(side === "left" ? -0.8 : 0.8);
      if (visitor === "graders") sfx.whisper(side === "left" ? -0.8 : 0.8);
    }
    render();
  }

  /* who is standing in this doorway, if anyone */
  function visitorAt(side) {
    return Object.keys(WALKERS).find((id) => {
      const cfg = WALKERS[id];
      return cfg.door === side && game.walkers[id].step === cfg.path.length - 1;
    });
  }

  /* ---------- logic-gate lock ---------- */

  function openGate(side) {
    const type = pick(GATES);
    const [a, b] = pick(GATE_STARTS[type]);
    gate = { side, type, a, b };

    el.gate.hidden = false;
    el.gate.classList.remove("is-left", "is-right", "is-wrong");
    el.gate.classList.add(`is-${side}`);
    el.gateName.textContent = type;
    el.gateSymbol.textContent = type;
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
      }, 140);
    }
  }

  function renderGate() {
    const out = GATE_LOGIC[gate.type](gate.a, gate.b);
    el.gateA.classList.toggle("is-on", gate.a);
    el.gateB.classList.toggle("is-on", gate.b);
    el.gateA.querySelector("b").textContent = gate.a ? "1" : "0";
    el.gateB.querySelector("b").textContent = gate.b ? "1" : "0";
    el.gateOut.textContent = out ? "1" : "0";
    el.gateOut.classList.toggle("is-on", out);
  }

  /* ---------- rendering ---------- */

  function render() {
    SIDES.forEach((side) => {
      const door = game.doors[side];
      el.doors[side].classList.toggle("is-closed", door.closed);
      el.doors[side].classList.toggle("is-lit", door.lit);
      el.doorBtn[side].classList.toggle("is-on", door.closed);
      el.lightBtn[side].classList.toggle("is-on", door.lit);
      el.doorBtn[side].disabled = game.powerOut;
      el.lightBtn[side].disabled = game.powerOut;

      const visitor = visitorAt(side);
      el.threat[side].hidden = !visitor;
      if (visitor) el.threat[side].src = sprites[visitor];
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

  return { render, flip, closeGate, onCamerasToggled, powerOut, reset, visitorAt, isGateOpen: () => !!gate };
}
