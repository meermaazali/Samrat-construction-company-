import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-static-site-files',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) return;
          const filesToCopy = ['style.css', 'script.js', 'config.js', 'netlify.toml', 'README.md'];
          for (const file of filesToCopy) {
            const src = path.resolve(__dirname, file);
            if (fs.existsSync(src)) {
              fs.copyFileSync(src, path.resolve(distDir, file));
            }
          }
          const imagesSrc = path.resolve(__dirname, 'images');
          const imagesDist = path.resolve(distDir, 'images');
          if (fs.existsSync(imagesSrc)) {
            fs.cpSync(imagesSrc, imagesDist, {recursive: true, force: true});
          }
          const videosSrc = path.resolve(__dirname, 'videos');
          const videosDist = path.resolve(distDir, 'videos');
          if (fs.existsSync(videosSrc)) {
            fs.cpSync(videosSrc, videosDist, {recursive: true, force: true});
          }
          const rawAiStudioDist = path.resolve(distDir, 'assets', 'aistudio');
          if (fs.existsSync(rawAiStudioDist)) {
            fs.rmSync(rawAiStudioDist, {recursive: true, force: true});
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          about: path.resolve(__dirname, 'about.html'),
          project: path.resolve(__dirname, 'project.html'),
          location: path.resolve(__dirname, 'location.html'),
          gallery: path.resolve(__dirname, 'gallery.html'),
          contact: path.resolve(__dirname, 'contact.html'),
        },
      },
    },
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
