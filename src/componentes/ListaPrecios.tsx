import type { Moneda, MonedaCotizacion, Precios } from '../tipos'
import TarjetaMoneda from './TarjetaMoneda'

type ListaPreciosProps = {
  monedas: Moneda[]
  precios: Precios | null
  cotizacion: MonedaCotizacion
}

function ListaPrecios({ monedas, precios, cotizacion }: ListaPreciosProps) {
  return (
    <ul id="lista-precios">
      {monedas.map((moneda) => (
        <TarjetaMoneda
          key={moneda.id}
          id={moneda.id}
          nombre={moneda.nombre}
          simbolo={moneda.simbolo}
          cotizacion={cotizacion}
          precio={precios?.[moneda.id]?.[cotizacion]}
        />
      ))}
    </ul>
  )
}

export default ListaPrecios
