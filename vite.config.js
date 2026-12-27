import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Многостраничный сайт: каждая страница — своя папка с index.html
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        home: resolve(import.meta.dirname, 'index.html'),
        turniry: resolve(import.meta.dirname, 'turniry/index.html'),
        reglament: resolve(import.meta.dirname, 'reglament/index.html'),
        registraciya: resolve(import.meta.dirname, 'registraciya/index.html'),
        turnir: resolve(import.meta.dirname, 'turnir/index.html'),
      },
    },
  },
});
