import { useState } from 'react'
import ControlesConsulta from '../componentes/ControlesConsulta'
import ListaPrecios from '../componentes/ListaPrecios'
import MensajeEstado from '../componentes/MensajeEstado'
import { MONEDAS } from '../datos/monedas'
import { esquemaConsulta, type ErroresConsulta } from '../esquemas/consulta'
import { usePrecios } from '../hooks/usePrecios'
import { seleccionarCantidadFavoritos, useFavoritos } from '../store/favoritos'
import type { MonedaCotizacion } from '../tipos'

const IDS_MONEDAS = MONEDAS.map((moneda) => moneda.id)

function PaginaConsulta() {
  const [busqueda, setBusqueda] = useState('')
  const [cotizacion, setCotizacion] = useState<MonedaCotizacion>('usd')
  const [cotizacionConsultada, setCotizacionConsultada] =
    useState<MonedaCotizacion>('usd')
  const [errores, setErrores] = useState<ErroresConsulta>({})

  const { estado, precios, solicitar } = usePrecios()
  const cantidadFavoritos = useFavoritos(seleccionarCantidadFavoritos)

  const monedasVisibles = MONEDAS.filter((moneda) =>
    moneda.nombre.toLowerCase().includes(busqueda.trim().toLowerCase()),
  )

  const consultar = (cotizacionElegida: MonedaCotizacion) => {
    setCotizacionConsultada(cotizacionElegida)
    solicitar({ ids: IDS_MONEDAS, cotizaciones: [cotizacionElegida] })
  }

  const enviarConsulta = () => {
    const resultado = esquemaConsulta.safeParse({ busqueda, cotizacion })

    if (!resultado.success) {
      const nuevosErrores: ErroresConsulta = {}

      for (const problema of resultado.error.issues) {
        const campo = problema.path[0]

        if (campo === 'busqueda' && nuevosErrores.busqueda === undefined) {
          nuevosErrores.busqueda = problema.message
        }

        if (campo === 'cotizacion' && nuevosErrores.cotizacion === undefined) {
          nuevosErrores.cotizacion = problema.message
        }
      }

      setErrores(nuevosErrores)
      return
    }

    setErrores({})
    consultar(resultado.data.cotizacion)
  }

  return (
    <>
      <h2>Nueva consulta</h2>

      <ControlesConsulta
        busqueda={busqueda}
        cotizacion={cotizacion}
        errores={errores}
        cargando={estado === 'carga'}
        onCambiarBusqueda={setBusqueda}
        onCambiarCotizacion={setCotizacion}
        onConsultar={enviarConsulta}
      />

      <MensajeEstado
        estado={estado}
        onReintentar={() => consultar(cotizacionConsultada)}
      />

      <section aria-labelledby="titulo-resultados">
        <h2 id="titulo-resultados">Resultados</h2>

        <p className="contador">
          {monedasVisibles.length} de {MONEDAS.length} criptomonedas
          {cantidadFavoritos > 0 && ` · ${cantidadFavoritos} en favoritos`}
        </p>

        {monedasVisibles.length > 0 ? (
          <ListaPrecios
            monedas={monedasVisibles}
            precios={precios}
            cotizacion={cotizacionConsultada}
          />
        ) : (
          <p className="sin-coincidencias">
            Ninguna criptomoneda coincide con «{busqueda.trim()}».
          </p>
        )}
      </section>
    </>
  )
}

export default PaginaConsulta
