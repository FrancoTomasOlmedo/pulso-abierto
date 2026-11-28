import { z } from 'zod'
import { MONEDAS_COTIZACION } from '../datos/cotizaciones'

export const esquemaConsulta = z.object({
  busqueda: z
    .string()
    .trim()
    .refine((valor) => valor.length === 0 || valor.length >= 2, {
      message:
        'Escribí al menos dos letras, o dejá el campo vacío para ver todas.',
    }),
  cotizacion: z.enum(MONEDAS_COTIZACION, {
    message: 'Elegí una de las monedas de cotización disponibles.',
  }),
})

export type DatosConsulta = z.infer<typeof esquemaConsulta>

export type ErroresConsulta = Partial<Record<keyof DatosConsulta, string>>
