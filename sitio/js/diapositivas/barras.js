// Gráfica de barras a la izquierda y tarjetas a la derecha. Las barras crecen
// cada vez que la diapositiva se muestra.
//   { titulo, entrada?, barras: [{ nombre, valor, icono?, claro?, destacada? }],
//     subtitulo, tarjetas: [{ titulo, texto }], fuente? }
// "claro" invierte un ícono negro para que se vea sobre el fondo oscuro.
import { crearElemento } from "./comun.js";

export function crearBarras(diapo) {
  const mayor = Math.max(...diapo.barras.map((b) => b.valor));
  const barras = diapo.barras.map((b) => `
    <div class="barra${b.destacada ? " destacada" : ""}">
      <span class="barra-nombre">${b.icono ? `<img class="${b.claro ? "claro" : ""}" src="${b.icono}" alt="">` : ""}${b.nombre}</span>
      <div class="barra-pista"><span class="barra-relleno" data-ancho="${(b.valor / mayor) * 100}%"></span></div>
      <span class="barra-valor">+${b.valor} %</span>
    </div>`);
  const tarjetas = diapo.tarjetas.map((t) => `
    <article class="tarjeta"><h3>${t.titulo}</h3><div class="tarjeta-texto">${t.texto}</div></article>`);

  const seccion = crearElemento(`
    <section class="diapo tarjetas">
      <div class="contenido">
        <h2>${diapo.titulo}</h2>
        ${diapo.entrada ? `<p class="entrada">${diapo.entrada}</p>` : ""}
        <div class="dos-columnas">
          <div class="barras"><p class="barras-titulo">${diapo.subtitulo}</p>${barras.join("")}</div>
          <div class="pila">${tarjetas.join("")}</div>
        </div>
        ${diapo.fuente ? `<p class="fuente">${diapo.fuente}</p>` : ""}
      </div>
    </section>`);

  const rellenos = [...seccion.querySelectorAll(".barra-relleno")];
  function activar() {
    rellenos.forEach((r) => (r.style.width = "0"));
    seccion.offsetWidth; // obliga a dibujar las barras en cero antes de crecer
    rellenos.forEach((r) => (r.style.width = r.dataset.ancho));
  }
  return { elemento: seccion, activar };
}
