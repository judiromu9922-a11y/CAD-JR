// ===== Lo único que hay que editar =====
const SERVIDOR = "https://cadjr-licencias.cadjr.workers.dev";          // dirección del servidor de licencias, p. ej. "https://cadjr-licencias.SU-CUENTA.workers.dev"
const PAYPAL_CLIENT_ID = "BAACLGwn2f6scaiybGWQIla169ltSjnyVlHPJTooH7K0Oip32-kALG6EfAubgedG0oivEy2pldcCw_pBpg";  // Client ID de la app de PayPal (es público; el secreto va solo en el servidor)
const CONTACTO = "ventas.cadjr@gmail.com";          // correo de ventas y soporte
const PRECIOS = { mensual: ["USD 9", "COP 35.900"], anual: ["USD 90", "COP 359.900"], academica_mes: ["USD 5", "COP 19.900"], academica: ["USD 50", "COP 199.900"] }; // iguales a PRECIOS del servidor
const WOMPI = true; // el servidor tiene WOMPI_LLAVE_PUBLICA y WOMPI_INTEGRIDAD de producción
// =======================================

for (const el of document.querySelectorAll("[data-contacto]"))
  el.innerHTML = CONTACTO ? `<a href="mailto:${CONTACTO}">${CONTACTO}</a>` : "el correo de contacto (próximamente)";

async function pedir(ruta, cuerpo) {
  const r = await fetch(SERVIDOR + ruta, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) });
  const d = await r.json().catch(() => ({ error: "servidor" }));
  if (!r.ok) throw new Error(d.error || "servidor");
  return d;
}

// Versión de politica-datos.html; debe coincidir con POLITICA_DATOS del servidor.
const POLITICA_DATOS = "2026-12-28";
const ERRORES = {
  clave: "Esa clave de licencia no existe. Revise que la copió completa.",
  plan: "A esa clave no se le puede sumar este tiempo: es de otro tipo (profesional o académica) o está anulada. Borre la clave para comprar una licencia nueva.",
  pago: "El pago no aparece aprobado. Si ya le cobraron, escríbanos con el comprobante.",
  "correo-edu": "Ese no parece un correo institucional (por ejemplo usted@universidad.edu.co). Si su universidad usa otro dominio, escríbanos.",
  esperar: "Ya le enviamos un código hace poco. Espere un minuto (máximo 5 códigos al día).",
  codigo: "El código no es correcto o ya venció. Pida uno nuevo.",
  correo: "No pudimos enviar el correo en este momento. Intente de nuevo en unos minutos.",
  verificar: "Primero verifique su correo institucional (la verificación dura 1 hora).",
  "sin-aprobar": "Su correo institucional aún no está aprobado: envíe su certificado y espere nuestro aviso.",
  enlace: "El enlace del correo venció (dura 7 días): verifique su correo con un código.",
  datos: "Escriba su nombre completo y su universidad o institución.",
  aceptar: "Debe aceptar la política de datos y declarar que es mayor de edad.",
  "ya-solicitado": "Ya recibimos su solicitud hoy: responda el correo que le enviamos con su certificado.",
  "ya-academica": "Ese correo ya tiene una licencia académica vigente. Para sumarle tiempo, escriba su clave abajo.",
  wompi: "Wompi no está disponible en este momento. Intente más tarde o pague con PayPal.",
  "otro-correo": "Esa clave académica está a nombre de otro correo institucional. Verifique con el correo con que la compró.",
};

function mostrarError(el, e) {
  el.innerHTML = `<p class="error"></p>`;
  el.firstChild.textContent = (ERRORES[e?.message] ?? "No se pudo completar la compra.") + (CONTACTO ? ` Contacto: ${CONTACTO}` : "");
}

function mostrarClave(el, d) {
  el.innerHTML = `<p><b>Su clave de licencia</b> (guárdela: también sirve para pasarla a otro equipo; si pagó con PayPal, también le llega a su correo):</p><p class="clave"></p>
    <p>En CAD-JR escriba <b>LICENCIA</b> y péguela (si el tiempo se sumó a su clave, CAD-JR lo toma solo al conectarse). Vigente hasta <span class="hasta"></span>.</p>`;
  el.querySelector(".clave").textContent = d.clave;
  el.querySelector(".hasta").textContent = d.hasta;
  // Para quien cierra la página sin copiarla: al volver, la vuelve a ver (solo en este navegador)
  try { localStorage.setItem("cadjr-ultima-clave", JSON.stringify({ clave: d.clave, hasta: d.hasta })); } catch { }
}

let sdk;
function conPaypal(f) {
  sdk ??= new Promise((ok, mal) => {
    const s = document.createElement("script");
    s.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(PAYPAL_CLIENT_ID)}&currency=USD&components=buttons`;
    s.onload = ok; s.onerror = mal; document.head.append(s);
  });
  sdk.then(f);
}
