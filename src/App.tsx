import { Link, Route, Routes } from 'react-router-dom'
import PaginaConsulta from './paginas/PaginaConsulta'
import PaginaDetalle from './paginas/PaginaDetalle'
import PaginaNoEncontrada from './paginas/PaginaNoEncontrada'

function App() {
  return (
    <>
      <header>
        <h1>
          <Link to="/">Pulso Abierto</Link>
        </h1>
        <p>
          Consulta el precio actual de Bitcoin, Ethereum y Solana en distintas
          monedas.
        </p>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<PaginaConsulta />} />
          <Route path="/criptomonedas/:id" element={<PaginaDetalle />} />
          <Route path="*" element={<PaginaNoEncontrada />} />
        </Routes>
      </main>

      <footer>
        <p>
          Datos provistos por <a href="https://www.coingecko.com">CoinGecko</a>.
        </p>
      </footer>
    </>
  )
}

export default App
