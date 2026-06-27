/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// Runtime-injected config (ADR 0004 §5): public/config.js sets window._env_ at
// container start; the build-time placeholder is substituted by docker-entrypoint.sh.
interface Window {
  _env_?: { BASE_URL?: string };
}

// CRA-compatible SVG typing: default export = asset URL, named `ReactComponent` = component.
// Mirrors create-react-app's react-app-env.d.ts so the existing 18 `ReactComponent` imports
// and the 12 URL imports both type-check unchanged.
declare module '*.svg' {
  import * as React from 'react';
  export const ReactComponent: React.FunctionComponent<
    React.SVGProps<SVGSVGElement> & { title?: string }
  >;
  const src: string;
  export default src;
}
