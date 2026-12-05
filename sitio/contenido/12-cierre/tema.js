export default {
  titulo: "Cierre",

  teoria: [
    {
      titulo: "Lo que quedó por fuera",
      texto: `
        <p>Para que cupiera en 30 minutos dejamos por fuera las macros propias (<code>macro_rules!</code>), <code>unsafe</code> (la salida de emergencia para hacer lo que el compilador no puede revisar), <code>async</code>/<code>await</code> con Tokio, los lifetimes escritos a mano (<code>'a</code>) y los tipos <code>Rc</code>, <code>RefCell</code> y <code>Weak</code>.</p>
        <p>Para paralelizar datos sin escribir hilos a mano está la librería <b>Rayon</b>: cambiar <code>.iter()</code> por <code>.par_iter()</code> reparte el trabajo entre los núcleos.</p>`,
    },
    {
      titulo: "Para seguir aprendiendo",
      texto: `
        <ul>
          <li><b>The Rust Programming Language</b> (el libro oficial): doc.rust-lang.org/book</li>
          <li><b>Rust by Example</b>: doc.rust-lang.org/rust-by-example</li>
          <li><b>Rustlings</b>: ejercicios cortos que se resuelven arreglando errores del compilador</li>
          <li><b>Rust Playground</b>: play.rust-lang.org, para probar sin instalar nada</li>
          <li><b>evcxr_jupyter</b>: un kernel de Jupyter para correr Rust en notebooks</li>
        </ul>
        <p>Este tutorial queda publicado en la página de Paradigmas de Programación, con todos los retos para practicar.</p>`,
    },
    {
      titulo: "¡Gracias!",
      clase: "portada",
      texto: `
        <p>¿Preguntas?</p>
        <p class="integrantes">Integrantes: (pendiente)</p>`,
    },
  ],
};
