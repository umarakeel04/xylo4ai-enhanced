# XYLO4AI website redesign

This Next.js project is an independent redesign of [XYLO4AI](https://xylo4ai.com/). It retains the four services and six industry use cases from the original site, adds custom card illustrations, and links to the company's published contact and demo booking details.

## Run locally

Install Node.js 22 LTS or later. Extract the ZIP and open a terminal in the folder containing `package.json`. Then run:

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Stop the server with Ctrl+C.

## Explore the site

- **Home** (`/#top`) introduces XYLO4AI and links to the main sections.
- **About** (`/#about`) explains four business outcomes and illustrates each one with a rotatable workflow.
- **Solutions** (`/#solutions`) shows how each agent goes from a source or request to a result. Each card links to its matching demo.
- **Interactive demo** (`/#demo`) accepts typed questions and example prompts. The 3D workflow highlights the question, agent, or reply as the conversation progresses.
- **Industries** (`/#industries`) shows a three-step workflow for each of six industries, from order tracking in retail to report review in financial services.
- **Contact Us** (`/#contact`) includes the “Let’s Talk” message form, official booking page, and published contact details.

## How the 3D effects work

- **Canvas projection.** The default Network view stores points as `(x, y, z)`, rotates them, and uses their depth to calculate their size and position on a 2D canvas. See [canvas-network.ts](app/components/network/canvas-network.ts).
- **Three.js and WebGL.** Select **3D core** in the hero to load the processor model. Three.js renders meshes, lights, and materials through WebGL. A perspective camera controls depth, and raycasting selects the agent under the pointer. See [core-network.ts](app/components/network/core-network.ts).
- **Workflow models.** About, Solutions, and Industries use reusable 3D objects to show each step. Select an object or its text label to highlight the step and read its explanation. The demo uses the same renderer and updates the highlight as the request progresses. Models render only on interaction, selection, or resize. Each canvas loads when near the viewport, releases its context when it leaves, and uses a still render when WebGL is unavailable. See [visual-workflows.ts](app/visual-workflows.ts) and [renderer.ts](app/components/models/renderer.ts).
- **CSS 3D transforms.** Hover over a solution or industry card. `perspective` sets the viewing distance, `rotateX` and `rotateY` tilt the card, and `translateZ` lifts the artwork and text onto separate planes. Pointer coordinates also position the highlight. See [ScrollCardGrid.tsx](app/components/ScrollCardGrid.tsx) and [IllustratedCards.module.css](app/components/IllustratedCards.module.css).

Drag a model or focus its canvas and use the arrow keys to rotate. The hero also offers Pause and Reset. With reduced motion enabled, the hero stays still until you rotate it and cards skip pointer tilt. Devices without WebGL can use the hero’s Network view and each workflow’s still view and text controls.

## Demo replies

The app works out of the box with guided replies based on sample business data. It labels each guided reply in the conversation.

For generated answers, copy `.env.example` to `.env.local`, set `OPENAI_API_KEY`, and restart the app. The default model is `gpt-4.1-mini`. Set `OPENAI_MODEL` to use a different Responses API model. The key stays on the server. The app sends the current question and up to six recent exchanges with that agent to OpenAI when configured. Guided replies remain available if a generated reply is unavailable.

## Contact form delivery

Visitors can write a message in the form and prepare a draft addressed to `xylo4ai@xyloinc.com`. They can then open the draft and send it from their email app.

To enable sending from the site, set `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` in `.env.local` or the deployment environment. Use a sender on a domain verified in Resend and restart the app. Messages go to `xylo4ai@xyloinc.com` with the visitor’s email as the reply-to address. The key stays on the server.

## Verify and build

```sh
npm run build
npm run typecheck
npm start
```

The app uses React, TypeScript, Next.js, and local assets. The demo uses a built-in Next.js server route and fictional business data. Geist is bundled under the SIL Open Font License in `public/fonts/OFL.txt`.
