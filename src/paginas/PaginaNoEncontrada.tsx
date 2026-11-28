import { Link } from 'react-router-dom'

function PaginaNoEncontrada() {
  return (
    <section className="pagina-vacia">
      <h2>No encontramos esa página</h2>
      <p>
        La dirección que escribiste no corresponde a ninguna sección de Pulso
        Abierto.
      </p>
      <Link className="enlace-volver" to="/">
        Volver a la consulta
      </Link>
    </section>
  )
}

export default PaginaNoEncontrada
