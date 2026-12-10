const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = n => "$" + Math.round(n).toLocaleString("es-AR");
const KEY = "cotifest-cart";

let cart = [];
try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { cart = []; }
// Carrito guardado de versiones anteriores: se descarta lo que ya no existe o está dañado
if (!Array.isArray(cart)) cart = [];
cart = cart.filter(l => l && PRODUCTOS.some(p => p.id === l.id) && l.qty > 0);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} };

const state = { cat: "Todos", q: "", sel: {} };
const inCat = (p, c) => [].concat(p.cat).includes(c);
const EXT = ["jpg", "png", "jpeg", "webp", "JPG", "PNG"];
window.nextImg = el => { const i = +el.dataset.i + 1; if (i < EXT.length) { el.dataset.i = i; el.src = el.dataset.b + "." + EXT[i]; } else el.replaceWith(Object.assign(document.createElement("span"), { textContent: el.dataset.e })); };
const prod = id => PRODUCTOS.find(p => p.id === id);
// Precio según la opción elegida (color o tamaño). Si el producto no tiene precios por opción, usa el precio base.
const priceOf = (p, opt) => (p.precios && p.precios[opt]) || p.precio;
const optLabel = p => p.etiqueta || "Color";
const inCart = id => cart.filter(l => l.id === id).reduce((s, l) => s + l.qty, 0);

/* ---------- Datos fijos del negocio ---------- */
$("#addr").innerHTML = CONFIG.direccion + (CONFIG.referencia ? `<small class="ref">📍 ${CONFIG.referencia}</small>` : "");
$("#waLink").href = `https://wa.me/${CONFIG.whatsapp}`;
$("#map").src = "https://www.google.com/maps?q=" + encodeURIComponent(CONFIG.direccion) + "&output=embed";
$("#year").textContent = new Date().getFullYear();

/* ---------- Portada: banda, temporadas y animaciones ---------- */
const WA = `https://wa.me/${CONFIG.whatsapp}`;
$("#waHero").href = WA;
$("#rentLink").href = WA + "?text=" + encodeURIComponent("Hola Cotifest! Quiero consultar disponibilidad para alquilar: ");
const DOTS = ["#ffc233", "#ec4899", "#2f6fe0", "#6bcf5f", "#9b5de5"];
const RUBROS = ["Alquiler de vajilla y mantelería", "Decoración de eventos", "Globos con helio", "Disfraces", "Piñatas", "Repostería", "Artículos de librería"];
const banda = RUBROS.map((r, i) => `<span>${r}</span><i style="background:${DOTS[i % 5]}"></i>`).join("");
$("#ticker").innerHTML = banda + banda;

const SEASONS = [
  { cat: "Navidad", t: "Navidad", s: "Árbol, guirnaldas y bolas", e: "⭐", bg: "#0f4a36" },
  { cat: "Año Nuevo", t: "Año Nuevo", s: "Brindis, globos 2027 y fluo", e: "🥂", bg: "#4a2a8a" },
  { cat: "Egresados", t: "Egresados", s: "Kits, birretes y confeti", e: "🎓", bg: "#14213d" },
  { cat: "Helio", t: "Globos con helio", s: "Inflados en el momento", e: "🎈", bg: "#0a7f93" }
];
$("#seasons").innerHTML = SEASONS.filter(x => PRODUCTOS.some(p => inCat(p, x.cat))).map(x => {
  const n = PRODUCTOS.filter(p => inCat(p, x.cat)).length;
  return `<button class="season" type="button" data-cat="${x.cat}" style="background:${x.bg}"><span class="se" aria-hidden="true">${x.e}</span><b>${x.t}</b><span>${x.s}</span><em>${n} productos</em></button>`;
}).join("");
$$("[data-cat]").forEach(b => b.onclick = () => { setCat(b.dataset.cat); $("#tienda").scrollIntoView(); });

// Globos de la portada
const heroEl = $(".hero");
[["#ec4899", 50, 10, 1.05, 5], ["#2f6fe0", 66, 16, 1.25, 6], ["#9b5de5", 58, 50, .85, 4.5], ["#6bcf5f", 85, -4, 1.1, 5.5],
 ["#ffc233", 76, 46, 1, 6.5], ["#ef4b5f", 91, 33, .9, 5], ["#22c3dd", 47, 62, .8, 7], ["#ec4899", 73, 68, .7, 4.8],
 ["#2f6fe0", 87, 64, .85, 6.2], ["#9b5de5", 55, -3, .75, 5.2], ["#ffc233", 94, 8, .7, 4.2], ["#6bcf5f", 64, 78, .65, 6.8]]
  .forEach(([c, l, t, s, d]) => {
    const b = document.createElement("div");
    b.className = "balloon";
    b.style.cssText = `--c:${c};--s:${s};left:${l}%;top:${t}%;--d:${d}s`;
    heroEl.prepend(b);
  });

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  // Flecos que se mueven con el mouse o el dedo
  const cv = $("#streamers"), cx = cv.getContext("2d");
  let w, h, strands = [];
  const ptr = { x: 0, y: 0, vx: 0, on: false };
  const sizeHero = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = heroEl.clientWidth; h = heroEl.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gap = w < 760 ? 11 : 9;
    strands = Array.from({ length: Math.round(w / gap) }, (_, i) => ({
      x: i * gap + Math.random() * gap, L: h * (.22 + Math.random() * .72), a: 0, v: 0, ph: Math.random() * 6.28,
      c: Math.random() < .6 ? "rgba(255,255,255,.5)" : "rgba(79,214,235,.75)"
    }));
  };
  const setP = (x, y) => {
    const r = heroEl.getBoundingClientRect(), nx = x - r.left;
    ptr.vx = ptr.on ? nx - ptr.x : 0; ptr.x = nx; ptr.y = y - r.top; ptr.on = true;
  };
  heroEl.addEventListener("pointermove", e => setP(e.clientX, e.clientY));
  heroEl.addEventListener("touchstart", e => { setP(e.touches[0].clientX, e.touches[0].clientY); ptr.vx = 6; }, { passive: true });
  heroEl.addEventListener("touchmove", e => setP(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  ["pointerleave", "touchend", "touchcancel"].forEach(ev => heroEl.addEventListener(ev, () => { ptr.on = false; }));

  // Confeti suave en toda la página
  const cf = $("#confetti"), fx = cf.getContext("2d");
  let cw, ch, bits = [];
  const sizeConf = () => {
    cw = cf.width = innerWidth; ch = cf.height = innerHeight;
    bits = Array.from({ length: 36 }, () => ({ x: Math.random() * cw, y: Math.random() * ch, s: 4 + Math.random() * 5, v: .5 + Math.random() * 1, r: Math.random() * 6, c: DOTS[Math.floor(Math.random() * 5)] }));
  };

  let t = 0;
  const frame = () => {
    t += .016;
    if (heroEl.getBoundingClientRect().bottom > 0) {
      cx.clearRect(0, 0, w, h);
      const wind = w < 760 ? .05 : .03, R = 80;
      ptr.vx *= .85;
      strands.forEach(s => {
        const d = ptr.x - s.x;
        if (ptr.on && Math.abs(d) < R && ptr.y < s.L + 30) {
          const k = 1 - Math.abs(d) / R;
          s.v += k * (ptr.vx * .0022 + (d > 0 ? -.0035 : .0035));
        }
        s.v += (Math.sin(t * .9 + s.ph) * wind - s.a) * .02;
        s.v *= .95; s.a = Math.max(-1.2, Math.min(1.2, s.a + s.v));
        const tx = s.x + Math.sin(s.a) * s.L, ty = Math.cos(s.a) * s.L;
        cx.strokeStyle = s.c; cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(s.x, 0);
        cx.quadraticCurveTo(s.x + Math.sin(s.a * .5) * s.L * .5, s.L * .5, tx, ty); cx.stroke();
      });
    }
    fx.clearRect(0, 0, cw, ch);
    bits.forEach(b => {
      fx.save(); fx.translate(b.x, b.y); fx.rotate(b.r); fx.fillStyle = b.c; fx.globalAlpha = .75; fx.fillRect(0, 0, b.s, b.s * .55); fx.restore();
      b.y += b.v; b.r += .02; b.x += Math.sin(b.y / 40) * .3; if (b.y > ch) { b.y = -10; b.x = Math.random() * cw; }
    });
    requestAnimationFrame(frame);
  };
  const resize = () => { sizeHero(); sizeConf(); };
  resize(); addEventListener("resize", resize); frame();
}

/* ---------- Catálogo ---------- */
const cats = ["Todos", ...new Set(PRODUCTOS.flatMap(p => [].concat(p.cat)))];
function setCat(c) { state.cat = c; renderChips(); renderGrid(); }
function renderChips() {
  $("#chips").innerHTML = cats.map(c => `<button class="chip" type="button" aria-pressed="${c === state.cat}" data-c="${c}">${c}</button>`).join("");
  $$(".chip").forEach(b => b.onclick = () => setCat(b.dataset.c));
}
function renderGrid() {
  const q = state.q.trim().toLowerCase();
  const list = PRODUCTOS.filter(p => (state.cat === "Todos" || inCat(p, state.cat)) &&
    (!q || (p.nombre + " " + p.desc).toLowerCase().includes(q)));
  $("#empty").hidden = list.length > 0;
  $("#grid").innerHTML = list.map(p => {
    const left = p.stock - inCart(p.id);
    const badge = p.stock === 0 ? `<span class="badge">Sin stock</span>` : p.stock <= 5 ? `<span class="badge low">Últimas ${p.stock}</span>` : p.top ? `<span class="badge top">Más pedido</span>` : "";
    if (p.colores && !state.sel[p.id]) state.sel[p.id] = p.colores[0];
    const base = (p.imgs && p.imgs[state.sel[p.id]]) || p.img;
    const hasExt = base && /\.\w{3,4}$/.test(base);
    const media = base ? `<img src="${hasExt ? base : base + ".jpg"}" data-b="${hasExt ? base.replace(/\.\w+$/, "") : base}" data-i="${hasExt ? EXT.length - 1 : 0}" data-e="${p.emoji}" alt="${p.nombre}" loading="lazy" onerror="nextImg(this)">` : `<span aria-hidden="true">${p.emoji}</span>`;
    if (p.colores && !state.sel[p.id]) state.sel[p.id] = p.colores[0];
    const sw = !p.colores ? "" : p.precios
      ? `<div class="sizes" role="radiogroup" aria-label="${optLabel(p)}">${p.colores.map(c =>
        `<label><input type="radio" name="c${p.id}" value="${c}" ${state.sel[p.id] === c ? "checked" : ""}><span>${c}</span></label>`).join("")}</div>`
      : `<div class="swatches" role="radiogroup" aria-label="Color">${p.colores.map(c =>
        `<label title="${c}"><input type="radio" name="c${p.id}" value="${c}" ${state.sel[p.id] === c ? "checked" : ""}><span style="background:${COLORES[c] || "#ccc"}"></span></label>`).join("")}</div><div class="csel">Color: <b>${state.sel[p.id]}</b></div>`;
    return `<article class="card" data-id="${p.id}"><div class="tile" style="background:${p.bg}" role="button" tabindex="0" aria-label="Ver ${p.nombre} en grande">${media}${badge}<span class="zoom" aria-hidden="true">Ver</span></div>
      <div class="body"><h3>${p.nombre}</h3><p>${p.desc}</p>${sw}
      <div class="price">${money(priceOf(p, state.sel[p.id]))}</div>
      <button class="btn" type="button" data-add="${p.id}" ${left <= 0 ? "disabled" : ""}>${p.stock === 0 ? "Sin stock" : left <= 0 ? "Ya tenés todo el stock" : "Agregar al carrito"}</button></div></article>`;
  }).join("");
  $$("[data-add]").forEach(b => b.onclick = () => add(+b.dataset.add));
  $$("#grid .swatches input, #grid .sizes input").forEach(i => i.onchange = () => { state.sel[+i.name.slice(1)] = i.value; renderGrid(); });
}
$("#search").oninput = e => { state.q = e.target.value; renderGrid(); };

/* ---------- Aviso al agregar ---------- */
const toastEl = Object.assign(document.createElement("div"), { className: "toast" });
toastEl.setAttribute("role", "status"); document.body.append(toastEl);
let toastT;
function toast(m) { toastEl.textContent = m; toastEl.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("show"), 1800); }

/* ---------- Ver producto en grande ---------- */
const lb = document.createElement("div");
lb.className = "lb"; lb.hidden = true;
lb.innerHTML = `<div class="lb-box" role="dialog" aria-modal="true" aria-label="Producto"><button class="lb-x" type="button" aria-label="Cerrar">×</button><div class="lb-img"></div><div class="lb-info"></div></div>`;
document.body.append(lb);
function closeLb() { if (!lb.hidden) { lb.hidden = true; document.body.style.overflow = ""; } }
function openLb(id, src) {
  const p = prod(id), color = p.colores ? state.sel[id] : "";

  // Si tiene varias imágenes, las muestra todas.
  const fotos = p.imagenes && p.imagenes.length
    ? p.imagenes
    : [src || p.img];

  const rutaFoto = ruta =>
    /\.\w{3,4}$/.test(ruta) ? ruta : ruta + ".jpg";

  const principal = $(".lb-img", lb);
  principal.style.background = p.bg;

  principal.innerHTML = `
    <img id="fotoPrincipal"
      src="${rutaFoto(fotos[0])}"
      alt="${p.nombre}"
      style="max-width:100%;max-height:350px;object-fit:contain;">
  `;

  $(".lb-info", lb).innerHTML = `
    <h3>${p.nombre}</h3>
    <p>${p.desc}</p>

    ${fotos.length > 1 ? `
      <div class="lb-thumbs" style="display:flex;gap:8px;overflow-x:auto;margin:12px 0;">
        ${fotos.map((foto, i) => `
          <button type="button" data-foto="${i}"
            style="padding:3px;border:2px solid ${i === 0 ? '#07869a' : '#ddd'};border-radius:8px;background:white;flex-shrink:0;">
            <img src="${rutaFoto(foto)}" alt="Foto ${i + 1}"
              style="width:65px;height:65px;object-fit:cover;border-radius:5px;">
          </button>
        `).join("")}
      </div>
    ` : ""}

    ${color ? `<div class="csel">${optLabel(p)}: <b>${color}</b></div>` : ""}

    <div class="price">${money(priceOf(p, color))}</div>

    <button class="btn" type="button" id="lbAdd"
      ${inCart(id) >= p.stock ? "disabled" : ""}>
      Agregar al carrito
    </button>
  `;

  // Cambiar la foto principal al tocar las miniaturas.
  $$("[data-foto]", lb).forEach(b => {
    b.onclick = () => {
      $("#fotoPrincipal", lb).src = rutaFoto(fotos[+b.dataset.foto]);

      $$("[data-foto]", lb).forEach(x => {
        x.style.borderColor = "#ddd";
      });

      b.style.borderColor = "#07869a";
    };
  });

  $("#lbAdd", lb).onclick = e => {
    add(id);
    const b = e.currentTarget;
    b.textContent = "¡Agregado! ✓";
    b.classList.add("ok");

    if (inCart(id) >= p.stock) b.disabled = true;

    setTimeout(() => {
      if (b.isConnected && !b.disabled) {
        b.textContent = "Agregar otro";
        b.classList.remove("ok");
      }
    }, 1500);
  };

  lb.hidden = false;
  document.body.style.overflow = "hidden";
  $(".lb-x", lb).focus();
}
lb.addEventListener("click", e => { if (e.target === lb || e.target.closest(".lb-x")) closeLb(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeLb(); });
const openFromTile = t => { const img = $("img", t); openLb(+t.closest(".card").dataset.id, img ? img.currentSrc || img.src : ""); };
$("#grid").addEventListener("click", e => { const t = e.target.closest(".tile"); if (t) openFromTile(t); });
$("#grid").addEventListener("keydown", e => { const t = e.target.closest(".tile"); if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openFromTile(t); } });

/* ---------- Carrito ---------- */
function add(id) {
  const p = prod(id);
  if (inCart(id) >= p.stock) return;
  const color = p.colores ? state.sel[id] : "";
  const l = cart.find(x => x.id === id && x.color === color);
  l ? l.qty++ : cart.push({ id, color, qty: 1 });
  update();
  toast("✓ " + p.nombre + " agregado a tu pedido");
  const b = $("#openCart"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
}
function change(i, d) {
  const l = cart[i], p = prod(l.id);
  if (d > 0 && inCart(l.id) >= p.stock) return;
  l.qty += d;
  if (l.qty <= 0) cart.splice(i, 1);
  update();
}
function update() {
  save();
  $("#cartCount").textContent = cart.reduce((s, l) => s + l.qty, 0);
  renderGrid(); renderCart();
}
function openCart(o) {
  $("#cart").classList.toggle("open", o);
  $("#cart").setAttribute("aria-hidden", !o);
  $("#overlay").hidden = !o;
  if (o) $("#closeCart").focus(); else $("#openCart").focus();
}
$("#openCart").onclick = () => openCart(true);
$("#closeCart").onclick = $("#overlay").onclick = () => openCart(false);
document.addEventListener("keydown", e => { if (e.key === "Escape") openCart(false); });

const form = $("#orderForm");
$("#zona").innerHTML = CONFIG.envios.map((e, i) => `<option value="${i}">${e.zona}${e.costo == null ? " (a coordinar)" : " · " + money(e.costo)}</option>`).join("");
const val = n => form.elements[n].value;
$$("input[name=entrega],input[name=pago],#zona").forEach(el => el.onchange = renderCart);

function totals() {
  const sub = cart.reduce((s, l) => s + priceOf(prod(l.id), l.color) * l.qty, 0);
  const envio = val("entrega") === "envio" ? CONFIG.envios[+$("#zona").value] : null;
  const costo = envio && envio.costo != null ? envio.costo : 0;
  const total = sub + costo;
  const senia = val("pago") === "efectivo" ? total * CONFIG.senia : 0;
  return { sub, envio, costo, total, senia };
}
function renderCart() {
  $("#cartItems").innerHTML = cart.length ? cart.map((l, i) => {
    const p = prod(l.id);
    return `<div class="line"><div><b>${p.nombre}</b>${l.color ? `<br><small>${optLabel(p)}: ${l.color}</small>` : ""}<br><button class="rm" type="button" data-rm="${i}">Quitar</button></div>
      <div class="qty"><button type="button" data-d="-1" data-i="${i}" aria-label="Menos">−</button><span>${l.qty}</span><button type="button" data-d="1" data-i="${i}" aria-label="Más" ${inCart(l.id) >= p.stock ? "disabled" : ""}>+</button></div>
      <small>${money(priceOf(p, l.color))} c/u</small><b style="text-align:right">${money(priceOf(p, l.color) * l.qty)}</b></div>`;
  }).join("") : `<p class="cart-empty">Tu carrito está vacío. Agregá productos desde la tienda.</p>`;
  $$("[data-d]").forEach(b => b.onclick = () => change(+b.dataset.i, +b.dataset.d));
  $$("[data-rm]").forEach(b => b.onclick = () => { cart.splice(+b.dataset.rm, 1); update(); });

  const envio = val("entrega") === "envio";
  $("#envioBox").hidden = !envio;
  // Con envío solo se puede pagar online
  $("#optEfectivo").classList.toggle("off", envio);
  form.elements.pago[1].disabled = envio;
  if (envio && val("pago") === "efectivo") form.elements.pago[0].checked = true;

  const t = totals();
  $("#totals").innerHTML = `<dt>Productos</dt><dd>${money(t.sub)}</dd>` +
    (envio ? `<dt>Envío</dt><dd>${t.envio.costo == null ? "A coordinar" : money(t.costo)}</dd>` : "") +
    `<dt class="big">Total</dt><dd class="big">${money(t.total)}</dd>` +
    (t.senia ? `<dt>Seña ahora (${Math.round(CONFIG.senia * 100)}%)</dt><dd><b>${money(t.senia)}</b></dd><dt>Resto al retirar</dt><dd>${money(t.total - t.senia)}</dd>` : "");
}

form.onsubmit = e => {
  e.preventDefault();
  const msg = $("#msg"); msg.textContent = "";
  if (!cart.length) return msg.textContent = "Agregá al menos un producto al carrito.";
  if (!$("#name").value.trim()) return msg.textContent = "Escribí tu nombre para armar el pedido.";
  const envio = val("entrega") === "envio";
  if (envio && !$("#direccion").value.trim()) return msg.textContent = "Escribí la dirección de entrega.";
  const t = totals();
  const lines = cart.map(l => { const p = prod(l.id); return `• ${l.qty} x ${p.nombre}${l.color ? " (" + l.color + ")" : ""} - ${money(priceOf(p, l.color) * l.qty)}`; });
  const texto = [
    `Hola Cotifest! Soy ${$("#name").value.trim()} y quiero hacer este pedido:`, "", ...lines, "",
    `Productos: ${money(t.sub)}`,
    envio ? `Envío a ${t.envio.zona}, ${$("#direccion").value.trim()}: ${t.envio.costo == null ? "a coordinar" : money(t.costo)}` : "Retiro en el local",
    `Total: ${money(t.total)}`,
    val("pago") === "efectivo"
      ? `Pago: efectivo. Seña del ${Math.round(CONFIG.senia * 100)}%: ${money(t.senia)}. Resto al retirar: ${money(t.total - t.senia)}.`
      : CONFIG.linkMercadoPago ? `Pago online con Mercado Pago: ${CONFIG.linkMercadoPago}` : "Pago online con Mercado Pago: ¿me pasan el link de pago?"
  ].join("\n");
  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
};

renderChips(); update();


/* ---------- Cómo comprar: pasos interactivos ---------- */
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const stepper = $("#stepper"), panel = $("#stepPanel");
const SENIA = Math.round(CONFIG.senia * 100);
const demo = { color: PRODUCTOS[0].colores ? PRODUCTOS[0].colores[0] : "", ent: 0, pago: 0, total: 20000 };
let curStep = 0, auto = true, timers = [];
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
const later = (fn, ms) => timers.push(setTimeout(fn, reduce ? 0 : ms));
const stopAuto = () => { if (auto) { auto = false; stepper.classList.remove("playing"); stepper.classList.add("manual"); } };

function stepPick() {
  const p = prod(1);
  panel.innerHTML = `<div class="demo-pick">
      <div class="mini-img" id="miniImg"></div>
      <div class="mini-body">
        <small class="tag">Probalo acá</small>
        <h3>${p.nombre}</h3>
        <div class="swatches" role="radiogroup" aria-label="Color">${p.colores.map(c => `<label title="${c}"><input type="radio" name="dc" value="${c}" ${c === demo.color ? "checked" : ""}><span style="background:${COLORES[c] || "#ccc"}"></span></label>`).join("")}</div>
        <div class="csel">Color: <b id="miniColor">${demo.color}</b></div>
        <div class="mini-row"><strong>${money(p.precio)}</strong><button class="btn" id="demoAdd" type="button">Agregar al pedido</button></div>
      </div></div>
    <p class="hint">Elegís el color en cada producto y lo sumás al pedido. Podés cambiar cantidades cuando quieras. <a href="#tienda">Ir al catálogo →</a></p>`;
  const setImg = () => {
    const el = $("#miniImg"), src = (p.imgs && p.imgs[demo.color]) || p.img;
    el.style.background = p.bg;
    el.innerHTML = `<img alt="${p.nombre} en color ${demo.color}" src="${src}.jpeg" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'${p.emoji}'}))">`;
  };
  setImg();
  $$("[name=dc]", panel).forEach(i => i.onchange = () => { stopAuto(); demo.color = i.value; $("#miniColor").textContent = i.value; setImg(); });
  $("#demoAdd").onclick = e => {
    stopAuto(); state.sel[1] = demo.color; add(1);
    const b = e.currentTarget; b.textContent = "¡Agregado! ✓"; b.classList.add("ok");
    setTimeout(() => { if (b.isConnected) { b.textContent = "Agregar otro"; b.classList.remove("ok"); } }, 1600);
  };
}

function stepPay() {
  panel.innerHTML = `<div class="pay">
    <div class="paycol"><h3>Entrega</h3>
      <div class="seg" id="segEnt"><button type="button" class="on">Retiro en el local</button><button type="button">Envío</button></div>
      <div class="detail" id="entDetail"></div></div>
    <div class="paycol"><h3>Pago</h3>
      <div class="seg" id="segPago"><button type="button" class="on">Mercado Pago</button><button type="button">Efectivo</button></div>
      <div class="detail" id="pagoDetail"></div></div></div>`;
  const renderEnt = () => {
    $$("#segEnt button").forEach((b, i) => b.classList.toggle("on", i === demo.ent));
    $$("#segPago button")[1].disabled = demo.ent === 1;
    $$("#segPago button")[1].title = demo.ent === 1 ? "Con envío se paga online" : "";
    if (demo.ent === 1 && demo.pago === 1) demo.pago = 0;
    $("#entDetail").innerHTML = demo.ent === 0
      ? `<p>📍 <b>${CONFIG.direccion}</b></p><p>Los globos con helio los inflamos en el momento.</p>`
      : `<ul class="zones">${CONFIG.envios.map(e => `<li><span>${e.zona}</span><b>${e.costo == null ? "A coordinar" : money(e.costo)}</b></li>`).join("")}</ul><p class="note">Con envío se paga online.</p>`;
    renderPago();
  };
  const renderPago = () => {
    $$("#segPago button").forEach((b, i) => b.classList.toggle("on", i === demo.pago));
    if (demo.pago === 0) { $("#pagoDetail").innerHTML = `<p>Pagás online con <b>Mercado Pago</b> y listo. Te pasamos el link por WhatsApp.</p>`; return; }
    $("#pagoDetail").innerHTML = `<p>Reservás con una seña del <b>${SENIA}%</b> y abonás el resto al retirar. Probá con tu total:</p>
      <label class="calc">$ <input id="calcIn" type="number" inputmode="numeric" min="0" step="500" value="${demo.total}" aria-label="Total de tu pedido"></label>
      <dl class="calc-out"><dt>Seña ahora</dt><dd id="cSenia"></dd><dt>Resto al retirar</dt><dd id="cResto"></dd></dl>`;
    const upd = () => { const t = Math.max(0, +$("#calcIn").value || 0); demo.total = t; $("#cSenia").textContent = money(t * CONFIG.senia); $("#cResto").textContent = money(t - t * CONFIG.senia); };
    $("#calcIn").oninput = () => { stopAuto(); upd(); }; upd();
  };
  $$("#segEnt button").forEach((b, i) => b.onclick = () => { stopAuto(); demo.ent = i; renderEnt(); });
  $$("#segPago button").forEach((b, i) => b.onclick = () => { stopAuto(); demo.pago = i; renderPago(); });
  renderEnt();
}

function stepChat() {
  const p = prod(1);
  panel.innerHTML = `<div class="chatwrap">
    <div class="phone" aria-label="Ejemplo de conversación de WhatsApp"><div class="phone-top"><span class="av">C</span><div><b>${CONFIG.nombre}</b><small>en línea</small></div></div>
      <div class="chat" id="chat"></div></div>
    <div class="chat-side"><h3>Y listo</h3>
      <p>Tu pedido se arma solo con lo que elegiste y se abre en WhatsApp para que lo envíes. Nosotros lo confirmamos con vos.</p>
      <div class="actions"><button class="btn" id="openCartDemo" type="button">Armar mi pedido</button><a class="btn ghost-d" href="${WA}" target="_blank" rel="noopener">Escribirnos ahora</a></div></div></div>`;
  const chat = $("#chat");
  const bubble = (cls, html) => { const d = document.createElement("div"); d.className = "bub " + cls; d.innerHTML = html; chat.append(d); chat.scrollTop = chat.scrollHeight; return d; };
  const typing = () => bubble("in typing", "<i></i><i></i><i></i>");
  const msgs = [
    () => bubble("out", `Hola Cotifest! Quiero hacer este pedido:<br>• 1 x ${p.nombre} (${demo.color || "Negro y plata"}) - ${money(p.precio)}<br>Retiro en el local<br><b>Total: ${money(p.precio)}</b>`),
    () => { const t = typing(); later(() => t.remove(), 1300); },
    () => bubble("in", `¡Hola! Recibimos tu pedido ✅ Lo tenemos separado.`),
    () => bubble("in", `Te esperamos en ${CONFIG.direccion.split(",")[0]} 🎈`)
  ];
  const delays = [300, 1100, 2500, 3700];
  msgs.forEach((m, i) => later(m, delays[i]));
  $("#openCartDemo").onclick = () => { stopAuto(); openCart(true); };
}

const STEPS = [stepPick, stepPay, stepChat];
function goStep(i, user) {
  if (user) stopAuto();
  clearTimers(); curStep = i;
  $$(".stepbtn", stepper).forEach((b, k) => {
    const on = k === i;
    b.classList.toggle("done", k < i); b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1;
    if (on) { b.classList.remove("active"); void b.offsetWidth; b.classList.add("active"); } else b.classList.remove("active");
  });
  panel.setAttribute("aria-labelledby", "tab" + i);
  panel.classList.remove("swap"); void panel.offsetWidth; panel.classList.add("swap");
  STEPS[i]();
}
$$(".stepbtn", stepper).forEach(b => {
  b.onclick = () => goStep(+b.dataset.s, true);
  b.onkeydown = e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { const n = (curStep + d + 3) % 3; goStep(n, true); $("#tab" + n).focus(); } };
  $(".bar", b).addEventListener("animationend", () => { if (auto) goStep((curStep + 1) % 3); });
});
goStep(0);
// El avance automático solo corre mientras se ve la sección y el mouse no está encima
let seen = false, over = false;
const syncPlay = () => stepper.classList.toggle("playing", auto && seen && !over);
stepper.addEventListener("pointerenter", () => { over = true; syncPlay(); });
stepper.addEventListener("pointerleave", () => { over = false; syncPlay(); });
stepper.addEventListener("focusin", () => { over = true; syncPlay(); });
stepper.addEventListener("focusout", () => { over = false; syncPlay(); });

/* ---------- El local: estado abierto/cerrado, mapa y acciones ---------- */
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const sched = DIAS.map(() => []);
CONFIG.horarios.forEach(([d, h]) => {
  const k = d.toLowerCase(), days = k.includes("lunes a viernes") ? [1, 2, 3, 4, 5] : k.includes("sábado") || k.includes("sabado") ? [6] : k.includes("domingo") ? [0] : [];
  const ranges = [...h.matchAll(/(\d{1,2})(?::(\d{2}))?\s*a\s*(\d{1,2})(?::(\d{2}))?/g)].map(m => [+m[1] * 60 + +(m[2] || 0), +m[3] * 60 + +(m[4] || 0)]);
  days.forEach(x => sched[x] = ranges);
});
const hasSched = sched.some(r => r.length);
const hh = m => (m % 60 ? Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0") : Math.floor(m / 60)) + " hs";
function nowAR() {
  const f = new Intl.DateTimeFormat("en-US", { timeZone: "America/Argentina/Buenos_Aires", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
  const g = t => f.find(x => x.type === t).value;
  return { d: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(g("weekday")), m: (+g("hour") % 24) * 60 + +g("minute") };
}
function drawHours() {
  const { d } = nowAR();
  $("#hoursLocal").innerHTML = CONFIG.horarios.map(([day, h]) => {
    const k = day.toLowerCase(), today = k.includes("lunes a viernes") ? d >= 1 && d <= 5 : k.includes("sábado") ? d === 6 : k.includes("domingo") ? d === 0 : false;
    return `<li class="${today ? "today" : ""}"><span>${day}${today ? " <em>Hoy</em>" : ""}</span><b>${h}</b></li>`;
  }).join("");
}
function drawOpen() {
  const el = $("#openBadge"); if (!hasSched) return;
  const { d, m } = nowAR(); let txt, open = false;
  const cur = sched[d].find(([a, b]) => m >= a && m < b), next = sched[d].find(([a]) => m < a);
  if (cur) { open = true; txt = `Abierto ahora · cerramos a las ${hh(cur[1])}`; }
  else if (next) txt = `Cerrado · abrimos hoy a las ${hh(next[0])}`;
  else { let n = 1; while (n < 8 && !sched[(d + n) % 7].length) n++; txt = n < 8 ? `Cerrado · abrimos ${n === 1 ? "mañana" : "el " + DIAS[(d + n) % 7]} a las ${hh(sched[(d + n) % 7][0][0])}` : "Cerrado"; }
  el.hidden = false; el.className = "openbadge " + (open ? "open" : "closed"); el.innerHTML = `<i></i>${txt}`;
}
drawHours(); drawOpen(); setInterval(() => { drawHours(); drawOpen(); }, 60000);

$("#dirLink").href = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(CONFIG.direccion);
$("#copyAddr").onclick = async e => {
  const b = e.currentTarget, old = b.textContent;
  try { await navigator.clipboard.writeText(CONFIG.direccion); b.textContent = "¡Copiada! ✓"; } catch (_) { b.textContent = "Seleccioná y copiá"; }
  setTimeout(() => b.textContent = old, 1800);
};
$("#mapCover").onclick = () => $("#mapFrame").classList.add("live");
$("#mapFrame").addEventListener("pointerleave", () => { if (matchMedia("(hover:hover)").matches) $("#mapFrame").classList.remove("live"); });

/* ---------- Aparición al hacer scroll ---------- */
const rvs = $$(".rv");
if ("IntersectionObserver" in window && !reduce) {
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.target === stepper) { seen = en.isIntersecting; syncPlay(); }
    if (en.isIntersecting) en.target.classList.add("in");
  }), { threshold: .25 });
  rvs.forEach(el => io.observe(el));
} else { rvs.forEach(el => el.classList.add("in")); }