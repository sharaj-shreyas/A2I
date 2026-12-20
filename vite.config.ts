import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base './' keeps the build portable for Capacitor / Electron wrapping.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
