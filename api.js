// Comunicación con el Apps Script. Sin DOM.
import { API } from "./config.js";
import { freshToken } from "./auth.js";
const avisar = detail => dispatchEvent(new CustomEvent("camaras-sync", { detail }));
async function post(payload) {
  const action = payload.action;
  avisar({ action, fase: "inicio" });
  try {
    const r = await enviar(payload);
    avisar({ action, fase: "bien", info: r._info });
    return r;
  } catch (e) { avisar({ action, fase: "error", error: e.message }); throw e; }
}
async function enviar(payload) {
  payload.token = await freshToken(); // el de Firebase vence cada hora y aquí se renueva solo
  const r = await (await fetch(API, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(payload) })).json();
  if (r.error) throw new Error(r.error);
  return r;
}
export const readAll = () => post({ action: "leer" });
export const write = (token, tab, action, row) => post({ token, tab, action, row });
export const listarNotas = token => post({ token, action: "nota_listar" });
export const leerNota = (token, id) => post({ token, action: "nota_leer", id });
export const guardarNota = (token, row) => post({ token, action: "nota_guardar", row });
export const borrarNota = (token, id) => post({ token, action: "nota_borrar", id });
