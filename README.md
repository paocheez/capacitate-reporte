# Prueba técnica Front-End (Angular)

Aplicación en Angular 20 que consume el endpoint `TestReport` de Capacítate para el Empleo y muestra el reporte de cursos de una persona, con validación de datos, filtros, búsqueda, y estados de carga y error.

**Sitio en vivo:** https://capacitate-reporte-vercel.vercel.app

---

## Contenido

1. [Qué hace](#qué-hace)
2. [Requisitos y pasos de ejecución](#requisitos-y-pasos-de-ejecución)
3. [Cómo se realizó el proyecto](#cómo-se-realizó-el-proyecto)
4. [Estructura del proyecto](#estructura-del-proyecto)
5. [Decisiones técnicas](#decisiones-técnicas)
6. [Interpretación de los datos y reglas de validación](#interpretación-de-los-datos-y-reglas-de-validación)
7. [CORS, proxy y despliegue](#cors-proxy-y-despliegue)
8. [Accesibilidad](#accesibilidad)
9. [Inconsistencias vistas en los datos](#inconsistencias-vistas-en-los-datos)
10. [Áreas de mejora](#áreas-de-mejora)

---

## Qué hace

- Consume `GET /old/api/inscriptions/TestReport` y muestra la persona (nombre y correo) con sus 66 cursos.
- Cada curso se presenta como una tarjeta con nombre, sector (con el color que envía la API), estado de avance, barra de progreso, calificación y observaciones de validación.
- **Estados de la pantalla:** cargando, error (con botón "Reintentar") y datos listos.
- **Filtro por avance:** Todos, Sin iniciar, En progreso, Finalizado, con contadores.
- **Buscador** por nombre de curso o de sector, sin distinguir mayúsculas ni acentos.
- **Validación** de cada inscripción: los registros con observaciones se muestran siempre, marcados con una etiqueta; nunca se ocultan en silencio.
- Estado vacío ("No hay elementos para mostrar") cuando ningún curso coincide.
- Apariencia cercana a la pantalla "Mis avances" de la plataforma (colores y tipografía tomados de ella). No se usan sus logotipos ni recursos de marca.

## Requisitos y pasos de ejecución

**Requisitos**

- Node.js 20.19 o superior (se desarrolló con Node 26) y npm.
- Angular CLI 20: no hace falta instalarlo de forma global, el proyecto lo incluye como dependencia.

**Instalación y ejecución**

```bash
git clone https://github.com/paocheez/capacitate-reporte.git
cd capacitate-reporte
npm install
npm start
```

Después abre http://localhost:4200.

> **Usa `npm start` y no `ng serve` a secas.** El script incluye el proxy de desarrollo que evita el bloqueo por CORS (ver [CORS, proxy y despliegue](#cors-proxy-y-despliegue)).

**Pruebas**

```bash
npm test -- --watch=false
```

Son 19 pruebas unitarias (Jasmine y Karma): el servicio HTTP, el validador, la clasificación del avance y la creación de la aplicación.

**Compilación de producción**

```bash
npm run build
```

El resultado queda en `dist/capacitate-reporte/browser`.

## Cómo se realizó el proyecto

Se avanzó por etapas pequeñas, con un commit por cada bloque de trabajo cerrado (mensajes en formato Conventional Commits: `feat`, `fix`, `style`, `docs`, etc.).

- Antes de escribir código se definió la estructura del proyecto (ver [Estructura del proyecto](#estructura-del-proyecto)): modelos, servicio, validador y componentes, cada pieza con una sola responsabilidad.

Las etapas fueron estas:

1. **Exploración de los datos**
   - Se inspeccionó la respuesta del endpoint: una persona con 66 inscripciones. Se vio que es el reporte de cursos de una persona, no un catálogo de productos.
   - De ahí salió la equivalencia producto → curso, categoría → sector y precio → avance.
   - Se anotaron las irregularidades de los datos (ver [Inconsistencias vistas en los datos](#inconsistencias-vistas-en-los-datos)).
2. **Referencia visual**
   - Se revisó la pantalla "Mis avances" de la plataforma para acercar el diseño a su estilo.
   - Se tomaron de ella los colores y la tipografía (Roboto), sin usar logotipos ni recursos de marca.
   - Alcance: solo la parte de "Tus cursos", porque el endpoint no trae datos para certificados, rutas ni diplomados.
3. **Proyecto base**
   - Se creó la app con Angular CLI 20 (SCSS, sin SSR) y el repositorio en GitHub desde el inicio.
   - Se trabajó con commits pequeños en formato Conventional Commits (`feat`, `fix`, `style`, `docs`, etc.), uno por bloque de trabajo cerrado.
4. **Datos y servicio**
   - Modelos tipados a partir de la respuesta de ejemplo, y el estado de la pantalla como unión discriminada (`loading | error | ready`).
   - Servicio con `HttpClient`, con sus pruebas (`HttpTestingController`): petición correcta, respuesta devuelta y error propagado.
   - Al probar en el navegador apareció el bloqueo por CORS; se resolvió con un proxy de desarrollo (ver [CORS, proxy y despliegue](#cors-proxy-y-despliegue)).
5. **Lógica con pruebas**
   - Validador de inscripciones: cuatro reglas independientes (nombre, avance, sector y datos completos), cada una una función simple que recibe una inscripción y devuelve si la cumple. Las etiquetas visibles están en español.
   - Clasificación del avance en tres estados (sin iniciar, en progreso, finalizado), con sus pruebas.
6. **Interfaz**
   - Un componente contenedor (estado, carga, filtros) y dos presentacionales (filtro y tarjeta). El filtro se separó del contenedor cuando este empezó a crecer.
   - Estados de carga y error con botón "Reintentar". El estado de error se probó cambiando temporalmente la URL por una inexistente.
   - Filtro por avance con contadores y buscador sin distinción de mayúsculas ni acentos.
7. **Estilos**
   - Variables de color y tarjetas con el color de cada sector.
   - Los iconos de la API son claros y transparentes, así que se colocan sobre un círculo del color del sector; si un curso no trae icono, se muestra su inicial.
   - El tiempo de estilos se acotó para no desviar el foco de la prueba.
8. **Accesibilidad**
   - Revisión de lo construido: auditoría de accesibilidad de Safari, recorrido con Tab y zoom al 200 %.
   - Correcciones aplicadas (detalle en [Accesibilidad](#accesibilidad)).
9. **Despliegue**
   - Compilación de producción y publicación en Vercel con una reescritura de la API en `vercel.json`.
   - Se verificó en una ventana de incógnito: carga con los 66 cursos y la petición `TestReport` sale desde el dominio de Vercel con respuesta 200.
10. **Revisión final:** ajuste de las reglas de validación y redacción de este README.

> **Nota sobre el uso de IA:** durante el desarrollo usé Claude (Anthropic), con el modelo Claude Sonnet 5.5, como apoyo para explicar conceptos, proponer código paso a paso, revisar y llevar la documentación de lo que se iba realizando.

## Estructura del proyecto

```
src/app/
├── components/
│   ├── course-list/       # Contenedor: estado, carga, filtro y búsqueda
│   ├── progress-filter/   # Presentacional: botones de filtro con contadores
│   └── course-card/       # Presentacional: tarjeta de un curso
├── config/
│   └── api.config.ts      # URL del endpoint (un solo lugar)
├── models/                # Interfaces tipadas (reporte, curso, estado de vista)
├── services/
│   └── report.service.ts  # Solo trae y tipa los datos
├── utils/
│   ├── progress-status.ts # Clasifica el avance (sin iniciar / en progreso / finalizado)
│   └── text.ts            # Normaliza texto para la búsqueda
└── validators/
    └── inscription.validator.ts  # Reglas de validación (función pura)
proxy.conf.json            # Proxy de desarrollo
vercel.json                # Reescritura equivalente en producción
```

El código y los comentarios están en inglés; los textos visibles para la persona usuaria y este README, en español.

## Decisiones técnicas

- **Angular 20** con componentes standalone, `signal` / `computed` / `input` / `output`, control de flujo `@if` / `@for` / `@switch` e `inject()`. Sin SSR.
- **Cuatro piezas con una sola responsabilidad cada una:** modelos, servicio, validador y componentes.
  - El servicio solo trae y tipa los datos.
  - La validación es una función pura que se aplica después.
- **Estado de la pantalla como unión discriminada** (`loading | error | ready`): evita combinaciones imposibles, como estar cargando y tener error a la vez.
- **`HttpClient` con suscripción explícita** (`next` y `error`), que se corresponde uno a uno con los tres estados. Se descartaron `async` pipe, `toSignal` y `rxResource` para mantener el flujo fácil de leer. La suscripción se cierra con `takeUntilDestroyed`.
- **Componentes:** `course-list` es el contenedor; `progress-filter` y `course-card` son presentacionales (datos hacia abajo con inputs, eventos hacia arriba con outputs).
- **URL del endpoint en un solo archivo** (`config/api.config.ts`) como ruta relativa, para que el proxy y la reescritura de producción funcionen igual.
- **Las interfaces no validan en ejecución**, solo en compilación. Por eso existe además el validador.
- **Se dejó fuera a propósito:** NgRx, interceptores y capas extra sobre `HttpClient`; el alcance no lo justifica.
- **URL del endpoint:** el PDF indicaba una distinta; se usó `/old/api/inscriptions/TestReport`, confirmada por correo.

## Interpretación de los datos y reglas de validación

El endpoint devuelve el **reporte de cursos de una persona** (66 inscripciones), no un catálogo de productos. Se usó esta equivalencia:

| En la prueba | En los datos |
|---|---|
| Producto | Curso (`course.name`) |
| Categoría | Sector (`course.sector`) |
| Precio | `advance` (avance, de 0 a 100) |

### ⚠️ Interpretación importante: la regla "precio mayor a 0"

El endpoint **no trae precio**. Para no omitir esa regla del enunciado, se aplicó sobre `advance`: **avance > 0**. Es una **interpretación mía**.

Esta regla **no oculta registros**: solo agrega la etiqueta **"No empezado"**. En la plataforma un curso con avance 0 es completamente normal, así que se trata como una observación y no como un error grave.

### Reglas y etiquetas

Cada inscripción pasa por cuatro reglas. La etiqueta aparece **solo cuando la regla no se cumple**; un curso puede tener varias, o ninguna.

| Qué se revisa | Cuándo aparece la etiqueta | Etiqueta |
|---|---|---|
| Nombre del curso | El curso no tiene nombre | Sin nombre |
| Avance mayor a 0 (interpretación de "precio") | El avance es un número y es 0 | No empezado |
| Sector asignado | El curso no tiene sector | Sin sector asignado |
| Datos completos | Falta el nombre del curso, el sector o el avance (el avance debe ser un número) | Datos incompletos |

- Las etiquetas están redactadas como **estado**, no como orden, y todas se muestran con el mismo peso. No se añadieron niveles de severidad para mantener el validador simple.
- "Validación de datos completos" es ambigua en el enunciado; se interpretó como la presencia de los tres datos que el propio enunciado nombra: nombre, precio y categoría (en nuestros datos, nombre del curso, avance y sector). El `0` cuenta como avance presente.
- Esta regla distingue un dato **ausente** de un valor **cero**: un avance que no viene en la respuesta marca "Datos incompletos", y un avance en 0 marca "No empezado". Nunca las dos a la vez por el avance.
- Como "datos completos" incluye nombre y sector, un curso sin nombre o sin sector muestra también "Datos incompletos" además de "Sin nombre" o "Sin sector asignado". Es un solapamiento asumido, consecuencia de esa interpretación.
- Aparte de la validación, cada curso se clasifica por su avance (Sin iniciar con 0 %, En progreso entre 0 % y 100 %, Finalizado con 100 %). Esa clasificación se usa para el color y el filtro, y no tiene relación con las etiquetas. Por eso un curso con avance 0 muestra "Sin iniciar" y también "No empezado": es una redundancia asumida por mantener la regla del enunciado.

### Buscador y contadores

El buscador filtra por nombre de curso y de sector. Los contadores de los filtros se calculan sobre la **lista completa** y no cambian al buscar; fue una decisión consciente.

## CORS, proxy y despliegue

El endpoint responde 200, pero **no envía `Access-Control-Allow-Origin`** para otros orígenes (se comprobó desde `localhost:4200` y con `curl` usando otro origen). El navegador bloquea entonces la lectura de la respuesta, y la API no es nuestra, así que no podemos corregirlo allí.

Por eso se eligió un **proxy** (reenvío de peticiones): el navegador no le habla directamente a la API, sino a nuestro propio origen, y es el servidor el que reenvía la petición. El CORS es una restricción de los navegadores, no de las conexiones entre servidores, así que de esa forma la respuesta llega sin bloqueo. La app siempre pide una ruta relativa (`/old/api/...`) y cada entorno la reenvía a la API real:

- **Desarrollo:** `proxy.conf.json` hace el reenvío con `ng serve --proxy-config`. Ya está incluido en el script `npm start`.
- **Producción:** el proxy de Angular no existe fuera de `ng serve`, así que se usan `rewrites` en `vercel.json`, que cumplen la misma función en el sitio desplegado en Vercel.

## Accesibilidad

La interfaz se construyó pensando en la accesibilidad y se revisó después para corregir lo que faltaba. El resultado final es este:

- **Estructura semántica:** `lang="es"`, `main`, `header`, `section`, `article` y listas (`ul` / `li`). La jerarquía de encabezados es h1 "Mis avances" → h2 "Tus cursos" (oculto visualmente) → h3 con el nombre de cada curso. El nombre de la persona no es un encabezado.
- **Buscador y filtros:** el buscador tiene una etiqueta asociada, y los filtros forman un grupo (`role="group"`) con `aria-pressed` para indicar cuál está activo.
- **Cambios anunciados:** una región `aria-live` anuncia cuántos cursos se muestran al buscar o filtrar; la carga usa `role="status"` y el error `role="alert"`.
- **Listas:** se declaró `role="list"` de forma explícita en las listas sin viñetas, porque VoiceOver en Safari pierde la semántica de lista cuando se usa `list-style: none`. La lista de etiquetas de validación tiene el nombre accesible "Observaciones".
- **Progreso:** la barra usa `role="progressbar"` con su valor, y el porcentaje también se escribe en texto.
- **Color y contraste:** el estado nunca depende solo del color (los filtros llevan texto y la tarjeta muestra el porcentaje). Se ajustó el contraste de la inicial del avatar (azul petróleo sobre verde lima en lugar de blanco, una desviación intencional respecto de la plataforma) y del texto de ayuda del buscador.
- **Imágenes y foco:** los iconos decorativos llevan `alt=""` y el foco es visible.
- **Teclado:** solo se usan elementos nativos interactivos, así que se navega completo con Tab.

**Nota sobre Tab:** el contenido de las tarjetas no recibe foco porque no es interactivo. Con un lector de pantalla se recorre por encabezados y listas.

## Inconsistencias vistas en los datos

- Hay inscripciones con `certificationDate` y `advance` en 0.
- Hay inscripciones con `advance` en 100 y `scoreCourse` en 0.
- Hay cursos de prueba ("DummySS", "Dummy2.0").
- Algunos cursos no traen `imageUrl`; en esos casos la tarjeta muestra la inicial del curso sobre un círculo del color del sector.

Los modelos se infirieron de una sola respuesta de ejemplo, así que otros casos de la API podrían no estar contemplados.

## Áreas de mejora

- Agregar niveles de severidad (informativo frente a advertencia), para que "No empezado" no se vea igual que "Datos incompletos".
- Homologar las etiquetas "No empezado" y "Sin iniciar", que hoy dicen lo mismo con palabras distintas (por ejemplo, unificándolas o mostrando solo una de las dos).
- Hacer interactivas las tarjetas de los cursos finalizados, para mostrar información adicional como la fecha de inscripción, el folio del certificado y la fecha de término. No se incluyó por falta de tiempo.
- Revisar por qué hay cursos sin avance que tienen calificación.
- Mover el conteo y el filtrado a funciones puras en `utils/` con pruebas, para aligerar el código del contenedor.
- Más pruebas: de componentes (tarjeta, filtro y lista, incluidos sus estados de carga y error) y de flujo completo, es decir, desde una respuesta simulada de la API hasta las tarjetas en pantalla, con filtro y búsqueda.
- Contraste: algunos colores de sector tienen poco contraste con texto blanco, y la barra de progreso (ámbar sobre gris claro) tiene poco contraste como elemento gráfico, aunque el porcentaje siempre aparece en texto.
- Al pulsar "Reintentar", el botón desaparece y el foco se pierde; habría que devolverlo a un elemento lógico.
