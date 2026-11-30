# Pulso Abierto

Aplicación web que consulta los precios de Bitcoin, Ethereum y Solana contra la
API pública de CoinGecko y los muestra en dólares, euros o pesos argentinos.
Permite filtrar el listado, abrir el detalle de cada criptomoneda con sus tres
cotizaciones y marcar favoritos que sobreviven a la recarga del navegador.

Es la cuarta y última iteración del proyecto: empezó con HTML, CSS y TypeScript
sobre el DOM, se reconstruyó con React y React Router, después los favoritos
pasaron a un store global con persistencia y el acceso a la API quedó
concentrado en una capa de servicios con pruebas automatizadas. En esta etapa
no se agregaron funcionalidades: se preparó la versión productiva y se publicó.

Trabajo práctico de la materia Programación Web — Actividad 4.
Franco Tomás Olmedo.

**Aplicación publicada:** <https://pulso-abierto-xi.vercel.app>

## Tecnologías principales

| Herramienta              | Para qué se usa                                                 |
| ------------------------ | --------------------------------------------------------------- |
| React 19                 | Construcción de la interfaz por componentes.                    |
| TypeScript               | Tipado estático de todo el código fuente.                       |
| Vite                     | Servidor de desarrollo y empaquetado de producción.             |
| React Router             | Navegación entre el listado y las páginas de detalle.           |
| Zustand                  | Estado global de favoritos, con persistencia en `localStorage`. |
| Zod                      | Validación del formulario de consulta.                          |
| Vitest + Testing Library | Pruebas automatizadas de componentes y servicios.               |
| ESLint y Prettier        | Análisis estático y formato uniforme.                           |
| Vercel                   | Publicación de la versión productiva.                           |

## Instalación

Hace falta Node.js 20 o superior.

```bash
git clone https://github.com/FrancoTomasOlmedo/pulso-abierto.git
cd pulso-abierto
npm install
```

## Comandos

```bash
npm run dev       # servidor de desarrollo en http://localhost:5173
npm test          # ejecuta las pruebas automatizadas una vez
npm run build     # verifica los tipos y genera la versión productiva en dist/
npm run preview   # sirve dist/ para comprobar el build antes de publicar
```

Hay tres comandos más de apoyo:

| Comando              | Para qué sirve                                                |
| -------------------- | ------------------------------------------------------------- |
| `npm run test:watch` | Deja las pruebas corriendo y vuelve a ejecutarlas al guardar. |
| `npm run typecheck`  | Corre el análisis de tipos sin generar archivos.              |
| `npm run lint`       | Pasa ESLint por todo el proyecto.                             |

## Variables de entorno

| Variable       | Finalidad                                                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_API_URL` | Dirección base de la API de CoinGecko. Tenerla afuera del código permite apuntar a otro ambiente sin tocar la capa de servicios. |

El repositorio incluye `.env.example` como plantilla. Para trabajar en local
alcanza con copiarlo:

```bash
cp .env.example .env
```

El archivo `.env` no se versiona. Si faltara, la capa de servicios usa un valor
por defecto equivalente y la aplicación funciona igual. En Vercel la variable
se carga en la configuración del proyecto. Vale aclarar que todo lo que empieza
con `VITE_` viaja dentro del bundle y queda a la vista en el navegador: sirve
para cambiar de ambiente, no para guardar secretos.

## Rutas

| Ruta                 | Qué muestra                                             |
| -------------------- | ------------------------------------------------------- |
| `/`                  | Consulta y listado de resultados.                       |
| `/criptomonedas/:id` | Detalle de una criptomoneda, con sus tres cotizaciones. |
| cualquier otra       | Página de dirección inexistente.                        |

Como la aplicación resuelve las rutas en el navegador, `vercel.json` redirige
todas las direcciones a `index.html`. Sin eso, entrar directamente a
`/criptomonedas/bitcoin` o recargar esa página daría un 404 del servidor.

## Organización del código

```
src/
├── App.tsx                 estructura general y tabla de rutas
├── main.tsx                punto de entrada, monta React y el router
├── tipos.ts                contrato externo de la API y modelo interno
├── formato.ts              formateo de importes según la moneda
├── index.css               estilos de toda la aplicación
├── vite-env.d.ts           tipos de las variables de entorno
├── datos/monedas.ts        catálogo de criptomonedas disponibles
├── datos/cotizaciones.ts   catálogo de monedas de cotización
├── esquemas/consulta.ts    esquema de validación con Zod
├── store/favoritos.ts      estado global de favoritos, con persistencia
├── servicios/coingecko.ts  único punto de acceso a la API
├── hooks/usePrecios.ts     coordina la consulta externa y sus estados
├── componentes/            piezas de interfaz reutilizables
├── paginas/                una por cada ruta
└── pruebas/                preparación común de las pruebas
```

## Estado global y persistencia

Los favoritos viven en un store de Zustand (`src/store/favoritos.ts`), porque se
consultan y se modifican desde el listado y desde la página de detalle, que son
rutas distintas. El store expone una acción `alternarFavorito` que actualiza de
forma inmutable, y selectores para que cada componente se suscriba únicamente a
lo que necesita. La cantidad de favoritos no se guarda: se deriva de la
colección.

El middleware `persist` conserva la selección en `localStorage` bajo la clave
`pulso-abierto:favoritos`. Solo se persisten los favoritos; los estados de carga
y los mensajes de error quedan afuera a propósito. Lo que vuelve del
almacenamiento se valida antes de incorporarse, porque puede faltar o haber sido
editado a mano.

## Pruebas

Vitest con jsdom, React Testing Library y user-event. Los archivos se llaman
`*.prueba.ts` o `*.prueba.tsx` y viven junto al código que verifican.

```bash
npm test
```

Son once casos: favoritos, el recorrido completo de la consulta (carga,
resultado, ausencia de datos y error con reintento), el contrato de la función
de servicio y una prueba de regresión del foco al reintentar. Ninguna prueba
consulta CoinGecko de verdad.

## Mejora de mantenibilidad

**El problema.** La lista de monedas de cotización estaba escrita cuatro veces,
en tres archivos distintos. `tipos.ts` declaraba a mano la unión
`'usd' | 'eur' | 'ars'`; `esquemas/consulta.ts` repetía esos mismos códigos en
la tupla `MONEDAS_COTIZACION` y volvía a nombrarlos en la tabla de etiquetas
visibles; y `formato.ts` tenía su propia tabla con los códigos ISO. Sumar una
moneda obligaba a recordar los cuatro lugares. De paso, el módulo del esquema
de validación cargaba con una responsabilidad que no le correspondía: era, a la
vez, las reglas de Zod y el catálogo de textos de la interfaz.

**El cambio.** Se creó `src/datos/cotizaciones.ts` como fuente única. Ahí viven
la tupla, el tipo —ahora derivado de ella con
`(typeof MONEDAS_COTIZACION)[number]`, no escrito aparte— y una sola tabla con
el código ISO y la etiqueta de cada moneda. `tipos.ts` reexporta el tipo para
no cambiar de dónde pide sus tipos el resto del código, `formato.ts` y los dos
componentes que mostraban etiquetas leen del catálogo, y `esquemas/consulta.ts`
quedó solo con la validación. Agregar una moneda es tocar un archivo, y como la
tabla está tipada con `Record<MonedaCotizacion, …>`, si se olvida completar sus
datos la compilación falla en vez de pasar desapercibido.

**Cómo comprobé que no hubo regresiones.** `npm test` siguió en once casos en
verde; dos de ellos cubren justo lo tocado, porque la prueba del recorrido de
consulta renderiza el formulario con sus etiquetas y verifica el importe
formateado (`US$ 59.000,00`), que sale de la tabla de códigos ISO. `npm run
lint` quedó sin advertencias y `npm run build` compiló. El typecheck del build
atajó un error real en el camino: el primer intento reexportaba el tipo con
`export type { … } from`, que no deja el nombre disponible dentro del propio
archivo, y `tipos.ts` lo necesitaba más abajo. Después revisé la aplicación en
el navegador: el selector sigue ofreciendo las tres monedas con sus textos y el
detalle muestra las tres cotizaciones con el mismo formato de antes.

## Verificación final

- **Pruebas ejecutadas:** `npm test`, once casos en tres archivos, todos en verde.
- **Build generado correctamente:** `npm run build` compila sin errores; antes pasó
  `npm run lint` sin advertencias.
- **Preview comprobado:** `npm run preview` en `http://localhost:4173`. Se consultaron
  precios, se navegó al detalle, se recargó una ruta de detalle directa y los favoritos
  se conservaron. Consola sin mensajes.
- **Despliegue realizado:** <https://pulso-abierto-xi.vercel.app>, desde la rama `main`
  del repositorio. Sobre la versión publicada se comprobaron la carga inicial, la
  consulta a la API —una sola solicitud a `api.coingecko.com/api/v3/simple/price`—, la
  navegación al detalle, la recarga directa de `/criptomonedas/ethereum`, los favoritos
  después de recargar, el formulario con un caso inválido y uno válido, y el listado a
  390, 600 y 900 píxeles de ancho (una, dos y tres columnas, sin desbordes). La consola
  del sitio publicado no registró mensajes.
- **Fecha de verificación:** 30 de noviembre de 2026.
