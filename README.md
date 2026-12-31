# TravelWithAnnu

1. Extract the whole ZIP. Install Node.js 24 LTS from https://nodejs.org/ with npm.
2. Open a terminal in the extracted folder containing package.json. On Windows use Command Prompt.
3. Run these commands one at a time. The first needs internet access.

    npm ci
    npm run dev -- --host 127.0.0.1

4. Open the Local URL printed in the terminal, usually http://127.0.0.1:5173/.
   Keep the terminal open. Press Ctrl+C to stop. For later runs repeat only the second command.

The site uses static data and local images. No database or API keys are required.
Enquiry drafts stay on the page. They are not delivered.

## Design

- Palette (src/index.css): 60% snow white, 30% lake blue with a glacier tint, 10% sunrise coral. Change the four variables at the top to recolour the site.
- Logo: src/Components/Logo.jsx, with the browser icon in public/mountain.svg.
- Photos: replace files in public/images/ and keep the names, or edit IMG in src/Pages/Home/Home.jsx.
- 3D route: src/Components/RouteTerrain.jsx reads altitudes from src/data/journeys.js. Without WebGL the 2D altitude profile is shown.

Optional checks: npm run lint, node check-routes.mjs, npm run build.
