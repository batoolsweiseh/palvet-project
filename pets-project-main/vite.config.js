import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    /*
    proxy: {
      '/api': {
        target: 'http://localhost/pets-project/php-backend/api',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
      '/petOwner': {
        target: 'http://localhost/pets-project/php-backend/api',
        changeOrigin: true,
        secure: false,
      },
      '/shared': {
        target: 'http://localhost/pets-project/php-backend/api',
        changeOrigin: true,
        secure: false,
      },
      '/clinics': {
        target: 'http://localhost/pets-project/php-backend/api',
        changeOrigin: true,
        secure: false,
      },
      '/pets-project': {
        target: 'http://localhost',
        changeOrigin: true,
        secure: false,
      },
      '/pets-project-main': {
        target: 'http://localhost',
        changeOrigin: true,
        secure: false,
      }
    },
    */
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks for better caching
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui-vendor': ['lucide-react', 'react-hot-toast'],
          // Separate chunks for different page groups
          'pet-owner-pages': [
            './src/pages/petOwners/Home.jsx',
            './src/pages/petOwners/MyAnimals.jsx',
            './src/pages/petOwners/AdoptAnimal.jsx',
          ],
          'clinic-pages': [
            './src/pages/clinics/HomeClinic.jsx',
            './src/pages/clinics/ClinicProfile.jsx',
            './src/pages/clinics/ClinicInventory.jsx',
          ],
        },
      },
    },
    // Increase chunk size warning limit
    chunkSizeWarningLimit: 1000,
    // Minification
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.log in production
        drop_debugger: true,
      },
    },
    // Source maps for debugging (disable in production)
    sourcemap: false,
    // CSS code splitting
    cssCodeSplit: true,
    // Asset optimization
    assetsInlineLimit: 4096, // 4kb - inline small assets as base64
  },
});
