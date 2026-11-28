import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    // jsdom simula un navegador para poder renderizar componentes y usar
    // localStorage sin abrir Chrome.
    environment: 'jsdom',
    // Los archivos de prueba se llaman *.prueba.ts(x), al tono del proyecto.
    include: ['src/**/*.prueba.{ts,tsx}'],
    globals: true,
    setupFiles: ['./src/pruebas/configuracion.ts'],
  },
})
