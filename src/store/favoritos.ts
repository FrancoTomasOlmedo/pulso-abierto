import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

/**
 * Estado global de la aplicacion: la coleccion de criptomonedas marcadas como
 * favoritas. Se consulta y se modifica desde el listado y desde el detalle, que
 * son rutas distintas sin un ancestro cercano en comun.
 */
export type EstadoFavoritos = {
  favoritos: string[]
  alternarFavorito: (id: string) => void
}

export const CLAVE_ALMACENAMIENTO = 'pulso-abierto:favoritos'

/**
 * El almacenamiento del navegador no es una fuente garantizada: el valor puede
 * faltar, estar danado o haber sido editado a mano desde las herramientas de
 * desarrollo. Definir el tipo en TypeScript no comprueba lo que se recupera en
 * tiempo de ejecucion, asi que la estructura se valida y se descarta lo que no
 * encaje.
 */
function favoritosValidos(valor: unknown): string[] {
  if (!Array.isArray(valor)) {
    return []
  }

  return valor.filter((item): item is string => typeof item === 'string')
}

export const useFavoritos = create<EstadoFavoritos>()(
  persist(
    (set) => ({
      favoritos: [],

      // La actualizacion es inmutable: filter y el spread devuelven un arreglo
      // nuevo en lugar de modificar el anterior.
      alternarFavorito: (id) =>
        set((estado) => ({
          favoritos: estado.favoritos.includes(id)
            ? estado.favoritos.filter((favorito) => favorito !== id)
            : [...estado.favoritos, id],
        })),
    }),
    {
      name: CLAVE_ALMACENAMIENTO,
      storage: createJSONStorage(() => localStorage),

      // Persistencia selectiva: solo se escribe la coleccion de favoritos. Los
      // estados de carga y los mensajes de error viven fuera del store y, aun
      // si estuvieran, no deberian sobrevivir a una recarga.
      partialize: (estado) => ({ favoritos: estado.favoritos }),

      // Rehidratacion: se parte del estado inicial y se incorpora lo guardado,
      // ya validado.
      merge: (persistido, actual) => ({
        ...actual,
        favoritos: favoritosValidos(
          (persistido as { favoritos?: unknown } | null)?.favoritos,
        ),
      }),
    },
  ),
)

/**
 * Selectores. Cada componente se suscribe unicamente al dato que necesita, asi
 * una tarjeta no se vuelve a renderizar cuando cambia el favorito de otra.
 */
export const seleccionarEsFavorito =
  (id: string) =>
  (estado: EstadoFavoritos): boolean =>
    estado.favoritos.includes(id)

// La cantidad es un dato derivado: se calcula de la coleccion y no se guarda
// como un estado aparte.
export const seleccionarCantidadFavoritos = (estado: EstadoFavoritos): number =>
  estado.favoritos.length

export const seleccionarAlternarFavorito = (
  estado: EstadoFavoritos,
): ((id: string) => void) => estado.alternarFavorito
