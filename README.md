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
- **About** (`/#about`) explains what XYLO4AI does and links to the solutions and contact sections.
- **Solutions** (`/#solutions`) displays the four AI agents. Each card links to its matching demo.
- **Interactive demo** (`/#demo`) accepts typed questions and offers two optional example prompts per agent. Each agent has its own conversation.
- **Industries** (`/#industries`) presents use cases in retail and e-commerce, education, healthcare, real estate, manufacturing, and financial services.
- **Contact Us** (`/#contact`) includes the “Let’s Talk” message form, official booking page, and published contact details.

Drag the 3D network to rotate it, choose one of the four agents, or focus the canvas and use the arrow keys. The pause and reset controls are available above the agent buttons. The site respects the system reduced-motion preference.

## Page experience

- Sticky header that tightens on scroll, with a reading-progress bar and a scroll-spy underline on the current section.
- Hero with animated headline, grid backdrop, count-up stats and a scroll cue.
- Scroll-reveal on section headings and step cards, and a cursor spotlight on cards (disabled for reduced motion).
- A "How it works" section, a full footer, a floating back-to-top button, a favicon and Open Graph metadata.

The hero stats use facts from this page (4 agents, 6 industries). Replace them with real customer or results numbers once you have verified ones.

## 3D objects

Every illustration is now a live WebGL object (Three.js, built from code, no model files) that matches its topic:

| Section | Objects |
| --- | --- |
| What XYLO4AI delivers | coin stacks and a rising arrow, interlocking gears, a rocket, a light bulb |
| Solutions and demo | analytics dashboard, social calendar with a heart, website chat window, shopping bag |
| Industries | POS and basket, graduation cap and books, medical cross and stethoscope, house and key, robot arm and conveyor, bank, coins and card |
| Contact | globe linking India and the United States |

Hover a card and its object reacts, drag to rotate, and click or tap for an extra animation. In the demo the object works faster while an agent is replying. Scenes live in `app/components/three/`; `Scene3D.tsx` loads Three.js lazily, creates an object only while it is on screen, and falls back to the original 2D illustration if WebGL is unavailable. Reduced-motion users get a still, draggable object.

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

## Build for Codex Sites

The [public XYLO4AI site](https://xylo4ai-enhanced.nettedhaven258.chatgpt.site) runs on a Cloudflare Worker. The hosting build packages the Next.js homepage, its assets, and the demo and contact API routes.

```sh
npm ci
npm run build:site
tar -cf dist/xylo4ai-site.tar .openai/hosting.json dist/server/index.js
```

Publish the archive through Codex Sites with the matching commit in the Site's source repository. Configure any optional API credentials as runtime secrets in Codex Sites.
