// RECONSTRUCTED. outDir/emptyOutDir for the .NET build come from the README; the rest is inferred.
//
// Modes:
//   default  (npm run dev / build)     -> real backend; build goes to ../call-center-dashboard-app/wwwroot
//   mock     (npm run dev:mock)        -> mock API, no backend
//   pages    (npm run build:pages)     -> mock API, static build in ./dist (Vercel or GitHub Pages)
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import fs from 'node:fs';

// README: "A custom plugin has been added in vite.config.ts to clean the assets folder before build."
// Original implementation not seen — this version deletes wwwroot/assets only.
const cleanAssets = (): Plugin => ({
  name: 'clean-wwwroot-assets',
  apply: 'build',
  buildStart() {
    const dir = path.resolve(__dirname, '../call-center-dashboard-app/wwwroot/assets');
    if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  },
});

export default defineConfig(({ mode }) => {
  const pages = mode === 'pages';
  return {
    // Vercel serves from the domain root (it sets VERCEL=1); GitHub Pages serves from /<repo>/.
    base: pages ? process.env.PAGES_BASE ?? (process.env.VERCEL ? '/' : '/servicesdashboard/') : '/',
    plugins: [react(), ...(pages ? [] : [cleanAssets()])],
    resolve: {
      alias: {
        // Local stand-in for the private design system. Remove this line to use the real package.
        '@neutron/react': path.resolve(__dirname, 'src/ui/neutron.tsx'),
        '@': path.resolve(__dirname, 'src'),
      },
    },
    server: {
      port: 5173,
      // Wiki: the React app needs the backend running. VERIFY the backend port (Properties/launchSettings.json).
      proxy: {
        '/api': { target: 'https://localhost:7001', changeOrigin: true, secure: false },
      },
    },
    build: pages
      ? { outDir: 'dist', emptyOutDir: true }
      : { outDir: '../call-center-dashboard-app/wwwroot', emptyOutDir: false },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/setupTests.ts',
    },
  };
});
