import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' para que funcione en GitHub Pages (subcarpeta /myManwhas/) y en local.
export default defineConfig({
  plugins: [react()],
  base: './',
});
