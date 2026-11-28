import { COTIZACIONES } from './datos/cotizaciones'
import type { MonedaCotizacion } from './tipos'

export const formatearPrecio = (
  valor: number,
  cotizacion: MonedaCotizacion,
): string =>
  new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: COTIZACIONES[cotizacion].iso,
    maximumFractionDigits: valor < 1 ? 6 : 2,
  }).format(valor)
