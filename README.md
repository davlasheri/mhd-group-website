# MHD Group website

Website of MHD Group, an architecture studio in Tbilisi, Georgia. English and Georgian, light and dark mode.

It is a static site with no build step. Open `index.html` through any web server, or host the folder on GitHub Pages, Netlify or similar.

| File | What it holds |
| --- | --- |
| `index.html` | Page shell |
| `site.css` | All styles |
| `data.js` | All content: projects, team, contacts, in English and Georgian |
| `app.js` | Pages, navigation, language and theme switch, enquiry builder |
| `light.js` | Light study: simulated season and time of day on real photos (WebGL) |
| `img/` | Project photographs and the masks used by the light study |

To add or edit a project, change its entry in `data.js` and put its photos in `img/`.

Photographs: MHD Group.

## Added features

- `content.js` holds the partners list, the ten news posts, the list of cover photos that have a line drawing, and the material sample.
- Drawing/photo slider on project pages: `img/<cover>-sk.jpg` is a line drawing generated from the cover photo. Replace those files with real sketches or renders of the same size.
- Material sample on the villa page: `img/villa-mat-stone|wood|plaster.jpg`. Stone is the studio's render; wood and plaster are recoloured copies.
- Floating WhatsApp and Call now buttons read one value: `contact.phone` in `data.js`.
