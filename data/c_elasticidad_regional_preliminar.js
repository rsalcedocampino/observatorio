/* Elasticidad Regional Preliminar: Tarifa Potencia × Stock EV
   Fuente: INE Cuadro 4 + CNE precio de nudo de potencia de corto plazo (Decreto 16T/2026, DO 10-dic-2026, CVE 2913370)
   Generado: generar_elasticidad_regional.py (salida en salida_web) */

window.ElasticidadRegional = {
  "metadata": {
    "titulo": "Elasticidad Regional Preliminar: Tarifa Potencia × Stock EV",
    "fecha_generacion": "2026-10-24",
    "tipo": "Análisis Descriptivo (sin causalidad)",
    "fuentes": {
      "stock_2024": "INE Cuadro 4 (real)",
      "tarifa_potencia": "CNE, precio de nudo de potencia de corto plazo, subestaciones 220 kV. Decreto 16T/2026, «Fija precios de nudo para suministros de electricidad», Diario Oficial 10-dic-2026, CVE 2913370, tabla 1.1; rige desde el 1-oct-2026; promedio simple por región; unidad CLP/kW-mes",
      "ventas_h1_2026": "Planilla de ventas Venta Vehiculos EV (ANAC, Registro de Aduana y Representantes de Marca): BEV y PHEV, ene-jun 2026. Sin desglose por región"
    },
    "nota": "Preliminar. Esperando CSV mensual de ANAC para análisis causal completo.",
    "caveat": "Tarifa × Stock es correlación, no causalidad (falta ventas por región/mes)"
  },
  "resumen_nacional": {
    "stock_2024": 33853,
    "ventas_h1_2026_bev": 5425,
    "ventas_h1_2026_phev": 4553
  },
  "regiones": [
    {
      "cut": "01",
      "region": "Tarapacá",
      "tarifa_potencia_kwm": 8855.34,
      "stock_2024": 303,
      "pct_stock_nacional": 0.9,
      "ventas_h1_2026_estimadas": null
    },
    {
      "cut": "02",
      "region": "Antofagasta",
      "tarifa_potencia_kwm": 8762.4,
      "stock_2024": 605,
      "pct_stock_nacional": 1.79,
      "ventas_h1_2026_estimadas": null
    },
    {
      "cut": "03",
      "region": "Atacama",
      "tarifa_potencia_kwm": 8515.27,
      "stock_2024": 247,
      "pct_stock_nacional": 0.73,
      "ventas_h1_2026_estimadas": null
    },
    {
      "cut": "04",
      "region": "Coquimbo",
      "tarifa_potencia_kwm": 8808.78,
      "stock_2024": 918,
      "pct_stock_nacional": 2.71,
      "ventas_h1_2026_estimadas": null
    },
    {
      "cut": "05",
      "region": "Valparaíso",
      "tarifa_potencia_kwm": 8895.21,
      "stock_2024": 2515,
      "pct_stock_nacional": 7.43,
      "ventas_h1_2026_estimadas": null
    },
    {
      "cut": "06",
      "region": "O'Higgins",
      "tarifa_potencia_kwm": 9233.22,
      "stock_2024": 976,
      "pct_stock_nacional": 2.88,
      "ventas_h1_2026_estimadas": null
    },
    {
      "cut": "07",
      "region": "Maule",
      "tarifa_potencia_kwm": null,
      "stock_2024": 3482,
      "pct_stock_nacional": 10.29,
      "ventas_h1_2026_estimadas": null
    },
    {
      "cut": "08",
      "region": "Biobío",
      "tarifa_potencia_kwm": null,
      "stock_2024": 1131,
      "pct_stock_nacional": 3.34,
      "ventas_h1_2026_estimadas": null
    },
    {
      "cut": "09",
      "region": "La Araucanía",
      "tarifa_potencia_kwm": null,
      "stock_2024": 348,
      "pct_stock_nacional": 1.03,
      "ventas_h1_2026_estimadas": null
    },
    {
      "cut": "10",
      "region": "Los Lagos",
      "tarifa_potencia_kwm": null,
      "stock_2024": 460,
      "pct_stock_nacional": 1.36,
      "ventas_h1_2026_estimadas": null
    },
    {
      "cut": "11",
      "region": "Aysén",
      "tarifa_potencia_kwm": null,
      "stock_2024": 108,
      "pct_stock_nacional": 0.32,
      "ventas_h1_2026_estimadas": null
    },
    {
      "cut": "12",
      "region": "Magallanes",
      "tarifa_potencia_kwm": null,
      "stock_2024": 201,
      "pct_stock_nacional": 0.59,
      "ventas_h1_2026_estimadas": null
    },
    {
      "cut": "13",
      "region": "Metropolitana",
      "tarifa_potencia_kwm": 9175.64,
      "stock_2024": 21971,
      "pct_stock_nacional": 64.9,
      "ventas_h1_2026_estimadas": null
    },
    {
      "cut": "14",
      "region": "Los Ríos",
      "tarifa_potencia_kwm": null,
      "stock_2024": 291,
      "pct_stock_nacional": 0.86,
      "ventas_h1_2026_estimadas": null
    },
    {
      "cut": "15",
      "region": "Arica y Parinacota",
      "tarifa_potencia_kwm": 8954.25,
      "stock_2024": 56,
      "pct_stock_nacional": 0.17,
      "ventas_h1_2026_estimadas": null
    },
    {
      "cut": "16",
      "region": "Ñuble",
      "tarifa_potencia_kwm": null,
      "stock_2024": 241,
      "pct_stock_nacional": 0.71,
      "ventas_h1_2026_estimadas": null
    }
  ],
  "hallazgos": {
    "observacion_1": "RM domina el stock nacional",
    "observacion_2": "Tarifa de potencia de corto plazo disponible en 8 de 16 regiones; las demás quedan sin valor",
    "nota_critica": "Correlación tarifa-stock es DÉBIL en datos actuales (agregados). Necesita ventas mensuales por región para medir elasticidad real.",
    "recomendacion": "Cuando ANAC publique CSV, incluir análisis: Ventas ~ Tarifa + lag(1-6 meses)"
  }
};
