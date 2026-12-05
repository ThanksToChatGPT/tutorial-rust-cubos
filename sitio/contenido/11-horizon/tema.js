export default {
  titulo: "Rust en un juego de verdad",

  teoria: [
    {
      titulo: "Horizon: un juego de cubos real, reescrito en Rust",
      texto: `
        <p><b>Horizon</b> (playhorizon.dev) es el cliente de Minecraft: Java Edition 26.3 y su lógica de juego reescritos en Rust, un subsistema a la vez. Cada parte se compara contra el juego original con pruebas automáticas. Es código abierto y lo han construido más de 400 personas.</p>
        <p>En sus propias mediciones, en un portátil ThinkPad T470, Horizon da en promedio 209 cuadros por segundo contra 126 del original, usa 0,8 GB de memoria contra 2,0 GB y tiene la mitad de tirones por minuto. No gana en todo: cargar terreno nuevo le toma 59,7 s contra 46,9 s.</p>`,
    },
    {
      titulo: "¿Por qué Rust sirve para algo así?",
      texto: `
        <p>Horizon no explica en su página por qué eligió Rust. Esta es nuestra lectura, con lo que vimos en el tutorial:</p>
        <ul>
          <li>No hay recolector de basura, así que no hay pausas para limpiar memoria en medio del juego. Los tirones de un juego en Java suelen venir de ahí.</li>
          <li>La memoria se libera sola al salir del alcance (ownership), sin <code>free</code> a mano y sin los errores de memoria de C++.</li>
          <li>Un juego así hace muchas cosas a la vez: generar chunks, red, física, dibujo. Rust revisa al compilar que esos hilos no se pisen los datos (concurrencia sin miedo).</li>
          <li>Los enums con <code>match</code> obligan a cubrir todos los casos: un bloque nuevo no se queda sin manejar.</li>
        </ul>`,
    },
  ],
};
