// Diapositiva de un reto: enunciado, editor, consola, pistas y mundo 3D.
import { unirConPreludio, ejecutar, BACKENDS } from "./ejecutar.js";
import { COLORES_HILO } from "./escena.js";
import { Mundo, leerSalida } from "./mundo.js";
import * as progreso from "./progreso.js";

const CAMARA_POR_DEFECTO = { objetivo: [8, 0, 8], posicion: [-10, 18, 30] };

function plantilla(reto, titulo, lado) {
  const seccion = document.createElement("section");
  seccion.className = `diapo reto editor-${lado}`;
  seccion.innerHTML = `
    <header class="reto-cabecera">
      <div class="reto-titulo">
        <span class="etiqueta ${reto.enVivo ? "en-vivo" : "practica"}">${reto.enVivo ? "En vivo" : "Práctica"}</span>
        <h2>${titulo}</h2>
        <span class="estado"></span>
      </div>
      <p class="enunciado">${reto.enunciado}</p>
      <ol class="pistas"></ol>
    </header>
    <div class="reto-cuerpo">
      <div class="panel-codigo">
        <div class="editor"></div>
        <div class="botones">
          <button class="ejecutar principal" title="Ctrl + Enter">Ejecutar</button>
          <button class="reiniciar">Reiniciar código</button>
          <button class="pista">Pista</button>
          <button class="ver-solucion">Ver solución</button>
          <button class="siguiente">Siguiente</button>
        </div>
        <pre class="consola"></pre>
      </div>
      <div class="panel-mundo">
        <div class="lienzo"></div>
        <div class="coordenadas"></div>
        <div class="controles-mundo">
          <label>Velocidad <input type="range" class="velocidad" min="0" max="100"></label>
          <button class="saltar">Saltar animación</button>
          <label><input type="checkbox" class="por-hilo"> Color por hilo</label>
          <span class="leyenda"></span>
        </div>
      </div>
    </div>`;
  return seccion;
}

// La consola muestra el texto tal como llega; solo colorea errores y avisos.
function escribirConsola(consola, partes) {
  consola.innerHTML = "";
  for (const { texto, clase } of partes) {
    if (!texto) continue;
    for (const linea of texto.split("\n")) {
      const span = document.createElement("span");
      span.textContent = linea + "\n";
      if (clase) span.className = clase;
      else if (/^error/.test(linea)) span.className = "linea-error";
      else if (/^warning/.test(linea)) span.className = "linea-aviso";
      consola.appendChild(span);
    }
  }
  consola.scrollTop = 0;
}

// Velocidad: el control va de 0 a 100 y da de 5 a 2000 bloques por segundo.
const bloquesPorSegundo = (valor) => Math.round(5 * 400 ** (valor / 100));

export function crearReto(reto, { titulo, lado, escena, preludio, backend, irAlSiguiente }) {
  const el = plantilla(reto, titulo, lado);
  const $ = (selector) => el.querySelector(selector);
  const consola = $(".consola");
  const inicial = reto.mundoInicial ?? [];
  let editor = null;
  let ultimoMundo = new Mundo(inicial);
  let corridas = 0;
  let pistasAbiertas = 0;

  function marcarEstado() {
    $(".estado").textContent = progreso.estaResuelto(reto.id) ? "✓ Resuelto" : "";
  }

  function crearEditor() {
    editor = CodeMirror($(".editor"), {
      value: progreso.codigoGuardado(reto.id) ?? reto.inicial,
      mode: "rust",
      theme: "tutorial",
      lineNumbers: true,
      indentUnit: 4,
      matchBrackets: true,
      autoCloseBrackets: true,
      extraKeys: {
        "Ctrl-Enter": correr,
        "Cmd-Enter": correr,
        Tab: (cm) => cm.execCommand("insertSoftTab"),
      },
    });
    editor.on("change", () => progreso.guardarCodigo(reto.id, editor.getValue()));
  }

  async function correr() {
    const numero = ++corridas;
    const boton = $(".ejecutar");
    boton.disabled = true;
    escribirConsola(consola, [{ texto: `Compilando en ${BACKENDS[backend()].nombre}...`, clase: "linea-info" }]);

    let resultado;
    try {
      const codigo = unirConPreludio(editor.getValue(), preludio, inicial);
      resultado = await ejecutar(codigo, backend());
    } catch (error) {
      escribirConsola(consola, [{ texto: `No se pudo conectar con el backend.\n${error.message}`, clase: "linea-error" }]);
      return;
    } finally {
      boton.disabled = false;
    }
    if (numero !== corridas) return;

    const salida = leerSalida(resultado.stdout);
    const limite = salida.limite ? `El programa llegó al tope de ${salida.limite} acciones y se detuvo.` : "";
    escribirConsola(consola, [
      { texto: resultado.stderr },
      { texto: salida.texto },
      { texto: limite, clase: "linea-aviso" },
    ]);

    ultimoMundo = new Mundo(inicial);
    salida.acciones.forEach((a) => ultimoMundo.aplicar(a));
    const problema = resultado.exito
      ? reto.verificar(ultimoMundo, salida.texto, salida)
      : "El programa no compiló o terminó con error. Revisa la consola.";

    await escena.animar(inicial, salida.acciones);
    if (numero !== corridas) return;
    mostrarVeredicto(problema);
  }

  function mostrarVeredicto(problema) {
    const linea = document.createElement("span");
    if (problema) {
      linea.className = "veredicto mal";
      linea.textContent = `✗ Todavía no: ${problema}\n`;
    } else {
      linea.className = "veredicto bien";
      linea.textContent = "✓ ¡Reto resuelto!\n";
      progreso.marcarResuelto(reto.id);
      marcarEstado();
      document.dispatchEvent(new Event("progreso"));
    }
    consola.prepend(linea);
    consola.scrollTop = 0;
  }

  function abrirPista() {
    if (pistasAbiertas >= reto.pistas.length) return;
    const li = document.createElement("li");
    li.innerHTML = reto.pistas[pistasAbiertas++];
    $(".pistas").appendChild(li);
    $(".pista").textContent = `Pista (${pistasAbiertas}/${reto.pistas.length})`;
    $(".pista").disabled = pistasAbiertas === reto.pistas.length;
  }

  function reiniciar() {
    if (!confirm("¿Volver al código inicial? Se pierde lo que escribiste.")) return;
    editor.setValue(reto.inicial);
    progreso.borrarCodigo(reto.id);
    ultimoMundo = new Mundo(inicial);
    escena.mostrar(ultimoMundo);
    consola.innerHTML = "";
  }

  function verSolucion() {
    if (!confirm("¿Reemplazar tu código por la solución?")) return;
    editor.setValue(reto.solucion);
  }

  $(".ejecutar").onclick = correr;
  $(".reiniciar").onclick = reiniciar;
  $(".pista").onclick = abrirPista;
  $(".ver-solucion").onclick = verSolucion;
  $(".siguiente").onclick = irAlSiguiente;
  $(".saltar").onclick = () => escena.saltar();
  $(".velocidad").oninput = (e) => {
    escena.velocidad = bloquesPorSegundo(+e.target.value);
    progreso.guardarOpcion("velocidad", +e.target.value);
  };
  $(".por-hilo").onchange = (e) => colorearPorHilo(e.target.checked);

  function colorearPorHilo(activo) {
    $(".por-hilo").checked = activo;
    escena.cambiarColorPorHilo(activo);
    const nombres = ["main", "hilo 1", "hilo 2", "hilo 3", "hilo 4"];
    $(".leyenda").innerHTML = activo
      ? nombres.map((n, i) => `<span style="--color: ${COLORES_HILO[i]}">${n}</span>`).join("")
      : "";
  }
  marcarEstado();

  // Se llama cada vez que la diapositiva se muestra.
  function activar() {
    if (!editor) crearEditor();
    editor.refresh();
    const velocidad = progreso.opcion("velocidad", 50);
    $(".velocidad").value = velocidad;
    escena.velocidad = bloquesPorSegundo(velocidad);
    colorearPorHilo(Boolean(reto.colorPorHilo));
    escena.montar($(".lienzo"), (texto) => ($(".coordenadas").textContent = texto));
    escena.mirar(reto.camara ?? CAMARA_POR_DEFECTO);
    escena.mostrar(ultimoMundo);
  }

  return { elemento: el, activar, refrescar: () => editor?.refresh() };
}
