import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import solid from '@solidjs/vite-plugin';

export default defineConfig({
  plugins: [tailwindcss(), solid()],
  resolve: { alias: { '~': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Keep even small assets (chapter thumbnails) as files instead of base64 inside the main chunk.
  build: { target: 'es2023', assetsInlineLimit: 0 },
});
