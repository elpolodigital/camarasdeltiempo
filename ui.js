// Solo dibuja. No sabe de red ni de sesión: recibe datos y callbacks.
import { IMG_DIR, TRAITS } from "./config.js";
import { pintar, tuerca } from "./tema.js";
const $ = s => document.querySelector(s);
export const h = (t, a = {}, ...k) => { const e = document.createElement(t); Object.assign(e, a); e.append(...k); return e; };
export const msg = t => $("#list").replaceChildren(h("p", { className: "msg" }, t));

export function drawTabs(names, tab, onPick, labels = {}) {
  $("#tabs").replaceChildren(...names.map(n => h("button", { className: n === tab ? "on" : "", onclick: () => onPick(n) }, labels[n] || n)));
}
export function drawFilter(estados) {
  const s = $("#st"); s.hidden = !estados;
  s.replaceChildren(h("option", { value: "" }, "Todos los estados"), ...(estados || []).map(e => h("option", { value: e }, e)));
}
export function drawList(rows, sc, canEdit, onEdit, links, onLink) {
  if (!rows.length) return msg("Sin resultados.");
  $("#list").replaceChildren(...rows.map(r => {
    const el = h("div", { className: "c", id: "r-" + r.id });
    if (sc.image) {
      const src = IMG_DIR + r[sc.image];
      el.append(h("a", { href: src, target: "_blank" }, h("img", { className: "img", loading: "lazy", src, alt: r[sc.title] || "",
        onerror: e => { e.target.replaceWith(h("div", { className: "img msg" }, "No se encontró " + src)); } })));
    }
    if (sc.st && r[sc.st]) el.append(h("span", { className: "tag " + r[sc.st] }, r[sc.st]));
    const contenido = () => [ h("h3", {}, r[sc.title] || "(sin título)"),
      ...sc.cols.filter(k => ![ "id", sc.title, sc.st, sc.image, links && "historia_id" ].includes(k) && r[k])
        .map(k => h("div", { className: "f" }, h("b", {}, k), k === sc.traits ? rasgosTexto(r[k]) : r[k])) ];
    el.append(...contenido());
    pintar(el, r.id);
    // La tarjeta es solo la miniatura: al tocarla se abre completa (las notas abren su editor, que trae el texto entero).
    const abrir = () => sc.privado && canEdit ? onEdit(r)
      : openView(r.id, contenido(), links ? links(r) : [], onLink, canEdit && (() => onEdit(r)));
    el.tabIndex = 0;
    el.onclick = e => { if (!e.target.closest("a")) abrir(); };
    el.onkeydown = e => { if (e.key === "Enter") abrir(); };
    return el;
  }));
}
function openView(id, partes, enlaces, onLink, onEdit) {
  const f = $("#frm"); f.oninput = null;
  f.replaceChildren(tuerca($("#dlg"), id), ...partes,
    ...enlaces.map(x => h("button", { type: "button", className: "go", onclick: () => { closeForm(); onLink(x); } }, "Ver historia: " + x.titulo)),
    h("div", { className: "row" }, onEdit ? h("button", { type: "button", className: "p", onclick: () => { closeForm(); onEdit(); } }, "Editar") : "",
      h("button", { value: "x" }, "Cerrar")));
  $("#dlg").showModal(); $("#dlg").scrollTop = 0;
}
const rasgosTexto = v => String(v || "").split(",").map((n, i) => (TRAITS[i] || "").split(" ")[0] + " " + n).join(" · ");
export function openForm(sc, row, options, onSave, onDelete, extra) {
  const f = $("#frm"); f.replaceChildren(tuerca($("#dlg"), row.id));
  (sc.formCols || sc.cols).filter(k => k !== "id").forEach(k => {
    if (k === sc.traits) {
      const hid = h("input", { type: "hidden", name: k, value: row[k] || "3,3,3,3,3,3" });
      const v = hid.value.split(",");
      f.append(h("label", {}, "Personalidad (1 bajo · 5 alto)"), hid, ...TRAITS.map((t, i) => {
        const n = h("b", {}, v[i] || "3");
        const r = h("input", { type: "range", min: 1, max: 5, value: v[i] || "3", oninput: () => { v[i] = r.value; n.textContent = r.value; hid.value = v.join(","); } });
        return h("div", { className: "tr" }, h("span", {}, t), r, n);
      }));
      return;
    }
    const opts = k === sc.st ? sc.estados : (sc.selects && sc.selects[k]) || options[k];
    const inp = opts ? h("select", { name: k }, h("option", { value: "" }, "—"), ...opts.map(o => h("option", { value: o, selected: row[k] === o }, o)))
      : sc.long.includes(k) ? h("textarea", { name: k, rows: (sc.tall || []).includes(k) ? 14 : 5, value: row[k] || "" })
      : h("input", { name: k, value: row[k] || "", placeholder: k === sc.image ? "ej. jerry-p1.webp (en /imagenes)" : "" });
    f.append(h("label", {}, k), inp);
  });
  const values = () => { const o = Object.assign({}, row); new FormData(f).forEach((v, k) => o[k] = v); return o; };
  if (extra) extra(f, values);
  f.append(h("div", { className: "row" },
    h("button", { className: "p", type: "button", onclick: () => onSave(values()) }, "Guardar"),
    h("button", { value: "x" }, "Cancelar"),
    onDelete ? h("button", { type: "button", onclick: () => confirm("¿Borrar este registro?") && onDelete(row) }, "Borrar") : ""));
  $("#dlg").showModal();
}
export function focusCard(id) {
  const el = document.getElementById("r-" + id);
  if (!el) return;
  el.classList.add("hl"); el.scrollIntoView({ block: "center" }); el.click();
}
export const closeForm = () => $("#dlg").close();
export const setUser = u => { $("#login").textContent = u ? "Salir" : "Entrar (editor)"; $("#who").textContent = u ? u.email : ""; };

// Botones por profesión o servicio, 6 por fila.
export function drawGrid(items, onPick) {
  $("#list").replaceChildren(h("div", { className: "grid6" }, ...items.map(x =>
    h("button", { type: "button", className: x.id ? "" : "vacio", id: "r-" + (x.id || x.nombre), onclick: () => onPick(x) },
      h("strong", {}, x.nombre || "(sin nombre)"), h("span", {}, x.id ? x.estado || "" : "Sin llenar")))));
  items.forEach(x => x.id && pintar(document.getElementById("r-" + x.id), x.id));
}
export function viewCard(id, partes, onEdit) { openView(id, partes, [], null, onEdit); }
