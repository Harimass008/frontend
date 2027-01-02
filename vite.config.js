import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { authApiPlugin } from './server/viteAuthPlugin.js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendUrl = (env.VITE_BACKEND_URL || env.VITE_API_URL || env.BACKEND_URL || '')
    .trim()
    .replace(/\/+$/, '')

  let proxy
  if (backendUrl) {
    try {
      const backend = new URL(backendUrl)
      const prefix = backend.pathname.replace(/\/+$/, '') || '/api'
      proxy = {
        [prefix]: {
          target: backend.origin,
          changeOrigin: true,
          secure: true,
        },
      }
    } catch {
      // Ignore an invalid backend URL; direct API requests will report it.
    }
  }

  return {
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [react(), tailwindcss(), authApiPlugin(env)],
    ...(proxy ? { server: { proxy } } : {}),
  }
})
