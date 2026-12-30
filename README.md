# AETHER Horology · Caliber X-01

An interactive concept watch built with Next.js App Router, React, TypeScript, Motion and a layered Canvas 2D movement. The watch, dial, moonphase and escapement run on the visitor’s device. No account, server API or external asset requests are required.

## Development and deployment

Use Node.js 24 LTS and npm. Install the locked dependencies with `npm ci` and start the development server with `npm run dev`.

| Command | Result |
| --- | --- |
| `npm run typecheck` | Check TypeScript without emitting JavaScript |
| `npm run lint` | Check the application with ESLint |
| `npm run build` | Build the Next.js application |
| `npm start` | Start the production Next.js server locally |

For Vercel, import the GitHub repository with the Next.js preset and this directory as the project root. Leave build and output settings at their defaults. Select the branch containing the redesign as your production branch. Set `SITE_URL` to your final HTTPS origin if using a custom domain. Otherwise the site can use Vercel’s production project URL for canonical links, social previews and the sitemap.

## Source map

- `src/app/` holds the page, layout, metadata, 404 and global typography.
- `src/content.ts` contains the editorial copy, specifications, material data and options.
- `src/components/watch/` holds the interactive renderer and the shared movement model. This is a 2.5D illustration with schematic gear teeth and cutaways.
- `src/components/system/` contains the shared controls, motion and opt-in synthesized escapement.
- `src/components/orbit/` layers concept artwork of the X-01 over a lunar landscape. The campaign images are AI-generated illustrations of the concept, with the watch based on the original schematic. The live movement is rendered separately in the interactive inspector.
- Typography uses locally served Bodoni Moda and Manrope from Fontsource, plus JetBrains Mono.

## Controls

- Select **Inspect watch** to see the running movement. Drag the watch or focus it and use the arrow keys. Home or a double-click restores its orientation. On touchscreens, drag in either direction within the inspector. The configurator uses horizontal drags so you can still scroll vertically.
- The moon button lights the indices. The layers button opens a separation slider. Escape closes the expanded view, menu or certificate.
- Under Movement, choose a numbered callout or component name. Moving the separation slider preserves the selected layer.
- Under Moonphase, move the crown. Expand Escapement to see wheel turns. Arrow keys advance or rewind one hour, Page Up and Page Down change one day, and Now returns to local time. Sound is opt-in.
- Under Materials, press the current metric to cycle through density, hardness and thermal resistance. Thermal resistance assumes a 1 mm thick sample with a 1 cm² area. These are illustrative properties of a fictional product. They are unsuitable for engineering validation.
- Save configuration stores the latest finish, strap, serial and date in this browser's local storage. Selecting another combination and saving it replaces that record. Save the PNG to keep a copy independently. Storage may be unavailable or specific to the file location, especially in private browsing. No data is sent to a server and no commercial reservation is made.

## Timing model

The balance oscillates four times per second, giving eight half-swings per second and 28,800 vibrations per hour. The cage makes one turn per minute. The modeled train has a center wheel turning once per hour, a third wheel turning eight times per hour in the opposite direction, and a seconds wheel turning 60 times per hour. The simulator shows absolute turn counts for the selected offset. It assumes a full spring at the start and a rewind after each 72-hour interval.

The moon uses a mean synodic month of 29.5305888531 days from the new moon of 6 January 2000 at 18:15 UTC. Real lunations vary, so this is an approximation. The local clock uses the browser time zone.

Sources include [Grand Seiko on its 28,800 vph escapement](https://www.grand-seiko.com/au-en/worldofgrandseiko/manufacture/T0-story), [Horopedia on wheel ratios](https://horopedia.org/counting-and-transmission-mechanism/), [NASA on the mean synodic month](https://eclipse.gsfc.nasa.gov/SEhelp/calendars.html), and the [NASA lunar phase table](https://eclipse.gsfc.nasa.gov/TYPE/moonphase.html).
