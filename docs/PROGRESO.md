# Progreso

Última actualización: 2026-12-05.

## Estado de las etapas

| Etapa | Qué incluye | Estado |
|---|---|---|
| 1 | Estructura, documentación, preludio, backend del Playground y reto de la fila de 64 de punta a punta | Hecho |
| 2 | Página de diapositivas, editor que alterna de lado, mundo 3D, pistas | Hecho |
| 3 | Retos 1, 2, 4, 5 y 10 completos | Hecho |
| 4 | Servidor propio en Docker | Hecho |
| 5 | Resto de los retos y diapositiva de Horizon | Pendiente |
| 6 | Personaje, modo para proyectar, revisión de que el código sea simple | Pendiente |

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

## Problemas abiertos

- El PDF `12_Lineamientos_Presentacion .pdf` no está en `Presentacion/`. Usamos el resumen de `Tutorial_Rust_Lineamientos.md`.
- No hay Rust instalado en el equipo; se prueba con el Playground y con el servidor propio en Docker.

## Siguiente paso

Etapa 5: temas 3, 6, 7, 8 y 9, la diapositiva de Horizon y el cierre.
