import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig(({ mode }) => {
  if (mode === 'lib') {
    return {
      plugins: [react()],
      build: {
        lib: {
          entry: resolve(__dirname, 'src/embed.tsx'),
          name: 'EmilClaimWidget',
          formats: ['iife'],
          fileName: () => 'emil-claim-widget.js',
        },
        cssCodeSplit: false,
        rollupOptions: {
          output: {
            inlineDynamicImports: true,
            assetFileNames: 'emil-claim-widget.[ext]',
          },
        },
        outDir: 'dist',
        emptyOutDir: true,
      },
      define: {
        'process.env.NODE_ENV': JSON.stringify('production'),
      },
    };
  }

  return {
    plugins: [react()],
    server: {
      port: 5173,
      host: '127.0.0.1',
      strictPort: true,
      proxy: {
        '/api': 'http://localhost:3000',
      },
    },
  };
});
