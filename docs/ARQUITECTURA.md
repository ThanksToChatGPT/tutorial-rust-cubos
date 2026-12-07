# Arquitectura

```
tutorial-rust/
  sitio/                  lo que se copia a progconcurrente/tutoriales/Rust_2026_02/
    index.html
    css/                  estilos
    js/                   código de la página
    rust/preludio.rs      funciones del mundo que se pegan al código del estudiante
    contenido/            un tema por carpeta: tema.js + .rs de cada reto
    texturas/             PNG de 16 × 16, uno por tipo de bloque
    personaje/            piel del personaje
    lib/                  three.js y CodeMirror, sin cargar nada de internet
  servidor/               backend propio en Docker, con la API del Playground
  pruebas/                prueba de todos los retos contra un backend
  herramientas/           scripts que generan las texturas
  docs/                   este archivo, DECISIONES.md y PROGRESO.md
```

## Qué pasa al presionar "Ejecutar"

1. La página toma el código del editor y le pega al final el preludio y la constante `MUNDO_INICIAL` (`ejecutar.js`, `unirConPreludio`).
2. Lo manda por `POST /execute` al Playground oficial o al servidor propio. Los dos responden `{ success, stdout, stderr }`.
3. `mundo.js` (`leerSalida`) separa las líneas `@@` (acciones sobre el mundo) del texto que imprimió el estudiante.
4. Las acciones se aplican a un `Mundo` y se animan una por una en la escena 3D.
5. El verificador del reto revisa el `Mundo` final. Si pasa, el reto queda resuelto y se guarda en `localStorage`.

## Módulos de `sitio/js/`

| Archivo | Tarea |
|---|---|
| `mundo.js` | Modelo del mundo y lectura de la salida del programa |
| `ejecutar.js` | Unir con el preludio y llamar al backend |
| `contenido.js` | Cargar los temas y los `.rs` de cada reto |
| `verificar.js` | Ayudas para escribir verificadores |
| `principal.js` | Arma las diapositivas, navegación con teclado, índice, selector de backend |
| `escena.js` | Mundo 3D: un `InstancedMesh` por tipo de bloque, animación, cámara, coordenadas |
| `personaje.js` | Personaje de cajas que camina con `mover_personaje` |
| `progreso.js` | Lo que se guarda en `localStorage` |

## Componentes de diapositiva (`sitio/js/diapositivas/`)

Cada tipo de diapositiva es un componente: una función que recibe los datos de `contenido/` y devuelve `{ elemento, activar? }`. En `contenido/*/tema.js` cada diapositiva dice su `tipo` y `index.js` elige el componente; sin `tipo` es teoría.

| Archivo | `tipo` | Qué muestra |
|---|---|---|
| `teoria.js` | `teoria` | Título, texto y, si hay, un ejemplo de código |
| `portada.js` | `portada` | Título grande, subtítulo, datos del curso e integrantes (portada y cierre) |
| `lineaTiempo.js` | `linea-tiempo` | Un carril por lenguaje con sus hitos y la lista de hitos debajo |
| `tarjetas.js` | `tarjetas` | Cuadrícula de tarjetas, con comandos copiables y una tarjeta destacada opcional |
| `fotos.js` | `fotos` | Fila de fotos o logos con año, título y texto |
| `barras.js` | `barras` | Gráfica de barras animada y tarjetas al lado |
| `cubos.js` | `cubos` | Foto con cifras y 100 cubos que cambian con botones |
| `sopa.js` | `sopa` | La regla de los préstamos con una olla de sopa animada |
| `reto.js` | (los retos) | Editor, botones, consola, pistas, veredicto y mundo 3D |
| `comun.js` | | Piezas compartidas: crear un elemento, código Rust con colores, comandos con botón de copiar |

Para agregar un tipo nuevo se escribe su archivo y se agrega una línea en `COMPONENTES` de `index.js`.

Los primeros cuatro (`mundo.js`, `ejecutar.js`, `contenido.js`, `verificar.js`) no tocan la página, por eso también los usa `pruebas/probar_retos.mjs` desde Node.

## Servidor propio

```
página --POST /execute--> nginx "entrada" (puerto 8080) --> "ejecutor" (red interna, sin internet)
                                                            rustc src/main.rs -> timeout 5 prlimit ./programa
```

`servidor/src/main.rs` atiende cada pedido en un hilo, escribe el código en `/tmp/trabajo-N/src/main.rs`, compila, ejecuta con límites, responde y borra la carpeta.
