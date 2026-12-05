// Arma las diapositivas a partir de contenido/ y maneja la navegación.
import { cargarTemas, cargarPreludio } from "./contenido.js";
import { BACKENDS } from "./ejecutar.js";
import { Escena } from "./escena.js";
import { crearTeoria } from "./teoria.js";
import { crearReto } from "./reto.js";
import * as progreso from "./progreso.js";

const temas = await cargarTemas();
const preludio = await cargarPreludio();
const escena = new Escena();
const contenedor = document.querySelector("#diapositivas");
const diapos = []; // { elemento, activar?, refrescar?, tema, titulo, reto? }
let actual = 0;
let numeroDeReto = 0;

const backend = () => document.querySelector("#backend").value;

// Nombre de un tema según su carpeta: "04-enums" -> "Tema 4 · Enums...".
function nombreDe(tema) {
  const numero = parseInt(tema.carpeta, 10);
  return numero > 0 ? `Tema ${numero} · ${tema.titulo}` : tema.titulo;
}

for (const tema of temas) {
  const nombre = nombreDe(tema);
  for (const diapo of tema.teoria ?? []) {
    diapos.push({ ...crearTeoria(diapo, tema.carpeta.startsWith("00") ? "" : nombre), tema: nombre, titulo: diapo.titulo });
  }
  (tema.retos ?? []).forEach((reto, i) => {
    const titulo = `Reto ${parseInt(tema.carpeta, 10)}.${i + 1} · ${reto.titulo}`;
    const lado = numeroDeReto++ % 2 === 0 ? "izquierda" : "derecha"; // el editor alterna de lado
    const creado = crearReto(reto, { titulo, lado, escena, preludio, backend, irAlSiguiente: () => ir(actual + 1) });
    diapos.push({ ...creado, tema: nombre, titulo, reto });
  });
}
diapos.forEach((d) => contenedor.appendChild(d.elemento));

function ir(indice) {
  actual = Math.max(0, Math.min(diapos.length - 1, indice));
  diapos.forEach((d, i) => d.elemento.classList.toggle("activa", i === actual));
  diapos[actual].activar?.();
  document.querySelector("#contador").textContent = `${actual + 1} / ${diapos.length}`;
  history.replaceState(null, "", `#${actual + 1}`);
}

// --- Índice de temas ---

function armarIndice() {
  const lista = document.querySelector("#indice-lista");
  lista.innerHTML = "";
  let temaAnterior = null;
  diapos.forEach((d, i) => {
    if (d.tema !== temaAnterior) {
      const h = document.createElement("h3");
      h.textContent = d.tema;
      lista.appendChild(h);
      temaAnterior = d.tema;
    }
    const boton = document.createElement("button");
    const marca = d.reto ? (progreso.estaResuelto(d.reto.id) ? " ✓" : "") : "";
    boton.textContent = d.titulo + marca;
    boton.className = d.reto ? "es-reto" : "";
    if (d.reto?.enVivo) boton.classList.add("en-vivo");
    boton.onclick = () => {
      cerrarIndice();
      ir(i);
    };
    lista.appendChild(boton);
  });
}

function abrirIndice() {
  armarIndice();
  document.querySelector("#indice").showModal();
}
const cerrarIndice = () => document.querySelector("#indice").close();

// --- Modo para proyectar: letra más grande ---

function cambiarProyectar(activo) {
  document.body.classList.toggle("proyectar", activo);
  progreso.guardarOpcion("proyectar", activo);
  diapos.forEach((d) => d.refrescar?.());
  escena.ajustarTamano();
}

// --- Teclado: flechas para pasar, I para el índice, P para proyectar ---

function escribiendo() {
  const activo = document.activeElement;
  return activo.closest(".CodeMirror") || ["INPUT", "SELECT", "TEXTAREA"].includes(activo.tagName);
}

document.addEventListener("keydown", (e) => {
  if (escribiendo() || e.ctrlKey || e.altKey || e.metaKey) {
    if (e.key === "Escape") document.activeElement.blur(); // Esc saca el foco del editor
    return;
  }
  const teclas = {
    ArrowRight: () => ir(actual + 1),
    PageDown: () => ir(actual + 1),
    ArrowLeft: () => ir(actual - 1),
    PageUp: () => ir(actual - 1),
    Home: () => ir(0),
    End: () => ir(diapos.length - 1),
    i: abrirIndice,
    p: () => cambiarProyectar(!document.body.classList.contains("proyectar")),
  };
  const accion = teclas[e.key];
  if (accion) {
    e.preventDefault();
    accion();
  }
});

// --- Barra superior ---

const selector = document.querySelector("#backend");
for (const [clave, { nombre }] of Object.entries(BACKENDS)) selector.add(new Option(nombre, clave));
selector.value = progreso.opcion("backend", "playground");
selector.onchange = () => progreso.guardarOpcion("backend", selector.value);

document.querySelector("#anterior").onclick = () => ir(actual - 1);
document.querySelector("#siguiente").onclick = () => ir(actual + 1);
document.querySelector("#abrir-indice").onclick = abrirIndice;
document.querySelector("#cerrar-indice").onclick = cerrarIndice;
document.querySelector("#proyectar").onclick = () => cambiarProyectar(!document.body.classList.contains("proyectar"));

function contarResueltos() {
  const retos = diapos.filter((d) => d.reto);
  const hechos = retos.filter((d) => progreso.estaResuelto(d.reto.id)).length;
  document.querySelector("#resueltos").textContent = `${hechos} / ${retos.length} retos`;
}
document.addEventListener("progreso", contarResueltos);
contarResueltos();

cambiarProyectar(progreso.opcion("proyectar", false));
ir(parseInt(location.hash.slice(1), 10) - 1 || 0);
