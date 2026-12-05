export default {
  titulo: "Inicio",

  teoria: [
    {
      titulo: "Rust en un mundo de cubos",
      clase: "portada",
      texto: `
        <p>Tutorial de Rust · Programación Concurrente</p>
        <p>Lenguajes de Programación · Universidad Nacional de Colombia · 2026-2</p>
        <p class="integrantes">Integrantes: (pendiente)</p>`,
    },
    {
      titulo: "Cómo funciona",
      texto: `
        <p>Cada tema tiene una o dos diapositivas de teoría y uno o más retos. En los retos se escribe Rust de verdad y se ve el resultado en un mundo de cubos.</p>
        <p>El código se compila en el Rust Playground oficial (o en nuestro servidor) y corre con unas funciones ya listas para trabajar con el mundo.</p>
        <p>Con las flechas se pasa de diapositiva, con <code>I</code> se abre el índice y con <code>Ctrl + Enter</code> se ejecuta el código.</p>`,
      codigo: String.raw`// Funciones que el mundo ya trae:
poner_bloque(x, y, z, Bloque::Piedra);   // pone un bloque
quitar_bloque(x, y, z);                 // deja aire
bloque_en(x, y, z)       // -> Option<Bloque>
mover_personaje(x, y, z);               // camina hasta allá

// Bloques: Pasto, Tierra, Piedra, Arena, Agua, Madera,
// Hojas, Vidrio, Ladrillo, Oro, Nieve, Lava`,
    },
  ],
};
