import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' para que funcione en GitHub Pages (subcarpeta /myManwhas/) y en local.
export default defineConfig({
  plugins: [react()],
  base: './',
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    // Las pruebas no deben depender de un Supabase real.
    env: { VITE_SUPABASE_URL: '', VITE_SUPABASE_KEY: '' },
  },
});
