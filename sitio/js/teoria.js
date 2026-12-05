// Diapositiva de teoría: título, texto corto y, si hay, un ejemplo de código resaltado.

export function crearTeoria(diapo, nombreTema) {
  const seccion = document.createElement("section");
  seccion.className = `diapo teoria ${diapo.codigo ? "con-codigo" : ""} ${diapo.clase ?? ""}`;
  seccion.innerHTML = `
    <div class="teoria-contenido">
      ${nombreTema ? `<p class="tema-nombre">${nombreTema}</p>` : ""}
      <h2>${diapo.titulo}</h2>
      <div class="teoria-cuerpo">
        <div class="texto">${diapo.texto ?? ""}</div>
        ${diapo.codigo ? `<pre class="codigo cm-s-tutorial"></pre>` : ""}
      </div>
    </div>`;
  if (diapo.codigo) {
    CodeMirror.runMode(diapo.codigo.trim(), "rust", seccion.querySelector(".codigo"));
  }
  return { elemento: seccion };
}
