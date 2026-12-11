# Omar Haziyev: Personal Website

My personal portfolio website for **SITE 1101: Principles of Information Systems** at ADA University (Fall 2026, Project 4).

**Live site:** https://omarhaziyev.github.io

The site is laid out like a building. Each page is a floor, the floor buttons at the top work like an elevator panel, and moving between pages runs the elevator doors. In the basement is **Night Shift at ADA**, a 3D horror game that works as a gamified About page: you survive a night as the security guard, and every jumpscare unlocks a file about me.

## Floors

| Floor | Page | File | What's on it |
|---|---|---|---|
| 3 | Projects | `projects.html` | Project 1 (logic gates), Project 2 (Hour of Code), Project 3 (EV3 robot), Project 4 (this site) |
| 2 | About | `about.html` | Background, languages, things I've done, where I'm headed |
| 1 | Home | `index.html` | Photo, short intro, building directory |
| B | Night Shift | `night-shift.html` | The game |

## Night Shift at ADA: how it works

- You're in the security office from **12 AM to 6 AM** (about 3 minutes).
- Hold the mouse near the left or right edge (or the arrow keys) to turn toward a door. On a phone, press and hold near an edge.
- **LINE-E**, my EV3 line-follower from Project 3, comes from the left. **The 8th graders** from Project 2 come from the right.
- Closing a door means solving a **logic gate** (AND / OR / XOR / NOT) from Project 1: flip the inputs until the output is 1.
- **The AI bubble** grows in the server room (CAM 6), and you have to release the pressure before it pops.
- Doors, lights and cameras all use **power**. Run out and the lights go off.
- Each jumpscare unlocks a **file** about me. Three write-ups and you're fired. Survive to 6 AM to unlock everything.
- **Read the files without playing** on the title screen skips the scares.

The office, the six camera rooms and the three threats are built in **3D with Three.js** (loaded from a CDN). All textures are drawn in code on canvases, and all sounds are made with the Web Audio API, so the game loads no image, model or audio files. The pictures on the Projects page are renders of the same 3D scenes.

## Project structure

```
├── index.html              Home (floor 1)
├── about.html              About (floor 2)
├── projects.html           Projects (floor 3)
├── night-shift.html        The game (basement)
├── css/
│   ├── base.css            Colours, fonts, brushed-steel background, buttons
│   ├── layout.css          Elevator panel header, footer, door transition
│   ├── pages.css           Home / About / Projects styles + lightbox
│   └── game.css            The game's HTML overlay (buttons, HUD, cameras, files)
├── js/
│   ├── led.js              7-segment LED display (floor indicator, game clock)
│   ├── layout.js           Builds the shared header + footer on every page
│   ├── elevator.js         Elevator door transition between pages
│   ├── lightbox.js         Click a project image to enlarge it
│   └── game/
│       ├── main.js         Game state, main loop, power, clock, input
│       ├── config.js       Difficulty numbers + all the text on the files
│       ├── office.js       Doors, lights, logic-gate locks
│       ├── cameras.js      Camera monitor, map, static, server controls
│       ├── threats.js      Threat movement and the AI bubble
│       ├── scare.js        Jumpscares, files, end-of-night dossier
│       ├── hud.js          Clock / power / write-ups display
│       ├── audio.js        Synthesized sound effects
│       └── world/
│           ├── world.js    Three.js renderer, views, look-around, 3D jumpscares
│           ├── rooms.js    The office and the six camera rooms
│           ├── models.js   LINE-E, the 8th graders, the AI bubble, the breadboard
│           └── textures.js Canvas-drawn textures (walls, wood, posters, screens)
└── assets/
    ├── images/             Profile photo + project images
    └── icons/              Favicon
```

## Tech

- Plain **HTML, CSS and JavaScript**: no frameworks, no build step
- **Three.js** for the game's 3D, loaded with an import map from jsDelivr
- The game uses **ES modules**, so open it through a local server (for example the VS Code *Live Server* extension), not by double-clicking the file
- Fonts: Big Shoulders Display and Atkinson Hyperlegible (Google Fonts)
- Hosted on **GitHub Pages**
- Built with help from an AI coding agent (Claude Code); the full chat is in [`project-4-chat-export.md`](project-4-chat-export.md)

## Run it locally

```bash
git clone https://github.com/OmarHaziyev/OmarHaziyev.github.io.git
cd OmarHaziyev.github.io
python -m http.server 8000
# open http://localhost:8000
```
