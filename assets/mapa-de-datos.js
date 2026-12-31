// Mapa de datos del Observatorio (29-dic-2026).
// Resumen: tipos de fuente y fuentes -> centro (logo) -> temas. Al elegir un punto se ve su cadena de datos y paginas.
// Los datos vienen de data/mapa_datos.js (window.PW_DATA.mapa_datos). La pagina no pide nada a la red por su cuenta.
// Todo color sale de un token de estilo.css. Todo texto que entra a innerHTML pasa por esc().
(function () {
  "use strict";
  var P = "2";
  var G = window.PW_DATA.mapa_datos, N = G.nodos, E = [], porId = {};
  N.forEach(function (n) { n.out = []; n.inn = []; n.sal = []; n.flash = 0; n.m = n.dia ? Number(n.dia.replace(/-/g, "")) : 0; n.pr = 1; n.vis = 0; n.b = [0, 0]; n.sx = n.sy = 0; porId[n.id] = n; });
  G.aristas.forEach(function (a) { var s = porId[a[0]], t = porId[a[1]]; if (s && t) { var e = { s: s, t: t }; E.push(e); s.out.push(e); t.inn.push(e); } });
  var esDato = function (n) { return n.t === "dato" || n.t === "cruce"; };
  var medio = function (n) { return esDato(n) || n.t === "pagina"; }; // lo que el resumen no muestra
  var NOMBRE_TIPO = { fuente: "Fuente", dato: "Dato de una fuente", cruce: "Cruce de fuentes", pagina: "Página", tema: "Tema" };
  var tipoDe = function (n) { return n.k === "apoyo" ? "Dato de apoyo (límites y mapas)" : n.k === "derivado" ? "Dato derivado de otro dato del sitio" : n.t === "fuente" ? "Fuente · " + n.fam : n.t === "dato" && !n.inn.length ? "Dato" : NOMBRE_TIPO[n.t]; };
  var colorDe = function (n) { return n.k === "apoyo" ? C.apoyo : C[n.t]; };
  var ETIQ_FECHA = { datos_fecha: "fecha de los datos", captura: "captura", capturado: "captura", hasta_mes: "datos hasta", hasta: "datos hasta", ultimo_mes: "último mes", ultimo_dia: "último día", periodo: "período", vigencia: "vigencia", actualizado: "actualizado", actualizacion: "actualización", fecha: "fecha" };
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var corta = function (s, n) { return s.length > n ? s.slice(0, n - 1) + "…" : s; };

  // ---------- colores y letra: los del sitio ----------
  // Tres colores cuentan el recorrido: naranja (entra: fuentes), azul (el Observatorio y sus datos), aqua (sale:
  // paginas y temas). El amarillo es la senal de dato regenerado. Aqua y amarillo son colores debiles en claro:
  // valen como relleno y, en lineas, se usa la variante mas oscura que fija el Manual de Marca (cap. 4, seccion 6).
  var C = {}, FF = "system-ui, sans-serif";
  function leerColores() {
    var cs = getComputedStyle(document.body), v = function (k) { return cs.getPropertyValue(k).trim(); };
    var pl = v("--plane"), m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(pl), claro = !m || (parseInt(m[1], 16) * 0.2126 + parseInt(m[2], 16) * 0.7152 + parseInt(m[3], 16) * 0.0722) > 128;
    var aqua = claro ? "#19a170" : v("--s3"), ama = claro ? "#bf8200" : v("--s4");
    C = { fuente: v("--s2"), obs: v("--s1"), dato: v("--s1"), cruce: v("--s1"), pagina: aqua, tema: aqua, flujo: ama, apoyo: v("--ink-3"), accion: v("--accion"), elegido: v("--s5"),
          tinta: v("--ink-1"), tinta2: v("--ink-2"), tinta3: v("--ink-3"), plano: v("--plane"), tarjeta: v("--surface-1"), linea: v("--axis"), rejilla: v("--grid") };
    FF = cs.fontFamily || FF;
  }
  leerColores();
  new MutationObserver(function () { leerColores(); medir(); pintarPanel(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () { leerColores(); pintarPanel(); });

  // ---------- frescura ----------
  // La frescura se mide por dia (el dato trae solo el dia en que se regenero): hoy y ayer cuentan como recientes.
  function diasDe(n) { if (!n.dia) return Infinity; var p = n.dia.split("-"), h = new Date(); return Math.max(0, Math.round((new Date(h.getFullYear(), h.getMonth(), h.getDate()) - new Date(+p[0], p[1] - 1, +p[2])) / 864e5)); }
  function edadSeg(n) { var d = diasDe(n); return d <= 1 ? 7200 : d * 86400; }
  function actividad(n) {
    if (esDato(n)) { var s = edadSeg(n); return s < 3600 ? 1 : s < 86400 ? 0.35 : 0; }
    if (n.t === "pagina") return Math.max.apply(null, [0].concat(n.inn.map(function (e) { return actividad(e.s); })));
    return 0;
  }
  function edadTexto(n) { // solo el dia: sin horas ni minutos
    var d = diasDe(n);
    if (!isFinite(d)) return "sin fecha";
    if (d === 0) return "hoy";
    if (d === 1) return "ayer";
    if (d < 31) return "hace " + d + " días";
    var p = n.dia.split("-"); return p[2] + "-" + p[1] + "-" + p[0];
  }
  function masReciente(n) { // pagina o tema: el dato mas nuevo del que depende
    var mejor = null;
    arriba(n).forEach(function (x) { if (esDato(x) && (!mejor || x.m > mejor.m)) mejor = x; });
    return mejor;
  }
  function arriba(n, set) { set = set || new Set(); n.inn.forEach(function (e) { if (!set.has(e.s)) { set.add(e.s); arriba(e.s, set); } }); return set; }
  function abajo(n, set) { set = set || new Set(); n.out.forEach(function (e) { if (!set.has(e.t)) { set.add(e.t); abajo(e.t, set); } }); return set; }
  function linaje(n) { var s = new Set([n]); arriba(n, s); abajo(n, s); return s; }

  // ---------- piezas del mapa ----------
  var deTipo = function (t) { return N.filter(function (n) { return t === "dato" ? esDato(n) : n.t === t; }); };
  var temas = G.temas.map(function (t) { return porId["t:" + t]; }).filter(Boolean);
  var paginas = [];
  temas.forEach(function (t) { t.inn.map(function (e) { return e.s; }).sort(function (a, b) { return a.n.localeCompare(b.n, "es"); }).forEach(function (p) { paginas.push(p); }); });
  var datos = deTipo("dato"), fuentes = deTipo("fuente"), FAM = G.familias || [];
  fuentes.sort(function (x, y) { return FAM.indexOf(x.fam) - FAM.indexOf(y.fam) || y.out.length - x.out.length; });
  temas.forEach(function (t) { t.vis = 1; }); fuentes.forEach(function (f) { f.vis = 1; });
  var FAMS = []; // familias de fuentes (tipos)
  fuentes.forEach(function (f) { var fa = FAMS[FAMS.length - 1]; if (!fa || fa.n !== f.fam) { fa = { gr: 1, t: "familia", n: f.fam, fs: [], b: [0, 0], sx: 0, sy: 0, pr: 1, vis: 1, flash: 0 }; FAMS.push(fa); } fa.fs.push(f); f.fa = fa; });
  var CHICO = false, U = 1, radio = function (n) {
    var r = n.t === "tema" ? 6 + Math.sqrt(n.inn.length) * 0.9 : n.t === "fuente" ? 6 : n.gr ? 3.5 : n.t === "pagina" ? 3 : n.t === "cruce" ? 3 : n.k === "apoyo" ? 2.2 : 2.6;
    return r * U;
  };

  // El Observatorio es el centro. Cada fuente ENTRA en el (conecta, lee, descarga) y de el SALE una linea a cada tema.
  // El grosor de cada linea dice cuantos datos lleva. Los datos y las paginas son la cadena fina de adentro.
  var HUBN = { hub: 1, t: "obs", sx: 0, sy: 0, r: 30, pr: 1, vis: 1 }, HUB = { flash: 0 }, LOGO = new Image(), verHub = false;
  LOGO.src = "assets/logo-icon.png";
  var L_F = [], L_J = [], L_A = [], L_D = [], L_M = [], TODAS;
  function linea(s, t, k, w) { return { s: s, t: t, k: k, w: w, pr: 1, hi: 0, va: 1, sig: null, ds: null, x1: 0, y1: 0, ax: 0, ay: 0, bx: 0, by: 0, x2: 0, y2: 0 }; }
  FAMS.forEach(function (fa) { var e = linea(fa, HUBN, "j", fa.fs.reduce(function (q, f) { return q + f.out.length; }, 0)); fa.rayo = e; if (P === "1") L_J.push(e); });
  fuentes.forEach(function (f) { var e = linea(f, P === "1" ? f.fa : HUBN, "f", f.out.length); e.ds = f.out.map(function (x) { return x.t; }); if (P === "1") e.sig = f.fa.rayo; f.rayo = e; L_F.push(e); });
  temas.forEach(function (t) { var ds = Array.from(arriba(t)).filter(esDato), e = linea(HUBN, t, "a", ds.length); e.ds = ds; t.ag = e; L_A.push(e); });
  datos.forEach(function (d) { var e = linea(HUBN, d, "d", 1); d.rayo = e; L_D.push(e); });
  E.forEach(function (x) { if (x.s.t === "fuente") return; var e = linea(x.s, x.t, "m", 1); x.s.sal.push(e); L_M.push(e); });
  TODAS = L_M.concat(L_D, L_F, L_J, L_A);
  var colorLinea = function (e) { return e.k === "f" || e.k === "j" ? C.fuente : e.k === "a" ? C.tema : e.k === "d" ? C.dato : e.s.t === "pagina" ? C.pagina : C.dato; };
  var visL = function (e) { return e.k === "a" ? e.va : e.k === "d" ? e.t.vis : e.k === "m" ? Math.min(e.s.vis, e.t.vis) : 1; };

  // ---------- lienzo y distribucion ----------
  // La distribucion se calcula en pixeles de pantalla cada vez que cambia el tamano: asi las filas de nombres caben
  // siempre. A los lados quedan dos franjas reservadas para los nombres; las conexiones no entran en ellas.
  var cv = $("nn-c"), ctx = cv.getContext("2d"), caja = cv.parentNode, W = 0, H = 0, dpr = 1;
  var gL = 0, gR = 0, hw = 100, hh = 100, MXc = 0, MYc = 0, RX = 100, RY = 100, HR = 40, HUBB = [0, 0], TF = 13, TT = 14, TC = 12, WFAM = 0, AFILA = 22, TITULOS = [];
  var hubM = 0, panX = 0, panY = 0, panXT = 0, panYT = 0, zm = 1, zmT = 1, DET = false, detA = 0;
  var fntF = function (f) { return (f ? "700 " : "600 ") + TF + "px " + FF; }, fntT = function () { return "700 " + TT + "px " + FF; }, fntC = function () { return "400 " + TC + "px " + FF; };
  function ajustar(txt, fnt, max) { ctx.font = fnt; if (ctx.measureText(txt).width <= max) return txt; var k = txt.length; while (k > 3 && ctx.measureText(txt.slice(0, k) + "…").width > max) k--; return txt.slice(0, k).trim() + "…"; }
  function medir() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.style.height = "0px"; W = caja.clientWidth; H = caja.clientHeight; cv.style.height = H + "px";
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    CHICO = W < 600; U = CHICO ? 0.8 : Math.max(1, Math.min(1.35, W / 1000, H / 560)); // en pantallas grandes todo crece: letra, puntos y lineas
    TF = CHICO ? 12 : Math.min(15, Math.round(13 * U)); TT = CHICO ? 12 : Math.min(17, Math.round(14 * U)); TC = U > 1.2 ? 13 : 12;
    // con muchas fuentes la fila es baja: la letra de las fuentes baja hasta el piso de 12 px para que no se monten
    var filas = fuentes.length - 1 + (FAMS.length - 1) * 1.1, pasoF = (H - 66) / Math.max(1, filas);
    if (!CHICO && pasoF < TF * 1.12) TF = Math.max(12, Math.floor(pasoF / 1.12));
    var maxF = CHICO ? W * 0.27 : 220 * U, maxT = CHICO ? W * 0.27 : 190 * U, wF = 0, wT = 0;
    fuentes.forEach(function (f) { f.txt = ajustar(f.n, fntF(1), maxF); f.tw = ctx.measureText(f.txt).width; wF = Math.max(wF, f.tw); });
    temas.forEach(function (t) {
      t.txt = ajustar(t.n, fntT(), maxT); t.tw = ctx.measureText(t.txt).width;
      t.cnt = CHICO ? "" : t.inn.length + (t.inn.length === 1 ? " página" : " páginas"); ctx.font = fntC(); t.cw = t.cnt ? ctx.measureText(t.cnt).width + 8 : 0; wT = Math.max(wT, t.tw + t.cw);
    });
    // el tipo de fuente (familia) va rotulado a la izquierda de su grupo, en una o dos lineas
    WFAM = 0;
    if (!CHICO) {
      ctx.font = "700 " + TC + "px " + FF;
      FAMS.forEach(function (fa) {
        var t = fa.n, corte = -1, i; fa.ln = [t];
        if (t.length > 12 && fa.fs.length > 1) { for (i = 0; i < t.length; i++) if (t[i] === " " && (corte < 0 || Math.abs(i - t.length / 2) < Math.abs(corte - t.length / 2))) corte = i; if (corte > 0) fa.ln = [t.slice(0, corte), t.slice(corte + 1)]; }
        fa.ln.forEach(function (l) { WFAM = Math.max(WFAM, ctx.measureText(l).width); });
      });
      WFAM += 30;
    }
    var pt = P === "2" ? 42 : 16, pb = 16;
    gL = wF + 30 * U + WFAM; gR = wT + 34 * U;
    hw = Math.max(50, (W - gL - gR) / 2); hh = Math.max(80, (H - pt - pb) / 2 - 4);
    var tope = hh * 1.15, sobra = hw > tope ? hw - tope : 0; if (sobra) hw = tope; // el mapa no se estira de mas: lo que sobra se reparte a los lados
    // el boton fijo del asistente (abajo a la derecha) no debe tapar los temas: se reservan 190 px libres a la derecha
    var conPanel = !document.body.classList.contains("nn-sin-panel") && !matchMedia("(max-width: 980px)").matches; // con la ficha abierta al lado, el boton queda sobre la ficha y no sobre el mapa
    var falta = CHICO || conPanel ? 0 : Math.max(0, 190 - sobra); if (falta) hw = Math.max(50, hw - falta / 2);
    MXc = sobra + gL + hw; MYc = pt + (H - pt - pb) / 2;
    distribuir();
  }
  function distribuir() {
    var nF = fuentes.length, saltos = 0, prev = null, y, i;
    HR = Math.max(CHICO ? 16 : 24, Math.min(54 * U, Math.min(hw, hh) * 0.22));
    RX = P === "3" ? Math.min(hw, hh * 1.35) : hw; RY = hh;
    var Y = P === "3" ? RY * 0.9 : hh;
    var enArco = function (yy, s) { var a = Math.asin(Math.max(-1, Math.min(1, yy / RY))); return [RX * s * Math.cos(a), RY * s * Math.sin(a)]; };
    // fuentes: una fila cada una, juntas por familia (organismos publicos, gremios, empresas, internacional, propias)
    fuentes.forEach(function (f) { if (prev !== null && f.fam !== prev) saltos++; prev = f.fam; });
    var paso = 2 * Y / (nF - 1 + saltos * 1.1); y = -Y; prev = null; AFILA = paso;
    fuentes.forEach(function (f, q) { if (q) y += paso * (f.fam !== prev ? 2.1 : 1); prev = f.fam; f.b = P === "3" ? [-enArco(y, 1)[0], y] : [-hw, y]; });
    FAMS.forEach(function (fa) { var s = 0; fa.fs.forEach(function (f) { s += f.b[1]; }); fa.b = [-hw * 0.52, s / fa.fs.length * 0.9]; fa.y1 = fa.fs[0].b[1]; fa.y2 = fa.fs[fa.fs.length - 1].b[1]; });
    // temas: cada uno ocupa un tramo segun sus paginas; sus paginas quedan a su altura
    var total = paginas.length, y0 = -Y, ip = 0;
    temas.forEach(function (t) {
      var n = t.inn.length, alto = 2 * Y * (0.75 / temas.length + 0.25 * n / total), yc = y0 + alto / 2;
      t.b = P === "3" ? enArco(yc, 1) : [hw, yc];
      for (var j = 0; j < n; j++, ip++) {
        var p = paginas[ip], yp = y0 + alto * (j + 0.5) / n; p.yo = yp;
        p.b = P === "1" ? [hw * (0.6 + 0.07 * (j % 3)), yp] : P === "2" ? [hw * (0.48 + 0.07 * (j % 3)), yp] : enArco(yp, 0.7 + 0.06 * (j % 2));
      }
      y0 += alto;
    });
    // datos: cada uno a la altura de las paginas que alimenta (menos cruces de lineas)
    datos.forEach(function (d) { var q = 0, c = 0; d.out.forEach(function (e) { if (e.t.t === "pagina") { q += e.t.yo; c++; } }); d.q = c ? q / c : 0; });
    datos.sort(function (a, b) { return a.q - b.q; });
    datos.forEach(function (d, k) {
      var yd = -Y + 2 * Y * (k + 0.5) / datos.length;
      d.b = P === "1" ? [hw * (0.3 + 0.05 * (k % 4)), yd] : P === "2" ? [hw * (0.02 + 0.06 * (k % 4)), yd] : enArco(yd, 0.36 + 0.07 * (k % 3));
    });
    HUBB = P === "2" ? [-hw * (0.12 + 0.18 * hubM), 0] : [0, 0];
    if (P === "2") { // capas: cada banda llega al centro en su propio lugar del borde, en el mismo orden que su fila
      var apila = function (lista, otro, medio, abanico, salto) {
        var suma = 0, ant = null, ac = 0;
        lista = lista.slice().sort(function (a, b) { return otro(a).b[1] - otro(b).b[1]; });
        lista.forEach(function (e) { e.g2 = 1; suma += e.g2 + (ant !== null && salto && otro(e).fam !== ant ? salto : 0); ant = otro(e).fam; });
        ant = null;
        lista.forEach(function (e) { if (ant !== null && salto && otro(e).fam !== ant) ac += salto; ant = otro(e).fam; var f = (ac + e.g2 / 2) / suma - 0.5; ac += e.g2; e.an = medio === 0 ? f * abanico : Math.PI - f * abanico; });
      };
      apila(L_F, function (e) { return e.s; }, 1, 2.7, 4);
      apila(L_A, function (e) { return e.t; }, 0, 2.2, 0);
    }
    TITULOS = P !== "2" ? [] : [
      { x: -hw + 6, al: "right", t: "1 · Fuentes · " + fuentes.length }, { x: 0, hub: 1, al: "center", t: "2 · Observatorio", ancho: 1 },
      { x: hw * 0.11, al: "center", t: "3 · Datos · " + datos.length, det: 1, ancho: 1 }, { x: hw * 0.55, al: "center", t: "4 · Páginas · " + paginas.length, det: 1, ancho: 1 },
      { x: hw - 6, al: "left", t: "Temas · " + temas.length, num: 1 }];
  }
  function centrar() { zmT = 1; panXT = panYT = 0; }
  // lo elegido se reparte a lo alto, en columnas limpias, y sus paginas llevan el nombre en el mapa
  var foPrev = null, detPrev = false, hwPrev = 0, ROTULOS = false;
  function enfocar() {
    foPrev = FO; detPrev = DET; hwPrev = hw; ROTULOS = false;
    paginas.forEach(function (n) { n.tg = null; n.lb = ""; }); datos.forEach(function (n) { n.tg = null; });
    if (P !== "2" || !FO || DET) return;
    var ps = paginas.filter(function (n) { return FO.has(n); }), ds = datos.filter(function (n) { return FO.has(n); });
    if (!ps.length && !ds.length) return;
    var reparte = function (lista, paso, xs) {
      var n = lista.length; if (!n) return;
      var total = Math.min(2 * hh * 0.96, n * paso), m = 0; lista.forEach(function (o) { m += o.b[1]; }); m /= n;
      m = Math.max(-hh + total / 2, Math.min(hh - total / 2, m));
      lista.forEach(function (o, i) { o.tg = [xs(i), m - total / 2 + total * (i + 0.5) / n]; });
      return total / n;
    };
    var pasoP = reparte(ps, 36 * U, function () { return hw * (CHICO ? 0.55 : 0.3); });
    ds.forEach(function (d) { var q = 0, c = 0; d.out.forEach(function (e) { if (e.t.tg) { q += e.t.tg[1]; c++; } }); d.qf = c ? q / c : d.b[1]; });
    ds.sort(function (a, b) { return a.qf - b.qf; });
    reparte(ds, 24 * U, function (i) { return hw * (CHICO ? 0.12 + 0.14 * (i % 2) : -0.02 + 0.1 * (i % 2)); });
    var maxw = hw * 0.7 - 34 * U; // con poco ancho los nombres no caben: quedan en la ficha del lado y no en el mapa
    if (!CHICO && pasoP >= 15 && maxw >= 90) { ROTULOS = true; ps.forEach(function (n) { n.lb = ajustar(n.n, "600 12px " + FF, maxw); n.lw = ctx.measureText(n.lb).width; }); }
  }

  // ---------- movimiento ----------
  var T = 0, intro = 0, suave = function (x) { return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); };
  function geometria() {
    var k = 0.9 + 0.1 * suave(intro), ox = MXc + panX, oy = MYc + panY, i, n, e;
    var pon = function (o) { var q = o.c || o.b; o.sx = ox + q[0] * k * zm; o.sy = oy + q[1] * k * zm; };
    for (i = 0; i < N.length; i++) pon(N[i]);
    for (i = 0; i < FAMS.length; i++) pon(FAMS[i]);
    if (P === "2") HUBB[0] = -hw * (0.12 + 0.18 * suave(hubM)); // el centro se corre a la izquierda solo cuando hay datos y paginas a la vista
    HUBN.sx = ox + HUBB[0] * k * zm; HUBN.sy = oy + HUBB[1] * k * zm; HUBN.r = HR * Math.min(zm, 1.6);
    for (i = 0; i < TODAS.length; i++) {
      e = TODAS[i]; var a = e.s, b = e.t, x1 = a.sx, y1 = a.sy, x2 = b.sx, y2 = b.sy, dx, dy, d;
      if (a.hub) { dx = x2 - x1; dy = y2 - y1; d = Math.hypot(dx, dy) || 1; x1 += dx / d * a.r; y1 += dy / d * a.r; }
      if (b.hub) { dx = x1 - x2; dy = y1 - y2; d = Math.hypot(dx, dy) || 1; x2 += dx / d * b.r; y2 += dy / d * b.r; }
      if (e.an !== undefined) {
        if (b.hub) { x2 = b.sx + b.r * Math.cos(e.an); y2 = b.sy + b.r * Math.sin(e.an); }
        else { x1 = a.sx + a.r * Math.cos(e.an); y1 = a.sy + a.r * Math.sin(e.an); }
      }
      e.x1 = x1; e.y1 = y1; e.x2 = x2; e.y2 = y2;
      if (P === "3") { e.ax = x1 + (x2 - x1) / 3; e.ay = y1 + (y2 - y1) / 3; e.bx = x1 + (x2 - x1) * 2 / 3; e.by = y1 + (y2 - y1) * 2 / 3; }
      else { e.ax = e.bx = (x1 + x2) / 2; e.ay = y1; e.by = y2; } // curva que sale y llega en horizontal
    }
  }
  function punto(e, t, sale) { var u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; sale[0] = a * e.x1 + b * e.ax + c * e.bx + d * e.x2; sale[1] = a * e.y1 + b * e.ay + c * e.by + d * e.y2; }

  // ---------- flujo ----------
  // Pocas senales y con significado: amarilla y rapida = dato regenerado en la ultima hora; amarilla y pausada = en
  // hoy o ayer; del color de la linea, lenta y escasa = mas antiguo.
  var particulas = [], pausa = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function ritmo(e) {
    var a = 0;
    if (e.ds) e.ds.forEach(function (d) { a = Math.max(a, actividad(d)); });
    else if (e.k === "d") a = actividad(e.t);
    else if (e.k === "m") a = actividad(e.s);
    return a === 1 ? 2 : a > 0 ? 1 : 0;
  }
  function lanzar(e, cascada, nivel, destino, r) {
    if (particulas.length > 400) return;
    if (r === undefined) r = cascada ? 3 : ritmo(e);
    particulas.push({ e: e, t: 0, v: (r === 3 ? 0.9 : r === 2 ? 0.45 : r === 1 ? 0.32 : 0.22) * (0.85 + Math.random() * 0.3), c: cascada, n: nivel || 0, r: r, d: destino || null });
  }
  function salida(d) { // del Observatorio hacia el dato; si el dato no esta a la vista, directo a sus temas
    var k;
    if (d.vis > 0.5) { for (k = 0; k < 4; k++) setTimeout(lanzar, k * 130, d.rayo, true, 1); return; }
    abajo(d).forEach(function (x) { if (x.t === "tema") for (var q = 0; q < 4; q++) setTimeout(lanzar, q * 130, x.ag, true, 3); });
  }
  function descarga(n) { // un dato cambio: la senal entra desde sus fuentes al Observatorio y sale hacia sus temas
    n.flash = 1;
    var fs = n.inn.filter(function (e) { return e.s.t === "fuente"; });
    if (fs.length) fs.forEach(function (e) { e.s.flash = 1; for (var i = 0; i < 4; i++) setTimeout(lanzar, i * 130, e.s.rayo, true, 0, n); });
    else { HUB.flash = 1; salida(n); }
  }
  var TASA = [0.05, 0.25, 0.5], HL = null, FO = null;
  function dentro(e) {
    if (!HL) return false;
    return e.k === "f" ? HL.has(e.s) : e.k === "j" ? e.s.fs.some(function (f) { return HL.has(f); }) : e.k === "a" || e.k === "d" ? HL.has(e.t) : HL.has(e.s) && HL.has(e.t);
  }
  function avanzar(dt) {
    var i, e, n, p;
    if (FO !== foPrev || DET !== detPrev || hw !== hwPrev) enfocar();
    for (i = 0; i < N.length; i++) { n = N[i]; if (!medio(n)) continue; var tq = n.tg || n.b; if (!n.c) n.c = tq.slice(); n.c[0] += (tq[0] - n.c[0]) * 0.16; n.c[1] += (tq[1] - n.c[1]) * 0.16; }
    detA += ((DET ? 1 : 0) - detA) * 0.14; hubM += ((DET || FO ? 1 : 0) - hubM) * 0.1;
    for (i = 0; i < N.length; i++) {
      n = N[i];
      if (medio(n)) n.vis += ((DET || (FO && FO.has(n)) ? 1 : 0) - n.vis) * 0.16;
      n.pr += ((HL && !HL.has(n) ? 0.28 : 1) - n.pr) * 0.16;
    }
    for (i = 0; i < FAMS.length; i++) { n = FAMS[i]; n.pr += ((HL && !n.fs.some(function (f) { return HL.has(f); }) ? 0.28 : 1) - n.pr) * 0.16; }
    for (i = 0; i < TODAS.length; i++) {
      e = TODAS[i]; var den = dentro(e);
      e.pr += ((HL && !den ? 0.14 : 1) - e.pr) * 0.16; e.hi += ((den ? 1 : 0) - e.hi) * 0.16;
      if (e.k === "a") e.va += ((DET || (FO && FO.has(e.t)) ? 0 : 1) - e.va) * 0.16;
    }
    if (!dt) return;
    if (intro > 0.6) for (i = 0; i < TODAS.length; i++) {
      e = TODAS[i]; if (e.k === "j" || visL(e) < 0.5) continue;
      var r = ritmo(e); if (!r && (e.k === "d" || e.k === "m")) continue;
      if (Math.random() < TASA[r] * dt * (e.k === "d" || e.k === "m" ? 0.3 : 1)) lanzar(e, false); // en el detalle, menos senales por linea
    }
    for (i = particulas.length - 1; i >= 0; i--) {
      p = particulas[i]; p.t += p.v * dt;
      if (p.t < 1) continue;
      particulas.splice(i, 1); e = p.e;
      if (e.sig) { if (p.c) e.t.flash = 1; lanzar(e.sig, p.c, p.n, p.d, p.r); }
      else if (e.t.hub) {
        if (p.c) { HUB.flash = 1; if (p.d && !p.d.rv) { p.d.rv = 1; (function (d) { salida(d); setTimeout(function () { d.rv = 0; }, 900); })(p.d); } }
        else if (p.r === 2) HUB.flash = Math.max(HUB.flash, 0.3);
      }
      else if (p.c) { e.t.flash = 1; if (p.n < 3 && !e.t.visto) { e.t.visto = 1; (function (nodo, nivel) { nodo.sal.forEach(function (x) { if (visL(x) > 0.5) lanzar(x, true, nivel); }); setTimeout(function () { nodo.visto = 0; }, 900); })(e.t, p.n + 1); } }
      else if (p.r === 2) e.t.flash = Math.max(e.t.flash, 0.35);
    }
    for (i = 0; i < N.length; i++) { n = N[i]; if (n.flash > 0) n.flash = Math.max(0, n.flash - dt * 0.75); }
    for (i = 0; i < FAMS.length; i++) { n = FAMS[i]; if (n.flash > 0) n.flash = Math.max(0, n.flash - dt * 0.75); }
    if (HUB.flash > 0) HUB.flash = Math.max(0, HUB.flash - dt * 0.75);
  }

  // ---------- dibujo ----------
  var hover = null, sel = null, hallados = null, Q = [0, 0];
  function recalcularHL() {
    var base = (hover && !hover.hub ? hover : null) || sel;
    if (base && base.gr) { HL = new Set(); base.fs.forEach(function (f) { linaje(f).forEach(function (x) { HL.add(x); }); }); }
    else if (base && !base.hub) HL = linaje(base);
    else if (hallados) { HL = new Set(); hallados.forEach(function (n) { if (hallados.length <= 12) linaje(n).forEach(function (x) { HL.add(x); }); else HL.add(n); }); }
    else HL = null;
    FO = sel ? linaje(sel) : hallados && hallados.length <= 12 ? HL : null; // lo elegido muestra su cadena completa
    var nd = 0; if (FO) FO.forEach(function (x) { if (esDato(x)) nd++; }); MUCHOS = nd > 30;
  }
  var MUCHOS = false; // lo elegido trae mas de 30 datos: las lineas finas van delgadas y sin punteado para que el centro no se empaste
  function grosor(e) {
    // todas las lineas del mismo grosor; lo elegido engrosa igual para todas. Con muchas elegidas, las finas van delgadas.
    if ((e.k === "d" || e.k === "m") && MUCHOS) return 0.9;
    return (CHICO ? 1.2 : 1.6) + Math.min(1, e.hi) * 0.8;
  }
  function RFMAX() { var m = 0; for (var q = 0; q < fuentes.length; q++) m = Math.max(m, radio(fuentes[q])); return m; }
  var QA = [0, 0], QB = [0, 0];
  function flecha(e, al) { // punta a media linea: hacia donde va la informacion
    punto(e, 0.5, QA); punto(e, 0.56, QB); var an = Math.atan2(QB[1] - QA[1], QB[0] - QA[0]), s = CHICO ? 4.5 : 6;
    ctx.save(); ctx.translate(QB[0], QB[1]); ctx.rotate(an); ctx.globalAlpha = al; ctx.fillStyle = C.elegido;
    ctx.beginPath(); ctx.moveTo(s, 0); ctx.lineTo(-s, -s * 0.7); ctx.lineTo(-s, s * 0.7); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function trazo(e) { ctx.beginPath(); ctx.moveTo(e.x1, e.y1); ctx.bezierCurveTo(e.ax, e.ay, e.bx, e.by, e.x2, e.y2); ctx.stroke(); }
  function centro(ap) { // el Observatorio: disco con el isotipo, sin efectos sobre el logo (Manual de Marca, cap. 2)
    var x = HUBN.sx, y = HUBN.sy, r = HUBN.r, fl = HUB.flash, conTexto = false, lh = r * 1.1; // solo el isotipo, sin la palabra
    ctx.setLineDash([]);
    if (fl > 0.02) { ctx.globalAlpha = fl * ap; ctx.strokeStyle = C.flujo; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + 4 + (1 - fl) * 14, 0, 6.3); ctx.stroke(); }
    ctx.globalAlpha = ap; ctx.fillStyle = C.tarjeta; ctx.strokeStyle = verHub || hover === HUBN ? C.tinta : C.obs; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fill(); ctx.stroke();
    if (LOGO.complete && LOGO.naturalWidth) ctx.drawImage(LOGO, x - lh / 2, y - lh / 2 - (conTexto ? r * 0.2 : 0), lh, lh);
    if (conTexto) { ctx.fillStyle = C.tinta; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "700 " + (U > 1.2 ? 14 : 12) + "px " + FF; ctx.fillText("Observatorio", x, y + r * 0.52); ctx.textAlign = "left"; }
  }
  function forma(n, r) {
    ctx.beginPath();
    if (n.t === "fuente") { ctx.moveTo(n.sx, n.sy - r * 1.25); ctx.lineTo(n.sx + r * 1.25, n.sy); ctx.lineTo(n.sx, n.sy + r * 1.25); ctx.lineTo(n.sx - r * 1.25, n.sy); ctx.closePath(); }
    else if (n.t === "pagina") ctx.roundRect(n.sx - r, n.sy - r, r * 2, r * 2, 1.5);
    else ctx.arc(n.sx, n.sy, r, 0, 6.3);
  }
  function nodo(n, ap) {
    var a = n.pr * n.vis * ap; if (a < 0.02) return;
    var r = radio(n) * Math.min(zm, 1.6), foco = n === sel || n === hover, col = n.gr ? C.fuente : colorDe(n);
    if (n.flash > 0.03) { ctx.globalAlpha = n.flash * n.vis * ap; ctx.strokeStyle = C.flujo; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(n.sx, n.sy, r + 4 + (1 - n.flash) * 10, 0, 6.3); ctx.stroke(); }
    ctx.globalAlpha = a; ctx.fillStyle = n.gr ? C.tarjeta : col; ctx.strokeStyle = n.gr ? col : C.plano; ctx.lineWidth = 1.5;
    forma(n, r); ctx.fill(); ctx.stroke();
    if (n.t === "cruce") { ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(n.sx, n.sy, r + 2.5, 0, 6.3); ctx.stroke(); } // el cruce se distingue por la forma, no por otro color
    if (foco) { ctx.globalAlpha = ap; ctx.strokeStyle = C.tinta; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(n.sx, n.sy, r * (n.t === "fuente" ? 1.25 : 1) + 3.5, 0, 6.3); ctx.stroke(); }
  }
  function dibujar() {
    var i, j, e, n, p, ap = Math.min(1, intro * 1.5), ox = MXc + panX, oy = MYc + panY, k = (0.9 + 0.1 * suave(intro)) * zm;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round"; ctx.setLineDash([]);
    if (P === "3") { // anillos: el borde donde viven fuentes y temas y, con el detalle, los de datos y paginas
      ctx.strokeStyle = C.linea; ctx.lineWidth = 1; ctx.setLineDash([2, 5]);
      ctx.globalAlpha = 0.9 * ap; ctx.beginPath(); ctx.ellipse(ox, oy, RX * k, RY * k, 0, 0, 6.3); ctx.stroke();
      if (detA > 0.02) { ctx.globalAlpha = 0.9 * ap * detA; ctx.beginPath(); ctx.ellipse(ox, oy, RX * k * 0.43, RY * k * 0.43, 0, -1.12, 1.12); ctx.stroke(); ctx.beginPath(); ctx.ellipse(ox, oy, RX * k * 0.73, RY * k * 0.73, 0, -1.12, 1.12); ctx.stroke(); }
      ctx.setLineDash([]);
    }
    if (WFAM) { // tipos de fuente: un bloque por familia, con su nombre a la izquierda
      var kk = 0.9 + 0.1 * suave(intro), xd = ox - hw * kk * zm, alt = Math.max(20, AFILA * zm), rmax = 0;
      fuentes.forEach(function (f) { rmax = Math.max(rmax, f.tw); });
      var x0 = xd - 30 * U - rmax - WFAM + 4, x1 = xd + 14 * U, xs = x0 + WFAM - 8, RXk = RX * kk * zm, RYk = RY * kk * zm, yy, q3;
      if (P === "3") { x0 = ox - RXk - 30 * U - rmax - WFAM + 4; xs = x0 + WFAM - 8; }
      for (i = 0; i < FAMS.length; i++) {
        var fa = FAMS[i], ya = oy + fa.y1 * kk * zm - alt / 2 + 1, yb = oy + fa.y2 * kk * zm + alt / 2 - 1, act = !HL || fa.fs.some(function (f) { return HL.has(f); });
        ctx.globalAlpha = (act ? 0.09 : 0.04) * ap; ctx.fillStyle = C.fuente; ctx.beginPath();
        if (P === "3") { // en el anillo el borde derecho del bloque sigue la curva
          ctx.moveTo(x0, yb); ctx.lineTo(x0, ya);
          for (q3 = 0; q3 <= 12; q3++) { yy = ya + (yb - ya) * q3 / 12; var sn = Math.max(-1, Math.min(1, (yy - oy) / RYk)); ctx.lineTo(ox - RXk * Math.sqrt(1 - sn * sn) + 14 * U, yy); }
          ctx.closePath();
        } else ctx.roundRect(x0, ya, x1 - x0, yb - ya, 10);
        ctx.fill();
        ctx.globalAlpha = (act ? 0.5 : 0.2) * ap; ctx.strokeStyle = C.fuente; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xs, ya + 6); ctx.lineTo(xs, yb - 6); ctx.stroke();
        ctx.globalAlpha = (act ? 1 : 0.45) * ap; ctx.fillStyle = C.tinta2; ctx.font = "700 " + TC + "px " + FF; ctx.textAlign = "right"; ctx.textBaseline = "middle";
        var ym = (ya + yb) / 2, il = TC + 3;
        fa.ln.forEach(function (l, q) { ctx.fillText(l, xs - 9, ym + (q - (fa.ln.length - 1) / 2) * il + 0.5); });
      }
      ctx.textAlign = "left";
    }
    // conexiones
    for (i = 0; i < TODAS.length; i++) {
      e = TODAS[i]; var v = visL(e); if (v < 0.02) continue;
      var fina = e.k === "d" || e.k === "m", base = fina ? 0.3 : P === "2" ? 0.42 : 0.5, tope = fina ? 0.85 : P === "2" ? 0.75 : 0.9;
      ctx.strokeStyle = colorLinea(e); ctx.lineWidth = grosor(e) * Math.min(zm, 1.6); ctx.globalAlpha = (base + (tope - base) * e.hi) * e.pr * v * ap * (fina && MUCHOS ? 1 - Math.min(1, e.hi) : 1); trazo(e); // con muchas elegidas, la fina no lleva su color de base debajo: se ve rosada y no morada
      if (e.hi > 0.02) { ctx.strokeStyle = C.elegido; ctx.globalAlpha = Math.min(1, e.hi) * (fina ? (MUCHOS ? 0.55 : 1) : 0.85) * v * ap; trazo(e); if (e.hi > 0.5 && !(fina && MUCHOS)) flecha(e, v * ap); } // el recorrido de lo elegido, en su propio color y con su sentido
    }
    // lineas de actualizacion: punteado amarillo sobre las que llevan un dato recalculado hoy o ayer. Las finas siempre
    // que estan a la vista; las gruesas solo cuando son parte de lo elegido (casi todas llevan alguno).
    ctx.setLineDash([5, 9]); ctx.lineDashOffset = pausa ? 0 : -T * 22; ctx.strokeStyle = C.flujo;
    for (i = 0; i < TODAS.length; i++) {
      e = TODAS[i]; if (e.k === "j") continue; var vu = visL(e); if (vu < 0.3) continue;
      var finau = e.k === "d" || e.k === "m"; if (!finau && e.hi < 0.5) continue;
      if (HL && e.hi < 0.5) continue;
      if (finau && MUCHOS) continue;
      if (!ritmo(e)) continue;
      ctx.lineWidth = 1.6; ctx.globalAlpha = 0.95 * vu * ap; trazo(e);
    }
    ctx.setLineDash([]); ctx.lineDashOffset = 0;
    // senales
    for (i = 0; i < particulas.length; i++) {
      p = particulas[i]; e = p.e; var vis = (p.c ? 1 : e.pr) * visL(e); if (vis < 0.15) continue;
      var asoma = Math.min(1, p.t * 6, (1 - p.t) * 6), tam = p.c ? 3.4 : p.r === 2 ? 2.8 : p.r === 1 ? 2.4 : 2;
      ctx.fillStyle = p.r ? C.flujo : colorLinea(e);
      for (j = 3; j >= 0; j--) { var tt = p.t - j * 0.022; if (tt < 0) continue; punto(e, tt, Q); ctx.globalAlpha = vis * asoma * ap * (j ? 0.4 * (1 - j / 4) : 1); ctx.beginPath(); ctx.arc(Q[0], Q[1], Math.max(0.8, tam * (1 - j * 0.15)), 0, 6.3); ctx.fill(); }
    }
    centro(ap);
    for (i = 0; i < N.length; i++) if (medio(N[i])) nodo(N[i], ap);
    if (P === "1") for (i = 0; i < FAMS.length; i++) nodo(FAMS[i], ap);
    for (i = 0; i < fuentes.length; i++) nodo(fuentes[i], ap);
    for (i = 0; i < temas.length; i++) nodo(temas[i], ap);
    if (ROTULOS) { // nombres de las paginas de lo elegido, sobre un fondo que tapa las lineas
      ctx.font = "600 12px " + FF; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      for (i = 0; i < paginas.length; i++) {
        n = paginas[i]; if (!n.lb || !n.tg) continue; var al = n.vis * ap * Math.max(0.5, n.pr); if (al < 0.05) continue;
        var lx = n.sx + 9, fp = n === sel || n === hover;
        ctx.globalAlpha = al * 0.88; ctx.fillStyle = C.plano; ctx.beginPath(); ctx.roundRect(lx - 3, n.sy - 9, n.lw + 6, 18, 6); ctx.fill();
        ctx.globalAlpha = al; ctx.fillStyle = fp ? C.accion : C.tinta; ctx.fillText(n.lb, lx, n.sy + 0.5);
        n.et = [lx - 3, n.sy - 9, n.lw + 6, 18];
      }
    }
    // nombres: fuera del area de conexiones, una fila por nombre
    ctx.textBaseline = "middle";
    for (i = 0; i < fuentes.length; i++) {
      n = fuentes[i]; var fo = n === sel || n === hover, rr = RFMAX() * 1.25 * Math.min(zm, 1.6) + 7; // todos los nombres terminan en la misma vertical, la del rombo mas grande
      ctx.font = fntF(fo); ctx.textAlign = "right"; ctx.globalAlpha = (fo ? 1 : Math.max(0.45, n.pr)) * ap; ctx.fillStyle = fo ? C.accion : C.tinta;
      ctx.fillText(n.txt, n.sx - rr, n.sy + 0.5); n.et = [n.sx - rr - n.tw - 4, n.sy - 10, n.tw + 8, 20];
    }
    for (i = 0; i < temas.length; i++) {
      n = temas[i]; var ft = n === sel || n === hover, rt = radio(n) * Math.min(zm, 1.6) + 8;
      ctx.font = fntT(); ctx.textAlign = "left"; ctx.globalAlpha = (ft ? 1 : Math.max(0.45, n.pr)) * ap; ctx.fillStyle = ft ? C.accion : C.tinta;
      ctx.fillText(n.txt, n.sx + rt, n.sy + 0.5);
      if (n.cnt) { ctx.font = fntC(); ctx.fillStyle = C.tinta2; ctx.fillText(n.cnt, n.sx + rt + n.tw + 8, n.sy + 1); }
      n.et = [n.sx + rt - 4, n.sy - 11, n.tw + n.cw + 8, 22];
    }
    // titulos de columna : arriba, fuera de las conexiones
    if (TITULOS.length) {
      ctx.font = "700 12px " + FF; ctx.fillStyle = C.tinta2;
      for (i = 0; i < TITULOS.length; i++) {
        var ti = TITULOS[i], al = ti.det ? detA : 1; if (al < 0.02 || (ti.ancho && (CHICO || hw < 140))) continue;
        ctx.globalAlpha = al * ap; ctx.textAlign = ti.al; ctx.fillText(ti.num ? (DET ? "5 · " : "3 · ") + ti.t : ti.t, ox + (ti.hub ? HUBB[0] : ti.x) * k, oy - (hh + AFILA / 2) * k - 11);
      }
    }
    ctx.textAlign = "left"; ctx.globalAlpha = 1;
  }
  if (!ctx.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };

  var antes = 0, t0 = 0, SIN_MOV = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (SIN_MOV) intro = 1;
  function ciclo(ahora) {
    var dt = Math.min(0.05, (ahora - antes) / 1000 || 0.016); antes = ahora;
    if (!pausa) T += dt;
    // entrada por reloj, no por cuadros: completa en 0,7 s aunque el navegador dibuje lento; sin movimiento, de inmediato
    if (!t0) t0 = ahora;
    intro = SIN_MOV ? 1 : Math.min(1, (ahora - t0) / 700);
    panX += (panXT - panX) * 0.2; panY += (panYT - panY) * 0.2;
    zm += (zmT - zm) * (1 - Math.pow(0.0015, dt));
    geometria(); avanzar(pausa ? 0 : dt); dibujar();
    requestAnimationFrame(ciclo);
  }

  // ---------- interaccion ----------
  var tipEl = $("nn-tip");
  function nodoEn(px, py) {
    var mejor = null, md = 1e9;
    var prueba = function (n) { var d = Math.hypot(n.sx - px, n.sy - py); if (d < radio(n) * Math.min(zm, 1.6) + 8 && d < md) { md = d; mejor = n; } };
    N.forEach(function (n) { if (medio(n) && n.vis < 0.5) return; prueba(n); });
    if (P === "1") FAMS.forEach(prueba);
    if (!mejor) fuentes.concat(temas, ROTULOS ? paginas.filter(function (p) { return p.lb && p.tg; }) : []).forEach(function (n) { var q = n.et; if (q && px >= q[0] && px <= q[0] + q[2] && py >= q[1] && py <= q[1] + q[3]) mejor = n; }); // el nombre tambien se puede pulsar
    return mejor;
  }
  function enHub(px, py) { return Math.hypot(px - HUBN.sx, py - HUBN.sy) < HUBN.r + 3; }
  function aviso(n) { // nombre de lo que no lleva rotulo fijo (datos, paginas, familias) o de un nombre cortado
    if (!n || n.hub || ((n.t === "fuente" || n.t === "tema") && n.txt === n.n)) { tipEl.hidden = true; return; }
    tipEl.innerHTML = "<b>" + esc(n.n) + "</b><span>" + esc(n.gr ? "Familia de fuentes · " + n.fs.length + (n.fs.length === 1 ? " fuente" : " fuentes") : tipoDe(n)) + "</span>";
    tipEl.hidden = false;
    var w = tipEl.offsetWidth, h = tipEl.offsetHeight, x = Math.max(4, Math.min(W - w - 4, n.sx - w / 2)), y = n.sy - h - 12; if (y < 4) y = n.sy + 14;
    tipEl.style.left = x + "px"; tipEl.style.top = y + "px";
  }
  var dedos = new Map(), arrastre = null, pellizco = 0;
  var pos = function (ev) { var r = cv.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
  cv.addEventListener("pointerdown", function (ev) {
    var p = pos(ev); dedos.set(ev.pointerId, p); arrastre = { x: p[0], y: p[1], movido: false };
    cv.setPointerCapture(ev.pointerId); cv.style.cursor = "grabbing";
    if (dedos.size === 2) { var v = Array.from(dedos.values()); pellizco = Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]); }
  });
  cv.addEventListener("pointermove", function (ev) {
    var p = pos(ev);
    if (dedos.has(ev.pointerId)) dedos.set(ev.pointerId, p);
    if (dedos.size === 2 && pellizco) {
      var v = Array.from(dedos.values()), d = Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]);
      zmT = Math.max(1, Math.min(4, zmT * d / pellizco)); pellizco = d; if (arrastre) arrastre.movido = true; return;
    }
    if (arrastre && dedos.size === 1) {
      var dx = p[0] - arrastre.x, dy = p[1] - arrastre.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) arrastre.movido = true;
      if (arrastre.movido) { panX = panXT = panX + dx; panY = panYT = panY + dy; arrastre.x = p[0]; arrastre.y = p[1]; tipEl.hidden = true; }
      return;
    }
    var h = nodoEn(p[0], p[1]) || (enHub(p[0], p[1]) ? HUBN : null);
    if (h !== hover) { hover = h; recalcularHL(); aviso(h); }
    cv.style.cursor = h ? "pointer" : "grab";
  });
  function soltar(ev) {
    var p = pos(ev), eraClic = arrastre && !arrastre.movido && dedos.size === 1;
    dedos.delete(ev.pointerId); if (dedos.size < 2) pellizco = 0; if (!dedos.size) arrastre = null;
    cv.style.cursor = "grab";
    if (eraClic && ev.type === "pointerup") { var nd = nodoEn(p[0], p[1]); if (nd && nd.gr) return; elegir(nd, !nd && enHub(p[0], p[1])); }
  }
  cv.addEventListener("pointerup", soltar); cv.addEventListener("pointercancel", soltar);
  cv.addEventListener("pointerleave", function () { if (hover) { hover = null; recalcularHL(); } tipEl.hidden = true; });
  cv.addEventListener("wheel", function (ev) { ev.preventDefault(); zmT = Math.max(1, Math.min(4, zmT * (ev.deltaY < 0 ? 1.2 : 1 / 1.2))); if (zmT === 1) panXT = panYT = 0; }, { passive: false });
  cv.addEventListener("dblclick", centrar);

  function elegir(n, hub) { sel = n || null; verHub = !!hub && !sel; hover = null; tipEl.hidden = true; recalcularHL(); pintarPanel(); }

  // ---------- panel ----------
  var panel = $("nn-panel");
  var COLAB = "Colabora con información y análisis"; // fuente marcada "col" en el dato: va en renglon aparte, no entre las fuentes de origen
  function fila(n, extra) { return '<li><button type="button" data-id="' + esc(n.id) + '"><i style="background:' + colorDe(n) + '"></i><span>' + esc(n.n) + "</span><small>" + (extra || "") + "</small></button></li>"; }
  function edadHtml(n) { return '<span class="nn-edad e' + (diasDe(n) === 0 ? 0 : 1) + '">' + edadTexto(n) + "</span>"; }
  function porFecha(a, b) { return b.m - a.m; }
  function infoHtml(n) { return n.fd ? esc(n.fd[1]) : ""; } // fecha de la informacion, cuando el archivo la declara
  function pintarPanel() {
    var h = "", n = sel;
    if (!n && verHub) {
      var nc = N.filter(function (x) { return x.t === "cruce"; }).length;
      h = '<button type="button" class="nn-volver" data-id="">← Ver todo</button><div class="nn-tipo"><i style="background:' + C.obs + '"></i>Centro del mapa</div><h2>Observatorio</h2>' +
        "<p>Es quien hace el trabajo entre la fuente y la página. Toda la información del mapa pasa por aquí.</p>" +
        "<p><b>1. Conecta</b> con " + fuentes.length + " fuentes.</p><p><b>2. Lee y descarga</b> lo que cada fuente publica.</p><p><b>3. Analiza</b> y ordena lo descargado en " + datos.length + " datos.</p>" +
        "<p><b>4. Cruza</b> fuentes entre sí: " + nc + " de esos datos son cruces.</p><p><b>5. Publica</b> " + paginas.length + " páginas en " + temas.length + " temas.</p>" +
        (G.familias || []).map(function (fam) {
          var fs = fuentes.filter(function (f) { return f.fam === fam; }).sort(function (a, b) { return b.out.length - a.out.length; });
          return fs.length ? "<h3>Fuentes: " + esc(fam) + " (" + fs.length + ")</h3><ul class='nn-items'>" + fs.map(function (f) { return fila(f, f.out.length + " datos"); }).join("") + "</ul>" : "";
        }).join("");
    } else if (!n) {
      h = "";
    } else {
      h = '<button type="button" class="nn-volver" data-id="">← Ver todo</button><div class="nn-tipo"><i style="background:' + colorDe(n) + '"></i>' + esc(tipoDe(n)) + "</div><h2>" + esc(n.t === "fuente" ? n.largo : n.n) + "</h2>";
      var sub = Array.from(arriba(n)), baj = Array.from(abajo(n));
      var rec = Array.from(linaje(n)), cu = function (f) { return rec.filter(f).length; };
      var pasos = [["fuente", "Fuentes", cu(function (x) { return x.t === "fuente" && (!x.col || x === n); })], ["hub", "Observatorio", 0], ["dato", "Datos", cu(esDato)], ["pagina", "Páginas", cu(function (x) { return x.t === "pagina"; })], ["tema", "Temas", cu(function (x) { return x.t === "tema"; })]];
      var aqui = esDato(n) ? "dato" : n.t;
      h += '<ol class="nn-ruta" aria-label="Recorrido de lo elegido">' + pasos.map(function (p, q) { return "<li" + (p[0] === aqui ? ' class="aqui"' : "") + "><b>" + (q + 1) + "</b><span>" + p[1] + (p[0] === "hub" ? "" : " · " + p[2]) + "</span></li>"; }).join("") + "</ol>" +
        "<p class='nn-menor'>La línea rosada del mapa marca este recorrido, de izquierda a derecha. Las flechas indican hacia dónde va la información.</p>";
      var lista = function (titulo, nodos, extra) { return nodos.length ? "<h3>" + titulo + " (" + nodos.length + ")</h3><ul class='nn-items'>" + nodos.map(function (x) { return fila(x, extra ? extra(x) : ""); }).join("") + "</ul>" : ""; };
      var deT = function (arr, t) { return arr.filter(function (x) { return t === "dato" ? esDato(x) : t === "colabora" ? (x.t === "fuente" && x.col) : (x.t === t && !x.col); }).sort(function (a, b) { return a.n.localeCompare(b.n, "es"); }); };
      if (n.t === "pagina") {
        var mr = masReciente(n);
        h += '<a class="nn-abrir" href="' + esc(n.url) + '">Abrir la página</a><p>Tema: ' + esc(n.tema) + "." + "</p>" +
          lista("Datos que lee", deT(sub, "dato"), infoHtml) + lista("Fuentes de origen", deT(sub, "fuente")) + lista(COLAB, deT(sub, "colabora"));
        if (!deT(sub, "dato").length) h += "<p>Esta página no lee archivos de datos del sitio (es de texto o enlaza a otras).</p>";
        else {
          var ds = deT(sub, "dato");
          h += "<h3>Cómo llega la información</h3>" + ds.slice(0, 8).map(function (d) {
            var fs = d.inn.filter(function (e) { return !e.s.col; }).map(function (e) { return e.s.n; });
            return "<p class='nn-cita'>" + esc(fs.length ? fs.join(", ") : d.k === "apoyo" ? "Dato de apoyo, sin fuente declarada" : d.k ? "Otro dato del sitio" : "Sin fuente reconocida") + " → Observatorio → <b>" + esc(d.n) + "</b> → esta página</p>";
          }).join("") + (ds.length > 8 ? "<p>Y " + (ds.length - 8) + " datos más, en la lista de arriba.</p>" : "");
        }
      } else if (esDato(n)) {
        h += "<p><b>Fecha de la información</b>: " + (n.fd ? esc(n.fd[1]) + " (" + (ETIQ_FECHA[n.fd[0]] || n.fd[0]) + ", según declara el archivo)" : "el archivo no la declara") + ".</p>" +
          (n.dia ? "<p class='nn-menor'>Archivo recalculado " + edadTexto(n) + ". Recalcular no significa que la fuente publicó algo nuevo.</p>" : "") +
          (n.rev ? "<p class='nn-menor'>Fuentes en revisión.</p>" : "") +
          lista("Fuentes", deT(sub, "fuente")) + lista(COLAB, deT(sub, "colabora")) + lista("Páginas que lo usan", deT(baj, "pagina"));
      } else if (n.t === "fuente") {
        h += "<p>" + esc(n.n) + (n.col ? " colabora con información y análisis en " + deT(baj, "dato").length + " datos, presentes en " : " alimenta " + deT(baj, "dato").length + " datos y llega a ") + deT(baj, "pagina").length + " páginas.</p>" +
          quienes(n) + lista("Datos", deT(baj, "dato"), infoHtml) + lista("Páginas", deT(baj, "pagina"));
      } else {
        h += lista("Páginas", deT(sub, "pagina")) + lista("Fuentes que lo sostienen", deT(sub, "fuente")) + lista(COLAB, deT(sub, "colabora"));
      }
    }
    panel.innerHTML = h;
    document.body.classList.toggle("nn-sin-panel", !h);
  }
  panel.addEventListener("click", function (ev) { var b = ev.target.closest("button[data-id]"); if (b) elegir(porId[b.getAttribute("data-id")] || null, b.getAttribute("data-id") === "o:hub"); });

  // ---------- lista accesible ----------
  // Quienes forman una fuente: nombres de la tabla fuentes_miembros.csv, por subgrupo. Con punto, las que aportan a un dato publicado.
  function quienes(n) {
    var g = n.mi || [], tot = 0, pub = 0;
    g.forEach(function (x) { tot += x[1].length; x[1].forEach(function (y) { if (y[1]) pub++; }); });
    if (!tot || (tot === 1 && g[0][1][0][0] === n.largo)) return "";
    var ul = function (l) { return "<ul class='nn-quienes'>" + l.map(function (x) { return "<li" + (x[1] ? " class='pub'" : "") + ">" + esc(x[0]) + "</li>"; }).join("") + "</ul>"; };
    var cuerpo = g.map(function (x) {
      if (!x[0] && g.length === 1 && tot <= 14) return ul(x[1]);
      return "<details class='nn-qg'" + (g.length === 1 && tot <= 40 ? " open" : "") + "><summary>" + esc(x[0] || "Ver los nombres") + " <small>" + x[1].length + "</small></summary>" + ul(x[1]) + "</details>";
    }).join("");
    var busca = tot > 20 ? "<input type='search' class='nn-qbusca' placeholder='Buscar un nombre' aria-label='Buscar un nombre en esta fuente'><p class='nn-menor nn-qnada' hidden>Ningún nombre coincide.</p>" : "";
    var nota = "<p class='nn-menor'>" + (pub ? "Con punto: aporta a un dato publicado (" + pub + "). Sin punto: sitio consultado durante el trabajo del Observatorio." : "Sitios consultados durante el trabajo del Observatorio.") + "</p>";
    return "<h3>Quiénes son (" + tot + ")</h3>" + busca + "<div class='nn-qcaja'>" + cuerpo + "</div>" + nota;
  }
  panel.addEventListener("input", function (ev) {
    if (!ev.target.classList || !ev.target.classList.contains("nn-qbusca")) return;
    var plano = function (t) { return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }, q = plano(ev.target.value.trim()), hay = 0;
    panel.querySelectorAll(".nn-qcaja > details, .nn-qcaja > ul").forEach(function (d) {
      var v = 0;
      d.querySelectorAll("li").forEach(function (li) { var ok = !q || plano(li.textContent).indexOf(q) >= 0; li.hidden = !ok; if (ok) v++; });
      d.hidden = !v; if (d.tagName === "DETAILS" && q) d.open = v > 0;
      hay += v;
    });
    var nada = panel.querySelector(".nn-qnada"); if (nada) nada.hidden = hay > 0;
  });
  function pintarLista() {
    $("nn-lista-c").innerHTML = temas.map(function (t, i) {
      return "<details><summary>" + esc(t.n) + " <small>" + t.inn.length + " páginas</small></summary><ul>" +
        t.inn.map(function (e) {
          var p = e.s, fs = Array.from(arriba(p)).filter(function (x) { return x.t === "fuente" && !x.col; }), mr = masReciente(p);
          return '<li><a href="' + esc(p.url) + '">' + esc(p.n) + "</a>" + fs.map(function (f) { return '<span class="nn-chip">' + esc(f.largo || f.n) + "</span>"; }).join("") + "</li>";
        }).join("") + "</ul></details>";
    }).join("");
  }

  // ---------- busqueda ----------
  var q = $("nn-q"), sinTilde = function (s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); };
  q.addEventListener("input", function () {
    var v = sinTilde(q.value.trim());
    hallados = v.length < 2 ? null : N.filter(function (n) { return sinTilde(n.n + " " + (n.url || "") + " " + (n.largo || "") + " " + (n.fam || "") + (n.mi ? " " + n.mi.map(function (g) { return g[1].map(function (x) { return x[0]; }).join(" "); }).join(" ") : "")).indexOf(v) >= 0; });
    recalcularHL();
  });
  q.addEventListener("keydown", function (ev) { if (ev.key === "Enter" && hallados && hallados.length) { elegir(hallados.filter(function (n) { return n.t === "pagina"; })[0] || hallados[0]); } });

  // ---------- estado: sin pedir nada a la red; la hora de cada dato viene en mapa_datos.js ----------
  function pulso() {
    var gen = G._meta && G._meta.generado;
    $("nn-vivo-t").textContent = fuentes.length + " fuentes, " + datos.length + " datos y " + paginas.length + " páginas." + (gen ? " Mapa armado " + edadTexto({ dia: gen }) + "." : "");
  }

  // ---------- botones ----------
  var bPausa = $("nn-pausa");
  function rotuloPausa() { bPausa.setAttribute("aria-pressed", pausa); bPausa.textContent = pausa ? "Reanudar el movimiento" : "Pausar el movimiento"; }
  rotuloPausa();
  $("nn-centrar").addEventListener("click", centrar);
  bPausa.addEventListener("click", function () { pausa = !pausa; rotuloPausa(); });
  $("nn-det").addEventListener("click", function () { DET = !DET; this.setAttribute("aria-pressed", DET); document.body.classList.toggle("nn-det", DET); });
  $("nn-mas").addEventListener("click", function () { zmT = Math.min(4, zmT * 1.35); });
  $("nn-menos").addEventListener("click", function () { zmT = Math.max(1, zmT / 1.35); if (zmT === 1) panXT = panYT = 0; });

  function altoCab() { // alto de la cabecera del sitio, si queda fija arriba: el mapa y el panel ocupan el resto de la pantalla
    var hp = document.querySelector("header.pw"), fija = hp && /sticky|fixed/.test(getComputedStyle(hp).position);
    document.body.style.setProperty("--nn-cab", (fija ? hp.offsetHeight : 0) + "px");
    document.body.style.setProperty("--nn-tit", document.querySelector(".nn-cab").offsetHeight + (hp && !fija ? hp.offsetHeight : 0) + "px"); // el mapa entra completo en la primera pantalla
  }
  window.addEventListener("resize", function () { altoCab(); medir(); });
  new ResizeObserver(function () { altoCab(); medir(); }).observe(document.querySelector(".nn-cab"));
  if (document.querySelector("header.pw")) new ResizeObserver(function () { altoCab(); medir(); }).observe(document.querySelector("header.pw"));
  new ResizeObserver(medir).observe(caja);
  altoCab(); medir(); pintarPanel(); pintarLista(); pulso(); setInterval(function () { pulso(); if (!sel && !verHub) pintarPanel(); }, 60000); ciclo(performance.now()); // primer cuadro ya, sin esperar al navegador
})();
