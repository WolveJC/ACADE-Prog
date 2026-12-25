# Wolves-Page-Angular

Angular 19 + TypeScript version of `Wolves-Page`.

## Development

Run the root backend API first (or in parallel) on port 3000 so `/api/*` requests from the Café page are proxied cleanly:

```bash
cd Wolves-Page-Angular
npm install
npm start
```

The Angular dev server runs on `http://localhost:4200` and proxies `/api/*` to `http://localhost:3000`.

## Build & Type Check

```bash
npm run typecheck
npm run build
```

Build output is generated in `Wolves-Page-Angular/dist/browser`.
