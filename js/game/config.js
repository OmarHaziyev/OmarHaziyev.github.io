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

/* Camera rooms. `x`/`y` place the button on the monitor map (in %). */
export const ROOMS = {
  lab:       { cam: "CAM 1", name: "Robotics Lab",     x: 8,  y: 8  },
  hall:      { cam: "CAM 2", name: "Main Hall",        x: 40, y: 8  },
  west:      { cam: "CAM 3", name: "West Corridor",    x: 14, y: 52 },
  classroom: { cam: "CAM 4", name: "Classroom B-104",  x: 72, y: 8  },
  east:      { cam: "CAM 5", name: "East Corridor",    x: 66, y: 52 },
  server:    { cam: "CAM 6", name: "Server Room",      x: 84, y: 76 },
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
    scareLine: "LINE DETECTED.",
    label: "FILE 01",
    title: "The Projects",
    lines: [
      "<b>Project 1:</b> built the AND gate on a breadboard. Two buttons, one LED.",
      "<b>Project 2:</b> taught 8th graders algorithmic thinking with MakeCode.",
      "<b>Project 3:</b> coded an EV3 line-follower. Yes, the one that just got you.",
    ],
    link: { href: "projects.html", text: "See the projects" },
  },
  graders: {
    id: "graders",
    scareLine: "IS THIS ON THE TEST?",
    label: "FILE 02",
    title: "The Basics",
    lines: [
      "<b>Computer Science</b> student at <b>ADA University</b>.",
      "Speaks <b>Azerbaijani</b> and <b>English</b>, IELTS 8.0.",
      "Handy, since the 8th graders he taught were an English-speaking class.",
    ],
    link: { href: "about.html", text: "Full about page" },
  },
  bubble: {
    id: "bubble",
    scareLine: "*POP*",
    label: "FILE 03",
    title: "The Future",
    lines: [
      "Plan: probably <b>not</b> computer science.",
      "At least not until the AI bubble pops.",
      "Unneeded in 5 years or 50? Nobody knows.",
    ],
  },
  power: {
    id: "power",
    scareLine: "GOING UP?",
    label: "FILE 04",
    title: "Who's Omar?",
    photo: "assets/images/profile.jpg",
    lines: [
      "<b>Omar Haziyev</b>. The guy who built this place.",
      "Off the clock: <b>video games</b>, a lot of them.",
      "And time with <b>friends and family</b>.",
    ],
  },
};

export const FILE_ORDER = ["robot", "graders", "bubble", "power"];
