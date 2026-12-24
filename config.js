// Configuración y esquema de datos. Si cambia una columna, se cambia aquí y en apps-script/Code.gs.
export const API = "https://script.google.com/macros/s/AKfycbxFfYQbj8tMB4zvkftexHTcC-DonmSotIvG9ArkZEFzGzLrnhwaU1GoysKaLOjaxxaJ/exec";
export const FIREBASE = { // pública por diseño: la protección real está en el Apps Script y en firebase/*.rules
  apiKey: "AIzaSyBozadqKxjOHbcmK5blYuhL2-tsaISypEs",
  authDomain: "poloproyectos.firebaseapp.com",
  projectId: "poloproyectos",
  storageBucket: "poloproyectos.firebasestorage.app",
  messagingSenderId: "1026689587549",
  appId: "1:1026689587549:web:73b99e5f68ae39907ef0b4",
  measurementId: "G-42D35HKNV6"
};
export const IMG_DIR = "imagenes/";
const LORE = ["CANON", "SUGERENCIA", "PENDIENTE"];
export const SCHEMA = {
  Lore:       { cols: ["id","categoria","titulo","texto","estado"], title: "titulo", long: ["texto"], st: "estado", estados: LORE },
  Historias:  { cols: ["id","titulo","perspectiva","personaje","momento","estado","resumen"], title: "titulo", long: ["resumen"], st: "estado", estados: LORE },
  Personajes: { cols: ["id","nombre","edad","sexo","oficio","idioma","clase","entorno","rasgos","valores","perfil","recursos","secreto","notas","historia_id"],
                title: "nombre", long: ["valores","perfil","recursos","secreto","notas"], traits: "rasgos",
                selects: { sexo: ["Mujer","Hombre","Otro"], clase: ["Pobreza","Baja","Media baja","Media","Media alta","Alta","Élite"] },
                refs: { historia_id: [["Historias","titulo"]] } },
  Imagenes:   { cols: ["id","archivo","historia","pagina","titulo","estado"], title: "titulo", long: [], st: "estado",
                estados: ["PENDIENTE","BORRADOR","FINAL"], image: "archivo", refs: { historia: [["Historias","titulo"]] } },
  // Privada: no viene en la lectura pública. El texto vive en Drive (ver apps-script/Notas.gs).
  Notas:      { cols: ["id","titulo","fecha","tipo","ref","resumen"], formCols: ["titulo","tipo","ref","texto"], title: "titulo", long: ["texto"], tall: ["texto"],
                st: "tipo", estados: ["nota","idea","reaccion"], privado: true, refs: { ref: [["Historias","titulo"],["Personajes","nombre"]] } },
  Cronologia: { cols: ["id","fecha","evento","notas","tipo"], title: "evento", long: ["evento","notas"], selects: { tipo: ["Principal","Secundario"] } },
  Episodios:  { cols: ["id","numero","titulo","resumen","estado"], title: "titulo", long: ["resumen"], st: "estado", estados: ["PENDIENTE","BORRADOR","TERMINADO"] },
  Estadisticas: { label: "Estadísticas de personajes", cols: ["id","nombre","primeros_momentos","dias_despues","mas_adelante","por_lugar","choca_con","estado"],
                title: "nombre", long: ["primeros_momentos","dias_despues","mas_adelante","por_lugar","choca_con"], st: "estado", estados: LORE,
                base: ["Hospitales","Escuelas","Bomberos","Gobierno"] },
  Pendientes: { cols: ["id","tema","detalle","resuelto"], title: "tema", long: ["detalle"] }
};

// Laboratorio de reacciones (del panel de personajes)
export const TRAITS = [["Apertura a lo nuevo"],["Autocontrol y responsabilidad"],["Extroversión"],["Amabilidad y empatía"],["Inestabilidad emocional"],["Tolerancia al estrés"]].map(x => x[0]);
export const ENTORNOS = ["Rural","Urbano","Prisión o institución","Otro"];
SCHEMA.Personajes.selects.entorno = ENTORNOS;
export const ESCENARIOS = [
  "07:45: encuentra la caja “JUGUETE” sin saber qué es",
  "Recibe el aviso del gobierno que dice que todo es desinformación",
  "Ve en su cámara una infidelidad o mentira grave de su pareja",
  "Descubre quién le hizo daño a un ser querido",
  "Su propio secreto queda expuesto ante alguien cercano",
  "Está en prisión cuando aparecen las cámaras",
  "Es funcionario o líder y puede ser expuesto por sus actos",
  "Un desconocido amenaza con mostrar su pasado",
  "Personalizado (escríbelo en detalles)"];
