// El tipo de las monedas de cotizacion lo define el catalogo, que es donde vive
// la lista. Se reexporta para que el resto de la aplicacion siga pidiendo sus
// tipos desde este archivo.
import type { MonedaCotizacion } from './datos/cotizaciones'

export type { MonedaCotizacion }

export type Moneda = {
  id: string
  nombre: string
  simbolo: string
}

export type EstadoConsulta =
  'inicial' | 'carga' | 'resultado' | 'vacio' | 'error'

/**
 * Contrato externo: la forma cruda que devuelve CoinGecko. Solo la conoce la
 * capa de servicios. Los valores llegan como unknown porque el tipado de
 * TypeScript describe la forma esperada, pero no comprueba lo que de verdad
 * entrega la API en tiempo de ejecucion.
 */
export type RespuestaCoinGecko = Record<string, unknown>

/** Modelo interno: lo que usa la interfaz despues de la normalizacion. */
export type PreciosPorCotizacion = Partial<Record<MonedaCotizacion, number>>

export type Precios = Record<string, PreciosPorCotizacion>
