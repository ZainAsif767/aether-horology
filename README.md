# AETHER Horology · Caliber X-01

An interactive concept watch built with Next.js App Router, React, TypeScript, Motion and a layered Canvas 2D movement. The watch, dial, moonphase and escapement run on the visitor’s device. No account, server API or external asset requests are required.

## Present the watch

Open **Aether-X01.html** in a modern browser for a self-contained offline presentation. It includes the same React components and rendering engine as the website. For a public showcase, deploy the contents of the Next.js static export at the root of a site.

## Develop and publish

Use Node.js 24 LTS and npm. Run `npm ci` and `npm run dev` for development.

| Command | Result |
| --- | --- |
| `npm run typecheck` | Check TypeScript without emitting JavaScript |
| `npm run lint` | Check the application with ESLint |
| `npm run build` | Generate the static website in `out/` |
| `npm start` | Serve that production export locally |
| `npm run portable` | Rebuild the offline HTML from the current source |

Set `SITE_URL` to the final absolute origin during the production build for the canonical URL, social preview and sitemap. With no origin set, the export omits domain-specific metadata. Serve `404.html` for unknown paths.

## Source map

- `src/app/` holds the page, layout, metadata, 404 and global typography.
- `src/content.ts` contains the editorial copy, specifications, material data and options.
- `src/components/watch/` holds the interactive renderer and the shared movement model. This is a 2.5D illustration with schematic gear teeth and cutaways.
- `src/components/system/` contains the shared controls, motion and opt-in synthesized escapement.
- `fonts/` contains the original Inter, Space Grotesk and JetBrains Mono files and licenses. Anton comes from Fontsource.
- `pack.mjs` renders the React tree and embeds the client bundle, styles, artwork and fonts in one offline file. Rebuild it after source changes.

## Controls

- Drag the watch or focus it and use the arrow keys. Home or a double-click restores its orientation. On touchscreens, drag horizontally to tilt and vertically to scroll. Expand the watch for free two-axis touch control.
- The moon button lights the indices. The layers button opens a separation slider. Escape closes the expanded view, menu or certificate.
- Under Architecture, choose a numbered callout or component name. Moving the separation slider preserves the selected layer.
- Under Simulator, move the crown. Arrow keys advance or rewind one hour, Page Up and Page Down change one day, and Now returns to local time. Sound is opt-in.
- Under Materials, switch between comparison metrics. Thermal resistance assumes a 1 mm thick sample with a 1 cm² area. These are illustrative properties of a fictional product. They are unsuitable for engineering validation.
- Save configuration stores the latest finish, strap, serial and date in this browser's local storage. Selecting another combination and saving it replaces that record. Save the PNG to keep a copy independently. Storage may be unavailable or specific to the file location, especially in private browsing. No data is sent to a server and no commercial reservation is made.

## Timing model

The balance oscillates four times per second, giving eight half-swings per second and 28,800 vibrations per hour. The cage makes one turn per minute. The modeled train has a center wheel turning once per hour, a third wheel turning eight times per hour in the opposite direction, and a seconds wheel turning 60 times per hour. The simulator shows absolute turn counts for the selected offset. It assumes a full spring at the start and a rewind after each 72-hour interval.

The moon uses a mean synodic month of 29.5305888531 days from the new moon of 6 January 2000 at 18:15 UTC. Real lunations vary, so this is an approximation. The local clock uses the browser time zone.

Sources include [Grand Seiko on its 28,800 vph escapement](https://www.grand-seiko.com/au-en/worldofgrandseiko/manufacture/T0-story), [Horopedia on wheel ratios](https://horopedia.org/counting-and-transmission-mechanism/), [NASA on the mean synodic month](https://eclipse.gsfc.nasa.gov/SEhelp/calendars.html), and the [NASA lunar phase table](https://eclipse.gsfc.nasa.gov/TYPE/moonphase.html).
