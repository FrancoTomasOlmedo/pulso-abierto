import { useEffect, useRef, useState } from 'react'
import { obtenerPrecios } from '../servicios/coingecko'
import type { EstadoConsulta, MonedaCotizacion, Precios } from '../tipos'

export type SolicitudPrecios = {
  ids: string[]
  cotizaciones: MonedaCotizacion[]
}

type ResultadoUsePrecios = {
  estado: EstadoConsulta
  precios: Precios | null
  solicitar: (solicitud: SolicitudPrecios) => void
}

/**
 * Coordina la consulta contra la capa de servicios y la traduce a los estados
 * de la interfaz. No construye direcciones ni interpreta codigos HTTP: de eso
 * se ocupa el servicio. Los componentes que lo usan no conocen la API.
 */
export function usePrecios(
  solicitudInicial: SolicitudPrecios | null = null,
): ResultadoUsePrecios {
  const [solicitud, setSolicitud] = useState<SolicitudPrecios | null>(
    solicitudInicial,
  )
  const [estado, setEstado] = useState<EstadoConsulta>(
    solicitudInicial === null ? 'inicial' : 'carga',
  )
  const [precios, setPrecios] = useState<Precios | null>(null)

  // Identificador de la consulta vigente. Cada solicitud se lleva el suyo y,
  // al volver, solo actualiza el estado si sigue siendo la mas reciente. Asi
  // una respuesta obsoleta no pisa el resultado de una consulta posterior.
  const idVigente = useRef(0)

  useEffect(() => {
    if (solicitud === null) {
      return
    }

    idVigente.current += 1
    const idDeEstaSolicitud = idVigente.current

    obtenerPrecios(solicitud.ids, solicitud.cotizaciones)
      .then((datos) => {
        if (idDeEstaSolicitud !== idVigente.current) {
          return
        }

        // El servicio ya normalizo y descarto lo inutilizable. Una coleccion
        // vacia significa exito sin resultados, no una falla.
        if (Object.keys(datos).length === 0) {
          setPrecios(null)
          setEstado('vacio')
          return
        }

        setPrecios(datos)
        setEstado('resultado')
      })
      .catch(() => {
        if (idDeEstaSolicitud !== idVigente.current) {
          return
        }

        setPrecios(null)
        setEstado('error')
      })
  }, [solicitud])

  const solicitar = (nueva: SolicitudPrecios) => {
    setEstado('carga')
    setSolicitud(nueva)
  }

  return { estado, precios, solicitar }
}
