// ===== Lo único que hay que editar =====
const SERVIDOR = "https://cadjr-licencias.cadjr.workers.dev";          // dirección del servidor de licencias, p. ej. "https://cadjr-licencias.SU-CUENTA.workers.dev"
const PAYPAL_CLIENT_ID = "Af3uaPcUKjZofURXrClrvintwsPDxkWcnRQUeE5q2FHPby8QSx3J2UtV5_T8vGKxYCJL6FQoqueF467A";  // Client ID de la app de PayPal (es público; el secreto va solo en el servidor)
const CONTACTO = "ventas.cadjr@gmail.com";          // correo de ventas y soporte
const PRECIOS = { anual: ["USD 15", "COP 59.900"], renovar: ["USD 13,50", "COP 53.910"], academica: ["USD 9", "COP 35.900"] }; // iguales a PRECIOS del servidor
const WOMPI = { anual: "", renovar: "", academica: "" }; // links de pago de Wompi (https://checkout.wompi.co/l/...)
// =======================================

for (const el of document.querySelectorAll("[data-contacto]"))
  el.innerHTML = CONTACTO ? `<a href="mailto:${CONTACTO}">${CONTACTO}</a>` : "el correo de contacto (próximamente)";

async function pedir(ruta, cuerpo) {
  const r = await fetch(SERVIDOR + ruta, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) });
  const d = await r.json().catch(() => ({ error: "servidor" }));
  if (!r.ok) throw new Error(d.error || "servidor");
  return d;
}

const ERRORES = {
  falta: "Escriba primero la clave de la licencia que quiere renovar.",
  clave: "Esa clave de licencia no existe. Revise que la copió completa.",
  vencida: "Esa licencia venció hace más de un mes y ya no tiene el descuento: compre una licencia anual nueva.",
  plan: "Esa clave no se puede renovar (la académica se compra de nuevo cada año, y una licencia anulada no se renueva).",
  pago: "El pago no aparece aprobado. Si ya le cobraron, escríbanos con el comprobante.",
};

function mostrarError(el, e) {
  el.innerHTML = `<p class="error"></p>`;
  el.firstChild.textContent = (ERRORES[e?.message] ?? "No se pudo completar la compra.") + (CONTACTO ? ` Contacto: ${CONTACTO}` : "");
}

function mostrarClave(el, d) {
  el.innerHTML = `<p><b>Su clave de licencia</b> (guárdela: también sirve para pasarla a otro equipo):</p><p class="clave"></p>
    <p>En CAD-JR escriba <b>LICENCIA</b> y péguela. Vigente hasta <span class="hasta"></span>.</p>`;
  el.querySelector(".clave").textContent = d.clave;
  el.querySelector(".hasta").textContent = d.hasta;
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
