// Laboratorio de reacciones: arma el prompt para Claude a partir del personaje. Viene del panel de personajes.
import { TRAITS, ESCENARIOS } from "./config.js";
import { h } from "./ui.js";

export function buildPrompt(c, escenario, extra) {
  const r = String(c.rasgos || "3,3,3,3,3,3").split(",");
  const rasgos = TRAITS.map((t, i) => t + ": " + (r[i] || 3) + "/5").join("; ");
  return "Estoy construyendo un personaje ficticio para mi serie “Cámaras del Tiempo” (el 1 de enero de 2030 aparece una cámara que muestra cualquier momento del pasado a todo el mundo). Ayúdame a razonar cómo reaccionaría.\n\n" +
    "PERFIL\nNombre: " + (c.nombre || "-") + "\nEdad: " + (c.edad || "-") + "\nSexo: " + (c.sexo || "-") + "\nProfesión: " + (c.oficio || "-") +
    "\nIdioma: " + (c.idioma || "-") + "\nClase económica: " + (c.clase || "-") + "\nEntorno: " + (c.entorno || "-") + "\nPersonalidad: " + rasgos +
    "\nValores y creencias: " + (c.valores || "-") + "\nHistoria formativa: " + (c.perfil || "-") + "\nRed de apoyo y recursos: " + (c.recursos || "-") +
    "\nLo que la cámara podría revelar sobre él o ella: " + (c.secreto || "-") + "\nNotas: " + (c.notas || "-") + "\n\n" +
    "ESCENARIO\n" + escenario + (extra ? "\nDetalles: " + extra : "") + "\n\n" +
    "Dame: 1) tres reacciones plausibles con una probabilidad aproximada cada una (que sumen 100%); 2) qué rasgos o factores del perfil pesan más en cada una; 3) lo primero que le pediría a su cámara; 4) cómo cada reacción afectaría en cadena a las personas a su alrededor; 5) qué partes se apoyan en psicología o sociología sólida y cuáles son especulación. Sé honesto con la incertidumbre y evita estereotipos por sexo, clase o profesión.";
}

// Agrega la sección al final del formulario. getValues() devuelve el personaje tal como está en pantalla.
export function promptTools(f, getValues, saveReaction) {
  const sc = h("select", {}, ...ESCENARIOS.map(e => h("option", {}, e)));
  const ex = h("textarea", { rows: 2 });
  const out = h("pre", { className: "out", hidden: true });
  const res = h("textarea", { rows: 5, placeholder: "Pega aquí la respuesta de Claude" });
  const cp = h("button", { type: "button", hidden: true }, "Copiar");
  const gen = h("button", { type: "button", onclick: () => {
    out.textContent = buildPrompt(getValues(), sc.value, ex.value.trim()); out.hidden = cp.hidden = false; } }, "Generar prompt para Claude");
  cp.onclick = async () => { try { await navigator.clipboard.writeText(out.textContent); cp.textContent = "Copiado"; } catch { cp.textContent = "Selecciónalo y cópialo"; } };
  const sv = h("button", { type: "button", onclick: async () => {
    if (!res.value.trim()) return;
    const c = getValues();
    try { await saveReaction({ titulo: "Reacción: " + (c.nombre || "personaje") + " · " + sc.value.slice(0, 50), ref: c.nombre || "", texto: res.value.trim() });
      res.value = ""; sv.textContent = "Guardada en Notas"; } catch (e) { alert("No se guardó: " + e.message); } } }, "Guardar reacción en Notas");
  f.append(h("h2", {}, "Laboratorio de reacciones"), h("label", {}, "Escenario"), sc, h("label", {}, "Detalles extra (opcional)"), ex,
    h("div", { className: "row" }, gen, cp), out, h("label", {}, "Respuesta de Claude"), res, h("div", { className: "row" }, sv));
}
