import { Link } from 'react-router-dom'
import { formatearPrecio } from '../formato'
import type { MonedaCotizacion } from '../tipos'
import BotonFavorito from './BotonFavorito'

type TarjetaMonedaProps = {
  id: string
  nombre: string
  simbolo: string
  cotizacion: MonedaCotizacion
  precio?: number
}

function TarjetaMoneda({
  id,
  nombre,
  simbolo,
  cotizacion,
  precio,
}: TarjetaMonedaProps) {
  return (
    <li className="tarjeta">
      <h3>{nombre}</h3>
      <p className="simbolo">{simbolo}</p>

      {precio !== undefined && (
        <p className="precio">{formatearPrecio(precio, cotizacion)}</p>
      )}

      <div className="acciones-tarjeta">
        <Link className="enlace-detalle" to={`/criptomonedas/${id}`}>
          Ver detalle
          <span className="visualmente-oculto"> de {nombre}</span>
        </Link>

        <BotonFavorito id={id} nombre={nombre} />
      </div>
    </li>
  )
}

export default TarjetaMoneda
