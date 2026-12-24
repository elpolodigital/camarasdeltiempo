// Calendario de la historia: empieza el 1 de enero de 2030 (día 1). Lee y escribe en Cronologia.
import { h } from "./ui.js";
const MESES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(" ");
const INICIO = Date.UTC(2030, 0, 1);
let anio = 2030, mes = 0, dia = 1;
const iso = (a, m, d) => `${a}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
// Acepta fecha AAAA-MM-DD, o un evento antiguo que empiece con «5 de enero de 2030».
function fechaDe(r) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(r.fecha)) return r.fecha;
  const m = String(r.evento).match(/^(\d{1,2}) de (\p{L}+) de (\d{4})/u);
  return m && MESES.includes(m[2]) ? iso(+m[3], MESES.indexOf(m[2]), +m[1]) : "";
}
export function drawCalendar(rows, onEdit) {
  const redraw = () => drawCalendar(rows, onEdit);
  const mover = n => { const f = new Date(Date.UTC(anio, mes + n, 1)); if (f.getTime() < INICIO) return;
    anio = f.getUTCFullYear(); mes = f.getUTCMonth(); dia = 1; redraw(); };
  const del = f => rows.filter(r => fechaDe(r) === f);
  const huecos = (new Date(Date.UTC(anio, mes, 1)).getUTCDay() + 6) % 7;
  const total = new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate();
  const celdas = ["Lu","Ma","Mi","Ju","Vi","Sá","Do"].map(x => h("b", {}, x));
  for (let i = 0; i < huecos; i++) celdas.push(h("span"));
  for (let d = 1; d <= total; d++) {
    const ev = del(iso(anio, mes, d));
    celdas.push(h("button", { type: "button", className: (d === dia ? "sel " : "") + (ev.some(r => r.tipo === "Principal") ? "principal" : ""),
      onclick: () => { dia = d; redraw(); } }, String(d), h("small", {}, ev.length ? "● " + ev.length : "")));
  }
  const f = iso(anio, mes, dia), n = (Date.UTC(anio, mes, dia) - INICIO) / 864e5 + 1;
  document.querySelector("#list").replaceChildren(h("section", { className: "cal" },
    h("div", { className: "cal-top" }, h("button", { type: "button", onclick: () => mover(-1), ariaLabel: "Mes anterior" }, "‹"),
      h("h2", {}, MESES[mes] + " " + anio), h("button", { type: "button", onclick: () => mover(1), ariaLabel: "Mes siguiente" }, "›")),
    h("div", { className: "cal-mes" }, ...celdas),
    h("h3", {}, `Día ${n} · ${dia} de ${MESES[mes]} de ${anio}`),
    ...del(f).map(r => h("button", { type: "button", className: "go", onclick: () => onEdit(r) }, (r.tipo === "Principal" ? "★ " : "") + r.evento)),
    h("button", { type: "button", className: "p", onclick: () => onEdit(null, { fecha: f }) }, "+ Evento en este día")));
}
