import fs from 'node:fs';
import path from 'node:path';
import {defineConfig} from 'vite';

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          const name = assetInfo.name || '';
          if (name.endsWith('.css')) return 'style.css';
          return 'assets/[name][extname]';
        },
      },
    },
  },
  plugins: [
    {
      name: 'copy-static-keepsake-files',
      apply: 'build',
      closeBundle(error?: Error): void {
        if (error) return;
        const rootDir = process.cwd();
        const distDir = path.resolve(rootDir, 'dist');

        // Ensure original media files exist at exact ./assets/<name> paths
        // (including gallery video playback sources referenced dynamically in script.js)
        const srcAssets = path.resolve(rootDir, 'assets');
        const distAssets = path.resolve(distDir, 'assets');
        if (fs.existsSync(srcAssets)) {
          fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
        }

        // Copy script.js directly into dist/script.js
        const srcScript = path.resolve(rootDir, 'script.js');
        if (fs.existsSync(srcScript)) {
          fs.copyFileSync(srcScript, path.resolve(distDir, 'script.js'));
        }
      },
    },
  ],
  server: {
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
});
