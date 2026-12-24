// Menú lateral (☰) y aviso de guardado. Solo pantalla: escucha lo que avisa api.js.
const $ = s => document.querySelector(s);
const abrir = v => { document.body.classList.toggle("menu", v); $("#btn-menu").setAttribute("aria-expanded", v); };
$("#btn-menu").onclick = () => abrir(!document.body.classList.contains("menu"));
$("#velo").onclick = () => abrir(false);
addEventListener("keydown", e => { if (e.key === "Escape") abrir(false); });

let recienGuardado = false; // tras guardar se vuelve a leer: que eso no tape el "Guardado"
function estado(texto, clase = "") {
  for (const el of [$("#sync"), $("#sync-top")]) { el.textContent = texto; el.className = clase; }
}
addEventListener("camaras-sync", ({ detail: d }) => {
  const hora = new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
  const guarda = ["upsert", "delete", "nota_guardar", "nota_borrar"].includes(d.action);
  if (d.fase === "inicio") { if (guarda) estado("Guardando…"); return; }
  if (d.fase === "error") return estado((guarda ? "✗ No se guardó: " : "✗ No se pudo leer: ") + d.error, "mal");
  if (guarda) { recienGuardado = true; estado("✓ Guardado a las " + hora, "bien"); }
  else if (d.action === "leer") { if (!recienGuardado) estado("✓ Datos leídos a las " + hora, "bien"); recienGuardado = false; }
  if (d.info) for (const [id, url] of [["#ver-hoja", d.info.hoja], ["#ver-carpeta", d.info.carpeta]]) {
    const a = $(id); a.hidden = !url; if (url) a.href = url;
  }
});
addEventListener("camaras-salida", () => { estado("Sin sesión"); $("#ver-hoja").hidden = $("#ver-carpeta").hidden = true; });
