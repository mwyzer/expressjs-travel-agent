import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/plan-trip': 'http://localhost:3000',
      '/transcribe-trip-brief': 'http://localhost:3000',
      '/identify-destination': 'http://localhost:3000'
    }
  }
});
