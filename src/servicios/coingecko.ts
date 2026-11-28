import type {
  MonedaCotizacion,
  Precios,
  PreciosPorCotizacion,
  RespuestaCoinGecko,
} from '../tipos'

/**
 * La URL base sale de una variable de entorno para poder apuntar a otro
 * ambiente sin tocar este archivo. El valor por defecto mantiene la aplicacion
 * funcionando si el .env no esta presente.
 */
const URL_BASE =
  import.meta.env.VITE_API_URL ?? 'https://api.coingecko.com/api/v3/'

const RECURSO = 'simple/price'

/**
 * Normalizacion: traduce la estructura externa al modelo interno. Conserva
 * unicamente los identificadores pedidos cuyos valores son numeros utilizables
 * y descarta el resto, para que ningun componente tenga que interpretar el
 * formato de la API ni desconfiar de lo que recibe.
 */
function normalizarPrecios(
  crudo: RespuestaCoinGecko,
  ids: string[],
  cotizaciones: MonedaCotizacion[],
): Precios {
  const precios: Precios = {}

  for (const id of ids) {
    const valoresCrudos = crudo[id]

    if (typeof valoresCrudos !== 'object' || valoresCrudos === null) {
      continue
    }

    const registro = valoresCrudos as Record<string, unknown>
    const valores: PreciosPorCotizacion = {}

    for (const cotizacion of cotizaciones) {
      const valor = registro[cotizacion]

      if (typeof valor === 'number' && Number.isFinite(valor)) {
        valores[cotizacion] = valor
      }
    }

    if (Object.keys(valores).length > 0) {
      precios[id] = valores
    }
  }

  return precios
}

/**
 * Unica responsable del acceso a la API. Construye la solicitud, comprueba la
 * respuesta, la normaliza y devuelve datos tipados. Si la consulta termina bien
 * pero no hay datos utilizables, devuelve una coleccion vacia: la ausencia de
 * resultados no es un error tecnico.
 */
export async function obtenerPrecios(
  ids: string[],
  cotizaciones: MonedaCotizacion[],
): Promise<Precios> {
  const url = new URL(RECURSO, URL_BASE)
  url.searchParams.set('ids', ids.join(','))
  url.searchParams.set('vs_currencies', cotizaciones.join(','))

  const respuesta = await fetch(url)

  // fetch resuelve su promesa aunque el estado HTTP no sea exitoso, asi que
  // hay que comprobarlo antes de leer el cuerpo.
  if (!respuesta.ok) {
    throw new Error(`La consulta fallo con el estado ${respuesta.status}`)
  }

  const crudo: unknown = await respuesta.json()

  if (typeof crudo !== 'object' || crudo === null) {
    throw new Error('La respuesta no tiene la estructura esperada')
  }

  return normalizarPrecios(crudo as RespuestaCoinGecko, ids, cotizaciones)
}
