import { useEffect, useRef } from 'react'
import type { EstadoConsulta } from '../tipos'

const MENSAJES: Record<EstadoConsulta, string> = {
  inicial: 'Todavía no realizaste una consulta.',
  carga: 'Consultando precios...',
  resultado: 'Precios actualizados.',
  vacio: 'La consulta no devolvió precios para mostrar.',
  error:
    'No pudimos obtener los precios. Revisá tu conexión e intentá de nuevo.',
}

type MensajeEstadoProps = {
  estado: EstadoConsulta
  onReintentar: () => void
}

function MensajeEstado({ estado, onReintentar }: MensajeEstadoProps) {
  const mensajeRef = useRef<HTMLParagraphElement>(null)
  const veniaDeError = useRef(false)

  /**
   * El boton de reintentar desaparece apenas la consulta arranca de nuevo. Si
   * el foco estaba ahi, se cae al body y quien navega con teclado pierde su
   * lugar en la pagina. Al salir del error se lleva el foco al mensaje, que es
   * justamente lo que explica que paso.
   */
  useEffect(() => {
    if (veniaDeError.current && estado !== 'error') {
      mensajeRef.current?.focus()
    }

    veniaDeError.current = estado === 'error'
  }, [estado])

  return (
    <div className="bloque-estado">
      <p
        id="estado"
        ref={mensajeRef}
        // Recibe el foco por codigo, pero no se suma al recorrido del tabulador.
        tabIndex={-1}
        className={`estado-${estado}`}
        role="status"
        aria-live="polite"
      >
        {MENSAJES[estado]}
      </p>

      {estado === 'error' && (
        <button
          type="button"
          className="boton-reintentar"
          onClick={onReintentar}
        >
          Reintentar
        </button>
      )}
    </div>
  )
}

export default MensajeEstado
