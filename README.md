# Apparent Dip Calculator (Browser Version)

This is a **pure browser** version of the apparent dip calculator and
orientation diagram. It does **not** require Python or any installation –
just a modern web browser.

## Features

- Two ways to specify plane orientation:
  - **Azimuth (RHR)** – strike azimuth (0–360°) and true dip.
  - **Quadrant / Dip / Dip Direction** – strike in quadrant notation (e.g., N 30 E)
    plus dip; dip direction quadrant (NE/SE/SW/NW) selects **which of the two
    perpendicular directions** (±90° from strike) the plane dips toward.
- Two ways to specify apparent-dip direction:
  - **Apparent dip azimuth** (0–360°).
  - **β** = angle between strike and apparent-dip direction (0–90°). When using β,
    the diagram assumes the apparent-dip azimuth is β clockwise from strike.
- Sliders **and** numeric input boxes for all angles.
- Map-view orientation diagram showing:
  - strike line (black)
  - dip direction arrow (black, always ⟂ to strike)
  - apparent dip direction (red dashed line)

## Files

- `index.html` – main web page and layout
- `style.css` – styling
- `app.js` – apparent dip math and drawing logic (HTML Canvas)

## How to use locally

1. Download all files (`index.html`, `style.css`, `app.js`) into the same
   folder on your computer.
2. Open `index.html` in a web browser (double-click it, or use
   "Open with" → your browser).
3. Choose your preferred input modes:
   - Orientation: Azimuth (RHR) **or** Quadrant / Dip / Dip Direction.
   - Apparent-dip direction: Azimuth **or** β (angle between strike and
     apparent-dip direction).
4. Adjust angles using either the numeric boxes or the sliders.
5. Click **"Compute Apparent Dip"**.

You will see:

- The computed apparent dip value.
- A map-view diagram showing strike, dip direction, and apparent-dip direction.

## Hosting on GitHub Pages (optional)

You can create a new GitHub repository and upload these files. If you then
enable **GitHub Pages** for the repository (serving from the main branch),
`index.html` will be available as a simple web app your students can access
via a URL.
