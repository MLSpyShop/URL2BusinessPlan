# Folio Strategy

Deep research intelligence business plan generator that turns a business URL into a structured 12-chapter strategic monograph with market analysis, charts, HTML5 export, and PDF download.

## Deploying to GitHub Pages

1. Push this repository to GitHub (branch: `main`).
2. In your repository on GitHub, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. The workflow in `.github/workflows/deploy-pages.yml` automatically builds `dist/` with the correct subpath (`/<repo-name>/`) and publishes it to GitHub Pages.

### What works on GitHub Pages out of the box (static frontend)
- Landing studio, methodology, and 12-chapter sample monograph (`Alder & Finch Roasters`)
- Interactive inline SVG charts and sticky table of contents
- Local report library (`localStorage`)
- Standalone HTML5 export (`Export HTML5`)
- Browser print-to-PDF (`Print` → Save as PDF)

### Connecting the live backend (optional)
GitHub Pages only hosts static files—it cannot run `server.ts`, keep `GEMINI_API_KEY` secret, or generate server-side PDFKit files. To enable live URL research and server-side binary PDF downloads from your GitHub Pages site:

1. Deploy the Node backend (`npm run build && npm start`) to a host such as Cloud Run, Render, or Railway with:
   - `GEMINI_API_KEY` (your Gemini API key)
   - `ALLOWED_ORIGIN` (your GitHub Pages origin, e.g. `https://<username>.github.io`)
2. In your GitHub repository, go to **Settings → Secrets and variables → Actions → Variables** and add:
   - `VITE_API_BASE_URL` set to your backend URL (e.g. `https://your-backend.run.app`)
3. Re-run the **Deploy to GitHub Pages** workflow.

## Local development

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:3000`.
