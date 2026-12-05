# Progreso

Última actualización: 2026-12-05.

## Estado de las etapas

| Etapa | Qué incluye | Estado |
|---|---|---|
| 1 | Estructura, documentación, preludio, backend del Playground y reto de la fila de 64 de punta a punta | Hecho |
| 2 | Página de diapositivas, editor que alterna de lado, mundo 3D, pistas | Pendiente |
| 3 | Retos 1, 2, 4, 5 y 10 completos | Pendiente |
| 4 | Servidor propio en Docker | Pendiente |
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

## Problemas abiertos

- El PDF `12_Lineamientos_Presentacion .pdf` no está en `Presentacion/`. Usamos el resumen de `Tutorial_Rust_Lineamientos.md`.
- No hay Rust instalado en el equipo; todo se prueba con el Playground. Docker está instalado pero Docker Desktop estaba apagado.

## Siguiente paso

Etapa 2: `index.html` con las diapositivas, la escena 3D con three.js, el editor CodeMirror y los botones del reto.
