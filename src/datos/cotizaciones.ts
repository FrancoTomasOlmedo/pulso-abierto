/**
 * Catalogo de monedas de cotizacion. Es la unica fuente de la lista y de todo
 * lo que la aplicacion necesita saber de cada moneda: su codigo ISO para dar
 * formato al precio y su etiqueta visible.
 *
 * El tipo se deriva de la tupla en lugar de escribirse aparte, y el Record
 * obliga a completar los datos de cada codigo. Asi, sumar una moneda es tocar
 * este archivo y nada mas: si falta algo, la compilacion lo avisa.
 */
export const MONEDAS_COTIZACION = ['usd', 'eur', 'ars'] as const

export type MonedaCotizacion = (typeof MONEDAS_COTIZACION)[number]

type DatosCotizacion = {
  /** Codigo ISO 4217, el que entiende Intl.NumberFormat. */
  iso: string
  /** Texto que ve quien usa la aplicacion. */
  etiqueta: string
}

export const COTIZACIONES: Record<MonedaCotizacion, DatosCotizacion> = {
  usd: { iso: 'USD', etiqueta: 'Dólar estadounidense (USD)' },
  eur: { iso: 'EUR', etiqueta: 'Euro (EUR)' },
  ars: { iso: 'ARS', etiqueta: 'Peso argentino (ARS)' },
}
