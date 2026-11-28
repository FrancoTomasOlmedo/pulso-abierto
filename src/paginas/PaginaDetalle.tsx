import { Link, useParams } from 'react-router-dom'
import BotonFavorito from '../componentes/BotonFavorito'
import MensajeEstado from '../componentes/MensajeEstado'
import { COTIZACIONES, MONEDAS_COTIZACION } from '../datos/cotizaciones'
import { buscarMoneda } from '../datos/monedas'
import { formatearPrecio } from '../formato'
import { usePrecios } from '../hooks/usePrecios'
import type { Moneda } from '../tipos'

type DetalleMonedaProps = {
  moneda: Moneda
}

function DetalleMoneda({ moneda }: DetalleMonedaProps) {
  const { estado, precios, solicitar } = usePrecios({
    ids: [moneda.id],
    cotizaciones: [...MONEDAS_COTIZACION],
  })

  const valores = precios?.[moneda.id]

  return (
    <section className="detalle">
      <p className="migas">
        <Link to="/">Consulta</Link> <span aria-hidden="true">›</span>{' '}
        {moneda.nombre}
      </p>

      <h2>
        {moneda.nombre}{' '}
        <span className="simbolo-detalle">{moneda.simbolo}</span>
      </h2>

      <div className="acciones-detalle">
        <BotonFavorito id={moneda.id} nombre={moneda.nombre} />
      </div>

      <MensajeEstado
        estado={estado}
        onReintentar={() =>
          solicitar({
            ids: [moneda.id],
            cotizaciones: [...MONEDAS_COTIZACION],
          })
        }
      />

      {estado === 'resultado' && valores !== undefined && (
        <dl className="cotizaciones">
          {MONEDAS_COTIZACION.map((codigo) => {
            const valor = valores[codigo]

            return (
              <div className="cotizacion" key={codigo}>
                <dt>{COTIZACIONES[codigo].etiqueta}</dt>
                <dd>
                  {valor !== undefined
                    ? formatearPrecio(valor, codigo)
                    : 'Sin dato'}
                </dd>
              </div>
            )
          })}
        </dl>
      )}

      <Link className="enlace-volver" to="/">
        Volver a la consulta
      </Link>
    </section>
  )
}

function PaginaDetalle() {
  const { id } = useParams()
  const moneda = buscarMoneda(id)

  if (moneda === undefined) {
    return (
      <section className="pagina-vacia">
        <h2>Esa criptomoneda no está en Pulso Abierto</h2>
        <p>
          Buscamos «{id}» entre las criptomonedas disponibles y no la
          encontramos. Por ahora seguimos Bitcoin, Ethereum y Solana.
        </p>
        <Link className="enlace-volver" to="/">
          Volver a la consulta
        </Link>
      </section>
    )
  }

  return <DetalleMoneda key={moneda.id} moneda={moneda} />
}

export default PaginaDetalle
