// Orquesta: conecta datos (api), sesión (auth) y pantalla (ui).
import { SCHEMA } from "./config.js";
import * as api from "./api.js";
import { watchAuth, toggleLogin, getToken, getEmail } from "./auth.js";
import { promptTools } from "./prompt.js";
import * as ui from "./ui.js";
import { drawCalendar } from "./calendario.js";
const $ = s => document.querySelector(s);
let data = {}, tab = "Lore", calendario = false;

let cargando = false, fallo = "";
async function load() {
  if (!getToken() || cargando) return;
  cargando = true; fallo = ""; ui.msg("Cargando…");
  try { const d = await api.readAll(); if (getToken()) data = Object.assign(d, data.Notas ? { Notas: data.Notas } : {}); }
  catch (e) { fallo = "No se pudo leer la hoja: " + e.message; }
  cargando = false; render();
}
function render() {
  const sc = SCHEMA[tab], q = $("#q").value.toLowerCase(), st = $("#st").value;
  ui.drawTabs(Object.keys(SCHEMA), tab, n => { tab = n; calendario = false; ui.drawFilter(SCHEMA[n].estados); render(); },
    Object.fromEntries(Object.entries(SCHEMA).map(([k, v]) => [k, v.label])));
  $(".bar").hidden = calendario;
  $("#add").hidden = !getToken();
  if (!getToken()) return ui.msg("Entra como editor para ver el contenido.");
  if (fallo || cargando) return ui.msg(fallo || "Cargando…");
  if (sc.privado) { // las notas solo se piden con sesión; nunca vienen en la lectura pública
    if (!data.Notas) {
      ui.msg("Cargando notas…");
      api.listarNotas(getToken()).then(r => data.Notas = r.notas.sort((a, b) => b.fecha.localeCompare(a.fecha)))
        .catch(e => { data.Notas = []; alert("No se pudieron leer las notas: " + e.message); }).then(render);
      return;
    }
  }
  if (calendario) return drawCalendar(data.Cronologia || [], edit);
  const rows = (data[tab] || []).filter(r => (!q || JSON.stringify(r).toLowerCase().includes(q)) && (!st || r[sc.st] === st));
  if (sc.base) {
    const todas = data[tab] || [];
    const vacias = q || st ? [] : sc.base.filter(n => !todas.some(r => r.nombre === n)).map(nombre => ({ nombre }));
    const orden = r => { const i = sc.base.indexOf(r.nombre); return i < 0 ? sc.base.length : i; };
    return ui.drawGrid([...rows, ...vacias].sort((a, b) => orden(a) - orden(b)), r => r.id
      ? ui.viewCard(r.id, sc.cols.filter(k => k !== "id" && r[k]).map(k => ui.h("div", { className: "f" }, ui.h("b", {}, k.replaceAll("_", " ")), r[k])), () => edit(r))
      : edit(null, r));
  }
  ui.drawList(rows, sc, !!getToken(), edit, tab === "Personajes" ? historiasDe : null, verHistoria);
}
// La historia asignada al personaje, más las que lo nombran en su campo "personaje".
function historiasDe(p) {
  return (data.Historias || []).filter(x => x.titulo === p.historia_id ||
    String(x.personaje || "").split("/").some(n => n.trim() === p.nombre));
}
function verHistoria(x) {
  tab = "Historias"; $("#q").value = ""; ui.drawFilter(SCHEMA[tab].estados); render(); ui.focusCard(x.id);
}
async function edit(row, inicial) {
  const sc = SCHEMA[tab], options = {};
  for (const [k, pairs] of Object.entries(sc.refs || {}))
    options[k] = [...new Set(pairs.flatMap(([t, f]) => (data[t] || []).map(r => r[f]).filter(Boolean)))];
  if (sc.privado && row) {
    try { row = Object.assign({}, row, await api.leerNota(getToken(), row.id)); } catch (e) { return alert("No se pudo abrir: " + e.message); }
  }
  const nuevo = row || { id: Date.now().toString(36), tipo: "nota", ...inicial };
  const extra = tab === "Personajes" ? (f, values) => promptTools(f, values, async n => {
    await api.guardarNota(getToken(), { id: Date.now().toString(36), tipo: "reaccion", ...n }); delete data.Notas; }) : null;
  const clave = "camaras-borrador:" + getEmail() + ":" + tab + ":" + (row ? row.id : "nuevo");
  ui.openForm(sc, nuevo, options, o => save("upsert", o, clave), row && (r => save("delete", r, clave)), extra);
  borrador(clave);
}
// Lo que se escribe queda en este dispositivo hasta que se guarda, por si se cierra la ventana.
function borrador(clave) {
  const f = $("#frm");
  try {
    const b = JSON.parse(localStorage.getItem(clave));
    if (b && confirm("Hay un borrador sin guardar de este registro. ¿Recuperarlo?"))
      for (const [k, v] of Object.entries(b)) { if (f.elements[k]) f.elements[k].value = v; }
    else if (b) localStorage.removeItem(clave);
  } catch {}
  f.oninput = () => {
    const o = Object.fromEntries(new FormData(f)); delete o.rasgos;
    try { localStorage.setItem(clave, JSON.stringify(o)); } catch {}
  };
}
async function save(action, row, clave) {
  const sc = SCHEMA[tab], t = getToken();
  try {
    if (sc.privado) { await (action === "delete" ? api.borrarNota(t, row.id) : api.guardarNota(t, row)); delete data.Notas; ui.closeForm(); render(); }
    else { await api.write(t, tab, action, row); ui.closeForm(); await load(); }
    try { localStorage.removeItem(clave); } catch {}
  } catch (e) { alert("No se guardó: " + e.message); }
}
$("#q").oninput = $("#st").onchange = render;
$("#add").onclick = () => edit();
$("#btn-cal").onclick = () => { tab = "Cronologia"; calendario = true; ui.drawFilter(); render(); };
$("#login").onclick = async () => {
  try { await toggleLogin(); } catch (e) { alert("No se pudo iniciar sesión: " + (e.code || e.message)); }
};
watchAuth(u => {
  ui.setUser(u);
  if (!u) { dispatchEvent(new Event("camaras-salida")); data = {}; fallo = ""; ui.closeForm(); $("#list").replaceChildren(); return render(); }
  if (data.Lore) render(); else load();
});
ui.drawFilter(SCHEMA[tab].estados);
ui.msg("Cargando…");
