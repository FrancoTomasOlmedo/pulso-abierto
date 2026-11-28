import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'
import { useFavoritos } from '../store/favoritos'

/**
 * El store de Zustand es unico para todo el modulo, asi que sin esto los
 * favoritos de una prueba se filtrarian a la siguiente. Lo mismo el
 * almacenamiento del navegador simulado.
 */
beforeEach(() => {
  localStorage.clear()
  useFavoritos.setState({ favoritos: [] })
})

afterEach(() => {
  cleanup()
})
