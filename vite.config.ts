import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';

// Foundational-swap config (FE_MIGRATION_LEDGER step 0.1).
// CRA parity goals:
//  - svgr() keeps the existing `import { ReactComponent as X } from './x.svg'`
//    imports working (named component export) AND `import url from './x.svg'`
//    (default URL export) — no source edits needed.
//  - outDir 'build' so the existing Dockerfile/nginx (which serves build/) is unchanged.
//  - dev server on :3000 to match the old `npm start`.
export default defineConfig({
  plugins: [
    react(),
    // exportType 'named' = CRA semantics: `import { ReactComponent } from './x.svg'`
    // (component) AND `import url from './x.svg'` (URL) both work, no source edits.
    svgr({ include: '**/*.svg', svgrOptions: { exportType: 'named' } }),
  ],
  server: { port: 3000, open: false },
  // sourcemap:false — don't ship original TS/JSX to the served bundle in prod.
  build: { outDir: 'build', sourcemap: false },
});
