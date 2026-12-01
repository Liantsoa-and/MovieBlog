import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => {
  const envDir = fileURLToPath(new URL('..', import.meta.url))
  const env = loadEnv(mode, envDir, '')
  const apiUrl = env.VITE_API_URL ?? 'http://localhost:3000'

  return {
    // La config vit dans app/ : la racine Vite est donc ce dossier.
    root: fileURLToPath(new URL('.', import.meta.url)),
    // Les .env sont lus à la racine du dépôt (mon-projet-hybride/.env).
    envDir,
    plugins: [vue()],
    resolve: {
      alias: {
        // Alias @/ -> app/src/
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      proxy: {
        // Évite les problèmes de CORS en développement.
        '/api': {
          target: apiUrl,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
    },
  }
})
