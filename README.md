# DTPL Site

Marketing site for DTech Products, built with Next.js, React, TypeScript, Framer Motion, and Lenis.

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Framer Motion
- Lenis

## Development

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Run the production build locally:

```bash
npm run start
```

Lint the project:

```bash
npm run lint
```

## Project Structure

- `app/` - App Router pages, styles, and UI components
- `public/` - static assets
- `app/components/` - reusable interface components

## Notes

- Generated folders such as `.next/` and dependencies such as `node_modules/` are intentionally ignored.
- Local environment files are ignored by default.

## GitHub Pages

This repository is configured for GitHub Pages deployment through GitHub Actions.

- Production URL: `https://aksh2904.github.io/dtpl-site/`
- Pages builds use `output: "export"` with the repository subpath configured automatically in CI.

To test the GitHub Pages build locally:

```bash
GITHUB_PAGES=true npm run build
```

On Windows Command Prompt:

```bat
set GITHUB_PAGES=true && npm run build
```
