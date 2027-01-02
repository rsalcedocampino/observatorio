/* Energías Futuro — utilidades compartidas: navegacion, formato,
   tablas ordenables y graficos SVG propios (sin dependencias externas). */
(function () {
  "use strict";

  // Blindaje de Leaflet contra una carrera del renderer canvas: si un _redraw quedó agendado
  // (requestAnimFrame) y el mapa/renderer ya se removió (map.remove(), p.ej. al recrear el mapa
  // al cambiar de territorio), this._ctx queda undefined y _clear() revienta con
  // "Cannot read properties of undefined (reading 'clearRect'/'save')". Volvemos _redraw/_clear
  // no-op cuando el renderer ya está desmontado (no afecta la operación normal, donde _ctx y _map
  // existen). Solo aplica en páginas con Leaflet cargado.
  if (window.L && L.Canvas && !L.Canvas.__pwGuarded) {
    L.Canvas.__pwGuarded = true;
    const cp = L.Canvas.prototype;
    ["_redraw", "_clear"].forEach(function (nombre) {
      const orig = cp[nombre];
      if (typeof orig === "function") {
        cp[nombre] = function () {
          if (!this._ctx || !this._map || !this._container) return;
          return orig.apply(this, arguments);
        };
      }
    });
  }

  // Agrupacion por intencion del visitante (no por origen del dato): 7 grupos + "Mapas" como
  // link directo (fuera de GRUPOS, ver montarNav) porque cruza 5 fuentes a la vez y no es "de"
  // ningun grupo. Los 7 grupos son la propuesta 1.2 de la auditoria del 30-10
  // (Pagina Web\auditorias\2026-10-30\3_menu_descripciones_graficos.md), elegida por el usuario
  // el 06-11 (CAMBIOS 1859): se separa "Inversion" de "Mercado", los rotulos se acortan y, dentro
  // de cada grupo, el orden es el de una decision (cuanto cuesta, que modelo, como lo uso, como lo
  // protejo). Sin la union U3 (no elegida), baterias y cargadores de Aduana siguen con entrada propia.
  // Desde el 10-12 (decision del usuario, #62) los items con ruta vacia ["", "Titulo"] son subtitulos del submenu
  // y la familia Aduana (radar, baterias, cargadores) va junta en "Inversion y comercio".
  // fichacober.html y padron-ev.html ya no estan: son redirecciones a rescate.html#cobertura y
  // vehiculo.html#buscador (uniones U1 y U2). infraestructura.html tampoco: redirige a
  // carga-registro-mapa.html#capacidad.
  const GRUPOS = [
    ["Vehículos", [
      ["", "Calcular"],
      ["tco.html#comparador", "Comparar eléctrico vs combustión"],
      ["tco.html#recomendar", "Recomiéndame un eléctrico"],
      ["tco.html#mi-vehiculo", "Cuánto ahorro desde mi vehículo actual"],
      ["tco.html#solar", "Cargar con paneles solares"],
      ["costo.html", "Bencina vs enchufe en mi comuna"],
      ["", "Elegir"],
      ["vehiculo.html", "Modelos eléctricos: buscador y ficha"],
      ["especificaciones-ev.html", "Especificaciones técnicas"],
      ["seguros.html", "Seguros para vehículos eléctricos"],
      ["rescate.html", "Fichas de rescate"],
      ["", "Usar"],
      ["curvas-de-carga.html", "Cuánto demora una carga"],
      ["horas.html", "Mejor hora para cargar"],
      ["combustible.html", "Precio de combustible por estación"],
    ]],
    ["Red de carga", [
      ["mapa-carga.html", "Red de carga en vivo"],
      ["carga-registro-mapa.html", "Registro oficial de carga (SEC)"],
      ["operadores.html", "Ranking de operadores"],
      ["autonomia.html", "Tramos sin carga en ruta"],
      ["conectores-red.html", "Conectores frente a la red instalada"],
      ["duales.html", "Bencineras con cargador"],
    ]],
    ["Mercado", [
      ["ventas.html", "Ventas de vehículos eléctricos"],
      ["ventas-tipo.html", "Ventas por tipo de vehículo"],
      ["permisos.html", "Parque de vehículos (INE)"],
      ["homologaciones.html", "Radar de homologaciones"],
      ["rotacion.html", "Rotación de inventario por marca"],
      ["elasticidad.html", "Bencina y adopción de EV"],
      ["mercado-internacional.html", "Mercado internacional"],
      ["", "Buses, camiones y motos"],
      ["buses.html", "Buses eléctricos"],
      ["tco-buses.html", "Costo total de un bus urbano"],
      ["camiones.html", "Camiones y comerciales eléctricos"],
      ["motos-electricas.html", "Motos eléctricas"],
    ]],
    ["Energía", [
      ["riesgo.html", "Cortes de suministro eléctrico"],
      ["bess-cortes.html", "Almacenamiento (BESS) y cortes"],
      ["generacion.html", "Generación y almacenamiento"],
      ["mapa-centrales.html", "Un día del sistema eléctrico"],
      ["vertimiento.html", "Vertimiento renovable"],
      ["red-electrica.html", "Red eléctrica y potencial renovable"],
      ["demanda-sen.html", "Demanda eléctrica del país"],
      ["demanda-ev.html", "Demanda eléctrica de los EV"],
      ["pelp.html", "Chile frente a su plan energético (PELP)"],
    ]],
    ["Inversión y comercio", [
      ["", "Inversión y finanzas"],
      ["inversion.html", "Inversión y financiamiento verde"],
      ["seguros-energia.html", "Seguros para proyectos de energía"],
      ["grupos-economicos.html", "Grupos económicos"],
      ["indicadores.html", "Indicadores económicos"],
      ["", "Comercio exterior (Aduana)"],
      ["radar.html", "Importaciones de vehículos"],
      ["baterias.html", "Importaciones de baterías de litio"],
      ["cargadores-importacion.html", "Importaciones de cargadores EV"],
    ]],
    ["Normativa", [
      ["tracker.html", "Meta 2035: ¿vamos a llegar?"],
      ["normativa.html", "Metas y marco legal"],
      ["acuerdo-electromovilidad.html", "Acuerdo de Electromovilidad 2026"],
      ["marcos-almacenamiento.html", "Marcos normativos de almacenamiento"],
      ["reporte-energetico.html", "Reporte energético 2026 (CCGE)"],
      ["eficiencia-livianos-2025.html", "Eficiencia de livianos nuevos 2025"],
      ["bodegaje.html", "Bodegaje de sustancias peligrosas"],
    ]],
    ["Territorio", [
      ["reporte-regional.html", "Reporte regional"],
      ["vulnerabilidad.html", "Vulnerabilidad energética"],
      ["censo.html", "Censo 2024 y proyección"],
      ["pois.html", "Puntos de interés y servicios"],
    ]],
  ];

  // Compatibilidad: no todos los navegadores disparan "input" al cambiar un <select>.
  // Puente global: cuando un select dispara "change", re-emitimos "input" para que
  // todos los filtros del sitio reaccionen igual en cualquier navegador.
  document.addEventListener("change", ev => {
    const t = ev.target;
    if (t && t.tagName === "SELECT") {
      t.dispatchEvent(new Event("input", { bubbles: false }));
    }
  }, true);

  const CSS = getComputedStyle(document.documentElement);
  function color(v) { return CSS.getPropertyValue(v).trim() || v; }
  const SERIES = ["--s1", "--s2", "--s6", "--s3", "--s4", "--s5"];

  // ---------- iconos SVG por modulo (monocromos, stroke actual)
  const IC = (d) => `<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICONOS = {
    "index.html": IC('<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/>'),
    "mapas.html": IC('<path d="M9 3L3 5.5v15L9 18l6 3 6-2.5v-15L15 6z"/><path d="M9 3v15M15 6v15"/>'),
    "reporte-regional.html": IC('<path d="M12 21s-6-5.2-6-9.5A6 6 0 0 1 18 11.5c0 4.3-6 9.5-6 9.5z"/><path d="M9.5 11.3v-1.8M12 11.3V8M14.5 11.3v-1"/>'),
    "radar.html": IC('<path d="M3 15h18l-2 4H5z"/><path d="M7 15V9h4v6M11 9l6-3v9"/>'),
    "tracker.html": IC('<path d="M5 21V4"/><path d="M5 4h13l-2.5 3.5L18 11H5"/>'),
    "vehiculo.html": IC('<path d="M4 15l1.5-5.5C5.8 8.6 6.6 8 7.5 8h9c.9 0 1.7.6 2 1.5L20 15"/><rect x="3" y="14" width="18" height="4" rx="1.5"/><circle cx="7.5" cy="18.5" r="1.4"/><circle cx="16.5" cy="18.5" r="1.4"/>'),
    "operadores.html": IC('<path d="M3 20h18"/><rect x="9" y="7" width="6" height="13"/><rect x="3" y="12" width="6" height="8"/><rect x="15" y="15" width="6" height="5"/>'),
    // clave de icono compartida, no una pagina: sitios.html se fusiono hace tiempo en
    // operadores.html. Se la nombra "_pin" para que no parezca una entrada de navegacion rota.
    "_pin": IC('<path d="M12 21s-6.5-5.6-6.5-10.4A6.5 6.5 0 0 1 12 4a6.5 6.5 0 0 1 6.5 6.6C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/>'),
    "costo.html": IC('<circle cx="12" cy="12" r="9"/><path d="M12 6.5v11M14.8 8.7c-.6-.9-1.6-1.4-2.8-1.4-1.7 0-3 .9-3 2.3 0 2.9 6 1.7 6 4.6 0 1.4-1.3 2.3-3 2.3-1.2 0-2.2-.5-2.8-1.4"/>'),
    "horas.html": IC('<circle cx="12" cy="12" r="9"/><path d="M12 6.5V12l3.5 2.5"/>'),
    "riesgo.html": IC('<path d="M12 3L2.5 20h19z"/><path d="M12 9.5v5M12 17.6v.4"/>'),
    "baterias.html": IC('<rect x="3" y="8" width="16" height="10" rx="2"/><path d="M21 11.5v3M8 13h6M11 10v6"/>'),
    "rescate.html": IC('<path d="M12 3l8 3v6c0 4.5-3.4 7.8-8 9-4.6-1.2-8-4.5-8-9V6z"/><path d="M12 8.5v5M9.5 11h5"/>'),
  };
  // paginas de cruces: reutilizan iconos afines
  ICONOS["rotacion.html"] = IC('<path d="M20 12a8 8 0 0 1-14 5.3"/><path d="M4 12a8 8 0 0 1 14-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>');
  ICONOS["elasticidad.html"] = IC('<path d="M4 4v16h16"/><path d="M7 7c2.5 6 6 8 12 9"/><circle cx="11" cy="12.6" r="1"/>');
  ICONOS["buses.html"] = IC('<rect x="4" y="3.5" width="16" height="14" rx="2.5"/><path d="M4 10.5h16M8 17.5V20M16 17.5V20"/><circle cx="8" cy="14" r=".8"/><circle cx="16" cy="14" r=".8"/>');
  ICONOS["camiones.html"] = IC('<path d="M2.5 6h11v10h-11z"/><path d="M13.5 9h4l3.5 3.5V16h-7.5z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>');
  ICONOS["motos-electricas.html"] = IC('<circle cx="6" cy="16.5" r="3"/><circle cx="18" cy="16.5" r="3"/><path d="M6 16.5l3-6h5l4 6M14 10.5l-1-3h3M9 10.5H7"/>');
  ICONOS["padron-ev.html"] = ICONOS["vehiculo.html"];
  ICONOS["especificaciones-ev.html"] = IC('<path d="M4 7h10M18 7h2M4 12h4M12 12h8M4 17h12"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="17" r="2"/>');
  ICONOS["homologaciones.html"] = IC('<circle cx="12" cy="10" r="6"/><path d="M9.5 10l2 2 3.5-3.5"/><path d="M8.5 15.5L7 21l5-2.5 5 2.5-1.5-5.5"/>');
  ICONOS["mercado-internacional.html"] = IC('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>');
  ICONOS["marcos-almacenamiento.html"] = IC('<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>');
  ICONOS["inversion.html"] = IC('<path d="M3 17l5-5 3 3 4-4.5"/><path d="M15 10.5h4v4"/><path d="M3 21h18"/>');
  ICONOS["indicadores.html"] = IC('<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>');
  ICONOS["grupos-economicos.html"] = IC('<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>');
  ICONOS["generacion.html"] = IC('<path d="M12 2v6M12 8l-4 6h8l-4 6"/><path d="M5 5l1.5 1.5M19 5l-1.5 1.5"/>');
  ICONOS["mapa-centrales.html"] = IC('<path d="M3 19h18"/><path d="M7 19a5 5 0 0 1 10 0"/><path d="M12 5.5v3M5.8 9.3l2 2M18.2 9.3l-2 2"/><path d="M8.5 22.5h7"/>');
  // vertimiento: la curva de generacion con la punta CORTADA en plano, que es literalmente lo
  // que pasa; la linea de puntos es el peak que se habria generado y se perdio.
  ICONOS["vertimiento.html"] = IC('<path d="M2 20c4 0 4-7 7-7h6c3 0 3 7 7 7"/><path d="M9 13c0-4 1.5-6 3-6s3 2 3 6" stroke-dasharray="2 2"/>');
  ICONOS["combustible.html"] = IC('<path d="M5 21V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v16H4"/><path d="M14 8h2.5a1.5 1.5 0 0 1 1.5 1.5V16a1.5 1.5 0 0 0 3 0V8l-2.5-2.5"/><path d="M7 8h5"/>');
  ICONOS["permisos.html"] = IC('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 15V9h3a2 2 0 0 1 0 4H8"/>');
  ICONOS["duales.html"] = IC('<path d="M5 21V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v16H4"/><path d="M16.5 8l-2.5 4h3l-2.5 4"/>');
  ICONOS["ventas-tipo.html"] = IC('<path d="M22 20H2"/><path d="M4 20v-5h4v5M10 20V9h4v11M16 20V5h4v15"/>');
  ICONOS["ventas.html"] = IC('<path d="M4 20v-7M10 20V9M16 20v-6M22 20H2"/><path d="M4 8l5-4 4 3 7-4"/>');
  ICONOS["autonomia.html"] = ICONOS["_pin"];
  ICONOS["conectores-red.html"] = IC('<path d="M3 12h5M16 12h5"/><rect x="8" y="8" width="3" height="8" rx="1"/><rect x="13" y="8" width="3" height="8" rx="1"/>');
  ICONOS["tco.html"] = ICONOS["costo.html"];
  ICONOS["tco-buses.html"] = IC('<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>');
  ICONOS["resiliencia.html"] = ICONOS["riesgo.html"];
  ICONOS["probabilidad-cortes.html"] = ICONOS["riesgo.html"];
  ICONOS["red-electrica.html"] = IC('<path d="M12 3l-4 18M12 3l4 18M9 9h6M8 15h8M10 6.5h4"/><path d="M3 9h5M16 9h5"/>');
  ICONOS["censo-electricidad.html"] = ICONOS["_pin"];
  ICONOS["normativa.html"] = IC('<path d="M12 3v18M5 21h14"/><path d="M5 7h14M7 7l-3 6h6zM17 7l-3 6h6z"/>');
  ICONOS["reporte-energetico.html"] = IC('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M12 10l-2 4h3l-1 4"/>');
  ICONOS["eficiencia-livianos-2025.html"] = IC('<path d="M4 17a8 8 0 0 1 16 0"/><path d="M12 17l4-5"/><circle cx="12" cy="17" r="1.2"/><path d="M6.4 10.4l1.2 1.2M12 7.4v1.6M17.6 10.4l-1.2 1.2"/>');
  ICONOS["bodegaje.html"] = IC('<path d="M3 10l9-6 9 6v10H3z"/><path d="M8 20v-6h8v6M8 17h8"/>');
  ICONOS["acuerdo-electromovilidad.html"] = IC('<path d="M8 3h7l4 4v11H8z"/><path d="M5 6v15h11"/><path d="M11 12l2 2 3-3.5"/>');
  ICONOS["seguros.html"] = IC('<path d="M12 3l8 3v6c0 4.5-3.4 7.8-8 9-4.6-1.2-8-4.5-8-9V6z"/><path d="M12 8v7M14.6 9.8c-.5-.7-1.4-1.2-2.6-1.2-1.4 0-2.5.8-2.5 1.9 0 2.4 5 1.4 5 3.8 0 1.1-1.1 1.9-2.5 1.9-1.2 0-2.1-.5-2.6-1.2"/>');
  ICONOS["seguros-energia.html"] = IC('<path d="M12 3l8 3v6c0 4.5-3.4 7.8-8 9-4.6-1.2-8-4.5-8-9V6z"/><path d="M12.8 7.5L9.5 12.5h3l-1 4 3.3-5h-3z"/>');
  ICONOS["vulnerabilidad.html"] = IC('<path d="M3 11l9-7 9 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M12 12.5v3.5M12 18.3v.2"/>');
  ICONOS["bess-cortes.html"] = IC('<rect x="3" y="8" width="16" height="10" rx="2"/><path d="M21 11.5v3M6.5 11l-1.5 3h3l-1.5 3"/>');
  ICONOS["demanda-ev.html"] = IC('<path d="M3 15l1.6-5A2 2 0 0 1 6.5 8h11a2 2 0 0 1 1.9 1.8L21 15v3H3z"/><path d="M12.7 9.5L10 13h3l-.7 3 3-3.8h-3z"/>');
  ICONOS["demanda-sen.html"] = IC('<path d="M4 4v16h16"/><path d="M7 15c1.6 0 2-6 4-6s2 6 4 6 2.2-8 4.5-8"/>');
  ICONOS["pelp.html"] = IC('<path d="M3 18c4-9 7 2 10-5s5-5 8-8"/><circle cx="3.5" cy="18" r="1.3"/><circle cx="21" cy="5" r="1.3"/>');
  ICONOS["integracion.html"] = IC('<path d="M6 3v6a3 3 0 0 0 3 3h6a3 3 0 0 1 3 3v6"/><circle cx="6" cy="3" r="1.6"/><circle cx="18" cy="21" r="1.6"/><circle cx="18" cy="9" r="1.6"/><circle cx="6" cy="15" r="1.6"/>');
  ICONOS["concentracion.html"] = IC('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>');
  ICONOS["grupoauto.html"] = IC('<circle cx="12" cy="6" r="2.6"/><circle cx="6" cy="17" r="2.6"/><circle cx="18" cy="17" r="2.6"/><path d="M12 8.5v3.5M12 12l-4.4 2.8M12 12l4.4 2.8"/>');
  ICONOS["petroleras.html"] = IC('<path d="M5 20V7l6-3 6 3v13M3 20h18M9 11h4M9 15h4"/><path d="M19 20v-6l2 1v5"/>');
  ICONOS["fichacober.html"] = IC('<path d="M12 3l8 3v6c0 4.5-3.4 7.8-8 9-4.6-1.2-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>');
  ICONOS["infraestructura.html"] = IC('<rect x="4" y="20" width="4" height="1.5"/><rect x="10" y="16" width="4" height="5.5"/><rect x="16" y="10" width="4" height="11.5"/><path d="M4 20V9l3-2 3 2M7 7V4"/>');
  ICONOS["carga-reporte-sec.html"] = IC('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M9.5 12h5M9.5 15.5h5M9.5 8.5h2"/>');
  ICONOS["censo.html"] = IC('<circle cx="9" cy="7" r="3"/><path d="M3.5 21v-1.5a5.5 5.5 0 0 1 11 0V21"/><path d="M16 4.2a3 3 0 0 1 0 5.6"/><path d="M18 14.2a5 5 0 0 1 2.5 4.3V21"/>');
  ICONOS["censo-proyectado.html"] = ICONOS["censo.html"];
  ICONOS["cargadores-cortes.html"] = IC('<path d="M13 2L4 14h6l-1 8 9-12h-6z"/><path d="M3 3l18 18"/>');
  ICONOS["mapa-carga.html"] = IC('<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>');
  ICONOS["carga-registro-mapa.html"] = IC('<path d="M12 21s-6.5-5.6-6.5-10.4A6.5 6.5 0 0 1 12 4a6.5 6.5 0 0 1 6.5 6.6C18.5 15.4 12 21 12 21z"/><path d="M12.6 7.5L10 11.2h3l-.6 3 2.6-3.7h-3z"/>');
  ICONOS["cargadores-importacion.html"] = IC('<path d="M8 3v5M16 3v5"/><rect x="6" y="8" width="12" height="7" rx="2"/><path d="M12 15v3"/><path d="M9 18h6"/>');
  ICONOS["curvas-de-carga.html"] = IC('<path d="M4 4v16h16"/><path d="M6 16c1.4-5 3-8 5-8h3c2 0 3.2 3 5 8"/>');
  ICONOS["pois.html"] = IC('<path d="M12 21s-6.5-5.6-6.5-10.4A6.5 6.5 0 0 1 12 4a6.5 6.5 0 0 1 6.5 6.6C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/><path d="M5 7h-2M19 7h2M5 15h-2"/>');
  ICONOS["blog.html"] = IC('<path d="M5 4h11l3 3v13H5z"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4"/>');
  // Iconos por ancla (auditoria 2026-12-06): las 4 opciones de tco.html llevaban el mismo icono de moneda.
  const ICONOS_ANCLA = {
    "tco.html#comparador": IC('<path d="M4 7h13M4 7l3-3M4 7l3 3M20 17H7M20 17l-3-3M20 17l-3 3"/>'),
    "tco.html#recomendar": IC('<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>'),
    "tco.html#mi-vehiculo": IC('<path d="M3 15l1.6-5.2A2 2 0 0 1 6.5 8h11a2 2 0 0 1 1.9 1.8L21 15v3h-2v1.5h-2.5V18h-9v1.5H5V18H3z"/><circle cx="7.5" cy="14" r="0.8"/><circle cx="16.5" cy="14" r="0.8"/>'),
    "tco.html#solar": IC('<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>')
  };
  function icono(pagina) { return ICONOS_ANCLA[pagina] || ICONOS[String(pagina).split("#")[0]] || ""; }

  // ---------- colaboradores (empresas / instituciones): banda de logos ARRIBA del pie.
  // Para agregar uno: deja el archivo en web/assets/colaboradores/ y suma una linea aqui:
  //   { nombre: "Nombre visible", logo: "assets/colaboradores/archivo.svg", url: "https://..." }
  // (url es opcional). Si la lista esta vacia, la seccion NO se muestra.
  const COLABORADORES = [
    { nombre: "ANDES Rental", logo: "assets/colaboradores/andes-rental.jpg", url: "https://www.linkedin.com/company/andes-rental/" },
    { nombre: "Representaciones RB", logo: "assets/colaboradores/representaciones-rb.jpg", url: "https://www.linkedin.com/company/representaciones-r-b/" },
    { nombre: "AVEC — Asociación Gremial de Vehículos Eléctricos de Chile", logo: "assets/colaboradores/avec.jpg", url: "https://www.linkedin.com/company/avec-ag/" },
  ];
  function renderColaboradores(lista) {
    const prev = document.getElementById("colaboradores");
    if (prev) prev.remove();
    if (!lista || !lista.length) return;
    const sec = document.createElement("section");
    sec.className = "colaboradores pw";
    sec.id = "colaboradores";
    // [CACHE-BUSTER] los logos son assets sin ?v=; si se agrega/cambia uno, un navegador que cacheó el
    // 404 previo (o la versión vieja) lo sigue mostrando ROTO. Reusamos el token de comun.js en la URL
    // del <img> para forzar una relectura fresca cuando cambia el token.
    const _cj = document.querySelector('script[src*="comun.js"]');
    const _ver = (_cj && (_cj.src.match(/[?&]v=([^&]+)/) || [])[1]) || "";
    const _q = _ver ? "?v=" + _ver : "";
    const chips = lista.map(c => {
      const img = `<img src="${esc(c.logo)}${_q}" alt="${esc(c.nombre)}" loading="lazy">`;
      return c.url
        ? `<a class="colab-logo" href="${esc(c.url)}" target="_blank" rel="noopener" title="${esc(c.nombre)}">${img}</a>`
        : `<span class="colab-logo" title="${esc(c.nombre)}">${img}</span>`;
    }).join("");
    sec.innerHTML = `<h3 aria-level="2">Empresas e instituciones colaboradoras</h3><div class="colab-grid">${chips}</div>`;
    const f = document.querySelector("footer.pw");
    if (f) document.body.insertBefore(sec, f); else document.body.appendChild(sec);
  }

  // ---------- navegacion + pie
  // ---------- selector claro/oscuro (esquina del encabezado)
  // El CSS ya traia el contrato: sin atributo sigue al sistema (@media prefers-color-scheme),
  // [data-theme="dark"] fuerza oscuro y [data-theme="light"] gana sobre el media query. Esto solo
  // escribe ese atributo y lo recuerda. El valor se aplica ANTES de pintar con un snippet inline
  // en el <head> (ver instalar_tema.py); aca solo se refresca el boton y se maneja el click.
  const TEMA_KEY = "pw-tema";
  const IC_SOL = IC('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19"/>');
  const IC_LUNA = IC('<path d="M20 13.2A8.2 8.2 0 0 1 10.8 4a8.4 8.4 0 1 0 9.2 9.2z"/>');

  function temaEfectivo() {
    const fijado = document.documentElement.getAttribute("data-theme");
    if (fijado === "dark" || fijado === "light") return fijado;
    return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  // [TRES ESTADOS] sistema -> claro -> oscuro -> sistema. Antes el boton solo alternaba claro/oscuro
  // y nunca quitaba el atributo: quien lo pulsaba una vez ya no podia volver a seguir a su equipo.
  // "sistema" es SIN atributo y SIN clave guardada, que es justo lo que el snippet del <head> y el
  // CSS ya entienden como "seguir al sistema"; por eso no hubo que tocar ninguno de los dos.
  const IC_MONITOR = IC('<rect x="3" y="4.5" width="18" height="12" rx="1.6"/><path d="M8.5 20h7M12 16.5V20"/>');
  const TEMA_ORDEN = ["sistema", "light", "dark"];
  const TEMA_NOMBRE = { sistema: "sistema", light: "claro", dark: "oscuro" };
  const TEMA_ICONO = { sistema: IC_MONITOR, light: IC_SOL, dark: IC_LUNA };
  function temaElegido() {
    const fijado = document.documentElement.getAttribute("data-theme");
    return (fijado === "dark" || fijado === "light") ? fijado : "sistema";
  }
  function montarTema(btn) {
    if (!btn) return;
    const siguiente = e => TEMA_ORDEN[(TEMA_ORDEN.indexOf(e) + 1) % TEMA_ORDEN.length];
    const pintar = () => {
      const estado = temaElegido();
      // el icono muestra el ESTADO elegido y el texto dice ademas a cual pasa el clic
      btn.innerHTML = TEMA_ICONO[estado];
      const txt = "Modo: " + TEMA_NOMBRE[estado] + ". Pulsa para pasar a " + TEMA_NOMBRE[siguiente(estado)];
      btn.setAttribute("aria-label", txt);
      btn.setAttribute("title", txt);
    };
    btn.addEventListener("click", () => {
      const antes = temaEfectivo();
      const nuevo = siguiente(temaElegido());
      let persistio = true;
      // localStorage puede fallar (ventana privada, cookies bloqueadas): el tema igual queda
      // aplicado en esta pagina, solo no se recuerda en la siguiente.
      if (nuevo === "sistema") {
        document.documentElement.removeAttribute("data-theme");
        try { localStorage.removeItem(TEMA_KEY); } catch (e) { persistio = false; }
      } else {
        document.documentElement.setAttribute("data-theme", nuevo);
        try { localStorage.setItem(TEMA_KEY, nuevo); } catch (e) { persistio = false; }
      }
      pintar();
      // si el modo que se VE no cambio (p. ej. de "claro" a "sistema" con el equipo en claro), no
      // hay nada que redibujar y recargar seria un parpadeo gratuito
      if (temaEfectivo() === antes) return;
      // El CSS cambia solo, pero graficos y mapas NO: sus colores se resuelven con PW.color() al
      // dibujar y quedan escritos como atributos SVG / tiles de Leaflet ya cargados, asi que
      // conservarian la paleta anterior hasta la proxima carga (verificado: una linea seguia en
      // el azul del modo oscuro sobre fondo claro, y el mapa mantenia su basemap). Se recarga para
      // que TODO quede consistente. Si no se pudo persistir, recargar perderia la eleccion: en ese
      // caso se deja el cambio solo-CSS, que es mejor que revertirlo al recargar.
      if (persistio && document.querySelector("svg, .leaflet-container")) location.reload();
    });
    // si el visitante nunca eligió, seguimos al sistema: reflejar sus cambios en vivo
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
      if (!document.documentElement.getAttribute("data-theme")) pintar();
    });
    pintar();
  }

  // [CONSENTIMIENTO] aviso de cookies (Ley 21.719; pedido del usuario 2026-10-20). Google Analytics
  //   y Tag Manager NO se cargan hasta que el visitante acepta: el bloque del <head> de cada pagina
  //   (instalar_consentimiento.py) define window.pwCargarMedicion() y solo la llama si ya hay
  //   pw_consent = "si". Aqui se pide la eleccion, se guarda y se puede cambiar desde el pie.
  //   Rechazar despues de haber aceptado: se guarda "no", se avisa a gtag y se borran las cookies
  //   _ga de este dominio; lo ya cargado en la pagina abierta sigue hasta recargar.
  function _leerConsent() { try { return localStorage.getItem("pw_consent"); } catch (e) { return null; } }
  function _guardarConsent(v) { try { localStorage.setItem("pw_consent", v); } catch (e) { /* modo privado */ } }
  function _borrarCookiesGa() {
    document.cookie.split(";").map(c => c.split("=")[0].trim()).filter(n => /^_ga(_|$)/.test(n)).forEach(n => {
      const d = location.hostname.split(".").slice(-2).join(".");
      ["", "; domain=" + location.hostname, "; domain=." + d].forEach(dom => {
        document.cookie = n + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + dom;
      });
    });
  }
  function avisoCookies(forzar) {
    const prev = document.getElementById("pw-cookies"); if (prev) prev.remove();
    if (!forzar && _leerConsent()) return;
    const volver = forzar ? document.activeElement : null;   // si lo abrio la persona desde el pie, al cerrarlo el foco vuelve ahi
    const b = document.createElement("div");
    b.id = "pw-cookies"; b.className = "pw-cookies"; b.setAttribute("role", "dialog");
    b.setAttribute("aria-label", "Aviso de cookies");
    const actual = _leerConsent();
    b.innerHTML = "<p>Usamos <b>Google Analytics</b> para contar visitas de forma agregada y saber qué " +
      "páginas sirven más. Solo se activa si lo aceptas; puedes cambiar tu elección cuando quieras desde el pie de página. " +
      "<a href='privacidad.html'>Más información</a>." +
      (actual ? " Tu elección actual: <b>" + (actual === "si" ? "aceptada" : "rechazada") + "</b>." : "") + "</p>" +
      "<div class='pw-cookies-btn'><button type='button' data-v='no'>Rechazar</button>" +
      "<button type='button' data-v='si' class='primario'>Aceptar</button></div>";
    const cerrar = () => { b.remove(); if (volver && volver !== document.body && document.contains(volver)) volver.focus(); };
    b.addEventListener("click", e => {
      const v = e.target && e.target.getAttribute && e.target.getAttribute("data-v"); if (!v) return;
      _guardarConsent(v);
      if (v === "si") { if (window.pwCargarMedicion) window.pwCargarMedicion(); }
      else { if (window.gtag) window.gtag("consent", "update", { analytics_storage: "denied" }); _borrarCookiesGa(); }
      cerrar();
    });
    // Teclado (auditoria 2026-12-06): Escape cierra el aviso SIN guardar eleccion (no se mide nada; vuelve a preguntar en la
    // proxima pagina), y el aviso va PRIMERO en el orden de foco: antes quedaba al final del body y habia que pulsar Tab 143 veces.
    b.addEventListener("keydown", e => { if (e.key === "Escape") { e.preventDefault(); cerrar(); } });
    document.body.insertBefore(b, document.body.firstChild);
    if (forzar) { const primero = b.querySelector("button"); if (primero) primero.focus(); }
  }

  // Chips hechos con <span> (capas de mapa y rutas de normativa): se alcanzan con Tab y Enter o Espacio hacen lo mismo que
  // el clic. Los chips se pintan despues de la carga, asi que un observador marca los nuevos y mantiene aria-pressed al dia.
  function habilitarChipsTeclado() {
    const SEL = ".capa-chip, .ruta-chip";
    const ajustar = el => {
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");
      if (!el.hasAttribute("role")) el.setAttribute("role", "button");
      el.setAttribute("aria-pressed", el.classList.contains("on") ? "true" : "false");
    };
    const barrer = raiz => { if (raiz.nodeType !== 1) return; if (raiz.matches(SEL)) ajustar(raiz); raiz.querySelectorAll(SEL).forEach(ajustar); };
    barrer(document.body);
    new MutationObserver(ms => ms.forEach(m => {
      if (m.type === "attributes") { if (m.target.matches(SEL)) ajustar(m.target); } else m.addedNodes.forEach(barrer);
    })).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    document.addEventListener("keydown", e => {
      if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(SEL)) { e.preventDefault(); e.target.click(); }
    });
  }


  // Menu con teclado y estado para lectores de pantalla (auditoria 2026-12-06): el grupo es un boton que despliega y declara
  // aria-expanded; Enter, Espacio y Flecha abajo lo abren y llevan al primer enlace (Flecha arriba, al ultimo); Escape lo cierra y
  // devuelve el foco al boton; las flechas recorren los enlaces, Inicio y Fin van al primero y al ultimo, y izquierda y derecha
  // pasan de un grupo al contiguo. El submenu sigue abriendose con el mouse (:hover) y al enfocar (:focus-within), como antes.
  function menuTeclado(navEl, toggle) {
    navEl.id = navEl.id || "pw-nav";
    toggle.setAttribute("aria-controls", navEl.id);
    const grupos = [...navEl.querySelectorAll(".nav-grupo")];
    const boton = g => g.querySelector(":scope > a");
    const enlaces = g => [...g.querySelectorAll(".submenu a")];
    const visible = g => !g.classList.contains("cerrado") && g.matches(".abierto, :hover, :focus-within");
    const sincronizar = () => grupos.forEach(g => boton(g).setAttribute("aria-expanded", visible(g) ? "true" : "false"));
    grupos.forEach(g => {
      const b = boton(g), sub = g.querySelector(".submenu");
      sub.id = sub.id || "pw-sub-" + (grupos.indexOf(g) + 1);
      b.setAttribute("role", "button"); b.setAttribute("aria-controls", sub.id); b.setAttribute("aria-expanded", "false");
      sub.setAttribute("role", "group"); sub.setAttribute("aria-label", b.textContent.trim());
      ["mouseenter", "focusin"].forEach(ev => g.addEventListener(ev, () => { g.classList.remove("cerrado"); sincronizar(); }));
      ["mouseleave", "focusout"].forEach(ev => g.addEventListener(ev, e => setTimeout(() => {
        if (!g.matches(":hover, :focus-within")) {
          g.classList.remove("cerrado");
          if (!navEl.classList.contains("abierto")) g.classList.remove("abierto");   // en el menu movil el grupo abierto se queda abierto
        }
        sincronizar();
      }, 0)));
    });
    const cerrar = (g, devolver) => { g.classList.remove("abierto"); if (devolver) boton(g).focus(); g.classList.add("cerrado"); sincronizar(); };   // el foco primero: al enfocar, focusin quita "cerrado"
    const abrir = (g, cual) => {
      g.classList.remove("cerrado"); g.classList.add("abierto"); sincronizar();
      const l = enlaces(g); if (l.length) (cual === "ultimo" ? l[l.length - 1] : l[0]).focus();
    };
    navEl.addEventListener("keydown", e => {
      const g = e.target.closest && e.target.closest(".nav-grupo"); if (!g) return;
      const esBoton = e.target === boton(g);
      if (esBoton && (e.key === "Enter" || e.key === " " || e.key === "ArrowDown")) { e.preventDefault(); abrir(g); }
      else if (esBoton && e.key === "ArrowUp") { e.preventDefault(); abrir(g, "ultimo"); }
      else if (e.key === "Escape" && visible(g)) { e.preventDefault(); e.stopPropagation(); cerrar(g, true); }
      else if (!esBoton && ["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
        const l = enlaces(g); let i = l.indexOf(e.target);
        i = e.key === "ArrowDown" ? (i + 1) % l.length : e.key === "ArrowUp" ? (i - 1 + l.length) % l.length : e.key === "Home" ? 0 : l.length - 1;
        e.preventDefault(); l[i].focus();
      } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const sig = grupos[(grupos.indexOf(g) + (e.key === "ArrowRight" ? 1 : -1) + grupos.length) % grupos.length];
        e.preventDefault(); cerrar(g, false); if (esBoton) boton(sig).focus(); else abrir(sig);
      }
    });
    sincronizar();
  }

  // Accesibilidad que se aplica a lo que se pinta DESPUES de la carga (auditoria 2026-12-06). Una sola pasada con retardo, porque
  // los graficos, las tablas y los mapas se dibujan despues y se redibujan al filtrar:
  //  - graficos SVG sin nombre: role="img" y aria-label con el titulo mas cercano; iconos decorativos: aria-hidden
  //  - tablas sin nombre: aria-label con ese titulo; contenedores .scroll-x que de verdad se desplazan: se alcanzan con teclado
  //  - mapas con muchos puntos: los marcadores salen del orden de foco (queda la lista alternativa, que ya existia) y se agrega
  //    un enlace para saltar el mapa; tablas con muchos enlaces: enlace para saltarlas
  //  - pestañas (.tab-nav): roles, aria-selected al dia y flechas izquierda/derecha, Inicio y Fin
  function accesibilidadExtra() {
    let n = 0;
    const titulos = () => [...document.querySelectorAll("main h1, main h2, main h3, main h4")].filter(h => h.offsetParent !== null);
    // titulo del bloque que contiene al elemento: el primer h2, h3 o h4 hijo directo de alguno de sus contenedores (tarjeta,
    // seccion...), de adentro hacia afuera; si no hay ninguno, el h1 de la pagina. No se usa "el encabezado anterior en el
    // documento": en una pagina con varios bloques podia ser el de otro bloque (visto en generacion.html).
    const tituloDe = (el, hs) => {
      const limpia = h => h.textContent.replace(/\s+/g, " ").trim();
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        const h = [...a.children].find(x => /^H[2-4]$/.test(x.tagName) && x.offsetParent !== null && !x.closest("#colaboradores"));
        if (h) return limpia(h);
      }
      const h1 = document.querySelector("main h1");
      return h1 ? limpia(h1) : (document.title || "").split(" — ")[0];
    };
    // resumen de lo escrito dentro del grafico (rotulos y valores), para que quien no lo ve tenga tambien el dato
    const resumenSvg = s => {
      const t = [...s.querySelectorAll("text")].map(x => x.textContent.replace(/\s+/g, " ").trim()).filter(Boolean);
      const j = t.join(", "); return j.length > 700 ? j.slice(0, 700) + "…" : j;
    };
    const saltar = (donde, texto, clase) => {
      const id = "pw-salto-" + (++n);
      const a = document.createElement("a"); a.href = "#" + id; a.className = "saltar-bloque " + clase; a.textContent = texto;
      const fin = document.createElement("span"); fin.id = id; fin.tabIndex = -1; fin.className = "fin-bloque";
      a.addEventListener("click", ev => { ev.preventDefault(); fin.focus(); fin.scrollIntoView({ block: "center" }); });
      donde.parentNode.insertBefore(a, donde); donde.parentNode.insertBefore(fin, donde.nextSibling);
    };
    const pasada = () => {
      const hs = titulos();
      // iconos decorativos y graficos
      document.querySelectorAll("svg:not([data-a11y])").forEach(s => {
        if (s.closest("header.pw, .leaflet-container")) { s.setAttribute("data-a11y", "1"); return; }
        const r = s.getBoundingClientRect(); s.setAttribute("data-a11y", "1");
        if (s.getAttribute("role") || s.getAttribute("aria-label") || s.getAttribute("aria-labelledby") || s.querySelector("title")) return;
        if (r.width <= 48 && r.height <= 48) { s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false"); }
        else if (r.width >= 100 && r.height >= 60) {
          s.setAttribute("role", "img"); s.setAttribute("aria-label", "Gráfico: " + tituloDe(s, hs));
          const rs = resumenSvg(s); if (rs) s.setAttribute("aria-description", rs);
        }
      });
      // tablas
      document.querySelectorAll("table:not([data-a11y])").forEach(t => {
        t.setAttribute("data-a11y", "1");
        if (!t.querySelector("caption") && !t.getAttribute("aria-label") && !t.getAttribute("aria-labelledby")) t.setAttribute("aria-label", "Tabla: " + tituloDe(t, hs));
        const filas = t.querySelectorAll("tbody a[href]").length;
        if (filas > 60 && t.offsetParent !== null) saltar(t.closest(".scroll-x") || t, "Saltar esta tabla (" + filas + " enlaces)", "saltar-tabla");
      });
      document.querySelectorAll(".scroll-x").forEach(c => {
        const sc = c.scrollWidth > c.clientWidth + 1 || c.scrollHeight > c.clientHeight + 1;   // se desplaza a lo ancho o a lo alto
        if (sc && !c.hasAttribute("tabindex")) { c.tabIndex = 0; c.setAttribute("role", "region"); c.setAttribute("data-a11y-nombre", "Tabla desplazable: " + tituloDe(c, hs)); c.setAttribute("aria-label", c.getAttribute("data-a11y-nombre")); }
        else if (!sc && c.getAttribute("data-a11y-sc")) { c.removeAttribute("tabindex"); c.removeAttribute("role"); c.removeAttribute("aria-label"); }
        if (sc) c.setAttribute("data-a11y-sc", "1");
      });
      // mapas
      document.querySelectorAll(".leaflet-container").forEach(m => {
        const marc = m.querySelectorAll(".leaflet-marker-icon[tabindex='0']");
        if (marc.length > 25 || m.querySelector("path.leaflet-interactive")) {
          marc.forEach(x => x.setAttribute("tabindex", "-1"));
          m.querySelectorAll("path.leaflet-interactive").forEach(x => x.setAttribute("tabindex", "-1"));
        }
        if (!m.getAttribute("role")) { m.setAttribute("role", "region"); m.setAttribute("data-a11y-nombre", "Mapa: " + tituloDe(m, hs)); m.setAttribute("aria-label", m.getAttribute("data-a11y-nombre")); }
        if (!m.hasAttribute("data-a11y-salto") && m.offsetParent !== null) { m.setAttribute("data-a11y-salto", "1"); saltar(m, "Saltar el mapa", "saltar-mapa"); }
      });
      // pestañas
      document.querySelectorAll(".tab-nav").forEach(nav => {
        const bs = [...nav.querySelectorAll("button")]; if (!bs.length) return;
        if (!nav.getAttribute("role")) nav.setAttribute("role", "tablist");
        const usaClase = bs.some(b => b.classList.contains("activo"));   // si la pagina marca la pestaña activa con la clase, esa manda; si ya usa aria-selected, no se toca
        bs.forEach(b => {
          if (!b.getAttribute("role")) b.setAttribute("role", "tab");
          if (usaClase) b.setAttribute("aria-selected", b.classList.contains("activo") ? "true" : "false");
          else if (!b.hasAttribute("aria-selected")) b.setAttribute("aria-selected", "false");
        });
      });
      // regiones con el mismo nombre (dos tablas bajo un mismo titulo): se numeran, porque los lectores de pantalla las listan por nombre
      const grupos = {};
      document.querySelectorAll("[data-a11y-nombre]").forEach(e => { (grupos[e.getAttribute("data-a11y-nombre")] = grupos[e.getAttribute("data-a11y-nombre")] || []).push(e); });
      Object.keys(grupos).forEach(k => grupos[k].forEach((e, i) => e.setAttribute("aria-label", grupos[k].length > 1 ? k + " (" + (i + 1) + ")" : k)));
      // colaboradores: el h3 del bloque viene tras un h1 sin h2 en muchas paginas
      document.querySelectorAll("#colaboradores h3:not([aria-level])").forEach(h => h.setAttribute("aria-level", "2"));
      const colab = document.getElementById("colaboradores");
      if (colab && !colab.getAttribute("role")) { colab.setAttribute("role", "region"); colab.setAttribute("aria-label", "Empresas e instituciones colaboradoras"); }
    };
    let tm = null;
    const programar = () => { clearTimeout(tm); tm = setTimeout(pasada, 250); };
    new MutationObserver(programar).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    window.addEventListener("resize", programar);
    document.addEventListener("keydown", e => {
      const b = e.target.closest && e.target.closest(".tab-nav [role=tab], [role=tablist] [role=tab]");
      if (e.defaultPrevented || !b || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;   // si la pagina ya maneja las flechas (tco.html), no se duplica
      const bs = [...b.parentElement.querySelectorAll("[role=tab]")]; let i = bs.indexOf(b);
      i = e.key === "ArrowRight" ? (i + 1) % bs.length : e.key === "ArrowLeft" ? (i - 1 + bs.length) % bs.length : e.key === "Home" ? 0 : bs.length - 1;
      e.preventDefault(); bs[i].focus(); bs[i].click();
    });
    pasada(); setTimeout(pasada, 1500);
  }

  function montarNav(activa) {
    const h = document.createElement("header");
    h.className = "pw";
    let nav = `<a href="index.html" class="${activa === "index.html" ? "activo" : ""}"${activa === "index.html" ? ' aria-current="page"' : ""}>Inicio</a>`;
    nav += `<a href="mapas.html" class="${activa === "mapas.html" ? "activo" : ""}"${activa === "mapas.html" ? ' aria-current="page"' : ""}>Mapas</a>`;
    GRUPOS.forEach(([grupo, items]) => {
      // los items pueden traer ancla ("tco.html#solar"): el archivo base decide la pagina activa
      // y el ancla decide cual item del submenu se marca (pestañas dentro de una misma pagina)
      const contiene = items.some(([f]) => f.split("#")[0] === activa);
      const sub = items.map(([f, t]) => {
        if (!f) return `<span class="sub-t">${t}</span>`;
        const [fb, fh] = f.split("#");
        const on = fb === activa && (!fh || "#" + fh === location.hash);
        const ic = icono(f);
        return `<a href="${f}" class="${on ? "activo" : ""}"${on ? ' aria-current="page"' : ""}>${ic ? `<span class="ic">${ic}</span>` : ""}${t}</a>`;
      }).join("");
      nav += `<div class="nav-grupo"><a class="${contiene ? "activo" : ""}" tabindex="0">${grupo}</a><div class="submenu">${sub}</div></div>`;
    });
    nav += `<a href="blog.html" class="${activa === "blog.html" ? "activo" : ""}"${activa === "blog.html" ? ' aria-current="page"' : ""}>Blog</a>`;
    h.innerHTML = `<a href="index.html" class="marca"><img src="assets/lockup-energias-futuro.svg" alt="Energías Futuro" width="150" height="44"></a>` +
      `<button type="button" class="nav-toggle" aria-label="Abrir menú" aria-expanded="false"><span></span><span></span><span></span></button>` +
      `<nav>${nav}</nav>` +
      `<button type="button" class="tema-toggle"></button>`;
    // Accesibilidad: primer tabulador de la pagina. Sin esto, quien navega con teclado tiene que
    // pasar por TODO el menu (hoy 45 enlaces, el numero cambia con GRUPOS) antes de llegar al
    // contenido, en CADA pagina.
    const main = document.querySelector("main");
    if (main) {
      if (!main.id) main.id = "contenido";
      main.setAttribute("tabindex", "-1");
      const salto = document.createElement("a");
      salto.className = "saltar-al-contenido";
      salto.href = "#" + main.id;
      salto.textContent = "Saltar al contenido";
      salto.addEventListener("click", () => setTimeout(() => main.focus(), 0));
      document.body.prepend(h);
      document.body.prepend(salto);   // primero el salto: tiene que ser el primer tabulador
    } else {
      document.body.prepend(h);
    }
    montarTema(h.querySelector(".tema-toggle"));

    // menu movil: sin :hover en touch, así que el toggle y cada grupo se abren/cierran con click/tap.
    // :focus-within se conserva para navegación por teclado (no se pisa con este JS).
    const toggle = h.querySelector(".nav-toggle");
    const navEl = h.querySelector("nav");
    toggle.addEventListener("click", () => {
      const abierto = navEl.classList.toggle("abierto");
      toggle.classList.toggle("activo", abierto);
      toggle.setAttribute("aria-expanded", abierto ? "true" : "false");
      toggle.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
      if (!abierto) navEl.querySelectorAll(".nav-grupo.abierto").forEach(g => g.classList.remove("abierto"));
    });
    navEl.querySelectorAll(".nav-grupo > a").forEach(a => {
      a.addEventListener("click", ev => {
        ev.preventDefault();
        const grupo = a.parentElement;
        const yaAbierto = grupo.classList.contains("abierto");
        navEl.querySelectorAll(".nav-grupo.abierto").forEach(g => { if (g !== grupo) g.classList.remove("abierto"); });
        grupo.classList.toggle("abierto", !yaAbierto);
      });
    });
    document.addEventListener("click", ev => {
      if (h.contains(ev.target)) return;
      navEl.classList.remove("abierto");
      toggle.classList.remove("activo");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menú");
      navEl.querySelectorAll(".nav-grupo.abierto").forEach(g => g.classList.remove("abierto"));
    });
    document.addEventListener("keydown", ev => {
      if (ev.key !== "Escape") return;
      navEl.classList.remove("abierto");
      toggle.classList.remove("activo");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menú");
      navEl.querySelectorAll(".nav-grupo.abierto").forEach(g => g.classList.remove("abierto"));
    });
    menuTeclado(navEl, toggle);

    // icono junto al titulo de la seccion
    const h1 = document.querySelector("main h1");
    if (h1 && ICONOS[activa] && activa !== "index.html") {
      h1.insertAdjacentHTML("afterbegin", `<span class="icono-h1">${ICONOS[activa]}</span>`);
    }

    const f = document.createElement("footer");
    f.className = "pw";
    f.innerHTML = "<strong>Desarrollado por <a href='https://www.linkedin.com/in/rsalcedoc/' target='_blank' rel='noopener'>Rodrigo Salcedo Campino</a> - Energías Futuro</strong><br>" +
      "Fuentes oficiales: ACERA, ANB (Academia Nacional de Bomberos), BCN – LeyChile, " +
      "CMF (Comisión para el Mercado Financiero), CNE (Comisión Nacional de Energía), " +
      "Coordinador Eléctrico Nacional, Euro NCAP, IEA (Agencia Internacional de Energía), INE (Instituto Nacional de Estadísticas), " +
      "Ministerio de Energía (EcoCarga / PELP / IDE), Ministerio de Transportes y Telecomunicaciones, " +
      "Subsecretaría de Transportes, SEC (Superintendencia de Electricidad " +
      "y Combustibles), Servicio Nacional de Aduanas y los operadores de carga. Cada cifra es " +
      "trazable a su fuente y está homologada por comuna (CUT INE), tipo de conector, estado " +
      "y tecnología.<br>" +
      "Elaboración propia.<br>" +
      // El boton "Contacto - IA" del pie (clase solicitar-pie) se quito el 2026-11-04 por pedido del
      // usuario: repetia el enlace "Conecta la IA" de la linea legal. A la pagina de contacto se llega
      // por ese enlace y por el boton del hero de index.html.
      "<span class='pie-legal'><a href='como-se-hace.html'>Cómo se hace este observatorio</a> · " +
      "<a href='conectar-ia.html#conectar'>Conecta la IA</a> · " +
      "<a href='privacidad.html'>Privacidad y cookies</a> · " +
      "<a href='terminos.html'>Términos</a> · " +
      "<button type='button' class='pie-cookies' id='pw-pie-cookies'>Preferencias de cookies</button></span>";
    document.body.appendChild(f);
    const pc = document.getElementById("pw-pie-cookies");
    if (pc) pc.addEventListener("click", () => avisoCookies(true));
    avisoCookies(false);
    habilitarChipsTeclado();
    accesibilidadExtra();

    renderColaboradores(COLABORADORES);   // banda de logos arriba del pie (vacia -> no se muestra)
  }

  // ---------- pestanas + carga de datos bajo demanda (fusiones, CAMBIOS 778)
  // El <script> de cada data/*.js se inyecta UNA vez y solo cuando se abre su pestana. Sin esto
  // una pagina fusionada cargaria de golpe lo que hoy esta repartido en tres.
  const _pedidos = {};
  function cargarDatos(nombre) {
    if (window.PW_DATA && window.PW_DATA[nombre]) return Promise.resolve(window.PW_DATA[nombre]);
    if (_pedidos[nombre]) return _pedidos[nombre];
    const tok = (document.querySelector('script[src*="comun.js"]') || {}).src || "";
    const v = tok.indexOf("?v=") > 0 ? tok.slice(tok.indexOf("?v=")) : "";
    _pedidos[nombre] = new Promise((ok, mal) => {
      const sc = document.createElement("script");
      sc.src = "data/" + nombre + ".js" + v;
      sc.onload = () => ok(window.PW_DATA ? window.PW_DATA[nombre] : null);
      // Nunca se queda colgado: si el archivo no esta, resuelve en null y la pestana lo dice.
      sc.onerror = () => ok(null);
      document.head.appendChild(sc);
    });
    return _pedidos[nombre];
  }

  // Pestanas por ancla: la URL lleva #<id>, asi que un enlace del menu o un marcador abre
  // directo la pestana correcta y el boton Atras del navegador funciona.
  // onAbrir(id) se llama la PRIMERA vez que cada pestana se muestra: ahi va su carga de datos.
  function pestanas(cont, onAbrir) {
    const el = typeof cont === "string" ? document.getElementById(cont) : cont;
    if (!el) return;
    const botones = [...el.querySelectorAll("[data-tab]")];
    const paneles = botones.map(b => document.getElementById(b.dataset.tab)).filter(Boolean);
    const abiertas = {};
    function mostrar(id, empujarHash) {
      const hay = botones.some(b => b.dataset.tab === id);
      if (!hay) id = botones.length ? botones[0].dataset.tab : null;
      if (!id) return;
      botones.forEach(b => {
        const on = b.dataset.tab === id;
        b.classList.toggle("activo", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      paneles.forEach(p => p.classList.toggle("activo", p.id === id));
      if (empujarHash && location.hash.slice(1) !== id) history.replaceState(null, "", "#" + id);
      if (!abiertas[id]) { abiertas[id] = true; if (onAbrir) onAbrir(id); }
    }
    botones.forEach(b => {
      b.setAttribute("role", "tab");
      b.addEventListener("click", () => mostrar(b.dataset.tab, true));
    });
    window.addEventListener("hashchange", () => mostrar(location.hash.slice(1), false));
    mostrar(location.hash.slice(1), false);
    return { mostrar };
  }

  // ---------- formato
  const nf0 = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 0 });
  const nf1 = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 1 });

  // [MEDIR TEXTO] Los margenes de los graficos se fijaban con anchos a ojo (52 px, 48 px) o con
  // "7 px por letra", y las cifras largas se salian del SVG: en tco.html "$18.661.931" se leia
  // "8.661.931", una cifra FALSA en pantalla. Se mide el texto de verdad con canvas, con la
  // misma familia que hereda el SVG del body. Sin canvas (entorno raro) cae a una estimacion.
  const _lienzo = (() => { try { return document.createElement("canvas").getContext("2d"); } catch (e) { return null; } })();
  const FAMILIA = 'system-ui, -apple-system, "Segoe UI", sans-serif';
  function anchoTexto(txt, px) {
    const t = String(txt == null ? "" : txt);
    if (!_lienzo) return t.length * px * 0.62;
    _lienzo.font = px + "px " + FAMILIA;
    return _lienzo.measureText(t).width;
  }
  // Recorta con "…" para que el texto quepa en `max` px, midiendo (no contando letras).
  function recortarA(txt, px, max) {
    const t = String(txt == null ? "" : txt);
    if (anchoTexto(t, px) <= max) return t;
    let lo = 0, hi = t.length;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (anchoTexto(t.slice(0, mid) + "…", px) <= max) lo = mid; else hi = mid - 1;
    }
    return lo > 0 ? t.slice(0, lo) + "…" : "…";
  }
  // dec es el maximo de decimales. Hasta 2026-10-30 cualquier dec daba 1 decimal: los 21 usos con
  // dec 2 o 3 (factor de CO2, tarifas, % del SEN) mostraban 0,224 y 0,198 como "0,2".
  const nfDec = {};
  function fmt(v, dec) {
    if (v === null || v === undefined || Number.isNaN(v)) return "—";
    if (!dec) return nf0.format(v);
    const d = dec === true ? 1 : Math.min(Math.max(Math.round(dec), 1), 6);
    if (d === 1) return nf1.format(v);
    if (!nfDec[d]) nfDec[d] = new Intl.NumberFormat("es-CL", { maximumFractionDigits: d });
    return nfDec[d].format(v);
  }
  function clp(v) { return v == null ? "—" : "$" + nf0.format(Math.round(v)); }
  // "2026-10-30T19:32:07-04:00" -> "2026-10-30 20:32" en hora de Chile. Varios productores fijan
  // UTC-4 todo el anio y en horario de verano (UTC-3) la hora mostrada quedaba una hora atras
  // (auditoria 2026-10-30). Sin zona en el texto no se adivina: se recorta tal cual.
  function horaChile(s) {
    if (!s) return "—";
    const t = String(s);
    if (!/(Z|[+-]\d{2}:?\d{2})$/.test(t)) return t.slice(0, 16).replace("T", " ");
    const d = new Date(t);
    if (isNaN(d)) return t.slice(0, 16).replace("T", " ");
    return d.toLocaleString("sv-SE", { timeZone: "America/Santiago" }).slice(0, 16);
  }
  function pct(v) { return v == null ? "—" : nf1.format(v) + "%"; }

  // Escapa texto de DATOS antes de interpolarlo en HTML (innerHTML/bindPopup).
  // Neutraliza markup que pudiera colarse desde fuentes externas mutables (nombre de
  // estacion, operador, direccion de feeds de operadores/Aduana, etc.). NO aplicar
  // sobre HTML que arma el propio sitio: los `fmt` de las tablas producen markup
  // intencional. Expuesto en PW.esc para que los builders por pagina lo usen.
  function esc(v) {
    if (v == null) return "";
    return String(v).replace(/[&<>"']/g, c =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // ---------- tooltip compartido
  function crearTip(wrap) {
    const tip = document.createElement("div");
    tip.className = "chart-tip";
    wrap.appendChild(tip);
    return {
      mostrar(html, x, y) {
        tip.innerHTML = html;
        tip.style.display = "block";
        const r = wrap.getBoundingClientRect();
        let px = x + 14, py = y - 10;
        tip.style.left = "0px"; tip.style.top = "0px";
        const tr = tip.getBoundingClientRect();
        if (px + tr.width > r.width) px = x - tr.width - 14;
        if (py + tr.height > r.height) py = r.height - tr.height - 4;
        tip.style.left = Math.max(0, px) + "px";
        tip.style.top = Math.max(0, py) + "px";
      },
      ocultar() { tip.style.display = "none"; },
    };
  }

  function svgEl(tag, attrs) {
    const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  // ---------- etiquetas de eje temporal
  const MESES_ABR = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  function etiquetaEje(lb) {
    const m = /^(\d{4})-(\d{2})/.exec(lb);
    if (m) return MESES_ABR[+m[2] - 1] + " " + m[1].slice(2);
    return lb;
  }
  // Indices a rotular: espaciado minimo en px, sin choques y con el ultimo siempre legible
  function indicesEje(n, X, anchoDisp) {
    const minPx = 56;
    const idx = [];
    const paso = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(anchoDisp / minPx))));
    let ultimaX = -Infinity;
    for (let i = 0; i < n; i += paso) {
      const x = X(i);
      if (x - ultimaX >= minPx) { idx.push(i); ultimaX = x; }
    }
    // el ultimo punto siempre se rotula; si choca con el anterior, se quita el anterior
    if (idx[idx.length - 1] !== n - 1) {
      while (idx.length && X(n - 1) - X(idx[idx.length - 1]) < minPx) idx.pop();
      idx.push(n - 1);
    }
    return new Set(idx);
  }
  function ponerEtiquetaX(svg, texto, x, y, esUltima, W) {
    // Se mide la etiqueta y se ancla al borde si centrada no cabe. Antes solo la ULTIMA se
    // corregia, y con un umbral fijo de 40 px que no alcanza para fechas como "2026-08"; la
    // primera nunca se revisaba. Ahora vale para cualquier etiqueta, en los dos bordes.
    const attrs = { y, "font-size": 11, fill: color("--ink-3") };
    const medio = anchoTexto(texto, 11) / 2;
    if (x + medio > W - 1) {
      attrs.x = W - 1; attrs["text-anchor"] = "end";
    } else if (x - medio < 1) {
      attrs.x = 1; attrs["text-anchor"] = "start";
    } else {
      attrs.x = x; attrs["text-anchor"] = "middle";
    }
    const t = svgEl("text", attrs);
    t.textContent = texto;
    svg.appendChild(t);
  }

  // [LINEA DEBIL] cinco tonos de la paleta no llegan a 3:1 como trazo de 2 px sobre el fondo claro
  //   (2,1 a 2,7:1, medido por el Manual de Marca el 2026-10-08). Solo para el TRAZO, y solo en modo
  //   claro, se usa una variante mas oscura del mismo tono (3,1 a 3,2:1). Barras, rellenos de area y
  //   los tokens de estilo.css no cambian. La tabla va por valor resuelto y no por nombre de token
  //   porque 9 de los 14 graficos afectados fijan el color a mano con PW.color("--s4") y a lineas()
  //   le llega ya el hexadecimal. --warning y --serious valen lo mismo en oscuro, por eso el modo se
  //   decide por la luminancia del fondo y no por el valor del color.
  const LINEA_DEBIL = {
    "#1baf7a": "#19a170", "#eda100": "#bf8200", "#e87ba4": "#e46192",
    "#fab219": "#be8204", "#ec835a": "#e86735",
  };
  function fondoClaro() {
    const h = /^#([0-9a-f]{6})$/i.exec(color("--plane"));
    if (!h) return true;
    const n = parseInt(h[1], 16);
    return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) > 127;
  }
  function colorLinea(c) {
    const k = String(c || "").trim().toLowerCase();
    return (LINEA_DEBIL[k] && fondoClaro()) ? LINEA_DEBIL[k] : c;
  }

  // [ESCALA REDONDA] (auditoria 2026-10-30) el eje se partia en n tramos iguales del maximo y salian
  //   marcas como 1.284 / 2.568 (ventas) o 6,9 / 13,7 (pelp); peor, con fmtY de un decimal 0,25 y 0,75
  //   se leian "0,3" y "0,8" (generacion, CO2): la grilla decia otra cosa que lo medido. Paso de 1, 2,
  //   2,5 o 5 por potencia de 10 y el tope sube al siguiente paso. Si con el formato de la pagina dos
  //   marcas salen iguales se prueba un paso mas grueso; si nada sirve, n tramos iguales como antes.
  function pasoRedondo(crudo) {
    const p = Math.pow(10, Math.floor(Math.log10(crudo)));
    const f = crudo / p;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
  }
  function escalaY(minV, maxV, n, fmt) {
    const rango = maxV - minV;
    const iguales = () => {
      const ticks = [];
      for (let i = 0; i <= n; i++) ticks.push(minV + rango * i / n);
      return { min: minV, max: maxV, ticks };
    };
    if (!(rango > 0) || !isFinite(rango)) return iguales();
    // Con n tramos el paso redondo puede dejar un tercio del grafico vacio (censo 20,6 M -> 30 M);
    // con un tramo mas a veces cierra mas cerca del dato (-> 25 M). Se queda el tope mas bajo.
    const tope = p => Math.ceil(rango / p - 1e-9) * p;
    const pA = pasoRedondo(rango / n), pB = pasoRedondo(rango / (n + 1));
    let paso = tope(pB) < tope(pA) ? pB : pA;
    for (let intento = 0; intento < 5; intento++) {
      const tramos = Math.ceil(rango / paso - 1e-9);
      const ticks = [];
      for (let k = 0; k <= tramos; k++) ticks.push(+(minV + k * paso).toPrecision(12));
      const txt = ticks.map(fmt);
      if (new Set(txt).size === txt.length) return { min: minV, max: ticks[ticks.length - 1], ticks };
      paso = pasoRedondo(paso * 1.01);
    }
    return iguales();
  }

  // ---------- grafico de lineas (series: [{nombre, valores}], labels: [..])
  // s.bordesEstructurales: true -> la serie empieza o termina por diseno (proyeccion desde "Hoy",
  //   tecnologia que no existia, sistema que dejo de existir): sus bordes sin dato NO llevan banda de
  //   hueco. La banda en los bordes es a proposito para el resto (ver [huecos] mas abajo).
  // s.huecosEstructurales: true -> serie de puntos sueltos por diseno (anios de censo): ningun tramo
  //   sin dato lleva banda; los puntos siguen marcados con su circulo.
  function lineas(cont, cfg) {
    const el = typeof cont === "string" ? document.getElementById(cont) : cont;
    el.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "chart-wrap";
    el.appendChild(wrap);
    const W = el.clientWidth || 640, H = cfg.alto || (W >= 900 ? 340 : 260);   // PC ancho: mas alto, no franja baja
    const m = { t: 14, r: 12, b: 26, l: 52 };
    const labels = cfg.labels, series = cfg.series;
    const todos = series.flatMap(s => s.valores).filter(v => v != null);
    const minV = cfg.min != null ? cfg.min : 0;
    const fmtEje = v => cfg.fmtY ? cfg.fmtY(v) : nf0.format(Math.round(v));
    // con cfg.max fijo la pagina eligio el tope: se respeta y se parte en 4 como antes
    const esc = cfg.max != null
      ? { min: minV, max: cfg.max, ticks: [0, 1, 2, 3, 4].map(i => minV + (cfg.max - minV) * i / 4) }
      : escalaY(minV, Math.max(...todos, 1), 4, fmtEje);
    const maxV = esc.max;
    // [MARGEN DEL EJE] las etiquetas del eje Y van alineadas a la derecha en m.l - 7: si no caben,
    // se salen del SVG por la izquierda y se pierden los primeros digitos. Se mide la mas ancha
    // (los mismos ticks que se dibujan abajo) y el margen crece lo justo, con tope.
    {
      const need = Math.ceil(Math.max(...esc.ticks.map(v => anchoTexto(fmtEje(v), 11)))) + 12;
      m.l = Math.max(m.l, Math.min(Math.round(W * 0.45), need));
    }
    // [ETIQUETA FINAL] con 3 o mas series el color solo no las separa (los pares mas cercanos de la
    //   paleta se confunden en protanopia y deuteranopia): cada linea lleva su nombre escrito junto a
    //   su ultimo punto. El margen derecho crece lo que mide el nombre mas largo, con tope de un
    //   tercio del ancho (lo que no cabe se recorta con "..."). Bajo 480 px no hay etiquetas y queda
    //   la leyenda, que se conserva siempre.
    const ETQ_PX = 11, ETQ_SEP = 13, ETQ_CUADRO = 7;
    const conEtiquetas = series.length >= 3 && W >= 480;
    let etqMax = 0;
    if (conEtiquetas) {
      const largo = Math.max(...series.map(s => anchoTexto(s.nombre, ETQ_PX)));
      // 6 de aire tras el punto + cuadro + 4 hasta el texto + 4 al borde
      m.r = Math.min(Math.round(W / 3), Math.ceil(largo) + 6 + ETQ_CUADRO + 4 + 4);
      etqMax = m.r - 6 - ETQ_CUADRO - 4 - 2;
    }
    const X = i => m.l + (W - m.l - m.r) * (labels.length === 1 ? 0.5 : i / (labels.length - 1));
    const Y = v => m.t + (H - m.t - m.b) * (1 - (v - minV) / (maxV - minV || 1));

    const svg = svgEl("svg", { width: "100%", viewBox: `0 0 ${W} ${H}` });
    wrap.appendChild(svg);
    esc.ticks.forEach(v => {
      const y = Y(v);
      svg.appendChild(svgEl("line", { x1: m.l, x2: W - m.r, y1: y, y2: y, stroke: color("--grid"), "stroke-width": 1 }));
      const t = svgEl("text", { x: m.l - 7, y: y + 4, "text-anchor": "end", "font-size": 11, fill: color("--ink-3") });
      t.textContent = fmtEje(v);
      svg.appendChild(t);
    });
    const rotular = indicesEje(labels.length, X, W - m.l - m.r);
    labels.forEach((lb, i) => {
      if (!rotular.has(i)) return;
      ponerEtiquetaX(svg, etiquetaEje(lb), X(i), H - 8, i === labels.length - 1, W);
    });
    // huecos (null): al medio, el corte en el trazo (mas abajo, "M" en vez de "L") ya es tecnicamente
    // correcto, pero un hueco corto se pierde a simple vista y parece curva continua. Al principio o
    // al final, sin banda quedaba un tramo en blanco indistinguible de "no cargo" -- probado con el
    // usuario, un blanco liso SI se lee como error. Por eso banda + circulos en TODO hueco, por serie
    // (al principio/final el circulo solo va en el borde que tiene dato real).
    const gapsPorSerie = series.map(s => {
      const pares = [];
      const validos = [];
      s.valores.forEach((v, i) => { if (v != null) validos.push(i); });
      if (!validos.length) return pares;
      const primero = validos[0], ultimo = validos[validos.length - 1];
      // tercer elemento: el tramo lleva banda; los circulos de borde se dibujan igual
      const bordes = !s.bordesEstructurales && !s.huecosEstructurales;
      if (primero > 0) pares.push([0, primero, bordes]);
      for (let k = 1; k < validos.length; k++) {
        if (validos[k] - validos[k - 1] > 1) pares.push([validos[k - 1], validos[k], !s.huecosEstructurales]);
      }
      if (ultimo < s.valores.length - 1) pares.push([ultimo, s.valores.length - 1, bordes]);
      return pares;
    });
    [...new Set(gapsPorSerie.flat().filter(p => p[2]).map(([i0, i1]) => i0 + "-" + i1))]
      .map(k => k.split("-").map(Number))
      .forEach(([i0, i1]) => {
        svg.appendChild(svgEl("rect", {
          x: X(i0).toFixed(1), y: m.t, width: (X(i1) - X(i0)).toFixed(1), height: H - m.t - m.b,
          fill: color("--warning"), "fill-opacity": 0.14,
        }));
      });
    const etiquetas = [];
    series.forEach((s, si) => {
      const cBase = s.color || color(SERIES[si % SERIES.length]);
      const c = colorLinea(cBase);
      let d = "", pen = false, primero = null, ultimo = null;
      s.valores.forEach((v, i) => {
        if (v == null) { pen = false; return; }
        d += (pen ? "L" : "M") + X(i).toFixed(1) + " " + Y(v).toFixed(1);
        pen = true;
        if (primero === null) primero = i;
        ultimo = i;
      });
      // relleno suave bajo la curva (opcional, para destacar brechas)
      // [E-005, CAMBIOS 1921] el area se cierra TRAMO A TRAMO: con un solo poligono, una serie con
      // huecos (null) se cerraba desde el ultimo tramo hasta el primer punto y dibujaba un triangulo
      // falso sobre el hueco. Un tramo de un solo punto no tiene area.
      if (s.area && primero !== null && ultimo !== null && ultimo > primero) {
        const base = Y(minV).toFixed(1);
        const tramos = [];
        let tramo = [];
        s.valores.forEach((v, i) => {
          if (v == null) { if (tramo.length) tramos.push(tramo); tramo = []; return; }
          tramo.push(i);
        });
        if (tramo.length) tramos.push(tramo);
        const dArea = tramos.filter(t => t.length > 1).map(t =>
          `M${X(t[0]).toFixed(1)} ${base}` + t.map(i => `L${X(i).toFixed(1)} ${Y(s.valores[i]).toFixed(1)}`).join("") +
          `L${X(t[t.length - 1]).toFixed(1)} ${base}Z`).join("");
        if (dArea) svg.appendChild(svgEl("path", { d: dArea, fill: cBase, "fill-opacity": 0.12, stroke: "none" }));
      }
      if (conEtiquetas && ultimo !== null) {
        etiquetas.push({ nombre: s.nombre, c, x: X(ultimo), y0: Y(s.valores[ultimo]), y: Y(s.valores[ultimo]) });
      }
      const atributos = { d, fill: "none", stroke: c, "stroke-width": 2, "stroke-linejoin": "round" };
      if (s.dash) atributos["stroke-dasharray"] = "6 5";
      svg.appendChild(svgEl("path", atributos));
      gapsPorSerie[si].forEach(([i0, i1]) => {
        [i0, i1].forEach(i => {
          if (s.valores[i] == null) return;
          svg.appendChild(svgEl("circle", {
            cx: X(i).toFixed(1), cy: Y(s.valores[i]).toFixed(1), r: 3.5,
            fill: color("--surface-1"), stroke: c, "stroke-width": 2,
          }));
        });
      });
    });
    if (etiquetas.length) {
      // se ordenan por altura y se separan ETQ_SEP px hacia abajo; si el bloque se sale por abajo,
      // se empuja entero hacia arriba. La que quedo lejos de su punto lleva una linea de union.
      etiquetas.sort((a, b) => a.y0 - b.y0);
      for (let k = 1; k < etiquetas.length; k++) {
        etiquetas[k].y = Math.max(etiquetas[k].y, etiquetas[k - 1].y + ETQ_SEP);
      }
      const piso = H - m.b;
      for (let k = etiquetas.length - 1; k >= 0; k--) {
        const tope = k === etiquetas.length - 1 ? piso : etiquetas[k + 1].y - ETQ_SEP;
        etiquetas[k].y = Math.min(etiquetas[k].y, tope);
      }
      etiquetas.forEach(e => {
        const xc = e.x + 6;
        if (Math.abs(e.y - e.y0) > 3) {
          svg.appendChild(svgEl("line", {
            x1: (e.x + 1).toFixed(1), y1: e.y0.toFixed(1), x2: (xc - 1).toFixed(1), y2: e.y.toFixed(1),
            stroke: color("--ink-3"), "stroke-width": 1,
          }));
        }
        svg.appendChild(svgEl("rect", {
          x: xc.toFixed(1), y: (e.y - ETQ_CUADRO / 2).toFixed(1), width: ETQ_CUADRO, height: ETQ_CUADRO,
          rx: 1.5, fill: e.c,
        }));
        const t = svgEl("text", {
          x: (xc + ETQ_CUADRO + 4).toFixed(1), y: (e.y + 4).toFixed(1), "font-size": ETQ_PX,
          fill: color("--ink-2"), class: "etq-serie",
        });
        // una serie que termina antes del final del eje tiene mas sitio a su derecha
        t.textContent = recortarA(e.nombre, ETQ_PX, Math.max(etqMax, W - 2 - (xc + ETQ_CUADRO + 4)));
        svg.appendChild(t);
      });
    }
    // separador vertical (ej. "Hoy"): cfg.lineaX = {i, texto}
    if (cfg.lineaX && cfg.lineaX.i != null && cfg.lineaX.i >= 0) {
      const x = X(cfg.lineaX.i);
      svg.appendChild(svgEl("line", {
        x1: x, x2: x, y1: m.t, y2: H - m.b,
        stroke: color("--ink-3"), "stroke-width": 1, "stroke-dasharray": "3 3",
      }));
      // Se mide: si a la derecha de la linea no cabe, va a la izquierda anclada al final. Antes
      // se dibujaba siempre en x + 5 sin medir, y en pelp.html a 375 px "desde aqui, cada 5 anios"
      // se salia 49 px por la derecha.
      const txtX = cfg.lineaX.texto || "";
      const anchoX = anchoTexto(txtX, 10.5);
      const cabeDer = x + 5 + anchoX <= W - 2;
      const t = svgEl("text", {
        x: cabeDer ? x + 5 : Math.max(anchoX + 2, x - 5), y: m.t + 11,
        "text-anchor": cabeDer ? "start" : "end",
        "font-size": 10.5, "font-weight": 600, fill: color("--ink-2"),
      });
      t.textContent = txtX;
      svg.appendChild(t);
    }
    // linea de meta horizontal: cfg.lineaY = {v, texto}
    if (cfg.lineaY && cfg.lineaY.v != null) {
      const y = Y(cfg.lineaY.v);
      svg.appendChild(svgEl("line", {
        x1: m.l, x2: W - m.r, y1: y, y2: y,
        stroke: color("--ink-2"), "stroke-width": 1.2, "stroke-dasharray": "5 4",
      }));
      const t = svgEl("text", {
        x: W - m.r - 4, y: y - 5, "text-anchor": "end",
        "font-size": 11, "font-weight": 600, fill: color("--ink-2"),
      });
      t.textContent = cfg.lineaY.texto || "";
      svg.appendChild(t);
    }
    // capa hover: crosshair + tooltip
    const tip = crearTip(wrap);
    const linea = svgEl("line", { y1: m.t, y2: H - m.b, stroke: color("--axis"), "stroke-width": 1, opacity: 0 });
    svg.appendChild(linea);
    svg.addEventListener("mousemove", ev => {
      const r = svg.getBoundingClientRect();
      const x = (ev.clientX - r.left) * (W / r.width);
      let mejor = 0, dist = 1e9;
      labels.forEach((_, i) => { const d2 = Math.abs(X(i) - x); if (d2 < dist) { dist = d2; mejor = i; } });
      linea.setAttribute("x1", X(mejor)); linea.setAttribute("x2", X(mejor));
      linea.setAttribute("opacity", 1);
      const filas = series.map((s, si) => {
        const c = colorLinea(s.color || color(SERIES[si % SERIES.length]));
        const v = s.valores[mejor];
        return `<span style="color:${c}">●</span> ${s.nombre}: ${v == null ? "—" : (cfg.fmtV || (x2 => nf1.format(x2)))(v)}`;
      }).join("<br>");
      tip.mostrar(`<b>${etiquetaEje(labels[mejor])}</b>${filas}`,
        (ev.clientX - wrap.getBoundingClientRect().left),
        (ev.clientY - wrap.getBoundingClientRect().top));
    });
    svg.addEventListener("mouseleave", () => { tip.ocultar(); linea.setAttribute("opacity", 0); });

    if (series.length > 1) {
      const ley = document.createElement("div");
      ley.className = "leyenda";
      series.forEach((s, si) => {
        const c = colorLinea(s.color || color(SERIES[si % SERIES.length]));
        const sp = document.createElement("span");
        sp.style.setProperty("--c", c);
        sp.textContent = s.nombre;
        ley.appendChild(sp);
      });
      el.appendChild(ley);
    }
  }

  // ---------- barras horizontales (items: [{nombre, valor, extra}])
  function barras(cont, cfg) {
    const el = typeof cont === "string" ? document.getElementById(cont) : cont;
    el.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "chart-wrap";
    el.appendChild(wrap);
    const items = cfg.items;
    // El margen de etiquetas se topaba solo en 230px, sin mirar el ancho disponible: en un
    // celular (W~282) eso dejaba barras de 2 pixeles en operadores.html. Ahora se limita a una
    // fraccion del ancho para que la barra conserve espacio util.
    // CORRECCION (2026-09-21): la version anterior de este comentario decia que el nombre largo
    // "se recortaba con ellipsis via CSS" -- ese CSS nunca existio, y el nombre seguia cortado a
    // 30 letras fijas, que no caben en un margen angosto: en celular se leia "RES GILDEMEISTER S A".
    // Ahora el nombre se recorta MIDIENDO contra el margen real (recortarA), y el margen derecho
    // tambien se mide: estaba fijo en 60 px y cortaba valores como "1.056 cone" o "US$125.395M".
    const W = el.clientWidth || 640;
    const alto = 26;
    const fmtV = cfg.fmtV || (v => nf0.format(v));
    const lTexto = Math.ceil(Math.max(...items.map(i => anchoTexto(i.nombre, 12)))) + 16;
    const rTexto = Math.ceil(Math.max(0, ...items.filter(i => i.valor != null).map(i => anchoTexto(fmtV(i.valor), 11.5)))) + 14;
    const m = { t: 4, b: 4,
      l: Math.max(60, Math.min(230, lTexto, Math.round(W * 0.42))),
      // tope 40% y no 30%: la regresion del 2026-09-21 midio "1.056 conectores" en 100 px sobre
      // un grafico de 297 px, y con 30% (89 px) se salia 4 px. La medicion era exacta; el tope no.
      r: Math.max(40, Math.min(rTexto, Math.round(W * 0.40))) };
    const H = m.t + m.b + items.length * alto;
    const maxV = Math.max(...items.map(i => i.valor || 0), 1);
    const svg = svgEl("svg", { width: "100%", viewBox: `0 0 ${W} ${H}` });
    wrap.appendChild(svg);
    const tip = crearTip(wrap);
    items.forEach((it, i) => {
      const y = m.t + i * alto;
      const c = it.color || cfg.color || color("--s1");
      const t = svgEl("text", { x: m.l - 8, y: y + alto / 2 + 4, "text-anchor": "end", "font-size": 12, fill: color("--ink-2") });
      t.textContent = recortarA(it.nombre, 12, m.l - 12);   // el nombre completo sigue en el tooltip
      svg.appendChild(t);
      // it.valor == null ("sin dato"): antes "it.valor || 0" lo mostraba como una barra de largo
      // cero con etiqueta "0" -- indistinguible de un cero real. Ahora banda + texto explicito.
      if (it.valor == null) {
        svg.appendChild(svgEl("rect", {
          x: m.l, y: y + 5, width: W - m.l - m.r, height: alto - 10, rx: 4,
          fill: color("--warning"), "fill-opacity": 0.14,
        }));
        const tv = svgEl("text", { x: m.l + 7, y: y + alto / 2 + 4, "font-size": 11.5, fill: color("--ink-3") });
        tv.textContent = "sin dato";
        svg.appendChild(tv);
        return;
      }
      const w = (W - m.l - m.r) * it.valor / maxV;
      const r = svgEl("rect", { x: m.l, y: y + 5, width: Math.max(w, 1.5), height: alto - 10, rx: 4, fill: c });
      svg.appendChild(r);
      // [BARRA EN DOS PARTES] it.parte = porcion del valor que es de otra naturaleza (p.ej. unidades
      // estimadas dentro de un total). La barra completa se pinta con cfg.colorParte y encima va el
      // tramo "firme" (valor - parte) con el color normal, asi la parte queda al final de la barra.
      // El tramo de encima no captura el raton: el tooltip sigue siendo el de la barra entera.
      if (it.parte > 0 && it.valor > 0) {
        r.setAttribute("fill", cfg.colorParte || color("--s3"));
        const wFirme = w * Math.max(0, 1 - it.parte / it.valor);
        if (wFirme >= 1) svg.appendChild(svgEl("rect", { x: m.l, y: y + 5, width: wFirme, height: alto - 10, rx: 4, fill: c, "pointer-events": "none" }));
      }
      const tv = svgEl("text", { x: m.l + Math.max(w, 1.5) + 7, y: y + alto / 2 + 4, "font-size": 11.5, fill: color("--ink-2") });
      tv.textContent = (cfg.fmtV || (v => nf0.format(v)))(it.valor);
      svg.appendChild(tv);
      r.addEventListener("mousemove", ev => tip.mostrar(
        `<b>${it.nombre}</b>${(cfg.fmtV || (v => nf0.format(v)))(it.valor)}${it.extra ? "<br>" + it.extra : ""}`,
        ev.clientX - wrap.getBoundingClientRect().left,
        ev.clientY - wrap.getBoundingClientRect().top));
      r.addEventListener("mouseleave", () => tip.ocultar());
    });
  }

  // ---------- columnas verticales (labels + valores, una serie)
  function columnas(cont, cfg) {
    const el = typeof cont === "string" ? document.getElementById(cont) : cont;
    el.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "chart-wrap";
    el.appendChild(wrap);
    const W = el.clientWidth || 640, H = cfg.alto || 220;
    const m = { t: 12, r: 10, b: 26, l: 48 };
    const vals = cfg.valores, labels = cfg.labels;
    const fmtEje = v => cfg.fmtY ? cfg.fmtY(v) : nf0.format(Math.round(v));
    // [ESCALA REDONDA] ver escalaY(): 3 tramos como antes, con paso redondo
    const esc = escalaY(0, Math.max(...vals.filter(v => v != null), 1), 3, fmtEje);
    const maxV = esc.max;
    // [MARGEN DEL EJE] mismo problema que en lineas(): etiqueta del eje mas ancha que el margen
    // fijo de 48 px -> se cortaban los primeros digitos. Se mide sobre los ticks que se dibujan.
    {
      const need = Math.ceil(Math.max(...esc.ticks.map(v => anchoTexto(fmtEje(v), 11)))) + 11;
      m.l = Math.max(m.l, Math.min(Math.round(W * 0.45), need));
    }
    const n = vals.length;
    const ancho = (W - m.l - m.r) / n;
    const svg = svgEl("svg", { width: "100%", viewBox: `0 0 ${W} ${H}` });
    wrap.appendChild(svg);
    esc.ticks.forEach(v => {
      const y = m.t + (H - m.t - m.b) * (1 - v / maxV);
      svg.appendChild(svgEl("line", { x1: m.l, x2: W - m.r, y1: y, y2: y, stroke: color("--grid") }));
      const t = svgEl("text", { x: m.l - 6, y: y + 4, "text-anchor": "end", "font-size": 11, fill: color("--ink-3") });
      t.textContent = fmtEje(v);
      svg.appendChild(t);
    });
    // hueco (null): sin marca, una columna faltante se pierde entre las lineas de grilla y se lee
    // igual que "todavia no cargo" -- mismo problema que ya se corrigio en lineas(), misma banda.
    vals.forEach((v, i) => {
      if (v != null) return;
      svg.appendChild(svgEl("rect", {
        x: m.l + i * ancho, y: m.t, width: ancho, height: H - m.t - m.b,
        fill: color("--warning"), "fill-opacity": 0.14,
      }));
    });
    const tip = crearTip(wrap);
    vals.forEach((v, i) => {
      if (v == null) return;
      const h = (H - m.t - m.b) * v / maxV;
      const x = m.l + i * ancho + ancho * 0.15;
      const r = svgEl("rect", {
        x, y: H - m.b - h, width: ancho * 0.7, height: Math.max(h, 1), rx: Math.min(4, ancho * 0.3),
        fill: cfg.color || color("--s1"),
      });
      svg.appendChild(r);
      r.addEventListener("mousemove", ev => tip.mostrar(
        `<b>${etiquetaEje(labels[i])}</b>${(cfg.fmtV || (x2 => nf1.format(x2)))(v)}`,
        ev.clientX - wrap.getBoundingClientRect().left,
        ev.clientY - wrap.getBoundingClientRect().top));
      r.addEventListener("mouseleave", () => tip.ocultar());
    });
    const Xc = i => m.l + i * ancho + ancho / 2;
    const rotular = indicesEje(n, Xc, W - m.l - m.r);
    labels.forEach((lb, i) => {
      if (!rotular.has(i)) return;
      ponerEtiquetaX(svg, etiquetaEje(lb), Xc(i), H - 8, i === n - 1, W);
    });
    // anotaciones de contexto: [{i, texto}]
    (cfg.anotaciones || []).forEach(a => {
      if (a.i == null || a.i < 0 || a.i >= n) return;
      const x = m.l + a.i * ancho + ancho / 2;
      svg.appendChild(svgEl("line", {
        x1: x, x2: x, y1: m.t + 12, y2: H - m.b,
        stroke: color("--ink-3"), "stroke-width": 1, "stroke-dasharray": "3 3",
      }));
      const t = svgEl("text", {
        x: Math.min(x, W - 6), y: m.t + 8,
        "text-anchor": x > W * 0.7 ? "end" : "middle",
        "font-size": 10.5, fill: color("--ink-2"), "font-weight": 600,
      });
      t.textContent = a.texto;
      svg.appendChild(t);
    });
  }

  // ---------- tabla ordenable con buscador integrado
  // cols: [{k, titulo, num, fmt}] ; filas: array de objetos
  // opciones: {orden, asc, max, buscador: true por defecto (false para desactivar)}
  function tabla(cont, cols, filas, opciones) {
    const el = typeof cont === "string" ? document.getElementById(cont) : cont;
    opciones = opciones || {};
    let orden = opciones.orden || null;
    let asc = !!opciones.asc;
    let filtro = "";

    // estructura fija: [barra buscador][contenedor re-renderizable]
    el.innerHTML = "";
    let inputBusca = null;
    if (opciones.buscador !== false) {
      const barra = document.createElement("div");
      barra.className = "tabla-busca";
      inputBusca = document.createElement("input");
      inputBusca.type = "search";
      inputBusca.placeholder = "Buscar en la tabla...";
      const contador = document.createElement("span");
      contador.className = "pill";
      barra.appendChild(inputBusca);
      barra.appendChild(contador);
      el.appendChild(barra);
      inputBusca.addEventListener("input", () => {
        filtro = inputBusca.value.trim().toLowerCase();
        render();
      });
      el._contadorBusca = contador;
    }
    const contTabla = document.createElement("div");
    el.appendChild(contTabla);

    function normaliza(s) {
      return String(s).normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
    }

    function render() {
      let datos = filas.slice();
      if (filtro) {
        const q = normaliza(filtro);
        datos = datos.filter(f => cols.some(c => {
          const v = f[c.k];
          return v != null && normaliza(v).includes(q);
        }));
      }
      const totalFiltrado = datos.length;
      if (orden) {
        datos.sort((a, b) => {
          const va = a[orden], vb = b[orden];
          if (va == null) return 1;
          if (vb == null) return -1;
          if (typeof va === "number") return asc ? va - vb : vb - va;
          return asc ? String(va).localeCompare(String(vb)) : String(vb).localeCompare(String(va));
        });
      }
      // [TRUNCAMIENTO VISIBLE] `max` corta la tabla, pero hasta ahora la pildora imprimia
      // SIEMPRE filas.length -- el total -- y con buscador:false no habia pildora ninguna. El
      // usuario leia "1.802 estaciones" sobre una tabla de 300 sin ningun indicio del corte
      // (y peor: ordenada por precio ascendente, asi que 9 regiones no aparecian nunca).
      // Ahora, cuando se corta, la pildora dice cuantas se ven y se agrega una nota al pie
      // con el criterio de orden, que es lo que permite entender QUE quedo afuera.
      const truncada = !!opciones.max && totalFiltrado > opciones.max;
      if (opciones.max) datos = datos.slice(0, opciones.max);
      if (el._contadorBusca) {
        // Con filtro activo la pildora decia "1.162 de 1.162 filas" sobre una tabla de 200:
        // el numero de la izquierda tiene que ser SIEMPRE lo que se esta viendo.
        el._contadorBusca.textContent = truncada
          ? PW_fmtEntero(datos.length) + " de " + PW_fmtEntero(totalFiltrado)
            + (filtro ? " coincidencias" : " filas")
          : (filtro ? PW_fmtEntero(totalFiltrado) + " de " + PW_fmtEntero(filas.length) + " filas"
                    : PW_fmtEntero(filas.length) + " filas");
      }
      // [A11Y ORDEN] las cabeceras ordenan con click, pero eran <th> pelados: sin tabindex no
      // se podian alcanzar con Tab y no habia ningun otro control de orden, asi que ordenar era
      // imposible sin mouse en las 34 paginas que usan esta tabla. Se agrega tabindex (foco),
      // aria-sort (el lector anuncia el estado) y title (pista visible al pasar el mouse).
      // NO se envuelve en <button> a proposito: cambiaria el aspecto de la cabecera, y aca la
      // condicion es que no se mueva ni un pixel.
      // [CELULAR] Columna secundaria: solo se marca si la tabla DECLARA prioritarias.
      // Sin `prio` en ninguna columna el comportamiento es identico al de siempre, que es
      // la condicion para tocar un helper que usan decenas de paginas (769-5).
      const hayPrio = cols.some(c => c.prio);
      const claseCol = (c, i) => (hayPrio && i > 0 && !c.prio) ? " col-sec" : "";
      const th = cols.map((c, i) =>
        `<th class="${c.num ? "num" : ""} ${orden === c.k ? "orden" + (asc ? " asc" : "") : ""}${claseCol(c, i)}" data-k="${c.k}"` +
        ` tabindex="0" title="Ordenar por ${esc(String(c.titulo).replace(/<[^>]*>/g, "").trim())}"` +  // titulo con HTML: solo su texto
        ` aria-sort="${orden === c.k ? (asc ? "ascending" : "descending") : "none"}">${c.titulo}</th>`
      ).join("");
      const cuerpo = datos.map(f => "<tr>" + cols.map((c, i) => {
        const v = f[c.k];
        const txt = c.fmt ? c.fmt(v, f) : (v == null ? "—" : esc(v));
        return `<td class="${c.num ? "num" : ""}${claseCol(c, i)}">${txt}</td>`;
      }).join("") + "</tr>").join("");
      contTabla.innerHTML = `<div class="scroll-x"><table class="pw${hayPrio ? " hay-prio" : ""}"><thead><tr>${th}</tr></thead><tbody>${cuerpo}</tbody></table></div>`;
      // Boton para ver el resto: ocultar columnas sin dar como recuperarlas seria
      // esconder dato. Solo aparece en pantallas angostas, que es donde se ocultan.
      if (hayPrio) {
        const tb = contTabla.querySelector("table.pw");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pill tabla-cols";
        const rotular = () => { btn.textContent = tb.classList.contains("hay-prio")
          ? "Ver todas las columnas" : "Ver solo lo principal"; };
        rotular();
        btn.addEventListener("click", () => { tb.classList.toggle("hay-prio"); rotular(); });
        contTabla.insertBefore(btn, contTabla.firstChild);
      }
      // Siempre que se corta, tenga buscador o no. Condicionarla a la ausencia de pildora
      // dejaba ciegas ~20 tablas, justo las que mas se filtran; y la pildora nunca dice el
      // CRITERIO DE ORDEN, que es lo que permite entender que quedo afuera. Prefiero que los
      // dos numeros se repitan antes que volver a ocultar el corte.
      if (truncada) {
        const colOrd = cols.find(c => c.k === orden);
        contTabla.insertAdjacentHTML("beforeend",
          '<p class="nota" style="margin:8px 0 0">Se muestran ' + PW_fmtEntero(datos.length) +
          " de " + PW_fmtEntero(totalFiltrado) + " filas" +
          (colOrd ? ", ordenadas por " + esc(colOrd.titulo) + (asc ? " de menor a mayor" : " de mayor a menor") : "") +
          ". Usa los filtros para llegar al resto.</p>");
      }
      const ordenarPor = t => {
        const k = t.dataset.k;
        if (orden === k) asc = !asc; else { orden = k; asc = false; }
        render();
        // devolver el foco a la misma cabecera: render() rehace el <thead> y sin esto el foco
        // se perdia al <body> en cada orden, dejando al teclado sin punto de retorno.
        const nueva = contTabla.querySelector(`th[data-k="${k}"]`);
        if (nueva) nueva.focus();
      };
      contTabla.querySelectorAll("th").forEach(t => {
        t.addEventListener("click", () => ordenarPor(t));
        t.addEventListener("keydown", e => {
          if (e.key !== "Enter" && e.key !== " " && e.key !== "Spacebar") return;
          e.preventDefault();          // Espacio no debe scrollear
          ordenarPor(t);
        });
      });
    }
    function PW_fmtEntero(n) { return new Intl.NumberFormat("es-CL").format(n); }
    render();
    // [COLS DINAMICAS] actualizar() recibia solo las filas nuevas y reusaba los `cols` de la
    // creacion original -- si una pagina arma el titulo de una columna con un valor del filtro
    // (p.ej. "Prob. sep" o "TCO 5 anios"), ese titulo quedaba congelado para siempre aunque los
    // datos de abajo si se recalculaban (bug real, mismo patron que el del h2 en ventas.html).
    // nuevosCols es opcional: quien no lo pasa mantiene el comportamiento de siempre.
    return { actualizar(nuevas, nuevosCols) { filas = nuevas; if (nuevosCols) cols = nuevosCols; render(); } };
  }

  // =====================================================================
  // COMPONENTE MAPA — partes identificables para iterar mejoras:
  //   [BASE]      capas base seleccionables via basesMapa(): Mapa (CARTO claro/oscuro
  //               segun tema) · Satélite (Esri) · Relieve (OpenTopoMap) · Calles (OSM),
  //               todas sin API key + escala metrica. Puntos validados con enChile().
  //   [CONTROLES] barra comun controlesMapa(): pantalla completa, vista inicial,
  //               ver todo (encuadra), mi ubicacion (geo + punto más cercano).
  //               La comparten mapa() y choropleth() -> tocar una vez, afecta todos.
  //   [CAPAS]     grupos de puntos con selector cuando hay mas de una
  //   [CLUSTER]   agrupacion automatica sobre cfg.clusterDesde puntos (250)
  //   [PUNTOS]    circulos canvas con color/radio por dato
  //   [HOVER]     el punto/comuna crece o se resalta al pasar el mouse
  //   [TOOLTIP]   nombre al pasar el mouse (sin clic)
  //   [POPUP]     tarjeta al hacer clic (estilada en estilo.css)
  //   [LEYENDA]   leyendaMapa() bajo el mapa
  //   [FILTROS]   filtrosTerritorio() + filtros propios de cada pagina
  // API: mapa(cont, {capas, centro, zoom, alto, clusterDesde, sinCluster, comunas, lineas, foco, vacioMsg})
  // =====================================================================

  // [TERRITORIO] bounding box canonico de Chile — MISMO criterio que dentro_chile()
  // del pipeline (generar_datos.py) ampliado al territorio insular (2026-12-06): lat -56.5..-17,
  // lon -110..-66, para que se dibujen Rapa Nui, Juan Fernandez y Diego Ramirez. Red de seguridad en
  // el render para que ningun punto con coordenada corrupta se dibuje fuera del pais.
  // No inventa coordenadas: un punto malo simplemente no se mapea.
  function enChile(lat, lon) {
    return lat != null && lon != null && !Number.isNaN(lat) && !Number.isNaN(lon) &&
      lat >= -56.5 && lat <= -17 && lon >= -110 && lon <= -66;
  }

  // [BASE] fuentes cartograficas homologadas para TODOS los mapas del sitio.
  // Todas son raster sin API key -> funcionan en GitHub Pages sin exponer secretos.
  //   Mapa      CARTO claro/oscuro segun el tema (limpio, para leer datos encima)
  //   Satélite  Esri World Imagery (imagen real, gratis, sin token)
  //   Relieve   OpenTopoMap (curvas de nivel; util para red electrica y potencial)
  //   Calles    OpenStreetMap estandar (detalle urbano a color)
  // Tocar aqui cambia las capas base de mapa() y choropleth() a la vez.
  // [BASE ELEGIDA] base cartografica por defecto del sitio: "Calles" (OSM). La eleccion del usuario
  // PERSISTE entre re-renders (las paginas recrean el mapa al filtrar; sin esto, el selector de base
  // se reseteaba con cada filtro). Cada mapa nuevo arranca en la ultima base elegida en la pagina.
  // En modo OSCURO el arranque es "Mapa" (lienzo gris oscuro): "Calles" es clara en los dos modos y dejaba
  // un rectangulo blanco en medio de la pagina oscura. `null` = el visitante aun no eligio en esta
  // pagina; en cuanto elige una base en el selector, esa manda en los dos modos.
  let baseElegida = null;
  const baseInicial = (bases, oscuro) =>
    bases[baseElegida || (oscuro ? "Mapa" : "Calles")] || bases["Calles"] || bases["Mapa"];
  function basesMapa(oscuro) {
    const bases = {};
    // [MAPA SIN CLAVE] la base "Mapa" era de CARTO (basemaps.cartocdn.com). El 2026-10-08 esas
    //   baldosas llegaban con la marca "API KEY REQUIRED" cruzada, en claro y en oscuro y con
    //   cualquier Referer (medido con curl): CARTO pide clave. Se cambia a los lienzos grises de
    //   Esri, que no piden token y salen del mismo host que "Satélite", ya permitido en la CSP.
    //   Son dos servicios por tema: la base y una capa de referencia con los nombres de lugares.
    //   Su dato nativo llega a zoom 16; de ahi a 19 Leaflet amplia la ultima baldosa.
    const esri = s => "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/" + s +
      "/MapServer/tile/{z}/{y}/{x}";
    const tonoG = oscuro ? "World_Dark_Gray" : "World_Light_Gray";
    const optG = { maxZoom: 19, maxNativeZoom: 16, attribution: "© Esri, HERE, Garmin, © OpenStreetMap" };
    bases["Mapa"] = L.layerGroup([
      L.tileLayer(esri(tonoG + "_Base"), optG),
      L.tileLayer(esri(tonoG + "_Reference"), optG),
    ]);
    bases["Satélite"] = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      { maxZoom: 19, attribution: "Imágenes © Esri, Maxar, Earthstar Geographics" });
    bases["Relieve"] = L.tileLayer(
      "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
      { maxZoom: 17, subdomains: "abc", attribution: "© OpenStreetMap, SRTM · © OpenTopoMap (CC-BY-SA)" });
    bases["Calles"] = L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      { maxZoom: 19, attribution: "© OpenStreetMap" });
    return bases;
  }

  // distancia haversine en km (para "el punto más cercano")
  function distKm(a, b) {
    const R = 6371, r = x => x * Math.PI / 180;
    const dLat = r(b[0] - a[0]), dLon = r(b[1] - a[1]);
    const s = Math.sin(dLat / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(s));
  }

  // [CONTROLES] barra comun a todos los mapas (mapa de puntos + coropletico):
  //   pantalla completa · vista inicial · ver todo (encuadra) · mi ubicacion.
  // opts: { centro, zoom, puntos?:[{ll,nombre}], bounds?:L.LatLngBounds }
  function controlesMapa(m, el, opts) {
    let miUbic = null;
    let btnFs = null;   // boton de pantalla completa (toggle: se le refleja aria-pressed)
    const Botones = L.Control.extend({
      options: { position: "topleft" },
      onAdd() {
        const div = L.DomUtil.create("div", "leaflet-bar pw-mapa-botones");
        // [A11Y] grupo etiquetado; cada boton es role=button con nombre accesible y teclado (Enter/Space)
        div.setAttribute("role", "group");
        div.setAttribute("aria-label", "Controles del mapa");
        const boton = (glifo, titulo, fn) => {
          const a = L.DomUtil.create("a", "", div);
          a.href = "#";
          a.setAttribute("role", "button");
          a.setAttribute("aria-label", titulo);
          a.title = titulo;
          // el glifo es decorativo: aria-hidden para que el lector use el aria-label, no el simbolo
          a.innerHTML = `<span aria-hidden="true">${glifo}</span>`;
          const activar = ev => { L.DomEvent.stop(ev); fn(a); };
          L.DomEvent.on(a, "click", activar);
          // teclado: en un <a> Enter ya dispara "click"; Space no (haria scroll) -> lo activamos aqui
          L.DomEvent.on(a, "keydown", ev => {
            if (ev.key === " " || ev.key === "Spacebar" || ev.keyCode === 32) activar(ev);
          });
          return a;
        };
        btnFs = boton("&#x26F6;", "Pantalla completa", () => {
          if (document.fullscreenElement) document.exitFullscreen();
          else el.requestFullscreen && el.requestFullscreen();
        });
        btnFs.setAttribute("aria-pressed", "false");
        boton("&#x2302;", "Vista inicial", () => m.setView(opts.centro, opts.zoom));
        boton("&#x2922;", "Ver todo", () => {
          const b = (opts.puntos && opts.puntos.length)
            ? L.latLngBounds(opts.puntos.map(p => p.ll))
            : (opts.bounds || null);
          if (b && b.isValid()) m.fitBounds(b.pad(0.12));
          else m.setView(opts.centro, opts.zoom);
        });
        if (navigator.geolocation) {
          boton("&#x2316;", "Mi ubicación" + (opts.puntos ? " (y punto más cercano)" : ""), a => {
            a.classList.add("cargando");
            a.setAttribute("aria-busy", "true");
            navigator.geolocation.getCurrentPosition(pos => {
              a.classList.remove("cargando"); a.removeAttribute("aria-busy");
              const ll = [pos.coords.latitude, pos.coords.longitude];
              if (miUbic) m.removeLayer(miUbic);
              miUbic = L.layerGroup([
                L.circle(ll, { radius: pos.coords.accuracy || 200, color: color("--s2"), weight: 1, fillOpacity: 0.08 }),
                L.circleMarker(ll, { radius: 7, color: "#fff", weight: 2, fillColor: color("--s2"), fillOpacity: 1 }),
              ]).addTo(m);
              let html = "<b>Estás aquí</b>";
              if (opts.puntos && opts.puntos.length) {
                let cerca = null, dmin = Infinity;
                opts.puntos.forEach(p => { const d = distKm(ll, p.ll); if (d < dmin) { dmin = d; cerca = p; } });
                if (cerca) html += `<br>Más cercano: ${cerca.nombre || "punto"} a ${dmin < 1 ? Math.round(dmin * 1000) + " m" : dmin.toFixed(1) + " km"}`;
              }
              miUbic.getLayers()[1].bindPopup(html).openPopup();
              m.setView(ll, 11);
            }, () => {
              a.classList.remove("cargando"); a.removeAttribute("aria-busy");
              alert("No se pudo obtener tu ubicación. Revisa los permisos del navegador.");
            }, { enableHighAccuracy: true, timeout: 8000 });
          });
        }
        return div;
      },
    });
    m.addControl(new Botones());
    document.addEventListener("fullscreenchange", () => {
      setTimeout(() => m.invalidateSize(), 120);
      // [A11Y] reflejar el estado del toggle de pantalla completa (salir con Esc es nativo del navegador)
      if (btnFs) {
        const activo = document.fullscreenElement === el;
        btnFs.setAttribute("aria-pressed", activo ? "true" : "false");
        const t = activo ? "Salir de pantalla completa" : "Pantalla completa";
        btnFs.setAttribute("aria-label", t); btnFs.title = t;
      }
    });
  }

  // [ZOOM TERRITORIO] bounds de un conjunto de comunas (por cut) usando geo_comunas.
  // Lo usan mapa() y choropleth() para el auto-zoom al filtrar por region/comuna, y esta
  // exportado en PW para los mapas con capa persistente que hacen fitBounds a mano.
  function boundsComunas(cuts) {
    const geo = window.PW_DATA && window.PW_DATA.geo_comunas;
    if (typeof L === "undefined" || !geo || !cuts || !cuts.length) return null;
    const set = new Set(cuts.map(c => String(c)));
    const fs = (geo.features || []).filter(f => set.has(String(f.properties.cut)));
    if (!fs.length) return null;
    const b = L.geoJSON({ type: "FeatureCollection", features: fs }).getBounds();
    return b && b.isValid() ? b : null;
  }

  // [FOCO CHILE] TODOS los mapas quedan acotados a Chile (pedido del usuario 2026-08-18):
  // el zoom minimo = "todo Chile" (no se puede alejar mas alla del pais) y el paneo no sale
  // del territorio (maxBounds con viscosidad 1). Mismo patron que el mapa de cortes (103).
  const BOUNDS_CHILE = [[-56.0, -76.2], [-17.4, -66.2]];
  // Paneo: llega hasta las islas del Pacifico. En latitud es el mismo limite de antes (BOUNDS_CHILE con
  // margen de 12 %); en longitud se abre hasta Rapa Nui y, para que la vista inicial no se corra, el
  // recuadro queda centrado en la misma longitud que antes (-71.2): por eso tambien se abre al este.
  // El zoom minimo se sigue calculando con el Chile continental.
  const BOUNDS_PANEO = [[-60.6, -110.7], [-12.8, -31.7]];
  // ---------- rueda del mouse: que no quede atrapada en el mapa (pedido 723-D)
  // Al bajar por la pagina con la rueda y pasar sobre un mapa, Leaflet hacia zoom y la pagina se
  // quedaba clavada. Se apaga el zoom por rueda y se reimplementa con Ctrl/Cmd, que es lo que ya
  // hacen los mapas embebidos que la gente conoce. Solo ahi se llama preventDefault, porque sin
  // Ctrl el evento tiene que llegar al navegador para que la pagina siga bajando.
  function ruedaSegura(m, el) {
    if (!m || !el || !m.scrollWheelZoom) return;
    m.scrollWheelZoom.disable();
    const aviso = document.createElement("div");
    aviso.className = "pw-mapa-aviso";
    aviso.textContent = "Use Ctrl + rueda para hacer zoom";
    el.appendChild(aviso);
    let t = null;
    el.addEventListener("wheel", function (e) {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        m.setZoom(m.getZoom() + (e.deltaY < 0 ? 0.5 : -0.5));
        return;
      }
      aviso.classList.add("visible");
      clearTimeout(t);
      t = setTimeout(function () { aviso.classList.remove("visible"); }, 1400);
    }, { passive: false });
  }

  function acotarAChile(m) {
    const b = L.latLngBounds(BOUNDS_CHILE);
    m.setMaxBounds(L.latLngBounds(BOUNDS_PANEO));
    m.options.maxBoundsViscosity = 1.0;
    let z = m.getBoundsZoom(b);
    if (!isFinite(z) || z < 2) z = 3.5;  // contenedor oculto/sin medida -> fallback seguro
    m.setMinZoom(z);
  }

  // [ZOOM AL TERRITORIO] (CAMBIOS 162): encuadra el mapa en la region (rcut) o comuna
  // (nombre) filtrada usando los POLIGONOS de geo_comunas — tenga o no capas activas.
  // Comuna acerca mas que region (pad .15 / maxZoom 12 vs pad .05 / maxZoom 11); las islas
  // del Pacifico no estiran el encuadre REGIONAL; sin geo_comunas o sin filtro -> false
  // (la pagina decide su fallback; la vista por defecto ya es Chile). Patron de mapas.html (161).
  const _normTerr = s => String(s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").trim().toUpperCase();
  function fitTerritorio(m, t) {
    const geo = window.PW_DATA && window.PW_DATA.geo_comunas;
    if (!m || !t || typeof L === "undefined" || !geo) return false;
    let b = null, esComuna = false;
    if (t.com) {
      const q = _normTerr(t.com);
      const f = (geo.features || []).find(x => _normTerr(x.properties.comuna) === q &&
        (!t.rcut || String(x.properties.cut).slice(0, 2) === String(t.rcut)));
      if (f) { b = boundsComunas([f.properties.cut]); esComuna = true; }
    }
    if (!b && t.rcut) {
      const cuts = (geo.features || []).map(f => String(f.properties.cut))
        .filter(c => c.slice(0, 2) === String(t.rcut))
        .filter(c => c !== "05104" && c !== "05201");  // islas del Pacifico no estiran el encuadre
      if (cuts.length) b = boundsComunas(cuts);
    }
    if (!b) return false;
    m.fitBounds(b.pad(esComuna ? 0.15 : 0.05), { animate: false, maxZoom: esComuna ? 12 : 11 });
    return true;
  }
  // ultimo filtro emitido por filtrosTerritorio() en esta pagina: mapa() lo usa para
  // auto-encuadrar el mapa recien creado tras filtrar (cero cambios por pagina).
  let terrActivo = null;

  // geo_comunas pesa ~4 MB: las paginas livianas NO lo cargan fijo. Se trae BAJO DEMANDA
  // (script same-origin, CSP ok) la primera vez que se filtra territorio sin el dato.
  let geoComunasProm = null;
  function cargarGeoComunas() {
    if (window.PW_DATA && window.PW_DATA.geo_comunas) return Promise.resolve(true);
    if (geoComunasProm) return geoComunasProm;
    geoComunasProm = new Promise(ok => {
      const s = document.createElement("script");
      s.src = "data/geo_comunas.js";
      s.onload = () => ok(!!(window.PW_DATA && window.PW_DATA.geo_comunas));
      s.onerror = () => ok(false);
      document.head.appendChild(s);
    });
    return geoComunasProm;
  }

  // [NOTA PRECISION] aviso estandar bajo cada mapa del sitio (pedido del usuario 2026-08-18).
  // UNA vez por pagina (guard por clase) e idempotente entre re-renders al filtrar.
  function notaPrecisionMapa(el) {
    const main = el.closest("main") || document.body;
    if (main.querySelector(".pw-nota-precision")) return;
    const p = document.createElement("p");
    p.className = "nota pw-nota-precision";
    p.textContent = "Los puntos del mapa pueden estar corridos por tipo de capa y año de actualización.";
    el.insertAdjacentElement("afterend", p);
  }

  function mapa(cont, cfg) {
    const el = typeof cont === "string" ? document.getElementById(cont) : cont;
    if (typeof L === "undefined") {
      el.innerHTML = '<p class="nota">Mapa no disponible sin conexión (Leaflet/OSM se cargan de internet).</p>';
      return null;
    }
    el.innerHTML = "";
    el.classList.add("pw-mapa");
    el.style.height = (cfg.alto || 480) + "px";

    const centro = cfg.centro || [-33.45, -70.66];
    const zoom = cfg.zoom || 5;
    const m = L.map(el, { preferCanvas: true, zoomSnap: 0.5 }).setView(centro, zoom);
    acotarAChile(m);
    ruedaSegura(m, el);

    // [BASE] capas base homologadas (Mapa/Satélite/Relieve/Calles) + escala
    const raiz = document.documentElement;
    const oscuro = raiz.dataset.theme === "dark" ||
      (raiz.dataset.theme !== "light" && window.matchMedia &&
       window.matchMedia("(prefers-color-scheme: dark)").matches);
    const bases = basesMapa(oscuro);
    baseInicial(bases, oscuro).addTo(m);
    m.on("baselayerchange", e => { baseElegida = e.name; });
    L.control.scale({ imperial: false, position: "bottomleft" }).addTo(m);

    // pane para el coropletico de fondo (debajo de todo lo demas)
    m.createPane("pw-comunas").style.zIndex = 250;

    // acumula todos los puntos para "ver todo" y para "punto más cercano"
    const todosPts = [];   // {ll:[lat,lon], nombre}
    let fueraChile = 0;    // puntos descartados por caer fuera del territorio
    // [A11Y PUNTOS] los circleMarker van en canvas (sin nodo DOM): son inalcanzables por teclado/lector.
    //   Juntamos una lista accesible de los puntos con ficha para exponerlos por teclado (ver el bloque
    //   [A11Y LISTA] al final). Capada para no inflar el DOM en mapas densos; a11yTotal cuenta el total.
    const a11yPts = [];    // {label, mk, grupo, usarCluster}
    let a11yTotal = 0;
    const A11Y_CAP = 150;

    // [CONTROLES] pantalla completa · vista inicial · ver todo · mi ubicacion
    controlesMapa(m, el, { centro, zoom, puntos: todosPts });

    // [CAPAS] + [CLUSTER] + [PUNTOS] + [TOOLTIP] + [POPUP]
    // un solo canvas para puntos Y lineas: si estuvieran en canvas separados, el de arriba
    // interceptaria los eventos del mouse del de abajo (por eso las lineas no respondian).
    // tolerance da un margen de acierto (~10 px) para trazos finos y puntos pequeños.
    const renderer = L.canvas({ padding: 0.3, tolerance: 10 });
    const clusterDesde = cfg.clusterDesde || 250;
    const control = {};

    // [COMUNAS] capa coroplética de fondo opcional (cfg.comunas = {nombre, valores, fmt, visible, tip})
    //   valores: {cut -> numero}. Colorea los poligonos de geo_comunas por quintiles.
    //   tip (opcional): (cut, comuna, valor) -> string HTML para un tooltip enriquecido por comuna;
    //   sin tip, cae al formato simple "comuna: fmt(valor)".
    //   colorNulo (opcional): color de relleno para las comunas SIN valor (por defecto gris); p.ej.
    //   amarillo claro para marcar "con luz / sin corte" cuando los valores son las zonas con corte.
    if (cfg.comunas && window.PW_DATA && window.PW_DATA.geo_comunas) {
      const cc = cfg.comunas;
      const vals = Object.values(cc.valores).filter(v => v != null && !Number.isNaN(v)).sort((a, b) => a - b);
      const qn = p => vals.length ? vals[Math.min(vals.length - 1, Math.floor(p * vals.length))] : 0;
      const cortes = [qn(0.2), qn(0.4), qn(0.6), qn(0.8)];
      const colorDe = v => {
        if (v == null || Number.isNaN(v)) return cc.colorNulo || (oscuro ? "#2c2c2a" : "#e8e7e2");
        let i = 0; while (i < 4 && v > cortes[i]) i++;
        return SEQ[i];
      };
      const fmtc = cc.fmt || (v => v == null ? "sin dato" : nf1.format(v));
      const capaC = L.geoJSON(window.PW_DATA.geo_comunas, {
        pane: "pw-comunas",
        style: f => ({ fillColor: colorDe(cc.valores[f.properties.cut]), fillOpacity: 0.72,
                       color: oscuro ? "#0d0d0d" : "#ffffff", weight: 0.5 }),
        onEachFeature: (f, capa) => capa.bindTooltip(
          cc.tip ? cc.tip(f.properties.cut, f.properties.comuna, cc.valores[f.properties.cut])
                 : `${f.properties.comuna}: ${fmtc(cc.valores[f.properties.cut])}`,
          { sticky: true }),
      });
      control[cc.nombre || "Comunas (Censo)"] = capaC;
      if (cc.visible) capaC.addTo(m);
    }
    (cfg.capas || []).forEach(capa => {
      const usarCluster = !cfg.sinCluster && capa.cluster !== false &&
        capa.puntos.length >= clusterDesde && typeof L.markerClusterGroup === "function";
      // color del cluster = color de la capa (si se declara), oscurecido segun el tamaño.
      const colCluster = capa.color || color("--s1");
      const grupo = usarCluster
        ? L.markerClusterGroup({
            maxClusterRadius: 46,
            disableClusteringAtZoom: 12,
            showCoverageOnHover: false,
            spiderfyOnMaxZoom: true,
            iconCreateFunction(cl) {
              const n = cl.getChildCount();
              const t = n >= 100 ? "grande" : (n >= 25 ? "media" : "chica");
              const pct = n >= 100 ? 52 : (n >= 25 ? 70 : 88);
              const bg = `color-mix(in srgb, ${colCluster} ${pct}%, #000)`;
              return L.divIcon({
                html: `<div style="background:${bg}"><span>${n}</span></div>`,
                className: "pw-cluster pw-cluster-" + t,
                iconSize: L.point(t === "grande" ? 42 : 36, t === "grande" ? 42 : 36),
              });
            },
          })
        : L.layerGroup();
      capa.puntos.forEach(p => {
        if (p.lat == null || p.lon == null) return;
        if (!enChile(p.lat, p.lon)) { fueraChile++; return; }
        const rBase = p.r || 5;
        // Borde opcional por punto (p.borde/p.bordeAncho): sin ellos, mismo borde blanco de
        // siempre. Lo usa mapa-carga.html para marcar acceso sin tocar el color de relleno,
        // que ya codifica tipo de carga (AC/DC) -- son dos dimensiones distintas (ver 441).
        const mk = L.circleMarker([p.lat, p.lon], {
          renderer: usarCluster ? undefined : renderer,
          radius: rBase,
          color: p.borde || "#ffffff",
          weight: p.bordeAncho || 1,
          dashArray: p.bordeDash || undefined,
          fillColor: p.color || color("--s1"),
          fillOpacity: 0.85,
        });
        if (p.popup) {
          // [POPUP] "como llegar" homologado: se inyecta a TODO punto con coordenada
          // (Waze + Maps), salvo que el popup ya lo traiga. Antes se pegaba a mano por
          // pagina y quedaban mapas sin el (p.ej. operadores). Aqui es automatico.
          let ph = p.popup;
          if (!p.sinRuta && !/waze\.com|maps\/dir/.test(ph)) ph += waze(p.lat, p.lon);
          mk.bindPopup(ph, { maxWidth: 300 });
        }
        const tip = p.tip || (p.popup ? (p.popup.match(/<b>(.*?)<\/b>/) || [])[1] : null);
        if (tip) mk.bindTooltip(tip, { direction: "top", offset: [0, -6], opacity: 0.95 });
        // [HOVER] resaltar el punto al pasar el mouse
        mk.on("mouseover", () => mk.setStyle({ radius: rBase + 3, weight: 2, fillOpacity: 1 }));
        mk.on("mouseout", () => mk.setStyle({ radius: rBase, weight: 1, fillOpacity: 0.85 }));
        grupo.addLayer(mk);
        if (capa.visible !== false) todosPts.push({ ll: [p.lat, p.lon], nombre: tip });
        // punto elegible para la lista accesible: visible y con algo que mostrar (ficha o nombre)
        if (capa.visible !== false && (p.popup || tip)) {
          a11yTotal++;
          if (a11yPts.length < A11Y_CAP) a11yPts.push({ label: tip || capa.nombre, mk, grupo, usarCluster });
        }
      });
      // muestra de color junto al nombre (opt-in: cfg.muestraColor) para leer el color en el selector
      const muestra = cfg.muestraColor
        ? `<span style="display:inline-block;width:.85em;height:.85em;margin-right:.35em;vertical-align:-.1em;border-radius:2px;background:${capa.color};border:1px solid rgba(0,0,0,.35)"></span>`
        : "";
      control[`${muestra}${capa.nombre} (${fmt(capa.puntos.length, 0)})`] = grupo;
      if (capa.visible !== false) grupo.addTo(m);
    });

    // [LINEAS] capas de trazados geojson opcionales
    //   cfg.lineas = [{nombre, geojson, color, weight, dash, visible, tip}]
    (cfg.lineas || []).forEach(lc => {
      if (!lc.geojson) return;
      const estiloBase = f => (typeof lc.color === "function"
        ? lc.color(f.properties)
        : { color: lc.color || color("--ink-3"), weight: lc.weight || 1.4,
            opacity: lc.opacity || 0.7, dashArray: lc.dash || null });
      const capaL = L.geoJSON(lc.geojson, {
        renderer: renderer,
        style: estiloBase,
        onEachFeature: (f, c) => {
          const t = lc.tip ? lc.tip(f.properties) : (f.properties.n || lc.nombre);
          if (t) c.bindTooltip(t, { sticky: true });
          // [POPUP] click en el tramo abre su ficha
          const html = lc.popup ? lc.popup(f.properties) : (t ? `<b>${t}</b>` : null);
          if (html) c.bindPopup(html, { maxWidth: 300 });
          // [HOVER/SELECCION] hover = mas grueso mismo color; seleccion (click) = cambia de
          // color (lc.colorSel) para diferenciar el tramo elegido de los demas, y queda asi
          // mientras el popup este abierto.
          const baseW = (estiloBase(f).weight) || 1.4;
          const colSel = lc.colorSel || color("--ink-1");
          c.on("mouseover", () => { if (!c._sel) c.setStyle({ weight: baseW + 3, opacity: 1 }); c.bringToFront(); });
          c.on("mouseout",  () => { if (!c._sel) capaL.resetStyle(c); });
          c.on("click",     () => { c._sel = true; c.setStyle({ color: colSel, weight: baseW + 4, opacity: 1 }); c.bringToFront(); });
          c.on("popupclose", () => { c._sel = false; capaL.resetStyle(c); });
        },
      });
      const n = (lc.geojson.features || []).length;
      control[`${lc.nombre}${n ? " (" + n + ")" : ""}`] = capaL;
      if (lc.visible) capaL.addTo(m);
    });

    // [HOVER FONDO] el canvas de puntos/lineas queda ENCIMA del canvas del pane "pw-comunas" (telon
    //   comunal y demas poligonos de fondo) y recibe todos los eventos del mouse; Leaflet no los pasa
    //   al de abajo, asi que con una capa de puntos encendida el tooltip del fondo no aparecia nunca.
    //   Aqui se reenvia el movimiento al canvas de fondo cuando el de arriba no tiene nada bajo el
    //   cursor; si lo tiene (un punto, una linea), manda ese y el fondo suelta su tooltip.
    //   Usa los metodos internos del renderer Canvas de Leaflet 1.9 (_handleMouseHover/_handleMouseOut);
    //   si una version futura los cambia, el typeof lo deja sin efecto y todo sigue como antes.
    const fondoCanvas = () => {
      const r = m._paneRenderers && m._paneRenderers["pw-comunas"];
      return (r && r._container && typeof r._handleMouseHover === "function" &&
              typeof r._handleMouseOut === "function") ? r : null;
    };
    //   `reenviando` corta la recursion: el renderer de fondo, al disparar su evento, lo propaga
    //   tambien al mapa, y sin el candado este mismo manejador se volveria a llamar sin fin.
    let reenviando = false;
    const alFondo = fn => {
      if (reenviando) return;
      reenviando = true;
      try { fn(); } finally { reenviando = false; }
    };
    m.on("mousemove", e => {
      if (reenviando) return;
      const bajo = fondoCanvas();
      if (!bajo || !e.originalEvent || e.originalEvent.target !== renderer._container) return;
      if (m.dragging.moving() || m._animatingZoom) return;
      alFondo(() => {
        if (renderer._hoveredLayer) bajo._handleMouseOut(e.originalEvent);
        else bajo._handleMouseHover(e.originalEvent, e.layerPoint);
      });
    });
    m.on("mouseout", e => {
      // solo cuando el cursor SALE del mapa: Leaflet tambien propaga al mapa el "mouseout" de cada
      // punto o linea (con un mousemove como evento original), y eso no debe soltar el fondo
      const oe = e.originalEvent;
      if (reenviando || !oe || oe.type !== "mouseout") return;
      if (oe.relatedTarget && m.getContainer().contains(oe.relatedTarget)) return;
      const bajo = fondoCanvas();
      if (bajo) alFondo(() => bajo._handleMouseOut(oe));
    });

    // [CONTROLES] un solo selector: capas base (Mapa/Satélite/Relieve/Calles) siempre
    // disponibles como radios, mas los overlays de puntos/lineas como checkboxes si hay.
    const overlays = (!cfg.sinSelector && Object.keys(control).length > 1) ? control : null;
    L.control.layers(bases, overlays, { collapsed: !overlays || window.innerWidth < 600 }).addTo(m);   // celular: capas cerradas, no tapan el mapa

    if (fueraChile) {
      console.warn(`PW.mapa: ${fueraChile} punto(s) descartado(s) por coordenada fuera de Chile (bbox lat -56.5..-17, lon -110..-66).`);
    }
    // [FOCO] auto-zoom al territorio filtrado (region/comuna): cfg.foco = lista de cuts de comuna.
    // animate:false: el fit corre sincronicamente al crear el mapa (antes de asentar el layout);
    // con animacion la vista a veces se descarta por una carrera con el setView inicial.
    if (cfg.foco && cfg.foco.length) {
      const b = boundsComunas(cfg.foco);
      if (b) m.fitBounds(b.pad(0.15), { animate: false });
    }

    // [VACIO] estado "sin datos": si tras filtrar no queda NINGUN punto visible (y no hay lineas ni
    //   comunas visibles que muestren algo), sobrepone un aviso en vez de dejar el mapa en blanco.
    //   mapa() se reconstruye en cada llamada (el.innerHTML=""), asi que el aviso aparece/desaparece
    //   solo cuando la pagina re-renderiza al cambiar el filtro territorial. pointer-events:none => no
    //   estorba el paneo/zoom. Solo aplica si el mapa TIENE capas de puntos (no en mapas de solo
    //   lineas/comunas). Mensaje configurable con cfg.vacioMsg. Temas via variables (surface/ink/border).
    const hayLineasVis = (cfg.lineas || []).some(lc => lc.visible && lc.geojson && (lc.geojson.features || []).length);
    const hayComunasVis = !!(cfg.comunas && cfg.comunas.visible && window.PW_DATA && window.PW_DATA.geo_comunas);
    const hayCapasPuntos = (cfg.capas || []).some(c => c.visible !== false);
    if (hayCapasPuntos && !todosPts.length && !hayLineasVis && !hayComunasVis) {
      const av = document.createElement("div");
      av.className = "pw-mapa-vacio";
      av.textContent = cfg.vacioMsg || "Sin datos en esta zona.";
      av.style.cssText = "position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);" +
        "z-index:800;pointer-events:none;max-width:80%;text-align:center;" +
        "background:var(--surface-1);color:var(--ink-1);border:1px solid var(--border);" +
        "border-radius:10px;padding:9px 14px;font-size:13px;font-weight:600;" +
        "box-shadow:0 2px 12px rgba(0,0,0,.18)";
      el.appendChild(av);
    }
    // [ZOOM AL TERRITORIO] (162): con filtro territorial activo (kit filtrosTerritorio),
    // el mapa recreado tras filtrar queda encuadrado en la region/comuna elegida; al
    // limpiar el filtro, el re-render vuelve a la vista Chile por defecto del cfg.
    // Si geo_comunas no esta cargado, se trae on-demand y se encuadra al llegar (guard:
    // el usuario pudo re-filtrar y este mapa ya no estar en el DOM).
    if (terrActivo && (terrActivo.rcut || terrActivo.com)) {
      if (window.PW_DATA && window.PW_DATA.geo_comunas) fitTerritorio(m, terrActivo);
      else cargarGeoComunas().then(okGeo => {
        try { if (okGeo && m.getContainer() && m.getContainer().isConnected) fitTerritorio(m, terrActivo); } catch (e) {}
      });
    }
    notaPrecisionMapa(el);

    // [A11Y LISTA] alternativa accesible por teclado/lector para los puntos (que van en canvas, sin DOM):
    //   <details> colapsado (1 solo stop de tab) y sr-only (revelado al enfocar via CSS :focus-within, sin
    //   cambiar el aspecto para el mouse). Cada boton hace paneo + abre la ficha del punto (spiderfy si esta
    //   agrupado). Se reconstruye en cada render (vive dentro de `el`, que se limpia con innerHTML=""). Se
    //   corta la propagacion para no arrastrar el mapa al interactuar con la lista.
    if (a11yPts.length) {
      const det = L.DomUtil.create("details", "pw-mapa-lista-a11y", el);
      L.DomEvent.disableClickPropagation(det);
      L.DomEvent.disableScrollPropagation(det);
      const sum = L.DomUtil.create("summary", "", det);
      sum.textContent = "Lista de " + nf0.format(a11yTotal) + (a11yTotal === 1 ? " punto del mapa" : " puntos del mapa");
      const ul = L.DomUtil.create("ul", "", det);
      a11yPts.forEach(pt => {
        const b = L.DomUtil.create("button", "", L.DomUtil.create("li", "", ul));
        b.type = "button";
        b.textContent = pt.label;
        L.DomEvent.on(b, "click", ev => {
          L.DomEvent.stop(ev);
          if (pt.usarCluster && pt.grupo.zoomToShowLayer) pt.grupo.zoomToShowLayer(pt.mk, () => pt.mk.openPopup());
          else { m.setView(pt.mk.getLatLng(), Math.max(m.getZoom(), 14)); pt.mk.openPopup(); }
        });
      });
      if (a11yTotal > a11yPts.length) {
        const nota = L.DomUtil.create("li", "pw-mapa-lista-a11y-mas", ul);
        nota.textContent = "Mostrando " + nf0.format(a11yPts.length) + " de " + nf0.format(a11yTotal) + ". Filtra por territorio para acotar.";
      }
    }
    return m;
  }

  // [POPUP] tarjeta estandar de una estacion de carga (usa los campos de mapa.carga)
  const ESTADO_TXT = {
    disponible: ["Disponible", "var(--good)"],
    ocupado: ["Ocupado", "var(--s1)"],
    fuera_de_servicio: ["Fuera de servicio", "var(--critical)"],
    no_disponible: ["No disponible", "var(--ink-3)"],
    desconocido: ["Sin dato", "var(--ink-3)"],
  };
  // Titular IRVE: quien registro la instalacion cuando NO hay operador de red detras
  // (hotel, mall, municipalidad, universidad). NO es un operador: se etiqueta distinto.
  const TITULAR_TXT = {
    hotel: "Hotel", retail: "Comercio", universidad: "Universidad",
    municipalidad: "Municipalidad", aeropuerto: "Aeropuerto",
    estacionamiento: "Estacionamiento", edificio: "Edificio", empresa: "Empresa",
    automotriz: "Automotriz", salud_educacion: "Salud / educación",
  };
  // Procedencia del operador cuando la fuente NO lo declaro (viaja en `opatr`, generar_datos.py
  // ::modulo_mapa). 'api'/'sin_operador' se omiten a proposito: 'api' es el caso normal (la
  // fuente lo declara) y 'sin_operador' ya se distingue solo (no hay operador, va el titular IRVE).
  const OPATR_TXT = {
    nombre: "Inferido del nombre de la estación (no declarado por la fuente)",
    visual: "Verificado visualmente en terreno (no declarado por la fuente)",
  };
  // Tarifa de la estacion. Se muestra POR CORRIENTE (p.tar = {AC: 315, DC: 395}) en vez de
  // un unico numero: dentro de una estacion el precio cambia con el tipo de carga, y el
  // promedio daba una tarifa que nadie cobra ($355 entre AC 315 y DC 395).
  // Si la tarifa la aporto una fuente distinta de la que da el resto de los datos (el feed
  // oficial no publica precio, asi que se completa desde Copec o Enel X), se dice de quien
  // es: presentarla sin mas seria atribuirsela a la fuente equivocada.
  function precioTxt(p) {
    const cor = p.tar && Object.keys(p.tar);
    if (!cor || !cor.length) {
      return p.pkwh ? "$" + nf0.format(p.pkwh) + "/kWh" : null;
    }
    const orden = c => (c === "AC" ? 0 : c === "DC" ? 1 : 2);
    const txt = cor.sort((a, b) => orden(a) - orden(b))
      .map(c => (cor.length > 1 ? esc(c) + " " : "") + "$" + nf0.format(p.tar[c]) + "/kWh")
      .join(" · ");
    return txt + (p.pfte ? `<div class="pop-detalle">Tarifa informada por ${esc(p.pfte)}</div>` : "");
  }

  function popupEstacion(p) {
    // `p.vivo === false` = la fuente de esta estacion NO publica estado en tiempo real (el
    // registro del Ministerio es un catastro trimestral). Antes esto se mostraba como un
    // "Sin dato" gris identico al de un cargador caido; ahora se dice cual es el caso.
    const sinEstadoVivo = p.vivo === false && !p.est;
    const [estTxt, estColor] = sinEstadoVivo
      ? ["No informado", "var(--ink-3)"]
      : (ESTADO_TXT[p.est] || ["Sin dato", "var(--ink-3)"]);
    const fila = (etq, val) => val
      ? `<div class="pop-linea"><span>${etq}</span><div>${val}</div></div>` : "";
    const conectores = p.nc
      ? (p.nc === 1 ? "1 conector" : p.nc + " conectores") +
        (p.tipos ? `<div class="pop-detalle">${esc(p.tipos)}</div>` : "")
      : null;
    // Sin operador de red, se muestra el titular del IRVE en su propia fila.
    const titular = !p.op && p.tit
      ? esc(p.tit) + (TITULAR_TXT[p.titt] ? `<div class="pop-detalle">${TITULAR_TXT[p.titt]}</div>` : "")
      : null;
    // `opatr` (398/458) viaja SOLO cuando el operador no lo declaro la fuente -- el caso que
    // el lector no puede deducir solo. Se omite en 'api' (lo normal) y en 'sin_operador' (ya
    // se ve: no hay p.op y en su lugar va el titular IRVE arriba). Mismo criterio que `secf`:
    // la procedencia viaja junto al dato para que un operador inferido y uno declarado no se
    // vean identicos.
    const operador = p.op
      ? esc(p.op) + (OPATR_TXT[p.opatr] ? `<div class="pop-detalle">${OPATR_TXT[p.opatr]}</div>` : "")
      : null;
    return `<div class="pop-est">` +
      `<div class="pop-titulo">${esc(p.n) || (p.op ? "Estación " + esc(p.op) : "Estación de carga")}</div>` +
      `<div class="pop-sub">${[esc(p.dir), [esc(p.com), esc(p.reg)].filter(Boolean).join(", ")].filter(Boolean).join("<br>")}</div>` +
      fila("Operador", operador) +
      fila("Titular IRVE", titular) +
      // `acc` (441, 4 valores desde 442): publico / publico_restringido / restringido / mixto
      // a nivel ESTACION -- ver _marca_acceso en generar_datos.py. `restr`/`restrn` (267) es el
      // DETALLE que explica la restriccion (inscripcion SEC), no una marca aparte: antes
      // competia con `acc` por prioridad y eso escondia 29 estaciones publicas bajo
      // "restringido" en la marca visual (el acc de 2 valores no distinguia el caso
      // intermedio). Con las 4 marcas, `acc` ya es la fuente unica de verdad.
      fila("Acceso", (() => {
        const detalleRestr = p.restrn
          ? `<div class="pop-detalle">Inscrito en el registro SEC como ${esc(p.restrn)}</div>` : "";
        if (p.acc === "publico_restringido") return "Público con restricción" + detalleRestr;
        if (p.acc === "mixto")
          return "Mixto" + `<div class="pop-detalle">${p.ncp != null ? p.ncp : "?"} de ${p.nc != null ? p.nc : "?"} conectores de acceso público</div>` + detalleRestr;
        if (p.acc === "restringido") return "Restringido (flotas / estacionamiento privado)" + detalleRestr;
        if (p.acc === "publico") return "Público" + detalleRestr;
        return null;
      })()) +
      `<div class="pop-linea"><span>Estado</span><div><b style="color:${estColor}">${estTxt}</b></div></div>` +
      (sinEstadoVivo
        ? `<div class="pop-detalle">Esta fuente no publica estado en tiempo real</div>` : "") +
      // Racha sin comunicacion (entradas 809/811 de "#13 - Cargadores y Conectores en VIVO").
      // `nsc` y `cfl` NUNCA coexisten -- la contradiccion se evalua por sitio, asi que si una
      // fuente desmiente el sitio, todos sus conectores mudos pierden la racha-, por eso esto
      // es un if/else y no dos bloques sumados.
      //
      // Lo que NO se puede decir en ninguna de las dos ramas: "caido" ni "fuera de linea". No
      // comunicar y estar averiado son estados DISTINTOS desde la (809): el equipo puede estar
      // sano y su operador no publicar el estado.
      (p.nsc
        ? (() => {
            // `dsc` es el MINIMO de las rachas de sus conectores: lo que se puede afirmar de la
            // estacion completa. Con `msc`, ademas, alguno nunca reporto un estado normal en todo
            // el historico, asi que su racha puede venir de antes y la cifra es un piso: ahi el
            // texto dice "al menos". Sin `msc` la fecha es exacta.
            const cuantos = p.nc && p.nsc < p.nc
              ? `${p.nsc} de ${p.nc} conectores no se comunica${p.nsc === 1 ? "" : "n"}`
              : (p.nsc === 1 ? "Su conector no se comunica" : "Sus conectores no se comunican");
            // `min` = la cifra es un PISO, no un dato exacto: ese conector nunca reporto un
            // estado normal en todo el historico, asi que su racha puede venir de antes.
            const dur = (d, min) => d == null ? null
              : d < 1 ? (min ? "desde hace menos de un día" : "desde hoy")
              : `desde hace ${min ? "al menos " : ""}${d} ${d === 1 ? "día" : "días"}`;
            // `dscx` (racha mas LARGA) viaja SOLO cuando difiere de `dsc`, asi que su presencia
            // ya es la marca de que el sitio tiene conectores con antiguedades distintas. Sin
            // esto la tarjeta decia "desde hoy" -porque `dsc` es el minimo- en estaciones con un
            // conector mudo hace mas de dos meses, y el lector concluia que el problema es nuevo.
            // `mscx` dice si el MAS ANTIGUO es de racha minima; no se deduce de `msc`, que es
            // true si CUALQUIERA lo es. Para el mas reciente se usa `msc`, que es conservador:
            // si alguno es minimo y no sabemos cual, no se afirma una fecha exacta.
            const cuanto = p.dscx != null
              ? `. El más antiguo, ${dur(p.dscx, p.mscx)}; el más reciente, ${dur(p.dsc, p.msc)}`
              : (dur(p.dsc, p.msc) ? " " + dur(p.dsc, p.msc) : "");
            return `<div class="pop-detalle">${cuantos}${cuanto}. No implica que el equipo esté averiado: puede estar operativo y su operador no publicar el estado.</div>`;
          })()
        : p.cfl
          ? `<div class="pop-detalle">El feed oficial no reporta ${p.cfl} de sus conectores, pero la fuente del operador ${p.cfl === 1 ? "lo ve activo" : "los ve activos"}. No se puede afirmar que ${p.cfl === 1 ? "esté" : "estén"} fuera de servicio.</div>`
          : "") +
      fila("Potencia", p.kw ? nf0.format(p.kw) + " kW" + (p.cor ? " (" + esc(p.cor) + ")" : "") : null) +
      fila("Conectores", conectores) +
      fila("Precio", precioTxt(p)) +
      fila("Horario", esc(p.hor)) +
      fila("Pago", esc(p.pago)) +
      // Procedencia registral precisa (269/274): OCPI y SEC son registros distintos; "ofi"
      // (la union de ambos) queda solo como fallback para un payload viejo. "secf" indica si
      // el flag SEC viene de la senal en linea (folio IRVE) o del catastro Excel de oct-2025.
      (p.ocpi || p.sec
        ? `<div class="pop-detalle">${[
            p.ocpi ? "En feed OCPI de carga pública" : null,
            p.sec ? "En registro SEC" + (p.secf === "excel2025" ? " (catastro oct-2025)"
              : p.secf === "vivo" ? " (en línea)" : "") : null,
          ].filter(Boolean).join(" · ")}</div>`
        : (p.ofi ? `<div class="pop-detalle">En registro oficial IRVE</div>` : "")) +
      waze(p.lat, p.lon) +
      `</div>`;
  }

  // [VOCABULARIO HOMOLOGADO] estado de un proyecto/instalacion (subestaciones,
  // centrales, BESS): normaliza cualquier variante cruda al mismo termino legible
  // (EN_OPERACION / operacion / "En Operación" -> "En operación"). Los popups y
  // tablas de toda la web deben mostrar ESTO, no el codigo canonico crudo.
  function estadoProyecto(x) {
    if (x == null || x === "") return null;
    const s = String(x).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
    if (/operaci/.test(s)) return "En operación";
    if (/construcci/.test(s)) return "En construcción";
    if (/prueba/.test(s)) return "En pruebas";
    if (/calificaci/.test(s)) return "En calificación";
    if (/aprobad/.test(s)) return "Aprobado";
    if (/revisi/.test(s)) return "En revisión";
    if (/terminad|finaliz/.test(s)) return "Terminado";
    if (/rechaza/.test(s)) return "Rechazado";
    if (/desisti/.test(s)) return "Desistido";
    if (/no admitid|no_admitid|inadmisib/.test(s)) return "No admitido";
    return String(x); // no reconocido: no inventar, devolver tal cual
  }

  // enlace "como llegar" (Waze) + Google Maps de respaldo
  function waze(lat, lon) {
    return `<div style="margin-top:6px"><a href="https://waze.com/ul?ll=${lat},${lon}&navigate=yes" target="_blank" rel="noopener"><b>Cómo llegar (Waze)</b></a>` +
      ` · <a href="https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}" target="_blank" rel="noopener">Maps</a></div>`;
  }

  // Selectores region/comuna encadenados a partir de una lista de puntos {reg, rcut, com}
  // cont: id del contenedor .filtros donde insertar; alCambiar(filtro) se llama con {rcut, com}
  function filtrosTerritorio(cont, puntos, alCambiar, extraHtml) {
    const el = typeof cont === "string" ? document.getElementById(cont) : cont;
    const regiones = [...new Map(puntos.filter(p => p.rcut && p.reg).map(p => [p.rcut, p.reg])).entries()]
      .sort((a, b) => a[0].localeCompare(b[0]));
    el.insertAdjacentHTML("afterbegin",
      `<label>Región <select data-f="reg"><option value="">Todas</option>` +
      regiones.map(([cut, nom]) => `<option value="${esc(cut)}">${esc(nom)}</option>`).join("") +
      `</select></label>` +
      `<label>Comuna <select data-f="com" disabled><option value="">Todas</option></select></label>` +
      (extraHtml || ""));
    const selR = el.querySelector('select[data-f="reg"]');
    const selC = el.querySelector('select[data-f="com"]');
    function pobComunas() {
      const rc = selR.value;
      const coms = [...new Set(puntos.filter(p => (!rc || p.rcut === rc) && p.com).map(p => p.com))]
        // localeCompare('es'): con .sort() a secas la Ñ compara por punto de codigo y
        // "Ñuñoa" quedaba DESPUES de la Z (769-6). Las regiones ya lo usaban.
        .sort((a, b) => a.localeCompare(b, "es"));
      selC.innerHTML = `<option value="">Todas</option>` + coms.map(c => `<option>${esc(c)}</option>`).join("");
      selC.disabled = !rc;
    }
    pobComunas();
    function emitir() { terrActivo = { rcut: selR.value || null, com: selC.value || null }; alCambiar(terrActivo); }
    selR.addEventListener("input", () => { pobComunas(); emitir(); });
    selC.addEventListener("input", emitir);
    return { emitir };
  }

  // [CHOROPLETH] mapa de comunas coloreadas por valor (requiere geo_comunas.js cargado)
  // cfg: {valores: {cut: numero}, fmt, alto, titulo}
  // Escala secuencial desde los tokens --seq-1..5, que se invierten en modo oscuro (ver
  // estilo.css). Fija en JS, el tramo alto #0d366b quedaba en 1,46 de contraste sobre la
  // tarjeta oscura y el cuadradito de la leyenda desaparecia. color() devuelve el nombre del
  // token cuando no existe, asi que solo aceptamos la respuesta si es un color de verdad.
  const SEQ = ["#cde2fb", "#9ec5f4", "#5598e7", "#256abf", "#0d366b"]
    .map((hex, i) => { const t = color("--seq-" + (i + 1)); return t.charAt(0) === "#" ? t : hex; });
  function choropleth(cont, cfg) {
    const el = typeof cont === "string" ? document.getElementById(cont) : cont;
    const geo = window.PW_DATA && window.PW_DATA.geo_comunas;
    if (typeof L === "undefined" || !geo) {
      el.innerHTML = '<p class="nota">Mapa comunal no disponible (falta Leaflet o la cartografía).</p>';
      return null;
    }
    el.innerHTML = "";
    el.classList.add("pw-mapa");
    el.style.height = (cfg.alto || 520) + "px";
    const m = L.map(el, { zoomSnap: 0.5 }).setView([-38, -72], 4.5);
    acotarAChile(m);
    ruedaSegura(m, el);
    const raiz = document.documentElement;
    const oscuro = raiz.dataset.theme === "dark" ||
      (raiz.dataset.theme !== "light" && window.matchMedia &&
       window.matchMedia("(prefers-color-scheme: dark)").matches);
    const bases = basesMapa(oscuro);
    baseInicial(bases, oscuro).addTo(m);
    m.on("baselayerchange", e => { baseElegida = e.name; });
    L.control.scale({ imperial: false, position: "bottomleft" }).addTo(m);
    L.control.layers(bases, null, { collapsed: true }).addTo(m);

    // cortes por quintiles sobre los valores presentes
    const vals = Object.values(cfg.valores).filter(v => v != null && !Number.isNaN(v)).sort((a, b) => a - b);
    const q = p => vals[Math.min(vals.length - 1, Math.floor(p * vals.length))];
    const cortes = [q(0.2), q(0.4), q(0.6), q(0.8)];
    const colorDe = v => {
      if (v == null) return oscuro ? "#2c2c2a" : "#e8e7e2";
      let i = 0;
      while (i < 4 && v > cortes[i]) i++;
      return SEQ[i];
    };
    const fmt = cfg.fmt || (v => v == null ? "sin dato" : nf1.format(v));
    const bordeBase = oscuro ? "#0d0d0d" : "#ffffff";
    // [A11Y COMUNAS] las comunas son <path> SVG pero Leaflet no las hace focusables por teclado.
    //   Juntamos las que tienen dato para una lista accesible (ver el bloque [A11Y LISTA] al final).
    const a11yComunas = [];   // {nombre, valor, capa}
    let selComuna = null;     // comuna resaltada por teclado (para restaurar su borde al elegir otra)
    const capaGeo = L.geoJSON(geo, {
      style: f => ({
        fillColor: colorDe(cfg.valores[f.properties.cut]),
        fillOpacity: 0.78,
        color: bordeBase,
        weight: 0.6,
      }),
      onEachFeature: (f, capa) => {
        const v = cfg.valores[f.properties.cut];
        capa.bindTooltip(`${f.properties.comuna}: ${fmt(v)}`, { sticky: true });
        // [HOVER] resaltar la comuna bajo el mouse
        capa.on("mouseover", () => { capa.setStyle({ weight: 2, color: color("--ink-1") }); capa.bringToFront(); });
        capa.on("mouseout", () => { if (capa !== selComuna) capa.setStyle({ weight: 0.6, color: bordeBase }); });
        // comuna con dato: elegible para la lista accesible por teclado
        if (v != null && !Number.isNaN(v)) a11yComunas.push({ nombre: f.properties.comuna, valor: fmt(v), capa });
      },
    }).addTo(m);

    // [CONTROLES] misma barra que los mapas de puntos (encuadra a las comunas con dato)
    controlesMapa(m, el, { centro: [-38, -72], zoom: 4.5, bounds: capaGeo.getBounds() });

    // leyenda de la escala
    const ley = document.createElement("div");
    ley.className = "leyenda";
    const rangos = [
      ["hasta " + fmt(cortes[0]), SEQ[0]],
      [fmt(cortes[0]) + " - " + fmt(cortes[1]), SEQ[1]],
      [fmt(cortes[1]) + " - " + fmt(cortes[2]), SEQ[2]],
      [fmt(cortes[2]) + " - " + fmt(cortes[3]), SEQ[3]],
      ["sobre " + fmt(cortes[3]), SEQ[4]],
    ];
    rangos.forEach(([etq, c]) => {
      const sp = document.createElement("span");
      sp.style.setProperty("--c", c);
      sp.textContent = etq;
      ley.appendChild(sp);
    });
    el.insertAdjacentElement("afterend", ley);
    notaPrecisionMapa(ley);
    // [FOCO] auto-zoom al territorio filtrado (region/comuna): cfg.foco = lista de cuts de comuna.
    // animate:false: el fit corre sincronicamente al crear el mapa (antes de asentar el layout);
    // con animacion la vista a veces se descarta por una carrera con el setView inicial.
    // cfg.focoPad (default 0.15) da un zoom mas ajustado; cfg.focoMaxZoom evita sobre-zoom en comunas chicas.
    if (cfg.foco && cfg.foco.length) {
      const b = boundsComunas(cfg.foco);
      if (b) m.fitBounds(b.pad(cfg.focoPad != null ? cfg.focoPad : 0.15),
                         { animate: false, maxZoom: cfg.focoMaxZoom || 12 });
    }
    // [RESALTAR] borde rojo sobre la(s) comuna(s) seleccionada(s). cfg.resaltar = cut o [cut].
    if (cfg.resaltar) {
      const cuts = Array.isArray(cfg.resaltar) ? cfg.resaltar : [cfg.resaltar];
      const feats = geo.features.filter(f => cuts.indexOf(f.properties.cut) >= 0);
      if (feats.length) L.geoJSON({ type: "FeatureCollection", features: feats },
        { style: { color: "#e11d48", weight: 3, opacity: 1, fill: false } }).addTo(m).bringToFront();
    }

    // [A11Y LISTA] alternativa accesible por teclado/lector de las comunas (los <path> SVG no reciben foco).
    //   Mismo patron sr-only/<details> que PW.mapa (reusa la clase .pw-mapa-lista-a11y). Cada boton hace
    //   zoom + resalta la comuna y abre su valor; el nombre+valor va en la etiqueta (lo anuncia el lector).
    //   Ordenada alfabeticamente para localizar una comuna. Se reconstruye en cada render (vive en `el`).
    if (a11yComunas.length) {
      a11yComunas.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
      const det = L.DomUtil.create("details", "pw-mapa-lista-a11y", el);
      L.DomEvent.disableClickPropagation(det);
      L.DomEvent.disableScrollPropagation(det);
      L.DomUtil.create("summary", "", det).textContent =
        "Lista de " + a11yComunas.length + (a11yComunas.length === 1 ? " comuna con dato" : " comunas con dato");
      const ul = L.DomUtil.create("ul", "", det);
      a11yComunas.forEach(c => {
        const b = L.DomUtil.create("button", "", L.DomUtil.create("li", "", ul));
        b.type = "button";
        b.textContent = c.nombre + ": " + c.valor;
        L.DomEvent.on(b, "click", ev => {
          L.DomEvent.stop(ev);
          if (selComuna && selComuna !== c.capa) selComuna.setStyle({ weight: 0.6, color: bordeBase });
          selComuna = c.capa;
          try { m.fitBounds(c.capa.getBounds(), { maxZoom: 11 }); } catch (e) {}
          c.capa.setStyle({ weight: 3, color: color("--ink-1") });
          c.capa.bringToFront();
          c.capa.openTooltip();
        });
      });
    }
    return m;
  }

  // leyenda simple de colores bajo el mapa
  function leyendaMapa(cont, items) {
    const el = typeof cont === "string" ? document.getElementById(cont) : cont;
    el.className = "leyenda";
    el.innerHTML = "";
    items.forEach(([etq, c]) => {
      const sp = document.createElement("span");
      sp.style.setProperty("--c", c);
      sp.textContent = etq;
      el.appendChild(sp);
    });
  }

  // [TERRITORIO] recorte EXACTO de una linea al territorio por CUT. La linea debe traer en sus
  //   props una lista `cuts` (comunas que atraviesa, homologacion oficial multi-comuna, p.ej. la que
  //   pone modulo_geo_lineas en geo_lineas.js). filtro = {cut?: "01101", rcut?: "01"} (cut resuelto
  //   por el consumidor). Sin cuts en la feature => no pertenece a un territorio (excepto "todas").
  function lineaEnTerritorio(feature, filtro) {
    if (!filtro || (!filtro.cut && !filtro.rcut)) return true;
    const cuts = feature && feature.properties && feature.properties.cuts;
    if (!cuts) return false;
    if (filtro.cut) return cuts.indexOf(filtro.cut) >= 0;
    return cuts.some(c => String(c).slice(0, 2) === filtro.rcut);
  }

  // [MAPA] colapsa un arreglo de segmentos [[[lon,lat],...],...] en UN Feature MultiLineString
  //   (1 tooltip, mucho mas liviano de pintar que N features). Para redes densas via cfg.lineas.
  function multiLinea(segs, props) {
    return { type: "FeatureCollection", features: [{ type: "Feature", properties: props || {},
      geometry: { type: "MultiLineString", coordinates: segs || [] } }] };
  }

  // [MAPA] capa por comuna/region con CARGA DIFERIDA (bajo demanda). Encapsula cache + fetch + scope +
  //   combinar + muestreo. cfg: {dir, indice, campo:'pts'|'segs', contarKey, region:bool, cap, alRefrescar}
  //   - indice: { cut: {rcut, [contarKey]:n, ...} } (liviano, cargado upfront).
  //   - archivos: data/<dir>/<cut>.json = { n, [campo]:[...] }.
  //   - filtro: {cut?, rcut?} (cut resuelto por el consumidor; region solo si cfg.region).
  //   Devuelve { scope(filtro), sincronizar(filtro)->Promise, datos(filtro)->[...] , total(filtro) }.
  // [MAPA] formato compacto "pl1" de tramos y postes (compactar_capas_red.py, 2026-10-16): cada
  //   polilinea viene como "encoded polyline" (factor 1e5, lat primero). Se expande a lo mismo que
  //   traia el formato viejo: tramos como pares [[lon,lat],[lon,lat]] y postes como [[lon,lat],...].
  //   Un archivo sin fmt (formato viejo, o una cache del navegador) pasa sin tocar.
  function _decPl(s) {
    const pts = []; let i = 0, lat = 0, lon = 0;
    while (i < s.length) {
      for (let k = 0; k < 2; k++) {
        let res = 0, sh = 0, b;
        do { b = s.charCodeAt(i++) - 63; res |= (b & 0x1f) << sh; sh += 5; } while (b >= 0x20);
        const v = (res & 1) ? ~(res >> 1) : (res >> 1);
        if (k === 0) lat += v; else lon += v;
      }
      pts.push([lon / 1e5, lat / 1e5]);
    }
    return pts;
  }
  function _expandirPl1(d) {
    if (!d || d.fmt !== "pl1") return d;
    if (Array.isArray(d.l)) {
      const segs = [];
      for (const s of d.l) { const p = _decPl(s); for (let j = 1; j < p.length; j++) segs.push([p[j - 1], p[j]]); }
      d.segs = segs; delete d.l;
    }
    if (typeof d.p === "string") { d.pts = _decPl(d.p); delete d.p; }
    return d;
  }

  function capaComunaOnDemand(cfg) {
    const cache = {}, cargando = {};
    function scope(filtro) {
      filtro = filtro || {};
      if (filtro.cut) return cfg.indice[filtro.cut] ? [filtro.cut] : [];
      if (filtro.rcut && cfg.region) return Object.keys(cfg.indice).filter(c => cfg.indice[c].rcut === filtro.rcut);
      return [];
    }
    async function sincronizar(filtro) {
      const faltan = scope(filtro).filter(c => !(c in cache) && !cargando[c]);
      if (!faltan.length) return;
      await Promise.all(faltan.map(async c => {
        cargando[c] = true;
        try { cache[c] = _expandirPl1(await fetch("data/" + cfg.dir + "/" + c + ".json").then(r => r.json())); }
        catch (e) { cache[c] = null; }
        cargando[c] = false;
      }));
      if (cfg.alRefrescar) cfg.alRefrescar();
    }
    function datos(filtro) {
      const cuts = scope(filtro);
      if (!cuts.length) return null;
      let arr = [];
      for (const c of cuts) { const d = cache[c]; if (d && d[cfg.campo]) arr = arr.concat(d[cfg.campo]); }
      if (!arr.length) return null;
      if (cfg.cap && arr.length > cfg.cap) {
        const step = arr.length / cfg.cap, s = [];
        for (let i = 0; i < cfg.cap; i++) s.push(arr[Math.floor(i * step)]);
        arr = s;
      }
      return arr;
    }
    function total(filtro) {
      return scope(filtro).reduce((s, c) => {
        const d = cache[c];
        return s + (d ? d.n : (cfg.indice[c] ? (cfg.indice[c][cfg.contarKey] || 0) : 0));
      }, 0);
    }
    return { scope, sincronizar, datos, total };
  }

  // [MAPA] Los data\*.js se sirven SIN ?v=: una cache vieja puede carecer de un campo de ESQUEMA nuevo
  //   del que depende el front (p.ej. geo_lineas gano `cuts`; postes_index gano `mt`/`bt`). Detecta la
  //   ausencia con el predicado `tiene(dataset)`, recarga el .js fresco UNA vez (query anticache =>
  //   re-asigna window.PW_DATA[clave]) y llama a `onload(dataset)`. Idempotente por clave (no reintenta
  //   en bucle). Devuelve true si disparo la recarga. Homologa el `asegurarCuts()` inline de mapas.html.
  const _recargadosSchema = {};
  function recargarSiFaltaCampo(clave, tiene, onload) {
    const d = window.PW_DATA && window.PW_DATA[clave];
    if (d && tiene && tiene(d)) return false;    // ya trae el campo: nada que hacer
    if (_recargadosSchema[clave]) return false;  // ya se intento (evita bucle)
    _recargadosSchema[clave] = true;
    const s = document.createElement("script");
    s.src = "data/" + clave + ".js?recarga=1";
    s.onload = () => { if (onload) onload(window.PW_DATA && window.PW_DATA[clave]); };
    document.head.appendChild(s);
    return true;
  }

  // [MAPA] banda de tension de una linea de transmision: "a" (>=200 kV) / "m" (66-154 kV) / "b" (<66 kV).
  function bandaTension(kv) { kv = +kv || 0; return kv >= 200 ? "a" : (kv >= 66 ? "m" : "b"); }

  // [MAPA] estilo Leaflet homologado de una linea de transmision segun banda de tension + `fuente`:
  //   IDE (fuente sin prefijo "kmz") naranjo --s2 solido; nuevas KMZ 2019 (fuente que empieza con "kmz")
  //   verde --s6 punteado. weight/opacity escalan con la banda. Un solo lugar para todos los mapas de red.
  function estiloTransmision(props) {
    const kv = +((props && props.kv) || 0);
    const nueva = String((props && props.fuente) || "").indexOf("kmz") === 0;
    return nueva
      ? { color: color("--s6"), weight: kv >= 200 ? 2.6 : (kv >= 66 ? 2.0 : 1.6), opacity: 0.95, dashArray: "5 4" }
      : { color: color("--s2"), weight: kv >= 200 ? 2.4 : (kv >= 66 ? 1.6 : 1.1), opacity: kv >= 200 ? 0.85 : 0.6 };
  }

  // [MAPA] leyenda homologada de lineas de transmision, CONSISTENTE con estiloTransmision(): dibuja
  //   swatches de LINEA (no el punto cuadrado de leyendaMapa) para las 3 bandas de tension (grosor
  //   creciente, IDE naranjo solido) y, opcional, la fuente "nueva" (KMZ 2019, verde punteado). Los
  //   colores/grosor/trazo salen de estiloTransmision(), asi la leyenda calza SIEMPRE con el mapa; es
  //   la fuente unica de la leyenda para cualquier mapa de transmision (mapas.html, red-electrica) en
  //   vez de texto a mano. Layout inline (mismo look que .leyenda, sin el ::before cuadrado). cont =
  //   id|elemento; opts = { nuevas?: bool (incluir la entrada KMZ 2019) }. Devuelve el elemento.
  function leyendaTransmision(cont, opts) {
    opts = opts || {};
    const el = typeof cont === "string" ? document.getElementById(cont) : cont;
    if (!el) return null;
    el.className = "pw-leyenda-lineas";
    el.style.display = "flex";
    el.style.gap = "16px";
    el.style.flexWrap = "wrap";
    el.style.margin = "6px 0 2px";
    el.style.fontSize = "12.5px";
    el.style.color = "var(--ink-2)";
    el.innerHTML = "";
    const filas = [
      [estiloTransmision({ kv: 500, fuente: "ide" }), "≥200 kV"],
      [estiloTransmision({ kv: 154, fuente: "ide" }), "66–154 kV"],
      [estiloTransmision({ kv: 33,  fuente: "ide" }), "<66 kV"],
    ];
    if (opts.nuevas) filas.push([estiloTransmision({ kv: 220, fuente: "kmz2019_nueva" }), "Nueva (KMZ 2019)"]);
    filas.forEach(([est, etq]) => {
      const item = document.createElement("span");
      item.style.whiteSpace = "nowrap";
      const sw = document.createElement("i");
      sw.style.display = "inline-block";
      sw.style.width = "24px";
      sw.style.verticalAlign = "middle";
      sw.style.marginRight = "7px";
      sw.style.borderTopStyle = est.dashArray ? "dashed" : "solid";
      // el swatch escala ~1.3x el weight del mapa (piso 1.5px) para que el gradiente por banda
      // se lea en la leyenda; color y trazo (solido/punteado) quedan EXACTOS al mapa.
      sw.style.borderTopWidth = Math.max(1.5, est.weight * 1.3).toFixed(1) + "px";
      sw.style.borderTopColor = est.color;
      if (est.opacity != null) sw.style.opacity = String(est.opacity);
      item.appendChild(sw);
      item.appendChild(document.createTextNode(etq));
      el.appendChild(item);
    });
    return el;
  }

  // [SERIE COMPLETA] Rellena los periodos ausentes de una serie temporal con un elemento que
  // SOLO trae la clave del periodo, para que el grafico los dibuje como "sin dato" en vez de
  // borrarlos del eje. Sin esto la serie se comprime y los periodos vecinos quedan pegados:
  // es el bug que teniamos en cortes (abril-2019 dibujado al lado de julio-2019, con cinco
  // meses ausentes en el medio) y que se repetia en normativa, seguros, buses, infraestructura
  // y bess. No inventa valores -- declara la ausencia, que es lo contrario.
  // paso: "anio" | "mes" (YYYY-MM) | "dia" (YYYY-MM-DD).
  // `vacio` es OBLIGATORIO pensarlo, y hay TRES casos distintos:
  //   - MEDICION (una lectura diaria): el periodo ausente es "sin dato". Se omite `vacio` y el
  //     grafico pinta la banda ambar.
  //   - CONTEO o SUMA (normas por anio, buses importados por mes): la ausencia significa CERO,
  //     no "no medimos". Se pasa {n: 0} / {unidades: 0} y la barra va en cero.
  //   - ACUMULADO (un stock que solo crece): el valor del mes ausente SI se conoce, es el del
  //     mes anterior, porque no hubo altas. Se pasa "arrastrar". Marcarlo como hueco seria
  //     declarar ignorancia sobre un mes que el registro cubre.
  // Elegir mal es tan falso como inventar el dato, en la direccion contraria.
  function completarSerie(items, clave, paso, vacio) {
    // una sola fila con la clave nula bastaba para devolver [] y dejar el grafico en blanco,
    // sin error: String(null) ordena ultimo y +"null" es NaN, asi que el bucle no iteraba.
    const arr = (items || []).filter(x => x && x[clave] != null && String(x[clave]) !== "").slice().sort((a, b) =>
      String(a[clave]) < String(b[clave]) ? -1 : (String(a[clave]) > String(b[clave]) ? 1 : 0));
    if (arr.length < 2) return arr;
    const idx = {};
    arr.forEach(x => { idx[String(x[clave])] = x; });
    const prim = String(arr[0][clave]), ult = String(arr[arr.length - 1][clave]);
    // arma el elemento de un periodo ausente segun el modo elegido
    const _hueco = (valorClave, hasta) => {
      if (vacio === "arrastrar") {
        const prev = hasta.length ? hasta[hasta.length - 1] : null;
        return prev ? Object.assign({}, prev, { [clave]: valorClave }) : { [clave]: valorClave };
      }
      return Object.assign({ [clave]: valorClave }, vacio || {});
    };
    const salida = [];
    let guarda = 0;                        // corta cualquier recorrido que se descontrole
    const numerico = typeof arr[0][clave] === "number";
    if (paso === "anio") {
      for (let a = +prim; a <= +ult && guarda++ < 5000; a++) {
        const k = String(a);
        salida.push(idx[k] || _hueco(numerico ? a : k, salida));
      }
    } else if (paso === "mes") {
      let a = +prim.slice(0, 4), m = +prim.slice(5, 7);
      const af = +ult.slice(0, 4), mf = +ult.slice(5, 7);
      while ((a < af || (a === af && m <= mf)) && guarda++ < 5000) {
        const k = a + "-" + String(m).padStart(2, "0");
        salida.push(idx[k] || _hueco(k, salida));
        m++;
        if (m > 12) { m = 1; a++; }
      }
    } else if (paso === "dia") {
      const d = new Date(prim + "T00:00:00Z"), fin = new Date(ult + "T00:00:00Z");
      if (isNaN(d) || isNaN(fin)) return arr;
      while (d <= fin && guarda++ < 20000) {
        const k = d.toISOString().slice(0, 10);
        salida.push(idx[k] || _hueco(k, salida));
        d.setUTCDate(d.getUTCDate() + 1);
      }
    } else {
      return arr;
    }
    return salida;
  }

  // ---------- aviso de datos nuevos (pestana que quedo abierta)
  // Los datos se republican cada 2 h y la pagina no se entera: el 2026-09-22 la portada mostraba
  // cifras de 13 h antes en una pestana nunca recargada. Al volver a la pestana tras >= 10 min se
  // lee `data/resumen.js` (mismo origen, pocos KB) y se compara su `generado` con el momento de
  // esta carga. Avisa, no recarga: quien dejo la pestana abierta puede tener filtros puestos.
  const CARGADA_EN = Date.now();
  let ultimaRevision = 0;
  let avisoPuesto = false;

  function mostrarAvisoDatos(generado) {
    if (avisoPuesto) return;
    avisoPuesto = true;
    const caja = document.createElement("div");
    caja.className = "pw-aviso-datos";
    caja.setAttribute("role", "status");
    const txt = document.createElement("span");
    txt.textContent = "Hay datos más nuevos (" + generado + ").";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Actualizar";
    btn.addEventListener("click", () => location.reload());
    const cerrar = document.createElement("button");
    cerrar.type = "button";
    cerrar.className = "cerrar";
    cerrar.setAttribute("aria-label", "Cerrar aviso");
    cerrar.textContent = "\u00d7";
    cerrar.addEventListener("click", () => caja.remove());
    caja.append(txt, btn, cerrar);
    document.body.appendChild(caja);
  }

  async function revisarDatosNuevos() {
    if (document.visibilityState !== "visible" || avisoPuesto) return;
    const ahora = Date.now();
    if (ahora - CARGADA_EN < 6e5 || ahora - ultimaRevision < 6e5) return;   // 10 min
    ultimaRevision = ahora;
    try {
      const r = await fetch("data/resumen.js?v=" + Math.floor(ahora / 6e5), { cache: "no-store" });
      if (!r.ok) return;
      const m = /"generado"\s*:\s*"([^"]+)"/.exec(await r.text());
      if (!m) return;
      // "YYYY-MM-DD HH:MM" es hora local; Date lo parsea con la T intermedia
      const t = new Date(m[1].replace(" ", "T")).getTime();
      if (t && t > CARGADA_EN + 6e4) mostrarAvisoDatos(m[1]);
    } catch (e) { /* sin red o CSP: la pagina sigue igual, sin aviso */ }
  }

  document.addEventListener("visibilitychange", revisarDatosNuevos);
  window.addEventListener("focus", revisarDatosNuevos);

  window.PW = { montarNav, avisoCookies, fmt, clp, horaChile, pct, esc, lineas, barras, columnas, tabla, color, mapa, choropleth, boundsComunas, leyendaMapa, waze, enChile, filtrosTerritorio, icono, popupEstacion, estadoProyecto, lineaEnTerritorio, multiLinea, capaComunaOnDemand, recargarSiFaltaCampo, bandaTension, estiloTransmision, leyendaTransmision, renderColaboradores, acotarAChile, fitTerritorio, cargarGeoComunas, completarSerie, anchoTexto, ruedaSegura, pestanas, cargarDatos };
})();
// [CONTRASTE AUTOMATICO] (25-dic-2026). Los colores de fondo que llegan del DATO (celdas de calor, chips) se
// calculan en la pagina y nadie los puede revisar de antemano: un fondo naranja con texto blanco da 2,9:1.
// Este pase corrige SOLO lo que falla: en cada elemento con `style="background..."` y sin color de texto propio,
// si el texto no llega a 4,5:1 (3:1 si es grande) sobre el fondo efectivo, lo pasa a negro o blanco, el que mas
// contraste de. No toca lo que ya cumple, ni lo que trae su color inline, ni los mapas. Se repite al cambiar de
// tema y cuando la pagina agrega contenido. Lo vigila auditar_contraste.py.
(function () {
  var cv = document.createElement("canvas"); cv.width = cv.height = 1;
  var cx = cv.getContext("2d", { willReadFrequently: true });
  var cache = {};
  function rgba(css) {
    if (cache[css]) return cache[css];
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = css; cx.fillRect(0, 0, 1, 1);
    var d = cx.getImageData(0, 0, 1, 1).data, a = d[3];
    var r = a > 0 && a < 255 ? [Math.min(255, Math.round(d[0] * 255 / a)), Math.min(255, Math.round(d[1] * 255 / a)), Math.min(255, Math.round(d[2] * 255 / a)), a / 255] : [d[0], d[1], d[2], a / 255];
    return (cache[css] = r);
  }
  function sobre(f, b) {
    var a = f[3] + b[3] * (1 - f[3]); if (a === 0) return [0, 0, 0, 0];
    return [0, 1, 2].map(function (i) { return (f[i] * f[3] + b[i] * b[3] * (1 - f[3])) / a; }).concat([a]);
  }
  function lum(c) {
    var v = c.slice(0, 3).map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function razon(a, b) { var l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }
  function fondoEfectivo(el) {
    var oscuro = matchMedia("(prefers-color-scheme: dark)").matches;
    var fondos = [];
    for (var e = el; e && e.nodeType === 1; e = e.parentElement) {
      var b = rgba(getComputedStyle(e).backgroundColor); if (b[3] > 0) fondos.push(b);
    }
    var f = oscuro ? [0, 0, 0, 1] : [255, 255, 255, 1];
    for (var i = fondos.length - 1; i >= 0; i--) f = sobre(fondos[i], f);
    return f;
  }
  var NEGRO = [0, 0, 0, 1], BLANCO = [255, 255, 255, 1];
  function pase() {
    var els = document.querySelectorAll('[style*="background"]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.hasAttribute("data-ac")) { el.setAttribute("style", el.getAttribute("data-ac-st") || ""); el.removeAttribute("data-ac"); el.removeAttribute("data-ac-st"); }
      var st = el.getAttribute("style") || "";
      if (/(^|;)\s*color\s*:/.test(st) || !(el.textContent || "").trim() || el.closest(".leaflet-container")) continue;
      var cs = getComputedStyle(el);
      if (cs.backgroundImage && cs.backgroundImage !== "none") continue;
      var fondo = fondoEfectivo(el), fg = rgba(cs.color);
      fg = sobre(fg, fondo);
      var fs = parseFloat(cs.fontSize), peso = parseInt(cs.fontWeight, 10) || 400;
      var umbral = (fs >= 24 || (fs >= 18.66 && peso >= 700)) ? 3 : 4.5;
      if (razon(fg, fondo) >= umbral) continue;
      var rn = razon(NEGRO, fondo), rb = razon(BLANCO, fondo), usaNegro = rn >= rb;
      var mejor = usaNegro ? rn : rb;
      el.setAttribute("data-ac-st", st); el.setAttribute("data-ac", "1");
      if (mejor < umbral + 0.05) {
        // Fondo de luminosidad media: ni negro ni blanco llegan. Se aclara u oscurece el fondo lo minimo necesario.
        var base = fondo, pol = usaNegro ? BLANCO : NEGRO, nuevo = base;
        for (var k = 1; k <= 20; k++) { nuevo = sobre([pol[0], pol[1], pol[2], k * 0.02], base); if (razon(usaNegro ? NEGRO : BLANCO, nuevo) >= umbral + 0.05) break; }
        el.style.backgroundColor = "rgb(" + Math.round(nuevo[0]) + "," + Math.round(nuevo[1]) + "," + Math.round(nuevo[2]) + ")";
      }
      el.style.color = usaNegro ? "#000000" : "#ffffff";
    }
  }
  var t = null;
  function pronto() { clearTimeout(t); t = setTimeout(pase, 120); }
  function arrancar() {
    pase();
    new MutationObserver(function (m) {
      for (var i = 0; i < m.length; i++) { if (m[i].type === "childList" || m[i].target === document.documentElement) { pronto(); return; } }
    }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-theme"] });
    var mq = matchMedia("(prefers-color-scheme: dark)");
    if (mq.addEventListener) mq.addEventListener("change", pronto);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar); else arrancar();
  window.addEventListener("load", pronto);
})();
// [ASISTENTE DE DATOS] (#71, publicado con la palabra del usuario el 2026-10-25). Carga solo el cargador
// chico del boton (assets/agente-boton.js); el asistente completo (agente.js) se baja al tocarlo. Sin
// ia_catalogo.json publicado el boton no aparece. No se abre solo, no tapa el aviso de cookies y no envia
// nada fuera del sitio. data-opiniones NO se pone: el usuario aun no elige donde se guardan las opiniones.
window.addEventListener('load', function () {
  var cj = document.querySelector('script[src*="comun.js"]');
  var ver = (cj && (cj.src.match(/[?&]v=([^&]+)/) || [])[1]) || '';
  var s = document.createElement('script');
  s.src = 'assets/agente-boton.js' + (ver ? '?v=' + ver : '');
  s.async = true;
  s.setAttribute('data-ef-asistente-boton', '');
  s.setAttribute('data-apertura', 'nunca');
  s.setAttribute('data-no-tapar', '#pw-cookies');
  document.head.appendChild(s);
});
