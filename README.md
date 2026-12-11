# Nadir Babazada — Personal Portfolio

A responsive personal portfolio for my SITE 1101 course at ADA University, using an original black-and-gold championship-inspired visual identity.

## Pages and files

- `index.html` — Academic introduction, profile portrait, and project preview
- `about.html` — NADIR MUSEUM, an interactive exhibition-style resume
- `projects.html` — Logic Gates, Hour of AI, and Robotics video cards
- `style.css` — Shared responsive design system and museum environment
- `script.js` — Mobile navigation, image fallbacks, reveal effects, and museum interactions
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

## NADIR MUSEUM

Enter the museum from `about.html`. Inspect the current exhibit, then use the on-screen controls, Arrow keys, mouse wheel, or a left swipe to explore. Advancing between exhibits displays the fictional `$1,000,000` gate; it does not process a payment. The movement follows the supplied interactive-resume reference at a high level, using original portfolio artwork and code.

## Links

- GitHub repository: https://github.com/nadirbeg/nadirbeg.github.io
- Live website: https://nadirbeg.github.io/
- LinkedIn: https://www.linkedin.com/in/nadir-babazada-03336a396/
- Email: nadirbabazad6@gmail.com