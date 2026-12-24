// Colores de la app y de cada nota. Se guardan en este dispositivo.
const BASE = { btn: "#ffffff", act: "#a78bfa", dia: "#ffffff", card: "#17142b", bg: "#0d0b1a" };
const NOMBRES = { btn: "Botones", act: "Botón activo o principal", dia: "Días del calendario", card: "Fondo de las notas", bg: "Fondo de la app" };
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const escribir = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };
// Letra negra o blanca, según qué tan claro sea el color elegido.
const letra = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return r * .299 + g * .587 + b * .114 > 140 ? "#14111f" : "#f4f3fb"; };
const poner = (el, k, c) => { el.style.setProperty("--" + k, c); el.style.setProperty("--" + k + "-tx", letra(c)); };
const crear = (t, a = {}, ...k) => { const e = Object.assign(document.createElement(t), a); e.append(...k); return e; };
let tema = { ...BASE, ...leer("camaras-tema", {}) };
const aplicar = () => Object.keys(BASE).forEach(k => poner(document.documentElement, k, tema[k]));

export function pintar(el, id) {
  const c = id && leer("camaras-color:" + id, null);
  if (c) poner(el, "card", c); else ["--card", "--card-tx"].forEach(v => el.style.removeProperty(v));
}
// Tuerca arriba a la derecha de una nota abierta.
export function tuerca(dlg, id) {
  pintar(dlg, id);
  const repintar = () => { pintar(dlg, id); const t = document.getElementById("r-" + id); if (t) pintar(t, id); };
  const color = crear("input", { type: "color", value: leer("camaras-color:" + id, tema.card),
    oninput: e => { e.stopPropagation(); escribir("camaras-color:" + id, color.value); repintar(); } });
  const panel = crear("div", { className: "panel", hidden: true }, crear("label", {}, "Color de esta nota"), color,
    crear("button", { type: "button", onclick: () => { escribir("camaras-color:" + id, null); color.value = tema.card; repintar(); } }, "Usar el general"));
  return crear("div", { className: "tuerca" }, crear("button", { type: "button", ariaLabel: "Color de la nota", onclick: () => panel.hidden = !panel.hidden }, "⚙"), panel);
}
function paleta() {
  const caja = crear("div", { className: "paleta" });
  const dibujar = () => caja.replaceChildren(
    ...Object.keys(BASE).map(k => crear("label", {}, NOMBRES[k], crear("input", { type: "color", value: tema[k],
      oninput: e => { tema[k] = e.target.value; escribir("camaras-tema", tema); aplicar(); } }))),
    crear("button", { type: "button", onclick: () => { tema = { ...BASE }; escribir("camaras-tema", null); aplicar(); dibujar(); } }, "Restablecer colores"));
  dibujar();
  document.querySelector("#menu").append(crear("h2", {}, "Colores"), caja);
}
aplicar(); paleta();
