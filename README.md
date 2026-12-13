# MHD Group website

Website of MHD Group, an architecture studio in Tbilisi, Georgia. English and Georgian, light and dark mode.

It is a static site with no build step. Open `index.html` through any web server, or host the folder on GitHub Pages, Netlify or similar.

| File | What it holds |
| --- | --- |
| `index.html` | Page shell |
| `site.css` | All styles |
| `content.js` | All content and interface texts, in English and Georgian |
| `app.js` | Pages, navigation, language and theme switch, enquiry builder |
| `light.js` | Light study: simulated season and time of day on real photos (WebGL) |
| `img/` | Project photographs and the masks used by the light study |

To add or edit a project, use the admin panel, or change its entry in `content.js` and put its photos in `img/`.

Photographs: MHD Group.

## Added features

- `content.js` holds all site content (see Admin panel below).
- Drawing/photo slider on project pages: `img/<cover>-sk.jpg` is a line drawing generated from the cover photo. Replace those files with real sketches or renders of the same size.
- Material sample on the villa page: `img/villa-mat-stone|wood|plaster.jpg`. Stone is the studio's render; wood and plaster are recoloured copies.
- Floating WhatsApp and Call now buttons read one value: `contact.phone` in `content.js`.

## Admin panel

- `admin/` is a static admin panel. Open `<site address>/admin/`, sign in with a GitHub fine-grained token (Contents: Read and write on this repository) and edit texts, projects, news, partners, team, contacts and photos. Publish commits `content.js` to this repository; the site updates after GitHub Pages rebuilds.
- `content.js` now holds all content, including every interface text in English and Georgian (`strings`) and the home page settings (`settings`). `data.js` is gone.
- `admin/?demo` opens the panel with the current content and saves nothing.
- Password sign-in: on first setup the panel encrypts the token with a password you choose (AES-GCM, PBKDF2) and saves it as `admin/key.json`. Later sign-ins need only the password. The file is public, so the password must be long.
