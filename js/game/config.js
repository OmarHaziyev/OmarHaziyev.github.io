/* ==========================================================
   config.js — all the numbers and text for Night Shift at ADA.
   Tweak difficulty here without touching the game logic.
   ========================================================== */

export const NIGHT = {
  secondsPerHour: 30,          // 6 hours → a 3-minute night
  hours: ["12 AM", "1 AM", "2 AM", "3 AM", "4 AM", "5 AM", "6 AM"],
  maxStrikes: 3,               // write-ups before you're fired
};

export const POWER = {
  start: 100,
  drainPerUsagePerSecond: 0.16, // % lost per second, per usage bar
  ventCost: 3,                  // % spent on releasing server pressure
  afterPowerOutRefill: 30,      // power given back after a power-out scare
};

/* Camera rooms. `x`/`y` centre the button on the camera map (in %). */
export const ROOMS = {
  lab:       { cam: "CAM 1", name: "Robotics lab",     x: 14, y: 16 },
  hall:      { cam: "CAM 2", name: "Main hall",        x: 46, y: 16 },
  west:      { cam: "CAM 3", name: "West corridor",    x: 22, y: 58 },
  classroom: { cam: "CAM 4", name: "Classroom B-104",  x: 84, y: 16 },
  east:      { cam: "CAM 5", name: "East corridor",    x: 76, y: 58 },
  server:    { cam: "CAM 6", name: "Server room",      x: 92, y: 82 },
};

/*
  Threats that walk toward the office.
  `path` ends with the door they attack from.
  `aggression[hour]` is out of 20: the chance to move on each check.
*/
export const WALKERS = {
  robot: {
    name: "LINE-E",
    path: ["lab", "hall", "west", "doorL"],
    door: "left",
    moveEvery: 4.5,
    aggression: [4, 6, 8, 10, 12, 14],
    attackDelay: [4, 7],         // seconds at an open door before it strikes
  },
  graders: {
    name: "The 8th Graders",
    path: ["classroom", "east", "doorR"],
    door: "right",
    moveEvery: 5.5,
    aggression: [0, 4, 6, 8, 10, 13],
    attackDelay: [4, 7],
  },
};

export const BUBBLE = {
  baseGrowth: 0.35,            // % per second at 12 AM
  growthPerHour: 0.17,         // extra % per second for each hour that passes
  releaseAmount: 40,
  releaseCooldown: 4,
  warnAt: 75,
};

/* The gates used to lock the doors (Project 1!). */
export const GATES = ["AND", "OR", "XOR", "NOT"];

/*
  The files each jumpscare unlocks. Keep these SHORT:
  a title, 2–4 punchy lines, and an optional link.
*/
export const FILES = {
  robot: {
    id: "robot",
    number: 1,
    scareLine: "Line detected",
    title: "The projects",
    lines: [
      "Project 1: I built the AND gate on a breadboard. Two buttons, one LED.",
      "Project 2: I taught 8th graders algorithmic thinking with MakeCode.",
      "Project 3: I coded an EV3 line-follower. Yes, the one that just got you.",
    ],
    link: { href: "projects.html", text: "See the projects" },
  },
  graders: {
    id: "graders",
    number: 2,
    scareLine: "Is this on the test?",
    title: "The basics",
    lines: [
      "I study Computer Science at ADA University.",
      "I speak Azerbaijani and English (IELTS 8.0).",
      "Handy, since the 8th graders I taught were an English-speaking class.",
    ],
    link: { href: "about.html", text: "Read the About page" },
  },
  bubble: {
    id: "bubble",
    number: 3,
    scareLine: "Pop",
    title: "The future",
    lines: [
      "The plan: probably not computer science.",
      "At least not until the AI bubble pops.",
      "Unneeded in 5 years or in 50? Nobody knows.",
    ],
  },
  power: {
    id: "power",
    number: 4,
    scareLine: "Going up?",
    title: "Who's Omar?",
    photo: "assets/images/profile.jpg",
    lines: [
      "Omar Haziyev. I built this place.",
      "Off the clock: video games, a lot of them.",
      "And time with my friends and family.",
    ],
  },
};

export const FILE_ORDER = ["robot", "graders", "bubble", "power"];
