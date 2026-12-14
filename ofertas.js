/* Sección "Ofertas".
   Se carga DESPUÉS de app.js y no lo modifica. Un producto aparece en esta sección si:
   - tiene oferta: true (o delLocal: true), o
   - pertenece a una categoría de la lista CATEGORIAS_EN_SECCION.
   Si tiene ofertaHasta ("AAAA-MM-DD"), deja de aparecer después de esa fecha.
   Los descuentos (precioAnterior) solo se muestran si MOSTRAR_DESCUENTO es true. */
(function () {
  /* ====== CONFIGURACIÓN: cambiá acá lo que quieras ====== */
  const TITULO = "Ofertazas";
  const SUBTITULO = "Productos que tenemos en el local. ¿No ves lo que buscás? Preguntanos, seguro lo tenemos.";
  const NAV = "Ofertas";                         // texto del menú de arriba
  const CATEGORIAS_EN_SECCION = ["Juguetes"];    // todos los productos de estas categorías aparecen acá
  const MOSTRAR_DESCUENTO = false;               // true = muestra precio tachado y % si el producto tiene precioAnterior
  const ROTAR_DIARIO = true;                     // true = cada día cambia cuáles se ven primero, así todos tienen su turno
  const CANTIDAD = 4;                            // cuántos productos se ven antes de apretar "Ver más"
  /* ===================================================== */

  let abierto = false;                           // si la lista está desplegada ("Ver más")
  const hoy = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires" }).format(new Date());

  // Opción elegida (color, tamaño o modelo), precio actual y precio anterior de esa opción
  const opcion = p => p.colores ? (state.sel[p.id] || p.colores[0]) : "";
  const actual = p => priceOf(p, opcion(p));
  const antes = p => (p.preciosAnterior && p.preciosAnterior[opcion(p)]) || p.precioAnterior;
  const enFecha = p => !p.ofertaHasta || hoy() <= p.ofertaHasta;
  const conDescuento = p => MOSTRAR_DESCUENTO && typeof antes(p) === "number" && typeof actual(p) === "number" && antes(p) > actual(p);
  const enSeccion = p => enFecha(p) && (p.oferta === true || p.delLocal === true || conDescuento(p) || CATEGORIAS_EN_SECCION.some(c => inCat(p, c)));
  const pct = p => Math.round((1 - actual(p) / antes(p)) * 100);
  const precioHTML = p => conDescuento(p)
    ? `<s class="was">${money(antes(p))}</s><span class="now">${money(actual(p))}</span>`
    : money(actual(p));

  /* 0) Textos de la sección y del menú */
  const head = $("#ofertas .head");
  if (head) { const h = $("h2", head), s = $("p", head); if (h) h.textContent = TITULO; if (s) s.textContent = SUBTITULO; }
  const nav = $("#navOfertas"); if (nav) nav.textContent = NAV;

  /* 1) Estos productos NO aparecen en el catálogo: solo en esta sección.
        Si una categoría se queda sin productos, su botón también se saca. */
  for (let i = cats.length - 1; i > 0; i--) {
    const delCat = PRODUCTOS.filter(p => inCat(p, cats[i]));
    if (delCat.length && delCat.every(p => enSeccion(p))) cats.splice(i, 1);
  }
  renderChips();
  function sacarDelCatalogo() {
    $$("#grid .card").forEach(card => { const p = prod(+card.dataset.id); if (p && enSeccion(p)) card.remove(); });
    $("#empty").hidden = $$("#grid .card").length > 0;
  }

  /* 2) Si hay descuento, se ve el precio tachado también en el catálogo */
  function decorarCatalogo() {
    if (!MOSTRAR_DESCUENTO) return;
    $$("#grid .card").forEach(card => {
      const p = prod(+card.dataset.id);
      if (!p || !conDescuento(p)) return;
      const price = $(".price", card);
      if (price) price.innerHTML = precioHTML(p);
    });
  }

  /* 3) Tarjetas de la sección */
  function cardOferta(p) {
    if (p.colores && !state.sel[p.id]) state.sel[p.id] = p.colores[0];
    const left = p.stock - inCart(p.id);
    const base = (p.imgs && p.imgs[state.sel[p.id]]) || p.img || (p.imagenes && p.imagenes[0]);
    const ext = base && /\.\w{3,4}$/.test(base);
    const media = base
      ? `<img src="${ext ? base : base + ".jpg"}" data-b="${ext ? base.replace(/\.\w+$/, "") : base}" data-i="${ext ? EXT.length - 1 : 0}" data-e="${p.emoji}" alt="${p.nombre}" loading="lazy" onerror="nextImg(this)">`
      : `<span aria-hidden="true">${p.emoji}</span>`;
    const sello = conDescuento(p) ? `<span class="badge off">-${pct(p)}%</span>` : "";
    const low = p.stock > 0 && p.stock <= 5 ? `<span class="badge low">Últimas ${p.stock}</span>` : "";
    const sw = !p.colores ? "" : p.precios
      ? `<div class="sizes" role="radiogroup" aria-label="${p.etiqueta || "Opción"}">${p.colores.map(c =>
          `<label><input type="radio" name="o${p.id}" value="${c}" ${state.sel[p.id] === c ? "checked" : ""}><span>${c}</span></label>`).join("")}</div>`
      : `<div class="swatches" role="radiogroup" aria-label="Color">${p.colores.map(c =>
          `<label title="${c}"><input type="radio" name="o${p.id}" value="${c}" ${state.sel[p.id] === c ? "checked" : ""}><span style="background:${COLORES[c] || "#ccc"}"></span></label>`).join("")}</div><div class="csel">Color: <b>${state.sel[p.id]}</b></div>`;
    return `<article class="card oferta" data-id="${p.id}">
      <div class="tile" style="background:${p.bg}" role="button" tabindex="0" aria-label="Ver ${p.nombre} en grande">${media}${low}${sello}<span class="zoom" aria-hidden="true">Ver</span></div>
      <div class="body"><h3>${p.nombre}</h3><p>${p.desc}</p>${sw}
      <div class="price">${precioHTML(p)}</div>
      <button class="btn" type="button" data-oadd="${p.id}" ${left <= 0 ? "disabled" : ""}>${p.stock === 0 ? "Sin stock" : left <= 0 ? "Ya tenés todo el stock" : "Agregar al carrito"}</button></div></article>`;
  }

  function renderOfertas() {
    let lista = PRODUCTOS.filter(enSeccion);
    if (MOSTRAR_DESCUENTO) {
      lista.sort((a, b) => (conDescuento(b) ? pct(b) : -1) - (conDescuento(a) ? pct(a) : -1));
    } else if (ROTAR_DIARIO && lista.length > 1) {
      const k = Math.floor(Date.now() / 864e5) % lista.length;   // cambia una vez por día
      lista = lista.slice(k).concat(lista.slice(0, k));
    }
    $("#ofertas").hidden = !lista.length;
    const nv = $("#navOfertas"); if (nv) nv.hidden = !lista.length;
    const g = $("#ofertasGrid");
    if (!lista.length) { g.innerHTML = ""; return; }
    g.innerHTML = (abierto ? lista : lista.slice(0, CANTIDAD)).map(cardOferta).join("");
    $$("[data-oadd]", g).forEach(b => b.onclick = () => add(+b.dataset.oadd));
    $$(".swatches input, .sizes input", g).forEach(i => i.onchange = () => { state.sel[+i.name.slice(1)] = i.value; renderGrid(); });
    $$(".tile", g).forEach(t => {
      const abrir = () => { const img = $("img", t); openLb(+t.closest(".card").dataset.id, img ? img.currentSrc || img.src : ""); };
      t.onclick = abrir;
      t.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrir(); } };
    });
    // Botón "Ver más / Ver menos": solo si hay más productos que los que se muestran de entrada
    const pie = $(".ofertas-pie"), mas = $("#ofertasMas");
    if (pie && mas) {
      pie.hidden = lista.length <= CANTIDAD;
      mas.textContent = abierto ? "Ver menos" : `Ver más (${lista.length - CANTIDAD})`;
      mas.setAttribute("aria-expanded", abierto);
    }
  }

  /* 4) Engancharse a app.js: cada vez que se redibuja el catálogo, se actualiza todo */
  const _renderGrid = renderGrid;
  renderGrid = function () { _renderGrid(); sacarDelCatalogo(); decorarCatalogo(); renderOfertas(); };

  /* 5) Precio tachado también en la ventana de producto en grande */
  const _openLb = openLb;
  openLb = function (id, src) {
    _openLb(id, src);
    const p = prod(id);
    if (p && conDescuento(p)) {
      const pr = $(".lb-info .price", lb);
      if (pr) pr.innerHTML = precioHTML(p) + ` <span class="off-tag">-${pct(p)}%</span>`;
    }
  };

  /* 6) Botón "Ver más" */
  (function armar() {
    const sec = $("#ofertas");
    if (sec && !$(".ofertas-cinta")) {
      const tira = `<span>OFERTAS</span><span>★</span><span>PRODUCTOS EN EL LOCAL</span><span>★</span>`.repeat(8);
      sec.insertAdjacentHTML("afterbegin", `<div class="ofertas-cinta" aria-hidden="true"><div>${tira}${tira}</div></div>`);
    }
    const g = $("#ofertasGrid");
    if (g && !$(".ofertas-pie")) {
      g.insertAdjacentHTML("afterend", `<div class="ofertas-pie" hidden><button type="button" class="btn yellow" id="ofertasMas"></button></div>`);
      $("#ofertasMas").onclick = () => {
        abierto = !abierto;
        renderOfertas();
        if (!abierto) $("#ofertas").scrollIntoView({ behavior: "smooth", block: "start" });
      };
    }
  })();

  renderGrid();
})();