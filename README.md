# Nadir Babazada — Personal Portfolio

A responsive personal portfolio for my SITE 1101 course at ADA University, using an original black-and-gold championship-inspired visual identity.

## Pages and files

- `index.html` — Academic introduction, profile portrait, and project preview
- `about.html` — the complete About information and NADIR: COSMIC JOURNEY
- `projects.html` — Logic Gates, Hour of AI, and Robotics video cards
- `style.css` — Shared responsive design system
- `script.js` — Mobile navigation, image fallbacks, and reveal effects
- `css/cosmic-journey.css` — Arcade and full About-content presentation
- `js/cosmic-journey.js` — Canvas shooter, controls, sound, and progressive information reveals
- `images/` — Profile portrait and image assets
- `ai-chat.md` — Record of AI-assisted project work

## Technologies

HTML5, CSS3, and vanilla JavaScript. No build step or added dependencies are needed.

## Preview locally

From the project directory, run:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/index.html`. Stop the server with `Ctrl+C`.

## Add the real profile photo

Put the supplied photograph at `images/profile.jpg`, then change the Home page portrait's `src` from `images/profile-placeholder.svg` to `images/profile.jpg`. The existing silhouette remains until then, avoiding a missing-image request. The portrait is not used on About, Projects, or in the footer.

## Project videos and thumbnails

The Projects page links to the three supplied videos. Thumbnails use YouTube's `maxresdefault.jpg` where it is available and fall back to `hqdefault.jpg`; the Logic Gates and Robotics max-resolution thumbnails were unavailable during setup, so their cards use the verified HQ thumbnails. If a thumbnail cannot load, the card displays a styled fallback.

The accessible YouTube metadata identified these titles:

- `SITE 1101 Team 63 Project 1` — shown as Logic Gates
- `SITE1101 Team 63 Project 2 - Hour of AI`
- `SITE_1101_TEAM_63_PROJECT_3` — shown as Robotics

Project descriptions are intentionally conservative. Add a short summary of what each video demonstrates to replace the prompts in `projects.html`.

## NADIR: COSMIC JOURNEY

The About page contains a playable space shooter. Move with the arrow keys or `A`/`D`, and fire with `Space` or a mouse click. On phones and tablets, drag the ship or use the on-screen left, fire, and right controls. Meteors enter from the top and side boundaries on varied trajectories. Use the Pause, Sound, and Restart controls as needed.

The game's 21 personal-information transmissions are read directly from the visible `#about-details` section in `about.html`; edit those About cards to update the game. A meteor that gets past the ship does not skip any information. Restarting preserves already discovered transmissions, and the complete About information remains readable on the page whether or not the game is played.

## Links

- GitHub repository: https://github.com/nadirbeg/nadirbeg.github.io
- Live website: https://nadirbeg.github.io/
- LinkedIn: https://www.linkedin.com/in/nadir-babazada-03336a396/
- Email: nadirbabazad6@gmail.com