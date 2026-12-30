# AETHER Horology · Caliber X-01

Open **Aether-X01.html** in a modern browser. It contains the page, movement renderer, fonts and licenses. You can also open **index.html** directly or serve this directory as a static site. No installation or network connection is required.

## Controls

- Drag the watch or focus it and use the arrow keys. Home or a double-click restores its orientation. On touchscreens, drag horizontally to tilt and vertically to scroll. Expand the watch for free two-axis touch control.
- The moon button lights the indices. The layers button opens a separation slider. Escape closes the expanded view, menu or certificate.
- Under Architecture, choose a numbered callout or component name. Moving the separation slider preserves the selected layer.
- Under Simulator, move the crown. Arrow keys advance or rewind one hour, Page Up and Page Down change one day, and Now returns to local time. Sound is opt-in.
- Under Materials, switch between comparison metrics. Thermal resistance assumes a 1 mm thick sample with a 1 cm² area. These are illustrative properties of a fictional product. They are unsuitable for engineering validation.
- Reserve configuration stores the latest finish, strap, serial and date in this browser's local storage. Selecting another combination and reserving it replaces that record. Save the PNG to keep a copy independently. Storage may be unavailable or specific to the file location, especially in private browsing. No data is sent to a server and no commercial reservation is made.

## Source

- `movement.js` generates and caches the parts, projects the stack, and renders the simulator and material samples. This is a 2.5D illustration. The cutaway and tooth profiles are schematic.
- `app.js` handles pointer and keyboard input, the animation clock, audio, simulation and certificate generation.
- `styles.css` and `index.html` contain the layout, type, accessibility structure and vector symbols.
- `fonts/` contains the Latin Google Fonts files for Space Grotesk, Inter and JetBrains Mono and their SIL Open Font Licenses.
- After editing, run `node pack.mjs` to regenerate the portable HTML. This optional script uses only Node built-ins.

## Timing model

The balance oscillates four times per second, giving eight half-swings per second and 28,800 vibrations per hour. The cage makes one turn per minute. The modeled train has a center wheel turning once per hour, a third wheel turning eight times per hour in the opposite direction, and a seconds wheel turning 60 times per hour. The simulator shows absolute turn counts for the selected offset. It assumes a full spring at the start and a rewind after each 72-hour interval.

The moon uses a mean synodic month of 29.5305888531 days from the new moon of 6 January 2000 at 18:15 UTC. Real lunations vary, so this is an approximation. The local clock uses the browser time zone.

Sources include [Grand Seiko on its 28,800 vph escapement](https://www.grand-seiko.com/au-en/worldofgrandseiko/manufacture/T0-story), [Horopedia on wheel ratios](https://horopedia.org/counting-and-transmission-mechanism/), [NASA on the mean synodic month](https://eclipse.gsfc.nasa.gov/SEhelp/calendars.html), and the [NASA lunar phase table](https://eclipse.gsfc.nasa.gov/TYPE/moonphase.html).
