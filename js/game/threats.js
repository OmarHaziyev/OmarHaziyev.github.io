/* ==========================================================
   threats.js — what is coming for you, and when.

   Walkers (LINE-E, the 8th Graders) move one room closer on a
   timer, with a chance based on the hour. At the door they wait
   a few seconds: if the door is shut they give up and go back,
   if it's open... jumpscare.

   The AI Bubble just keeps growing in the server room.
   ========================================================== */

import { WALKERS, BUBBLE, POWER } from "./config.js";
import { sfx } from "./audio.js";

const rand = (min, max) => min + Math.random() * (max - min);

/* stereo position of each room, so you can hear where things are */
const PAN = {
  lab: -0.3, hall: -0.1, west: -0.6, doorL: -0.9,
  classroom: 0.3, east: 0.6, doorR: 0.9,
};

export function createThreats(game) {
  let alarmTimer = 0;

  function freshWalker(id) {
    return { step: 0, moveTimer: WALKERS[id].moveEvery * rand(1, 1.6), doorTimer: 0 };
  }

  function reset() {
    Object.keys(WALKERS).forEach((id) => { game.walkers[id] = freshWalker(id); });
    game.bubble = { level: 0, cooldown: 0 };
    alarmTimer = 0;
  }

  /* send one threat back to where it started (after a scare or a shut door) */
  function sendHome(id) {
    if (id === "bubble") {
      game.bubble.level = 0;
      return;
    }
    if (WALKERS[id]) game.walkers[id] = freshWalker(id);
  }

  function stepForward(id) {
    const cfg = WALKERS[id];
    const w = game.walkers[id];
    w.step += 1;
    const room = cfg.path[w.step];

    // a sound cue, panned to where the threat now is
    const pan = PAN[room] ?? 0;
    if (id === "robot") sfx.motor(pan);
    else sfx.whisper(pan);

    if (w.step === cfg.path.length - 1) {
      w.doorTimer = rand(...cfg.attackDelay);
    }
    game.office.render();
  }

  function updateWalker(id, dt) {
    const cfg = WALKERS[id];
    const w = game.walkers[id];
    const atDoor = w.step === cfg.path.length - 1;

    if (atDoor) {
      w.doorTimer -= dt;
      if (w.doorTimer > 0) return;

      if (game.doors[cfg.door].closed) {
        sfx.bonk(cfg.door);
        sendHome(id);
        game.office.render();
      } else {
        game.scare(id);
      }
      return;
    }

    w.moveTimer -= dt;
    if (w.moveTimer > 0) return;
    w.moveTimer = cfg.moveEvery;

    const chance = cfg.aggression[Math.min(game.hour, cfg.aggression.length - 1)] / 20;
    if (Math.random() < chance) stepForward(id);
  }

  function updateBubble(dt) {
    const b = game.bubble;
    b.cooldown = Math.max(0, b.cooldown - dt);
    b.level += (BUBBLE.baseGrowth + BUBBLE.growthPerHour * game.hour) * dt;

    if (b.level >= BUBBLE.warnAt) {
      alarmTimer -= dt;
      if (alarmTimer <= 0) {
        sfx.alarm();
        alarmTimer = 3;
      }
    }
    if (b.level >= 100) game.scare("bubble");
  }

  function vent() {
    const b = game.bubble;
    if (b.cooldown > 0 || game.powerOut || game.paused) return;
    b.level = Math.max(0, b.level - BUBBLE.releaseAmount);
    b.cooldown = BUBBLE.releaseCooldown;
    game.power = Math.max(0, game.power - POWER.ventCost);
    sfx.vent();
  }

  function update(dt) {
    for (const id of Object.keys(WALKERS)) {
      updateWalker(id, dt);
      if (game.paused) return; // a scare just started
    }
    updateBubble(dt);
  }

  return { reset, update, vent, sendHome };
}
