# Ismayil Mammadov – Personal Portfolio Website

Personal portfolio website built for **SITE 1101: Principles of Information Systems** (ADA University, Fall 2026), Project 4.

🌐 **Live site:** https://mammadovismayil681.github.io

## Pages

| Page | File | What's on it |
|------|------|--------------|
| Home | `index.html` | Profile photo, short introduction, quick facts |
| About | `about.html` | Education, activities, skills, interests |
| Projects | `projects.html` | Project 1 (SmartRetail, live at `projects/smartretail/`), Project 2 (Hour of Code), Project 3 (Robotics), Project 4 (this website) |
| Resume Quest | `quest.html` | Interactive, gamified resume: walk the map, visit stations, earn XP, unlock the gate |

Every page shares the same navigation bar and footer (with a GitHub icon linking to this repository).

## Project structure

```
.
├── index.html          # Home page
├── about.html          # About page
├── projects.html       # Projects page
├── quest.html          # Gamified resume (bonus)
├── css/
│   ├── style.css       # Global styles: layout, navbar, footer, pages
│   └── quest.css       # Styles only for the Resume Quest game
├── js/
│   ├── components.js   # Navbar + footer, inserted into every page; site settings
│   ├── quest-data.js   # Game content: map and resume text for each station
│   └── quest.js        # Game logic: movement, XP, levels, inventory, victory
├── assets/
│   └── images/         # Profile photo, project images, favicon
├── projects/
│   └── smartretail/    # Project 1: SmartRetail web app (own HTML/CSS/JS)
│       └── design/     # Figma screens (SVG) + design-system.md
└── README.md
```

## Technologies

- HTML5, CSS3 (Grid, Flexbox, custom properties, animations)
- Vanilla JavaScript (no frameworks or build step)
- Git & GitHub for version control
- GitHub Pages for hosting

## Run locally

Open `index.html` in a browser, or use the **Live Server** extension in VS Code.

## Resume Quest controls

- **Arrow keys** or **W A S D** to move (or the on-screen buttons on mobile)
- Visit all 6 stations to collect the pieces of my resume
- Reach the 🏁 gate to finish the quest

## Development

The site was developed with the help of an AI coding assistant (Claude Code in VS Code). The full chat is exported as a markdown file and submitted together with this repository.
