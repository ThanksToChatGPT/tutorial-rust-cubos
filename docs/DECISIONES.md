# Decisiones de diseño

Cada decisión en pocas líneas, con el motivo.

## El preludio va después del código del estudiante

La página pega `sitio/rust/preludio.rs` al final del programa del estudiante, no al principio. En Rust el orden de las funciones y los tipos no importa, así que todo funciona igual, y los errores del compilador marcan las mismas líneas que se ven en el editor. No hace falta corregir números de línea. Si al estudiante le falta una llave de cierre, el error puede caer dentro del preludio; es raro y lo aceptamos.

## Nombres que el preludio ocupa

El preludio define `Bloque`, `poner_bloque`, `quitar_bloque`, `bloque_en`, `mover_personaje`, `MUNDO_INICIAL` y el módulo `preludio`. El estudiante no puede usar esos nombres. Todo lo interno (el `HashMap`, el `Mutex`) vive dentro de `mod preludio`, con sus propios `use`, para no chocar con los `use` del estudiante. Las funciones públicas llevan `#[allow(dead_code)]` para que no salgan avisos por las que no se usan.

## Cómo habla el preludio con la página

Cada acción se imprime en la salida estándar como una línea que empieza con `@@`, por ejemplo `@@ poner 3 0 0 Piedra 2`. El último número es el hilo. La página separa esas líneas del resto de lo que imprime el programa. Es lo más simple que funciona igual con el Playground y con el servidor propio, porque los dos solo devuelven texto.

## El mundo dentro del preludio

El preludio guarda el mundo en un `HashMap` detrás de un `Mutex` (con `OnceLock`). Así `bloque_en` puede responder qué hay en una posición y varios hilos pueden poner bloques a la vez. La línea `@@` se imprime con el `Mutex` tomado, de modo que el orden de las líneas es el orden real en que cambió el mundo.

## Qué hilo puso cada bloque

Se toma el número de `std::thread::current().id()` (que se imprime como `ThreadId(3)`) y se le resta 1. El hilo principal queda como 0 y los hilos creados con `spawn` quedan 1, 2, 3... en el orden en que se crearon. Rust no tiene una forma estable de sacar ese número sin pasar por el texto.

## Tope de acciones

Después de 20.000 acciones el preludio imprime `@@ limite 20000` y termina el programa con `process::exit(0)`. Así un ciclo infinito que pone bloques no llena la página. Un ciclo infinito que no pone bloques lo corta el límite de tiempo del backend.

## Mundo inicial de cada reto

Algunos retos empiezan con bloques ya puestos (por ejemplo, para usar `bloque_en`). El reto los declara en `mundoInicial` y la página agrega al final del programa una constante `MUNDO_INICIAL` con esa lista. El preludio la carga la primera vez que se usa el mundo.

## El estudiante escribe `fn main()`

El código del estudiante es un programa de Rust completo, con su `fn main()`. Así puede escribir structs, enums, funciones e hilos donde quiera, y lo que ve es Rust de verdad, igual que en `cargo run`.

## Contenido en archivos aparte

Cada tema es una carpeta en `sitio/contenido/` con un `tema.js` (textos, pistas, verificador) y dos archivos `.rs` por reto (`nombre.inicial.rs` y `nombre.solucion.rs`). El código Rust queda en archivos `.rs` normales, fáciles de editar y de probar. El orden de los temas está en `contenido/indice.js`.

## Verificadores en JavaScript

El verificador de cada reto es una función que recibe el mundo final y devuelve `null` si está bien o un texto con lo que falta. Revisa el resultado, no el código, así el estudiante puede resolver el reto como quiera. Las ayudas comunes (`exactamente`, `caja`) están en `js/verificar.js`.

## La misma lógica en la página y en las pruebas

`mundo.js`, `ejecutar.js`, `contenido.js` y `verificar.js` no tocan el DOM, así que la prueba `pruebas/probar_retos.mjs` los usa tal cual desde Node. Lo que se prueba es lo mismo que corre en la página.

## Librerías guardadas en el sitio

three.js 0.187 (`three.module.js`, `three.core.js` y `OrbitControls.js`) y CodeMirror 5.65 están copiados en `sitio/lib/`, bajados del registro de npm. Elegimos CodeMirror 5 y no el 6 porque el 5 son unos pocos archivos que se cargan con `<script>` sin compilar nada; el 6 necesita empaquetar una docena de módulos.

## Se abre con un servidor estático

Los módulos de JavaScript y las texturas de WebGL no cargan desde `file://` en Chrome, así que el sitio se abre con un servidor estático cualquiera (`python -m http.server`). En GitHub Pages funciona sin cambios.

## Una sola escena 3D para todos los retos

Hay un solo `WebGLRenderer`. Cuando se muestra un reto, su lienzo se mueve al panel de ese reto y se carga el último mundo que se corrió ahí. Los navegadores limitan cuántos contextos WebGL puede haber, y así no hay que crear uno por reto.

## Un InstancedMesh por tipo de bloque, rearmado cuando cambia

Cada tipo de bloque es un `InstancedMesh`. Cuando el mundo cambia, se vuelven a escribir todas sus matrices. Es más simple que llevar la cuenta de qué instancia es cada bloque, y con 20.000 bloques sigue siendo rápido. Si un tipo ya no cabe, se crea otro mesh con el doble de capacidad.

## Animación con una cola de acciones

El programa corre completo en el servidor y la página recibe la lista de acciones. La escena las aplica de a poco según la velocidad (de 5 a 2.000 bloques por segundo) y el botón "Saltar animación" aplica las que faltan. El veredicto se muestra al terminar la animación.

## Texturas y personaje con nombres fijos

Cada tipo de bloque usa `texturas/<nombre>.png` (en minúscula). Pasto y Madera tienen caras distintas: `pasto_arriba`, `pasto_lado`, `madera_arriba`, `madera_lado`; la tabla está en `escena.js` (`CARAS`). El personaje usa `personaje/cara.png`, `cabeza.png`, `torso.png`, `brazo.png` y `pierna.png`, una imagen por parte del cuerpo, más fácil de reemplazar que un atlas.

## Servidor propio escrito en Rust

El servidor (`servidor/src/main.rs`) está hecho en Rust con `tiny_http` y `serde_json`, unas 150 líneas. Recibe el mismo JSON que el Playground y responde con los mismos campos (`success`, `exitDetail`, `stdout`, `stderr`), así la página no distingue entre los dos. Compila con `rustc` directo, sin Cargo, porque es más rápido para un solo archivo. El archivo se llama `src/main.rs` para que los errores digan lo mismo que en el Playground.

## Aislamiento con dos contenedores

Para que el código de los estudiantes no tenga internet, el contenedor que compila y ejecuta (`ejecutor`) vive en una red interna de Docker sin salida. Un nginx (`entrada`) está en esa red y en la normal, y solo reenvía el puerto 8080. Un contenedor sin red no puede publicar puertos, por eso hacen falta los dos. Además el ejecutor corre como usuario sin privilegios, con el disco de solo lectura (salvo `/tmp`), sin capacidades, con 1 GB de memoria y 256 procesos como máximo.

## Límites por programa

Cada programa corre con `timeout 5` y `prlimit --as` de 512 MB. La salida se lee hasta 1 MB; si el programa sigue escribiendo, se cierra el pipe y el programa termina. Compilar tiene 20 s.

## No se precompila el preludio

Con `rustc` directo, compilar y correr un reto con el preludio tarda unos 0,5 s en el servidor propio (en el Playground unos 2 s). No vale la pena la complejidad de compilar el preludio aparte como librería.

## Retos en vivo y de práctica

Marcamos 4 retos en vivo (2.1, 4.1, 5.1 y 10.1): uno básico, el `match` exhaustivo, ownership y concurrencia, que son lo que más distingue a Rust. Los demás quedan para practicar después de la clase. Un tema puede tener varios retos (el 2 tiene cuatro y el 10 tres).

## El personaje camina antes de seguir

Cuando la cola de acciones llega a un `mover_personaje`, la escena se detiene hasta que el personaje llega (camina a 6 bloques por segundo). Si no, con la velocidad normal de la animación todos los movimientos pasarían en un instante. "Saltar animación" no espera.

## Diapositiva de Horizon con datos de su página

Lo que dice sobre Horizon sale de playhorizon.dev (diciembre de 2026). Su página no explica por qué eligieron Rust ni cómo usan hilos, así que la diapositiva "¿Por qué Rust sirve para algo así?" lo dice y presenta las razones como nuestra lectura, conectadas con los temas del tutorial.

## Rediseño visual

Después de la primera versión, el grupo pidió que se viera menos genérico. Cambios:

- Se quitó el subtítulo "Tema N" que se repetía en cada diapositiva; ahora el tema actual se ve una sola vez en la barra de arriba, junto con una barra de avance.
- Sin símbolos de texto (✓, ✗, ☰, ■, ·, flechas). El estado "Resuelto" y "En vivo" son pastillas con color, las flechas de la barra son íconos SVG y los cuadros de la leyenda son cajas de CSS.
- Paleta más sobria: fondo casi negro, paneles un poco más claros y el naranja solo para lo importante (botón Ejecutar, número de tema y reto, tarjeta de concurrencia).
- La letra crece con el ancho de la pantalla (`clamp` con `vw`), así se ve igual de proporcionada en 1366 y en 1920 píxeles. Las diapositivas con muchas tarjetas bajan un poco la letra para caber.
- Seguimos con las fuentes del sistema, sin descargar fuentes.

## Introducción antes de los temas

Antes del tema 1 hay dos bloques nuevos: "Introducción" (línea de tiempo de C, C++ y Rust; por qué Rust; dónde se usa; cómo es el lenguaje, con la concurrencia destacada) e "Instalar y empezar" (comandos de rust-lang.org/tools/install por sistema operativo, rustup y Cargo, y el editor). La diapositiva de instalación marca la tarjeta del sistema operativo de quien la mira, igual que hace la página oficial. Los datos salen de rust-lang.org, del Rust Book, de la encuesta de Stack Overflow 2025 y de los blogs de Google, Microsoft y Chromium sobre errores de memoria.

## Sin modo proyectar

El tutorial se va a ver casi siempre en un proyector, así que el tamaño grande de letra quedó como el único. Se quitaron el botón "Proyectar" y la tecla P.

## Publicación en GitHub Pages

El repositorio tiene un flujo de GitHub Actions (`.github/workflows/pages.yml`) que publica la carpeta `sitio/` cada vez que se sube algo a `main`. En la página publicada el código se compila en el Rust Playground oficial, que es la opción por defecto. La página ya no tiene selector: siempre usa el Playground. Para una emergencia se cambia `BACKEND_EN_USO` en `sitio/js/ejecutar.js` a `"azure"`, el mismo servidor de `servidor/` montado en una máquina de Azure.

