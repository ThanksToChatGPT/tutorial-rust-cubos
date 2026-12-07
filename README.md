# Tutorial de Rust con un mundo de cubos

Tutorial interactivo de Rust para la sesión práctica de Programación Concurrente (Lenguajes de Programación, UNAL, 2026-2). El estudiante escribe Rust de verdad y ve cómo aparecen los bloques en un mundo 3D.

## Sitio publicado

https://thankstochatgpt.github.io/tutorial-rust-cubos/

Se actualiza solo cada vez que se sube algo a `main` (flujo `.github/workflows/pages.yml`, que publica la carpeta `sitio/`). Compila en el Rust Playground oficial.

## Abrir el sitio en el computador

El sitio son archivos estáticos, pero necesita un servidor web porque el navegador no carga módulos ni texturas desde `file://`. Desde esta carpeta:

```
cd sitio
python -m http.server 8000
```

y abrir http://localhost:8000.

Por defecto el código se compila en el Rust Playground oficial, así que hace falta internet.

## Servidor propio (opcional)

Si no hay internet, o para no depender del Playground, se puede compilar en un servidor propio con Docker. Desde `servidor/`:

```
docker compose up -d --build
```

La primera vez tarda unos minutos porque baja la imagen de Rust. Queda escuchando en http://localhost:8080/execute, con la misma API del Playground. La página no deja escoger dónde compilar: para usar el servidor propio hay que cambiar `BACKEND_EN_USO` a `"local"` en `sitio/js/ejecutar.js`. Para apagarlo: `docker compose down`.

El código de los estudiantes corre sin acceso a internet, con 5 s de tiempo, 512 MB de memoria y 1 MB de salida como máximo.

## Probar los retos

Con Node 22 o más nuevo:

```
node pruebas/probar_retos.mjs playground
```

Corre la solución de cada reto, revisa que pase su verificador y que el código inicial dé el error esperado. Con `local` en vez de `playground` usa el servidor propio. Se puede filtrar por nombre: `node pruebas/probar_retos.mjs playground fila`.

## Publicar en la página del curso

La carpeta `sitio/` se copia tal cual a `progconcurrente/tutoriales/Rust_2026_02/` del repositorio https://github.com/ferestrepoca/paradigmas-de-programacion. Son solo archivos estáticos, así que GitHub Pages los sirve sin cambios. Las texturas y la piel del personaje se pueden reemplazar por otros PNG con los mismos nombres (`sitio/texturas/` y `sitio/personaje/`); para generarlas de nuevo: `python herramientas/generar_texturas.py`.

## Agregar o cambiar un reto

Cada tema es una carpeta en `sitio/contenido/` con un `tema.js` (diapositivas, enunciado, pistas y verificador) y, por cada reto, `nombre.inicial.rs` y `nombre.solucion.rs`. El orden de los temas está en `sitio/contenido/indice.js`. Cada diapositiva puede decir su `tipo` (`teoria`, `portada`, `linea-tiempo` o `tarjetas`); los componentes están en `sitio/js/diapositivas/`. Después de cambiar algo, correr `node pruebas/probar_retos.mjs playground`.

## Documentación

En `docs/` están el avance (`PROGRESO.md`), las decisiones de diseño (`DECISIONES.md`) y cómo se conectan las piezas (`ARQUITECTURA.md`).
