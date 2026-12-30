import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Cau hinh theo Ke hoach code (Phan 3 - Muc 8):
// Frontend chay cong 5173, chuyen tiep moi request /api sang Backend cong 8080.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
