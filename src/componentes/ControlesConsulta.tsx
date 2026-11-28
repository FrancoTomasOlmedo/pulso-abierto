import { COTIZACIONES, MONEDAS_COTIZACION } from '../datos/cotizaciones'
import type { ErroresConsulta } from '../esquemas/consulta'
import type { MonedaCotizacion } from '../tipos'

type ControlesConsultaProps = {
  busqueda: string
  cotizacion: MonedaCotizacion
  errores: ErroresConsulta
  cargando: boolean
  onCambiarBusqueda: (valor: string) => void
  onCambiarCotizacion: (valor: MonedaCotizacion) => void
  onConsultar: () => void
}

function ControlesConsulta({
  busqueda,
  cotizacion,
  errores,
  cargando,
  onCambiarBusqueda,
  onCambiarCotizacion,
  onConsultar,
}: ControlesConsultaProps) {
  return (
    <form
      id="formulario-consulta"
      noValidate
      onSubmit={(evento) => {
        evento.preventDefault()
        onConsultar()
      }}
    >
      <div className="campo">
        <label htmlFor="busqueda">Buscar criptomoneda</label>
        <input
          id="busqueda"
          name="busqueda"
          type="search"
          value={busqueda}
          placeholder="Por ejemplo: bitcoin"
          aria-invalid={errores.busqueda !== undefined}
          aria-describedby={errores.busqueda ? 'error-busqueda' : undefined}
          onChange={(evento) => onCambiarBusqueda(evento.target.value)}
        />
        {errores.busqueda !== undefined && (
          <p className="error-campo" id="error-busqueda">
            <span aria-hidden="true">⚠ </span>
            {errores.busqueda}
          </p>
        )}
      </div>

      <div className="campo">
        <label htmlFor="cotizacion">Moneda de cotización</label>
        <select
          id="cotizacion"
          name="cotizacion"
          value={cotizacion}
          aria-invalid={errores.cotizacion !== undefined}
          aria-describedby={errores.cotizacion ? 'error-cotizacion' : undefined}
          onChange={(evento) =>
            onCambiarCotizacion(evento.target.value as MonedaCotizacion)
          }
        >
          {MONEDAS_COTIZACION.map((codigo) => (
            <option key={codigo} value={codigo}>
              {COTIZACIONES[codigo].etiqueta}
            </option>
          ))}
        </select>
        {errores.cotizacion !== undefined && (
          <p className="error-campo" id="error-cotizacion">
            <span aria-hidden="true">⚠ </span>
            {errores.cotizacion}
          </p>
        )}
      </div>

      <button type="submit" disabled={cargando}>
        {cargando ? 'Consultando...' : 'Consultar precios'}
      </button>
    </form>
  )
}

export default ControlesConsulta
