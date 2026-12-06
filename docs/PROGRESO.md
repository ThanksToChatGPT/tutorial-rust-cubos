# Progreso

Última actualización: 2026-12-05.

## Estado de las etapas

| Etapa | Qué incluye | Estado |
|---|---|---|
| 1 | Estructura, documentación, preludio, backend del Playground y reto de la fila de 64 de punta a punta | Hecho |
| 2 | Página de diapositivas, editor que alterna de lado, mundo 3D, pistas | Hecho |
| 3 | Retos 1, 2, 4, 5 y 10 completos | Hecho |
| 4 | Servidor propio en Docker | Hecho |
| 5 | Resto de los retos y diapositiva de Horizon | Hecho |
| 6 | Personaje, modo para proyectar, revisión de que el código sea simple | Hecho, salvo los nombres |

## Etapa 1

Quedaron el preludio (`sitio/rust/preludio.rs`), la lógica común (`mundo.js`, `ejecutar.js`, `contenido.js`, `verificar.js`), el primer reto (`contenido/02-control`, la fila de 64) y la prueba `pruebas/probar_retos.mjs`.

Probado contra el Playground oficial:

- `node pruebas/probar_retos.mjs playground` da OK para la fila de 64 (unos 5 s por reto, porque corre la solución y el código inicial).
- Cuatro hilos que ponen bloques salen numerados 1, 2, 3 y 4.
- Un `loop` infinito que pone bloques se corta a las 20.000 acciones con `@@ limite 20000`.
- El error E0384 de un `let` sin `mut` marca la línea 3, la misma del editor.
- `bloque_en` ve los bloques de `MUNDO_INICIAL`.

## Etapa 2

Quedó la página: `index.html`, `css/estilos.css`, `js/principal.js` (diapositivas, teclado, índice, modo proyectar, selector de backend), `js/teoria.js`, `js/reto.js` (editor, botones, consola, pistas, verificador), `js/escena.js` (three.js) y `js/personaje.js`. Las texturas y la piel del personaje salen de `herramientas/generar_texturas.py`.

Probado en el navegador (1366 × 768): la portada, la teoría con código resaltado, el índice con la tecla I, y el reto de la fila resuelto desde la página contra el Playground (compila, anima los 64 bloques, marca "Resuelto" y lo guarda). Si el navegador tiene la pestaña en segundo plano, la animación se pausa y el veredicto sale cuando vuelve a verse; es normal.

## Etapa 3

Temas con teoría y retos: 1 (torre, E0384), 2 (fila, muro, piso de ajedrez), 4 (capas con lava, E0004), 5 (escalera con oro, E0382) y 10, concurrencia, con tres retos: pirámide con 4 hilos y `Arc<Mutex>` (E0373 por falta de `move`), colina con un `Vec` compartido (E0382) y torre con un canal `mpsc`.

Probado:

- `node pruebas/probar_retos.mjs playground`: los 9 retos dan OK (la solución pasa el verificador y el código inicial da el error esperado o no pasa).
- En la pirámide, tres ejecuciones dieron 64, 23 y 107 tramos seguidos del mismo hilo: el orden cambia de verdad.
- A mano en el navegador: torre (escribiendo `mut` y Ctrl + Enter), capas (primero se ve el E0004 en la consola, luego se escribe el brazo de `Lava`) y la pirámide con colores por hilo.
- Se quitaron las ligaduras de la fuente del editor: `>=` y `->` se veían como un solo símbolo.

## Etapa 4

Quedó `servidor/` con el servidor en Rust, su `Dockerfile`, `compose.yaml` (ejecutor en red interna más nginx) y `nginx.conf`. Se levanta con `docker compose up -d --build` y escucha en http://localhost:8080/execute.

Probado:

- `node pruebas/probar_retos.mjs local`: los 9 retos dan OK, cada uno en unos 0,5 s.
- Sin red: un `TcpStream::connect("1.1.1.1:80")` da "Network is unreachable".
- Un `loop {}` se corta a los 5 s; un `vec![1; 2_000_000_000]` falla por memoria; un `println!` infinito se corta en 1 MB.
- El E0384 sale con el mismo formato que en el Playground.
- Desde la página, eligiendo "Servidor propio", el reto 5.1 muestra el E0382 (CORS funciona).

## Etapa 5

Temas nuevos: 3 (tres casas con `struct Pos` e `impl`), 6 (columnas, E0502), 7 (colocar arena solo donde hay aire, con `Result` y `bloque_en`), 8 (torre, árbol y pirámide con un trait, E0046) y 9 (esfera de nieve con `filter` y una closure). Se agregó el reto 2.4, donde el personaje cruza unas lomas con un `loop` que devuelve la altura del suelo; la escena ahora espera a que el personaje termine de caminar antes de seguir con la cola. También quedaron las diapositivas de Horizon (dos), lo que quedó por fuera, recursos para seguir y el cierre.

Retos en vivo para la clase (4): 2.1 fila, 4.1 lava, 5.1 escalera y 10.1 pirámide. El resto (11) son de práctica. Hay 37 diapositivas.

Probado:

- `node pruebas/probar_retos.mjs playground` y `... local`: los 15 retos dan OK en los dos backends.
- En el navegador: la esfera (escrita con números sueltos, que antes daba E0689; se arregló poniendo constantes `i32` en los rangos), el personaje caminando y las dos diapositivas de Horizon.
- Los datos de Horizon salen de playhorizon.dev (página principal, benchmarks, FAQ y "how Horizon is built"). El sitio no dice por qué eligieron Rust ni cómo usan la concurrencia; la segunda diapositiva lo aclara y lo presenta como nuestra lectura.

## Etapa 6

- Personaje: ya estaba desde la etapa 2; ahora lo usa el reto 2.4.
- Modo para proyectar (tecla P): en 1366 × 768 la teoría se salía por arriba y el código necesitaba barra horizontal. Se cambió el centrado (con `margin: auto`, que no corta) y se ajustaron tamaños. Los controles del mundo ahora caben en dos líneas.
- El lienzo 3D se ajusta a su panel con un `ResizeObserver` sobre el panel (antes, al abrir pistas, el lienzo quedaba más alto que el panel).
- Limpieza: se quitó una ayuda de verificación sin uso (`imprimio`) y un estilo sin uso.
- Recorrido por las 37 diapositivas con la flecha derecha: sin errores en la consola del navegador. Las 3 pistas se abren en orden y el botón se desactiva al final.
- Prueba final: los 15 retos dan OK con `playground` y con `local`.

## Rediseño (después de la etapa 6)

- Componentes: cada tipo de diapositiva tiene su archivo en `sitio/js/diapositivas/` (teoría, portada, línea de tiempo, tarjetas y reto).
- Diseño nuevo: sin subtítulos repetidos ni símbolos de texto, paleta más sobria, letra que se ajusta a la pantalla.
- Introducción nueva: línea de tiempo de C, C++ y Rust, por qué Rust, dónde se usa, cómo es el lenguaje (con la concurrencia destacada), instalación por sistema operativo, rustup y Cargo, y el editor (rust-analyzer, Antigravity, Cursor, asistentes de IA). La diapositiva de instalación del tema 1 quedó solo como "Un proyecto de Cargo".
- Ahora hay 44 diapositivas.

Probado:

- En 1366 × 768 y 1920 × 1080, normal y proyectando: ninguna diapositiva de lectura se sale de la pantalla y ningún ejemplo de código necesita barra horizontal (revisado con un script en el navegador sobre las 44).
- Reto 10.1 resuelto desde la página con el servidor propio: el veredicto, las pastillas y la leyenda de colores por hilo se ven bien. Sin errores en la consola del navegador.
- `node pruebas/probar_retos.mjs local`: los 15 retos dan OK.

## Publicación

- Repositorio: https://github.com/ThanksToChatGPT/tutorial-rust-cubos (público).
- Sitio: https://thankstochatgpt.github.io/tutorial-rust-cubos/, publicado con GitHub Actions desde `sitio/`.
- Se quitó el modo proyectar: la letra grande quedó como la única.
- Probado en el sitio publicado: carga las 44 diapositivas, el reto 1.1 da el E0384 con el código inicial y queda resuelto al agregar `mut`, todo contra el Playground.

## Para presentar el lunes

- Retos en vivo: 2.1, 4.1, 5.1 y 10.1 (diapositiva 40). El índice (tecla I) los marca con "En vivo".
- Conviene llevar el servidor propio encendido como respaldo por si falla internet: `docker compose up -d` en `servidor/` y elegir "Servidor propio" arriba.
- El navegador guarda el código y el progreso de cada reto. Para empezar limpio en el computador de la presentación, borrar los datos del sitio en el navegador.

## Historia con fotos e IA (2026-12-06)

- Tres diapositivas nuevas en la introducción: "De C a Rust en cuatro momentos", "2026: con la IA, Rust es el que más crece" y "Anthropic pasó su API de Python a Rust". Ahora hay 47 y el reto 10.1 queda en la 40.
- Fotos en `sitio/fotos/` y logos en `sitio/logos/`; los créditos están en cada diapositiva.
- La letra ahora también depende del alto de la ventana, para que nada se salga sin pantalla completa.
- Dato de Stack Overflow actualizado a la encuesta de 2026.

## Problemas abiertos

- En la portada y en el cierre los integrantes están solo con el primer nombre; faltan los apellidos.
- El PDF `12_Lineamientos_Presentacion .pdf` no está en `Presentacion/`. Usamos el resumen de `Tutorial_Rust_Lineamientos.md`.
- No hay Rust instalado en el equipo; se prueba con el Playground y con el servidor propio en Docker.

## Siguiente paso

Completar los apellidos. Después, cuando el grupo lo decida, copiar `sitio/` a `progconcurrente/tutoriales/Rust_2026_02/` del repositorio del profesor (todavía no se ha tocado ese repositorio).
