import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from "path"

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    chunkSizeWarningLimit: 750,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('three') || id.includes('@react-three') || id.includes('/ogl/')) {
            return 'vendor-webgl';
          }
          if (id.includes('framer-motion') || id.includes('/motion/')) {
            return 'vendor-motion';
          }
          if (id.includes('lucide-react')) {
            return 'vendor-icons';
          }
          return 'vendor-core';
        },
      },
    },
  },
  server: {
    watch: {
      ignored: ['**/*.crdownload', '**/*.tmp', '**/Unconfirmed*'],
    },
  },
})
