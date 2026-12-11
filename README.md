# Omar Haziyev: Personal Website

My personal portfolio website for **SITE 1101: Principles of Information Systems** at ADA University (Fall 2026, Project 4).

**Live site:** https://omarhaziyev.github.io

It has the usual pages (Home, About, Projects), plus **Night Shift at ADA**, a small horror game that works as a gamified About page. You survive a night in the ADA lab, and every jumpscare unlocks a file about me.

## Pages

| Page | File | What's on it |
|---|---|---|
| Home | `index.html` | Photo, short intro, quick facts |
| About | `about.html` | Background, languages, things I've done, goals |
| Projects | `projects.html` | Project 1 (Logic Gates), Project 2 (Hour of Code), Project 3 (EV3 Robot), Project 4 (this site) |
| Night Shift | `night-shift.html` | The game (gamified About page) |

## Night Shift at ADA: how it works

- You're in the security office from **12 AM to 6 AM** (about 3 minutes).
- **LINE-E**, my rogue EV3 line-follower from Project 3, comes from the left. **The 8th Graders** from Project 2 come from the right.
- Closing a door means solving a **logic gate** (AND / OR / XOR / NOT) from Project 1: flip the inputs until the output is 1.
- **The AI Bubble** grows in the server room (CAM 6), and you have to vent it before it pops.
- Doors, lights and cameras all use **power**.
- Each jumpscare unlocks a **file** (a short info card about me). Three write-ups and you're fired. Survive to 6 AM to unlock everything.
- There's a **"Skip the scares"** button on the title screen if you just want to read the files.

All graphics are inline SVG and all sounds are made with the Web Audio API, so the game loads no image or audio files.

## Project structure

```
├── index.html              Home
├── about.html              About
├── projects.html           Projects
├── night-shift.html        The game
├── css/
│   ├── base.css            Colours, fonts, reset, buttons
│   ├── layout.css          Navbar and footer
│   ├── pages.css           Home / About / Projects styles + lightbox
│   └── game.css            Everything for the game
├── js/
│   ├── layout.js           Builds the shared navbar + footer on every page
│   ├── home.js             Live clock on the home page photo
│   ├── lightbox.js         Click a project image to enlarge it
│   └── game/
│       ├── main.js         Game state, main loop, power, clock, screens
│       ├── config.js       Difficulty numbers + all the text on the file cards
│       ├── office.js       Doors, lights, logic-gate locks
│       ├── cameras.js      Camera monitor, map, static effect
│       ├── threats.js      Threat movement AI and the AI Bubble
│       ├── scare.js        Jumpscares, file cards, end-of-night dossier
│       ├── hud.js          Clock / power / write-ups display
│       ├── sprites.js      All SVG art (threats, rooms, office)
│       └── audio.js        Synthesized sound effects
└── assets/
    ├── images/             Profile photo + project images
    └── icons/              Favicon
```

## Tech

- Plain **HTML, CSS and JavaScript**: no frameworks, no build step
- The game uses **ES modules**, so open it through a local server (for example the VS Code *Live Server* extension), not by double-clicking the file
- Hosted on **GitHub Pages**
- Built with help from an AI coding agent (Claude Code); the full chat is submitted with the project

## Run it locally

```bash
git clone https://github.com/OmarHaziyev/OmarHaziyev.github.io.git
cd OmarHaziyev.github.io
python -m http.server 8000
# open http://localhost:8000
```
