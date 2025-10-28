// vite.config.js
import { defineConfig } from 'vite';

export default defineConfig({
    server: {
        open: true, // Automatically opens the browser when the server starts
        port: 3002, // Set the local development server port
        strictPort: true, // Ensures Vite does not fallback to another port
    },
    build: {
        outDir: 'dist', // Output directory for the built project
        sourcemap: true, // Enables source maps for debugging
    },
    resolve: {
        alias: {
            '@babylonjs/core': '@babylonjs/core',
            '@babylonjs/gui': '@babylonjs/gui',
            '@babylonjs/loaders': '@babylonjs/loaders',
        },
    },
    assetsInclude: ['**/*.glb', '**/*.gltf', '**/*.env', '**/*.png', '**/*.jpg'], // Ensure assets are handled correctly
});
