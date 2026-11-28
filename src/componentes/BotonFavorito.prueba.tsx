import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import BotonFavorito from './BotonFavorito'

/**
 * Prueba A de la consigna: favoritos.
 *
 * Se comprueba el comportamiento observable —el nombre accesible del boton y
 * su aria-pressed—, no el contenido interno del store. Que los favoritos vivan
 * en Zustand es una decision de implementacion que la prueba no necesita saber.
 */
describe('Favoritos', () => {
  it('marca y desmarca una criptomoneda, y la interfaz representa el cambio', async () => {
    const usuario = userEvent.setup()
    render(<BotonFavorito id="bitcoin" nombre="Bitcoin" />)

    const sinMarcar = screen.getByRole('button', {
      name: /agregar a favoritos/i,
    })
    expect(sinMarcar).toHaveAttribute('aria-pressed', 'false')

    await usuario.click(sinMarcar)

    const marcado = screen.getByRole('button', { name: /en favoritos/i })
    expect(marcado).toHaveAttribute('aria-pressed', 'true')

    await usuario.click(marcado)

    expect(
      screen.getByRole('button', { name: /agregar a favoritos/i }),
    ).toHaveAttribute('aria-pressed', 'false')
  })

  it('refleja la misma seleccion en las dos vistas que la muestran', async () => {
    const usuario = userEvent.setup()
    render(
      <>
        <BotonFavorito id="bitcoin" nombre="Bitcoin en el listado" />
        <BotonFavorito id="bitcoin" nombre="Bitcoin en el detalle" />
      </>,
    )

    await usuario.click(
      screen.getByRole('button', {
        name: /agregar a favoritos.*listado/i,
      }),
    )

    expect(
      screen.getByRole('button', { name: /en favoritos.*detalle/i }),
    ).toHaveAttribute('aria-pressed', 'true')
  })
})
