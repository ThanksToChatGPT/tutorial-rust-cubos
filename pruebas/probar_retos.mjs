// Prueba todos los retos contra un backend:
//   node pruebas/probar_retos.mjs [playground|local] [texto para filtrar retos]
// Para cada reto revisa que la solución compile y pase el verificador, y que
// el código inicial dé el error esperado (o al menos que no pase).
import { readFile } from "node:fs/promises";
import { cargarTemas, cargarPreludio } from "../sitio/js/contenido.js";
import { unirConPreludio, ejecutar, codigosDeError } from "../sitio/js/ejecutar.js";
import { Mundo, leerSalida } from "../sitio/js/mundo.js";

const backend = process.argv[2] ?? "playground";
const filtro = process.argv[3] ?? "";
const leerTexto = (url) => readFile(url, "utf8");

const temas = await cargarTemas(leerTexto);
const preludio = await cargarPreludio(leerTexto);

async function correr(reto, codigo) {
  const completo = unirConPreludio(codigo, preludio + (reto.apoyo ?? ""), reto.mundoInicial ?? []);
  const resultado = await ejecutar(completo, backend);
  const salida = leerSalida(resultado.stdout);
  const mundo = new Mundo(reto.mundoInicial ?? []);
  salida.acciones.forEach((a) => mundo.aplicar(a));
  return { resultado, salida, mundo };
}

let fallas = 0;
for (const tema of temas) {
  for (const reto of tema.retos ?? []) {
    const nombre = `${tema.carpeta}/${reto.id}`;
    if (!nombre.includes(filtro)) continue;
    const problemas = [];
    const inicio = Date.now();

    // Los retos con premio no publican la solución; solo se prueba el código inicial.
    const sol = await correr(reto, reto.solucion ?? reto.inicial);
    if (reto.solucion && !sol.resultado.exito) problemas.push(`la solución no corre:\n${sol.resultado.stderr}`);
    const error = reto.solucion && reto.verificar(sol.mundo, sol.salida.texto, sol.salida);
    if (error) problemas.push(`la solución no pasa el verificador: ${error}`);

    const ini = await correr(reto, reto.inicial);
    if (reto.errorEsperado) {
      const codigos = codigosDeError(ini.resultado.stderr);
      if (!codigos.includes(reto.errorEsperado))
        problemas.push(`el código inicial debía dar ${reto.errorEsperado} y dio [${codigos}]`);
    } else if (ini.resultado.exito && !reto.verificar(ini.mundo, ini.salida.texto, ini.salida)) {
      problemas.push("el código inicial ya pasa el verificador");
    }

    const segundos = ((Date.now() - inicio) / 1000).toFixed(1);
    const bloques = `${sol.mundo.total} bloques`;
    if (problemas.length === 0) {
      console.log(`OK    ${nombre} (${bloques}, ${segundos} s)`);
    } else {
      fallas++;
      console.log(`FALLA ${nombre}\n  - ${problemas.join("\n  - ")}`);
    }
  }
}
console.log(fallas === 0 ? "\nTodo bien." : `\n${fallas} retos con problemas.`);
process.exit(fallas === 0 ? 0 : 1);
