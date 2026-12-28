# Shrey Parikh: portfolio

Live at [shrey-portfolio-psi.vercel.app](https://shrey-portfolio-psi.vercel.app).

Built with React 19 and Vite, three.js through @react-three/fiber for the cover and the book shelf, and Lenis for smooth scrolling.

- There is no router library. `src/main.jsx` reads the address and shows a page for `/about`, `/work`, `/skills`, `/resume`, `/email`, `/linkedin` and `/github`; `vercel.json` sends only those paths to the app, so any other address is a 404.
- Project text lives in `src/data`, and the skills list in `src/data/skills.mjs` names the place each skill was used.

## Run it

```bash
npm install
npm run dev
```

## Check it

```bash
npm run lint
node demos.test.mjs
node contrast.test.mjs
npm run build
```
