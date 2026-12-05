import { exactamente, caja } from "../../js/verificar.js";

export default {
  titulo: "Control de flujo como expresiones",
  minutos: 2,
  nivel: "Básico",

  teoria: [
    {
      titulo: "if, loop y for devuelven valores",
      texto: `
        <p>En Rust casi todo es una expresión. Un <code>if</code> devuelve un valor, así que no hace falta el operador ternario.</p>
        <p>El <code>for</code> recorre rangos: <code>0..16</code> va de 0 a 15 y <code>0..=16</code> incluye el 16. No existe el <code>for (i = 0; i &lt; n; i++)</code> de C.</p>`,
      codigo: String.raw`let bloque = if y < NIVEL_MAR { Bloque::Agua } else { Bloque::Piedra };

for x in 0..16 {
    poner_bloque(x, 0, 0, bloque);
}

// loop también devuelve un valor con break
let mut y = 100;
let suelo = loop {
    if bloque_en(0, y, 0).is_some() { break y; }
    y -= 1;
};`,
    },
  ],

  retos: [
    {
      id: "fila",
      titulo: "Una fila de 64 bloques",
      enVivo: true,
      archivo: "fila",
      enunciado: `Pon 64 bloques de <b>piedra</b> en fila sobre el eje x, desde (0, 0, 0) hasta (63, 0, 0). Usa un <code>for</code>; no escribas 64 líneas.`,
      pistas: [
        "Un rango en Rust se escribe <code>inicio..fin</code>, y el fin no se incluye.",
        "Recorre x con <code>for x in 0..64 { ... }</code> y llama a <code>poner_bloque</code> dentro del ciclo.",
        "<code>for x in 0..64 { poner_bloque(x, 0, 0, Bloque::Piedra); }</code>",
      ],
      camara: { objetivo: [30, 0, 0], posicion: [-6, 16, 26] },
      verificar: (mundo) => exactamente(mundo, caja([0, 0, 0], [63, 0, 0], "Piedra")),
    },
  ],
};
