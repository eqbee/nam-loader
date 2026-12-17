import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  base: '/web-amp/',
  plugins: [
    react(),
    tailwindcss()
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      exclude: [
        'src/components/ui/**',
        'src/lib/utils.ts',
        'src/test/**',
        'src/features/audio/AudioConsoleContext.tsx',
        'src/features/audio/engine/AudioAmpModel.ts',
        'src/components/theme-context.ts',
        'src/components/theme-provider.tsx',
        'src/components/theme-toggle.tsx',
        'src/App.tsx',
        'src/main.tsx',
      ],
    },
  },
})
