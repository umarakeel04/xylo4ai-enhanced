# XYLO4AI landing page enhancement
Independent internship concept, not an official company website. Built with Next.js App Router, React, TypeScript and plain responsive CSS. No backend, database, or AI service. Service descriptions are paraphrased from prior discussion; industry examples are illustrative and should be confirmed with the company. Contact links to the official website instead of collecting data.

## Run locally
Use a supported Node.js LTS (22 or newer recommended).

```sh
npm install
npm run dev
```
Open http://localhost:3000. Run `npm run build` before submitting.

## Files
- app/page.tsx: landing page components and content
- app/layout.tsx: document shell and metadata
- app/globals.css: responsive styling, keyboard focus and reduced motion support

## Review checklist
Check mobile/desktop layout, keyboard navigation, anchor links, official-site link, contrast and production build. Confirm branding and copy with the team before publishing. Keep the remote private unless the team authorizes publication.

## Interactive 3D network
- `app/components/AINetwork.tsx`: React Client Component that renders a neural globe and four orbiting AI agents using Canvas 2D with perspective projection of real 3D coordinates (no WebGL or external 3D library).
- Drag with mouse or touch to rotate the scene. Focus the canvas and use arrow keys for keyboard rotation. Pause/play and reset the view, or click/tap an orbiting agent or select one of the four agent buttons to highlight its orbit and description.
- Animation respects reduced-motion preferences, stops when the page is hidden or the scene is offscreen, and caps device pixel ratio to reduce rendering cost.
- The visualization is illustrative, not a live connection to the company's AI services.
- Verify touch drag, arrow keys, pause/resume, reset, agent selection and reduced-motion mode in the browser before submitting.
