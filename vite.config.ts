import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // Relative asset paths work both at user.github.io/ and at user.github.io/<repo>/
  base: './',
  build: {
    // three.js lives in its own lazily loaded chunk and is big by nature.
    chunkSizeWarningLimit: 1000,
  },
});
