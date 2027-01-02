// Entradas del Blog (blog.html). Se escriben A MANO: cada una la entrega o la aprueba el usuario.
// Al publicar, este archivo va en web/assets/blog-entradas.js.
// Una entrada:
//   { fecha: "AAAA-MM-DD", tipo: "noticia" | "actividad", titulo: "...",
//     texto: ["parrafo 1", "parrafo 2"],          // texto plano, con tildes
//     lugar: "...",                               // opcional, para actividades
//     enlace: { url: "pagina.html" | "https://...", texto: "..." } }   // opcional
// El orden no importa: la pagina ordena por fecha, de la mas nueva a la mas antigua.
// No nombrar personas naturales.
window.PW_BLOG = [
  { fecha: "2026-12-08", tipo: "noticia", id: "ventas-enchufables", titulo: "Ventas de enchufables: 1.665 unidades en octubre de 2026",
    texto: [
      "En octubre de 2026 se vendieron 1.665 vehículos enchufables livianos y medianos en Chile, un 22 % menos que en septiembre. Su participación en el segmento fue de 6,2 %.",
      "Entre enero y octubre de 2026 se vendieron 16.502 enchufables, un 141,9 % más que en el mismo período de 2025 (6.821 unidades). Fuente: ANAC, según el módulo de Ventas del Observatorio.",
      "Un solo mes no marca una tendencia. Desde el Observatorio se considera prematuro hablar de un cambio a partir de octubre. La serie mensual completa, con el filtro por tecnología, está en ventas.html."
    ],
    enlace: { url: "ventas.html", texto: "Ver ventas de vehículos eléctricos" },
    imagen: { archivo: "entrada-01-ventas-enchufables.jpg", alt: "Auto eléctrico blanco cargando en un cargador azul, con montañas nevadas y una carretera al atardecer", pie: "Ilustración generada para el Observatorio." } },
  { fecha: "2026-12-08", tipo: "noticia", id: "almacenamiento-catastro", titulo: "El catastro de almacenamiento reúne 454 proyectos y 59 están en operación",
    texto: [
      "El módulo de Almacenamiento del Observatorio, actualizado el 8 de diciembre con el catastro de ACERA, reúne 454 proyectos y 185.454 MWh entre iniciativas aprobadas, en calificación, en construcción, en pruebas y en operación. Al filtrar solo los proyectos operativos, el recuento baja a 59 y 14.443 MWh, incluida la batería de Chaca. Desde el Observatorio, la cifra operativa es la referencia para saber cuánta capacidad ya está en servicio al corte, mientras que el total permite dimensionar la cartera y seguir cuánto de ella pasa a operación en futuras actualizaciones.",
      "El 2 de diciembre, pv magazine Latinoamérica informó que siete proyectos solares con almacenamiento obtuvieron aprobación ambiental en octubre. La noticia muestra cómo puede avanzar la cartera en una etapa previa a la construcción y a la entrada efectiva en operación.",
      "La cifra operativa es la que sirve para saber qué funciona hoy. La página bess-cortes.html la desglosa por estado y por región."
    ],
    enlace: { url: "bess-cortes.html", texto: "Ver almacenamiento BESS y cortes" },
    imagen: { archivo: "entrada-02-almacenamiento-catastro.jpg", alt: "Hileras de contenedores azules de baterías junto a un campo solar, con el sol poniéndose tras las montañas", pie: "Ilustración generada para el Observatorio." } },
  { fecha: "2026-12-08", tipo: "noticia", id: "registro-sec", titulo: "El registro SEC contabiliza 8.207 cargadores y 12.072 conectores",
    texto: [
      "A octubre de 2026, el registro oficial de la Superintendencia de Electricidad y Combustibles, consultado por el Observatorio a través del reporte EcoCarga, contabilizaba 4.876 instalaciones, 8.207 cargadores y 12.072 conectores, con 323,3 MW de potencia instalada declarada. Un cargador puede tener más de un conector, por lo que cada cifra responde a una pregunta distinta sobre la infraestructura. Desde el Observatorio, el registro oficial de carga sirve para dimensionar lo declarado por los operadores, mientras que la planificación de una recarga requiere consultar el estado operativo, la compatibilidad y la disponibilidad del punto en ese momento.",
      "El 3 de diciembre, InfoByData identificó 1.670 puntos de carga de acceso público en 690 ubicaciones al revisar el mapa de la SEC. El mapa cuenta puntos conectados a la plataforma, por lo que no es el mismo universo que el registro anual de la SEC.",
      "El 10 de noviembre, Diario Financiero informó que Copelec y Enel inauguraron en Chillán Viejo una estación para transporte pesado con diez puntos de carga, con hasta 600 kW de potencia en una sola unidad. El caso ilustra el valor de mirar la potencia junto con el número de puntos."
    ],
    enlace: { url: "carga-registro-mapa.html#capacidad", texto: "Ver el registro oficial de carga" },
    imagen: { archivo: "entrada-03-registro-sec.jpg", alt: "Cargador de pared blanco con dos cables en el muro de una plaza con árboles, bancas y una fuente", pie: "Ilustración generada para el Observatorio." } },
  { fecha: "2026-12-08", tipo: "noticia", id: "ccs2-conectores", titulo: "CCS2 registra 22,9 vehículos importados por conector público",
    texto: [
      "En los 24 meses hasta octubre de 2026, el Observatorio registró 14.534 vehículos importados con CCS2 frente a 634 conectores públicos instalados, una razón de 22,9 vehículos por conector, frente a 1,7 en CHAdeMO. Para Tipo 2, el cruce contabilizó 15.928 vehículos y 1.468 conectores, con una cobertura general del 63,4 % de los eléctricos a batería e híbridos enchufables importados. La mayor presión relativa se observa en CCS2 dentro del universo medido, aunque el cruce de flota y conectores combina carga en corriente alterna y continua y deja abierta la pregunta por el uso efectivo en cada ubicación.",
      "El 26 de noviembre, La Tercera informó que entre enero y octubre se incorporaron 239 puntos de carga públicos, un 54,3 % menos que en igual período de 2025 (523). Es una cifra distinta a la del registro del Observatorio. El menor ritmo de expansión vuelve relevante revisar qué estándares cubren las nuevas instalaciones.",
      "El 28 de octubre, Copec Voltex informó la inauguración de dos cargadores de 60 kW con cuatro conectores CCS2 en VIVO Los Trapenses. La ampliación muestra cómo un punto localizado puede sumar capacidad para ese estándar y atender hasta cuatro vehículos en simultáneo."
    ],
    enlace: { url: "conectores-red.html", texto: "Ver flota frente a red de conectores" } },
  { fecha: "2026-12-08", tipo: "noticia", id: "costo-uso-5-anos", titulo: "El costo de uso a cinco años en un eléctrico y uno a combustión",
    texto: [
      "Con los supuestos del comparador de costo de uso al 7 de diciembre de 2026, el EV suma $8.462.606 en cinco años y el de combustión, $18.820.578, ambos con el precio de compra excluido. En energía y mantención, la estimación es de $38 por kilómetro para el EV y de $137 para el vehículo a combustión. Desde el Observatorio, la diferencia sirve para dimensionar el gasto de operar los modelos comparados bajo esos supuestos, y conviene recalcularla si cambian el vehículo elegido, el dólar o los precios del combustible y de la recarga.",
      "El 7 de diciembre, InfoByData estimó que viajar de Santiago a La Serena en un EV con carga rápida costaba unos $27.200 en electricidad. El cálculo supone un precio de $440 por kWh y 470 km solo de ida, con un modelo específico. Ilustra cuánto pesa la tarifa de recarga en un trayecto concreto.",
      "El 2 de diciembre, Cooperativa informó que ENAP estimó una baja de $33,5 por litro para las gasolinas de 93 y 97 octanos desde el día siguiente. La variación ilustra por qué conviene actualizar el precio de la bencina al comparar el gasto por kilómetro."
    ],
    enlace: { url: "tco.html", texto: "Comparar costo de uso" },
    imagen: { archivo: "entrada-04-costo-uso-5-anos.jpg", alt: "Dos autos vistos desde atrás en una carretera entre cerros, uno blanco y uno gris", pie: "Ilustración generada para el Observatorio." } },
  { fecha: "2026-12-08", tipo: "noticia", id: "bencina-93", titulo: "La bencina de 93 octanos presentó una brecha de $463 por litro entre estaciones",
    texto: [
      "Al 7 de diciembre de 2026, el Observatorio registró un promedio nacional de $1.560 por litro de bencina de 93 octanos entre las 1.632 estaciones con precio de autoservicio entre $500 y $10.000 actualizado en los últimos 12 meses, según Bencina en Línea, de la Comisión Nacional de Energía. Los extremos de esas estaciones fueron $1.436 y $1.899 por litro, con una diferencia de $463. Desde el Observatorio, la comparación más útil para el gasto mensual se hace entre estaciones de la ruta habitual, usando el precio publicado en bomba como referencia para el gasto de cada carga de combustible.",
      "El 2 de diciembre, Cooperativa informó que ENAP estimó una disminución de $33,5 por litro para la gasolina de 93 octanos desde el día siguiente. La estimación aporta contexto al movimiento general del combustible, mientras que el valor al público se consulta por estación.",
      "El 3 de diciembre, Sur Viajes informó promedios de $1.513 en la Región Metropolitana y $1.664 en Aysén, según la CNE, entre las estaciones que habían actualizado sus precios hasta las 11:40. La comparación regional muestra por qué el promedio nacional puede alejarse del precio disponible en una ruta concreta.",
      "Corrección del 29 de diciembre de 2026: la versión anterior usaba un precio de $935 con fecha de 2021 y 1.790 estaciones, que es el total del catálogo. Esta versión usa solo precios de los últimos 12 meses."
    ],
    enlace: { url: "combustible.html", texto: "Ver precios por estación" },
    imagen: { archivo: "entrada-05-bencina-93.jpg", alt: "Estación de servicio al atardecer, con surtidores bajo una marquesina y montañas al fondo", pie: "Ilustración generada para el Observatorio." } },
  { fecha: "2026-12-08", tipo: "noticia", id: "solar-potencia", titulo: "La solar fotovoltaica lidera la potencia instalada del parque en operación",
    texto: [
      "El parque de generación del Observatorio, elaborado con datos del Coordinador Eléctrico Nacional y ACERA, suma 40.901 MW en centrales operativas al 8 de diciembre de 2026, excluidas las baterías, con 13.676 MW solares fotovoltaicos y 12.208 MW térmicos. La solar encabeza el desglose por tecnología y, junto con la eólica, la hidráulica, la geotermia y la biomasa, integra el 70,2 % renovable de la capacidad en operación. Desde el Observatorio, ese liderazgo se mide en potencia instalada, mientras que el aporte efectivo depende de la energía generada en cada hora y del almacenamiento disponible para entregar después del atardecer parte de la producción solar diurna.",
      "El 2 de diciembre, pv magazine Latinoamérica informó que la CNE registró 13.122 MW fotovoltaicos en operación comercial al cierre de octubre. Es otro corte y otro criterio que el parque del Observatorio, por lo que las dos cifras no se suman ni se comparan directamente.",
      "La potencia dice cuánto puede entregar una central en un momento. La energía dice cuánto entrega en un período. Por eso la solar se lee junto con el almacenamiento."
    ],
    enlace: { url: "generacion.html", texto: "Ver parque de generación" },
    imagen: { archivo: "entrada-06-solar.jpg", alt: "Campo de paneles solares fotovoltaicos en un paisaje desértico, con cerros al fondo", pie: "Ilustración generada para el Observatorio." } },
  { fecha: "2026-12-08", tipo: "noticia", id: "almacenamiento-operacion", titulo: "Almacenamiento en operación, qué cuentan los 41 sistemas y los 59 proyectos",
    texto: [
      "Al 8 de diciembre, el parque de generación del Observatorio contabiliza 14.442 MWh en 41 sistemas operativos, de los cuales 29 son dedicados y 12 están instalados junto a plantas solares. El catastro BESS registra 59 proyectos en operación y 14.443 MWh, con una diferencia de 1 MWh. Desde el Observatorio, ambas cifras son válidas dentro de su metodología: los 41 corresponden a sistemas y los 59, a proyectos, por lo que cualquier comparación debe identificar la unidad de recuento y expresar por separado la capacidad de almacenamiento.",
      "El 23 de noviembre, el Coordinador Eléctrico Nacional comunicó la publicación de los informes de parámetros operacionales del sistema BESS Chaca, proyecto NUP 4359. El documento identifica el sistema y su número de proyecto, un ejemplo de las referencias que se usan para seguir una misma instalación.",
      "El 7 de diciembre, REDIMIN informó que las baterías cubrieron cerca de una quinta parte de la demanda eléctrica de las 20:00 horas entre septiembre y noviembre, según el Coordinador Eléctrico Nacional. Ese indicador describe el aporte en una hora concreta y complementa los recuentos de sistemas, proyectos y capacidad almacenada."
    ],
    enlace: { url: "generacion.html", texto: "Ver parque de generación" },
    imagen: { archivo: "entrada-07-almacenamiento-operacion.jpg", alt: "Contenedores blancos de almacenamiento junto a un campo solar, con torres de alta tensión al atardecer", pie: "Ilustración generada para el Observatorio." } },
  { fecha: "2026-12-21", tipo: "noticia", id: "tendencia-meta-2035", titulo: "Tendencia hacia la meta 2035",
    texto: [
      "Chile comprometió que en 2035 el 100 % de las ventas de vehículos livianos nuevos sea cero emisiones. El tracker del Observatorio sigue la participación de los vehículos enchufables en esas ventas, que suma los eléctricos a batería y los híbridos enchufables (PHEV). Los PHEV no son cero emisiones. El acumulado del año a octubre de 2026 llegó a 6,23 %.",
      "Entre diciembre de 2024 y octubre de 2026, la participación subió 4,36 puntos en 22 meses. El ritmo es de 2,4 puntos por año. El cálculo usa meses reales desde la última cifra anual.",
      "La serie y el cálculo se pueden revisar en la página del tracker. Fuente: Observatorio EV, tracker de la meta 2035."
    ],
    enlace: { url: "tracker.html", texto: "Meta 2035: ¿vamos a llegar?" } },
  { fecha: "2026-12-22", tipo: "noticia", id: "buses-electricos-2026", titulo: "Buses eléctricos: 42,5 % de las ventas de enero a octubre de 2026",
    texto: [
      "De enero a octubre de 2026 se vendieron 1.069 buses nuevos en Chile. De ellos, 454 fueron eléctricos: 42,5 %. Fuente: ANAC, Cero y Bajas Emisiones y Mercado Automotor.",
      "En el mismo periodo de 2025, la participación era de 51,0 % (1.701 de 3.335). Bajaron ambas cifras: el total de buses vendidos pasó de 3.335 a 1.069, y los eléctricos, de 1.701 a 454.",
      "La carga de transporte se concentra en una región. La Región Metropolitana tiene 1.180 de los 1.431 cargadores de transporte público que registra la SEC: 82,5 %. La serie por categoría de servicio y por marca está en la página de buses."
    ],
    enlace: { url: "buses.html", texto: "Ver ventas de buses eléctricos" } },
  { fecha: "2026-12-30", tipo: "actividad", id: "video-tco-trayecto", titulo: "Video sobre el costo total de propiedad en un trayecto de San Bernardo a Los Dominicos",
    texto: [
      "El Observatorio publicó un video que compara el costo total de propiedad de un vehículo eléctrico y de uno a combustión en un trayecto de San Bernardo a Los Dominicos. El video indica los supuestos de su cálculo. En la calculadora de costo de uso de la página se pueden comparar otros vehículos y kilometrajes; sus resultados pueden diferir de los del video, porque no usa los mismos supuestos."
    ],
    enlace: { url: "https://lnkd.in/p/dHKM5nr2", texto: "Ver el video en LinkedIn" } },
  { fecha: "2027-01-02", tipo: "noticia", id: "ventas-enchufables-noviembre-2026", titulo: "Ventas de enchufables en noviembre de 2026: 2.220 unidades, el triple que un año antes",
    texto: [
      "¿Cuántos vehículos enchufables se vendieron en noviembre de 2026? Se vendieron 2.220, el triple de las 737 unidades de noviembre de 2025 y 555 más que en octubre, cuando fueron 1.665. De ellos, 1.300 fueron eléctricos a batería y 920, híbridos enchufables. Las cifras vienen de ANAC, del Registro de Aduana y de los representantes de marca.",
      "¿Cómo va el año? De enero a noviembre suman 18.722 unidades, frente a 7.561 en el mismo periodo de 2025. El mes más alto fue abril, con 2.811, y desde marzo ningún mes ha bajado de 1.289.",
      "¿Qué peso tienen en el mercado? Son el 6,4 % de las ventas de vehículos livianos y medianos del año; en todo 2025 fueron el 2,8 %, según el informe de cero y bajas emisiones de ANAC de noviembre de 2026. Entre los vehículos de cero y bajas emisiones, que incluyen a los híbridos que no se enchufan, pasaron de uno de cada cinco en noviembre de 2025 a dos de cada cinco en noviembre de 2026, según el mismo informe.",
      "¿Qué marcas y modelos se vendieron más? En noviembre, Tesla sumó 494 unidades, BYD 478, Changan 240, Geely 163 y Volvo 78. Por modelo, los primeros fueron Tesla Model 3 (263), Tesla Model Y (231), Changan CS55 Plus iDD (164), BYD Yuan Plus EV (164), BYD Song Plus (128) y Geely EX2 (103).",
      "¿Cuánto falta para la meta oficial? La Estrategia Nacional de Electromovilidad 2030, que el Ministerio de Energía presentó en junio de 2026, fija que el 20 % de las ventas de vehículos livianos y medianos sean de cero emisiones en 2030 y el 100 % en 2035. La meta cuenta solo vehículos de cero emisiones; el 6,4 % de este año incluye también a los híbridos enchufables.",
      "¿Dónde se ve el detalle? La página de ventas muestra la serie mes a mes, por marca y por tecnología."
    ],
    enlace: { url: "ventas.html", texto: "Ver ventas de vehículos" },
    imagen: { archivo: "entrada-12-ventas-noviembre.jpg", alt: "Fila de autos de distintos colores estacionados frente a un edificio vidriado, con la cordillera nevada al fondo", pie: "Ilustración generada para el Observatorio." } }
];
