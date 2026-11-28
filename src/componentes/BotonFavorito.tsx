import {
  seleccionarAlternarFavorito,
  seleccionarEsFavorito,
  useFavoritos,
} from '../store/favoritos'

type BotonFavoritoProps = {
  id: string
  nombre: string
}

/**
 * Lee el store directamente, sin recibir el dato por propiedades. Se usa tanto
 * en la tarjeta del listado como en la pagina de detalle, asi las dos vistas
 * comparten la misma fuente de verdad.
 */
function BotonFavorito({ id, nombre }: BotonFavoritoProps) {
  const esFavorito = useFavoritos(seleccionarEsFavorito(id))
  const alternarFavorito = useFavoritos(seleccionarAlternarFavorito)

  return (
    <button
      type="button"
      className="boton-favorito"
      aria-pressed={esFavorito}
      onClick={() => alternarFavorito(id)}
    >
      {esFavorito ? '★ En favoritos' : '☆ Agregar a favoritos'}
      <span className="visualmente-oculto"> {nombre}</span>
    </button>
  )
}

export default BotonFavorito
