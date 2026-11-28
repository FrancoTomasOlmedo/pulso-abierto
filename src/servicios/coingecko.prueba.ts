import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { obtenerPrecios } from './coingecko'

/**
 * Prueba D de la consigna: el contrato del servicio.
 *
 * Acá se simula fetch, no la propia funcion de servicio. Reemplazar
 * obtenerPrecios por un mock y despues comprobar que devuelve lo que el mock
 * devolvio no aportaria ninguna evidencia: la dependencia sustituida tiene que
 * estar por debajo de lo que se evalua.
 */

const fetchSimulado = vi.fn()

function respuestaSimulada(cuerpo: unknown, ok = true, status = 200) {
  return { ok, status, json: async () => cuerpo }
}

describe('obtenerPrecios', () => {
  beforeEach(() => {
    fetchSimulado.mockReset()
    vi.stubGlobal('fetch', fetchSimulado)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('construye la direccion con los parametros de la consulta', async () => {
    fetchSimulado.mockResolvedValue(respuestaSimulada({ bitcoin: { usd: 1 } }))

    await obtenerPrecios(['bitcoin', 'ethereum'], ['usd'])

    const direccion = String(fetchSimulado.mock.calls[0]?.[0])
    expect(direccion).toContain('/simple/price')
    expect(direccion).toContain('ids=bitcoin%2Cethereum')
    expect(direccion).toContain('vs_currencies=usd')
  })

  it('devuelve los precios con la forma que usa la aplicacion cuando la respuesta es exitosa', async () => {
    fetchSimulado.mockResolvedValue(
      respuestaSimulada({
        bitcoin: { usd: 59000 },
        ethereum: { usd: 1600 },
      }),
    )

    const precios = await obtenerPrecios(['bitcoin', 'ethereum'], ['usd'])

    expect(precios).toEqual({
      bitcoin: { usd: 59000 },
      ethereum: { usd: 1600 },
    })
  })

  it('lanza un error cuando la respuesta no es exitosa', async () => {
    fetchSimulado.mockResolvedValue(respuestaSimulada({}, false, 503))

    await expect(obtenerPrecios(['bitcoin'], ['usd'])).rejects.toThrow('503')
  })

  it('descarta los valores que no son numeros utilizables', async () => {
    fetchSimulado.mockResolvedValue(
      respuestaSimulada({
        bitcoin: { usd: '59000' },
        ethereum: { usd: 1600 },
        solana: 'cualquier cosa',
      }),
    )

    const precios = await obtenerPrecios(
      ['bitcoin', 'ethereum', 'solana'],
      ['usd'],
    )

    // El precio de Bitcoin llego como texto y el de Solana con otra forma: la
    // normalizacion los deja afuera en vez de dejarlos pasar a la interfaz.
    expect(precios).toEqual({ ethereum: { usd: 1600 } })
  })

  it('devuelve una coleccion vacia cuando la API no trae ninguna moneda pedida', async () => {
    fetchSimulado.mockResolvedValue(respuestaSimulada({}))

    const precios = await obtenerPrecios(['bitcoin'], ['usd'])

    // Exito sin resultados: no es un error, es una coleccion vacia.
    expect(precios).toEqual({})
  })
})
