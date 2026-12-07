# seek-playaround

A modern, responsive and interactive **portfolio template** for an anonymous creator. No build step, no dependencies: three files you can open or deploy anywhere.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Semantic markup: hero, about, skills, projects, timeline, contact |
| `styles.css` | Design tokens, dark and light themes, responsive layout |
| `script.js` | Theme switch, mobile menu, animations, filtering, validation |

## Features

- Responsive from 320px phones up to wide desktops
- Dark and light themes, remembered in `localStorage` and seeded from the OS preference
- Animated typewriter headline, counters, skill bars and scroll reveals
- Filterable project grid and a validated contact form
- Sticky nav with scroll progress, active link highlighting and back to top
- Accessible: skip link, ARIA labels, visible focus rings and `prefers-reduced-motion` support
- SEO and social meta tags built in

## Make it yours

1. Replace the name, roles and copy in `index.html`.
2. Swap the placeholder projects and the `mailto:` address.
3. Recolour everything from the `:root` tokens at the top of `styles.css`.
4. Point the contact form at your own endpoint in `script.js`.

## Run it

Open `index.html` in a browser, or serve the folder with any static host.
