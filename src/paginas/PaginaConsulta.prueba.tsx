import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { obtenerPrecios } from '../servicios/coingecko'
import type { Precios } from '../tipos'
import PaginaConsulta from './PaginaConsulta'

/**
 * Pruebas B y C de la consigna: recorrido de la consulta y recuperacion ante
 * un error.
 *
 * Acá se simula la funcion de servicio, no fetch: lo que se evalua es como
 * reacciona la interfaz ante cada resultado posible, no como se arma la
 * solicitud. Ninguna prueba toca CoinGecko de verdad.
 */
vi.mock('../servicios/coingecko', () => ({
  obtenerPrecios: vi.fn(),
}))

const obtenerPreciosSimulado = vi.mocked(obtenerPrecios)

const PRECIOS: Precios = {
  bitcoin: { usd: 59000 },
  ethereum: { usd: 1600 },
  solana: { usd: 69 },
}

function renderizarPagina() {
  return render(
    <MemoryRouter>
      <PaginaConsulta />
    </MemoryRouter>,
  )
}

describe('Consulta de precios', () => {
  beforeEach(() => {
    obtenerPreciosSimulado.mockReset()
  })

  it('muestra el estado de carga y despues el resultado exitoso', async () => {
    // Se deja la promesa sin resolver para poder observar el estado de carga
    // antes de que llegue la respuesta.
    let resolver: (precios: Precios) => void = () => {}
    obtenerPreciosSimulado.mockReturnValue(
      new Promise<Precios>((cumplir) => {
        resolver = cumplir
      }),
    )

    const usuario = userEvent.setup()
    renderizarPagina()

    await usuario.click(
      screen.getByRole('button', { name: 'Consultar precios' }),
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      'Consultando precios...',
    )
    expect(
      screen.getByRole('button', { name: 'Consultando...' }),
    ).toBeDisabled()

    resolver(PRECIOS)

    expect(await screen.findByText('Precios actualizados.')).toBeInTheDocument()
    expect(screen.getByText('US$ 59.000,00')).toBeInTheDocument()
  })

  it('avisa cuando la consulta termina bien pero no trae precios', async () => {
    obtenerPreciosSimulado.mockResolvedValue({})

    const usuario = userEvent.setup()
    renderizarPagina()

    await usuario.click(
      screen.getByRole('button', { name: 'Consultar precios' }),
    )

    expect(
      await screen.findByText('La consulta no devolvió precios para mostrar.'),
    ).toBeInTheDocument()
  })

  it('muestra un mensaje comprensible y permite reintentar cuando la consulta falla', async () => {
    obtenerPreciosSimulado.mockRejectedValue(new Error('fallo la red'))

    const usuario = userEvent.setup()
    renderizarPagina()

    await usuario.click(
      screen.getByRole('button', { name: 'Consultar precios' }),
    )

    expect(
      await screen.findByText(
        'No pudimos obtener los precios. Revisá tu conexión e intentá de nuevo.',
      ),
    ).toBeInTheDocument()

    const reintentar = screen.getByRole('button', { name: 'Reintentar' })

    // Error seguido de exito: el reintento repite la consulta y reemplaza el
    // mensaje de error por los datos recuperados.
    obtenerPreciosSimulado.mockResolvedValue(PRECIOS)
    await usuario.click(reintentar)

    expect(await screen.findByText('Precios actualizados.')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Reintentar' }),
    ).not.toBeInTheDocument()
  })

  it('lleva el foco al mensaje cuando el boton de reintentar desaparece', async () => {
    obtenerPreciosSimulado.mockRejectedValue(new Error('fallo la red'))

    const usuario = userEvent.setup()
    renderizarPagina()

    await usuario.click(
      screen.getByRole('button', { name: 'Consultar precios' }),
    )

    const reintentar = await screen.findByRole('button', { name: 'Reintentar' })
    reintentar.focus()
    expect(reintentar).toHaveFocus()

    obtenerPreciosSimulado.mockResolvedValue(PRECIOS)
    await usuario.click(reintentar)

    // Sin esto el foco se caeria al body al desaparecer el boton.
    expect(await screen.findByText('Precios actualizados.')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveFocus()
  })
})
