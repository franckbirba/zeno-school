import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { resolve } from 'path';

export default defineConfig({
  root: '.',
  outDir: './dist',
  server: { host: true },
  integrations: [
    react(),
  ],
  vite: {
    resolve: {
      alias: {
        '@ui': resolve('./..', 'src/components/ui'),
        '@data': resolve('./..', 'docs/design/data'),
        // Ensure lucide-react resolves from landing/node_modules even for files outside landing/
        'lucide-react': resolve('.', 'node_modules/lucide-react'),
      },
      extensions: ['.mjs', '.js', '.jsx', '.ts', '.tsx', '.json'],
    },
  },
});
