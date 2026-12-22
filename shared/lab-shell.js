/* ============================================================
   lab-shell.js — Plataforma paso a paso, barra lateral curricular,
   selector Claro/Oscuro, mascota Inge y progreso local (file://)
   ============================================================ */
(function () {
  const STORAGE_KEY = 'learn_ii_progress_v1';
  const THEME_KEY = 'learn_ii_theme_v1';

  const UI_ICONS = {
    sun: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    search: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    menu: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
    collapse: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    book: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    sigma: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6H6l6 6-6 6h12"/></svg>',
    layers: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/></svg>',
    bolt: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    play: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    target: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="5"/></svg>',
    check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  };

  const ITEM_ICONS = {
    gear: '<svg class="sb-item-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.79 1.02 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    gauge: '<svg class="sb-item-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>',
    bell: '<svg class="sb-item-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18h18"/><path d="M4 18c4 0 5-12 8-12s4 12 8 12"/></svg>',
    route: '<svg class="sb-item-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M9 19h5a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h5"/></svg>',
    chart: '<svg class="sb-item-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="20" x2="21" y2="20"/><polyline points="4 14 9 9 13 13 20 6"/></svg>',
    flow: '<svg class="sb-item-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="6" height="6" rx="1"/><rect x="15" y="4" width="6" height="6" rx="1"/><rect x="9" y="14" width="6" height="6" rx="1"/><path d="M6 10v2a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-2"/><line x1="12" y1="12" x2="12" y2="14"/></svg>',
    box: '<svg class="sb-item-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
    cpu: '<svg class="sb-item-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>',
  };

  const COURSE_SECTIONS = [
    {
      num: '01',
      code: 'Semestre 1–2',
      title: 'Procesos Físicos',
      fullTitle: 'Semestre 1–2 · Cómo funciona un proceso físico',
      question: '¿Qué entra, qué se transforma, cómo se mide y dónde se pierde el tiempo o el material?',
      banner: 'assets/sem-01.jpg',
      accent: '#0d6e52',
      items: [
        { id: 's1_01_dop', num: '01', shortTitle: 'DOP y Cursograma ASME', title: 'DOP y Cursograma de Procesos (ASME)', href: 'semestre-01-02/01-dop-cursograma.html', icon: 'flow', desc: 'Recorre una línea de manufactura con los 5 símbolos ASME y mide cuánto tiempo agrega valor real.', topics: 'Colorfigures 3D · Rayos X · % Valor Agregado' },
        { id: 's1_02_metrologia', num: '02', shortTitle: 'Metrología y Ajustes ISO', title: 'Metrología, Pie de Rey y Ajustes ISO', href: 'semestre-01-02/02-metrologia-tolerancias.html', icon: 'gauge', desc: 'Mide ejes y agujeros con calibrador 3D y visualiza juego, transición e interferencia.', topics: 'Nonio 0.05 mm · Zonas ISO · Holgura J = D − d' },
        { id: 's1_03_balance', num: '03', shortTitle: 'Balance de Materia', title: 'Balance de Materia, Mermas y Reciclaje', href: 'semestre-01-02/03-balance-materia.html', icon: 'gear', desc: 'Opera una planta continua y comprueba cómo un lazo de reciclaje eleva el rendimiento global.', topics: 'Diagrama PFD/Sankey · Tres fronteras · η' },
      ],
    },
    {
      num: '02',
      code: 'Semestre 3–4',
      title: 'Variabilidad y Ergonomía',
      fullTitle: 'Semestre 3–4 · Variabilidad y Trabajo Humano',
      question: '¿Por qué ningún ciclo sale igual y cómo diseñar estándares y puestos sostenibles?',
      banner: 'assets/sem-02.jpg',
      accent: '#0d6e52',
      items: [
        { id: 's3_01_tlc', num: '04', shortTitle: 'Límite Central (TLC)', title: 'Teorema del Límite Central y Distribuciones', href: 'semestre-03-04/01-tlc-distribuciones.html', icon: 'bell', desc: 'Opera un clasificador Galton y observa la convergencia normal con error estándar σ/√n.', topics: 'Histograma 3D · Rayos X · Contracción σ/√n' },
        { id: 's3_02_tiempos', num: '05', shortTitle: 'Estudio de Tiempos OIT', title: 'Estudio de Tiempos, Suplementos OIT y Aprendizaje', href: 'semestre-03-04/02-estudio-tiempos.html', icon: 'gauge', desc: 'Cronometra una estación manual, normaliza el ritmo, añade suplementos OIT y proyecta Wright.', topics: 'T_est = T_n(1+S) · Capacidad /h · Wright' },
        { id: 's3_03_ergonomia', num: '06', shortTitle: 'Ergonomía y NIOSH', title: 'Ergonomía y Diseño de Puesto de Trabajo', href: 'semestre-03-04/03-ergonomia-puesto.html', icon: 'gear', desc: 'Ajusta el banco al nivel del codo, optimiza alcances de Barnes y reduce el Índice NIOSH.', topics: 'Arcos de Barnes · Altura codo · Ecuación NIOSH' },
      ],
    },
    {
      num: '03',
      code: 'Semestre 5',
      title: 'Inv. Operaciones I',
      fullTitle: 'Semestre 5 · Investigación de Operaciones I',
      question: '¿Cómo sacar el máximo provecho a recursos limitados y rutas con costo mínimo?',
      banner: 'assets/sem-03.jpg',
      accent: '#0d6e52',
      items: [
        { id: 's5_01_pl', num: '07', shortTitle: 'Programación Lineal', title: 'Programación Lineal, Región Factible y Precio Sombra', href: 'semestre-05/01-programacion-lineal.html', icon: 'chart', desc: 'Explora los vértices del polígono factible y distingue qué recurso saturado vale dinero extra.', topics: 'Sutherland–Hodgman · Vértices · Precio Sombra λᵢ' },
        { id: 's5_02_transporte', num: '08', shortTitle: 'Transporte y Rutas MODI', title: 'Problema de Transporte y Optimización de Rutas', href: 'semestre-05/02-transporte-asignacion.html', icon: 'route', desc: 'Compara Esquina Noroeste, Costo Mínimo y el óptimo certificado por MODI sobre 2×3 corredores.', topics: 'Tabla 2×3 · Método MODI · Costos Δ_ij' },
        { id: 's5_03_cpm', num: '09', shortTitle: 'Redes CPM y PERT', title: 'Redes de Proyectos: Ruta Crítica (CPM) y Holguras', href: 'semestre-05/03-redes-cpm-pert.html', icon: 'flow', desc: 'Calcula ES/EF y LS/LF en 6 actividades paralelas y detecta canales de holgura total HT.', topics: 'Red AON · Gantt + Holguras · PERT T95' },
      ],
    },
    {
      num: '04',
      code: 'Semestre 6',
      title: 'IO II y Calidad',
      fullTitle: 'Semestre 6 · IO II y Control de Calidad',
      question: '¿Cómo gobernar la aleatoriedad en filas de espera, procesos industriales y recepción de lotes?',
      banner: 'assets/sem-04.jpg',
      accent: '#0d6e52',
      items: [
        { id: 's6_01_colas', num: '10', shortTitle: 'Teoría de Colas M/M/c', title: 'Teoría de Colas: M/M/1 vs. M/M/c y Saturación', href: 'semestre-06/01-teoria-colas.html', icon: 'route', desc: 'Observa la explosión no lineal al acercarse ρ a 100% y compara 1 servidor rápido vs. c bahías.', topics: 'Erlang-C · Utilización ρ · Espera Wq' },
        { id: 's6_02_spc', num: '11', shortTitle: 'SPC, Cp y Cpk', title: 'Control Estadístico de Procesos (SPC, Cp y Cpk)', href: 'semestre-06/02-spc-capacidad.html', icon: 'chart', desc: 'Distingue límites de control frente a especificaciones y comprueba por qué centrar eleva Cpk.', topics: 'Carta X̄ · Capacidad Cp/Cpk · Tasa PPM' },
        { id: 's6_03_oc', num: '12', shortTitle: 'Muestreo y Curva OC', title: 'Muestreo de Aceptación y Curva OC', href: 'semestre-06/03-muestreo-curva-oc.html', icon: 'gauge', desc: 'Diseña planes (n, c) sobre lotes ocultos y equilibra riesgos del productor (α) y consumidor (β).', topics: 'Binomial exacta · Curva OC · Riesgos α y β' },
      ],
    },
    {
      num: '05',
      code: 'Semestre 7',
      title: 'Producción y Lean',
      fullTitle: 'Semestre 7 · Producción y Lean',
      question: '¿Cómo hacer fluir una planta rápida, balanceada al ritmo del cliente y sin desperdicios OEE?',
      banner: 'assets/sem-05.jpg',
      accent: '#0d6e52',
      items: [
        { id: 's7_01_toc', num: '13', shortTitle: 'Push vs. Pull (TOC)', title: 'Push vs. Pull, Cuellos de Botella (TOC) y Ley de Little', href: 'semestre-07/01-push-pull-toc.html', icon: 'flow', desc: 'Compara empuje sin límite contra Kanban y cuerda DBR bajo la Ley de Little.', topics: 'Restricciones TOC · Kanban/DBR · WIP = TH×CT' },
        { id: 's7_02_balanceo', num: '14', shortTitle: 'Balanceo y Takt Time', title: 'Balanceo de Línea y Takt Time', href: 'semestre-07/02-balanceo-takt.html', icon: 'gear', desc: 'Ajusta estaciones al plano láser del Takt Time y elimina sobrecargas en el gráfico Yamazumi.', topics: 'Gráfico Yamazumi · Takt Time · Precedencias RPW' },
        { id: 's7_03_oee', num: '15', shortTitle: 'OEE, SMED y MRP', title: 'OEE (6 Grandes Pérdidas), SMED y Capacidad MRP', href: 'semestre-07/03-oee-smed-mrp.html', icon: 'gauge', desc: 'Descompón D × R × Q sobre una prensa con carro SMED móvil y valida la meta MRP.', topics: 'Cascada OEE · Cambio rápido SMED · Meta MRP' },
      ],
    },
    {
      num: '06',
      code: 'Semestre 8',
      title: 'Inventarios y Cadena',
      fullTitle: 'Semestre 8 · Inventarios y Cadena',
      question: '¿Cuánto pedir, cuándo reordenar y cómo evitar que la variabilidad o las caminatas colapsen la cadena?',
      banner: 'assets/sem-06.jpg',
      accent: '#0d6e52',
      items: [
        { id: 's8_01_eoq', num: '16', shortTitle: 'EOQ, ROP y Stock Seg.', title: 'EOQ, Punto de Reorden y Stock de Seguridad', href: 'semestre-08/01-eoq-rop-stock.html', icon: 'box', desc: 'Equilibra ordenar y mantener en la balanza EOQ*, dispara con sensor ROP y dimensiona SS.', topics: 'EOQ = √(2DS/H) · Sensor ROP · Colchón SS' },
        { id: 's8_02_latigo', num: '17', shortTitle: 'Efecto Látigo (BWR)', title: 'Efecto Látigo y Cadena de Suministro', href: 'semestre-08/02-efecto-latigo.html', icon: 'route', desc: 'Observa cómo un +10% en tienda amplifica la varianza aguas arriba y estabiliza con POS compartido.', topics: '4 eslabones · Razón BWR · Visibilidad POS' },
        { id: 's8_03_almacen', num: '18', shortTitle: 'Almacén ABC y Picking', title: 'Diseño de Almacén, Slotting ABC y Picking', href: 'semestre-08/03-almacen-abc-picking.html', icon: 'box', desc: 'Reubica SKUs Clase A en Zona Oro junto al muelle bajo Pareto 80/20 y activa Batch Picking.', topics: 'Curva Pareto ABC · Slotting · Batch Picking' },
      ],
    },
    {
      num: '07',
      code: 'Semestre 9–10',
      title: 'Proyectos e Ind. 4.0',
      fullTitle: 'Semestre 9–10 · Proyectos e Industria 4.0',
      question: '¿Es financieramente rentable, operacionalmente confiable y seguro de automatizar?',
      banner: 'assets/sem-07.jpg',
      accent: '#0d6e52',
      items: [
        { id: 's9_01_vpn', num: '19', shortTitle: 'VPN, TIR y Equilibrio', title: 'Evaluación de Proyectos: VPN, TIR y Punto de Equilibrio', href: 'semestre-09-10/01-vpn-tir-equilibrio.html', icon: 'chart', desc: 'Contrasta flujo nominal vs. valor presente al WACC en 5 años y halla la TIR frente al equilibrio.', topics: 'Perfil VPN(r) · Bisección TIR · Payback descontado' },
        { id: 's9_02_confiabilidad', num: '20', shortTitle: 'Confiabilidad y Curva P-F', title: 'Confiabilidad y Mantenimiento: Curva P-F, MTBF y MTTR', href: 'semestre-09-10/02-confiabilidad-mantenimiento.html', icon: 'gear', desc: 'Compara Correctivo, Preventivo y Predictivo CBM bajo la regla P–F/2 y mide R(t) y costo/mes.', topics: 'Curva P–F (120 h) · Regla RCM · R(t) = e^(−t/MTBF)' },
        { id: 's9_03_scada', num: '21', shortTitle: 'PLC, Sensores y SCADA', title: 'Automatización Industrial: PLC, Sensores y SCADA', href: 'semestre-09-10/03-automatizacion-plc-scada.html', icon: 'cpu', desc: 'Sincroniza el tiempo de Scan del PLC con la cadencia de banda, valida Ladder y prueba E-STOP.', topics: 'Ciclo Scan PLC · Ladder I/O · Paro E-STOP NC' },
      ],
    },
  ];

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveStore(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function getTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(t) {
    const val = t === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', val);
    try {
      localStorage.setItem(THEME_KEY, val);
    } catch (e) {}
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.innerHTML = val === 'dark' ? UI_ICONS.sun : UI_ICONS.moon;
      btn.setAttribute('title', val === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
      btn.setAttribute('aria-label', val === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
    });
  }

  function initTheme() {
    const q = new URLSearchParams(location.search);
    const qTheme = q.get('theme');
    let saved = 'light';
    try {
      saved = localStorage.getItem(THEME_KEY) || 'light';
    } catch (e) {}
    const initial = (qTheme === 'dark' || qTheme === 'light') ? qTheme : saved;
    applyTheme(initial);
    return initial;
  }

  function toggleTheme() {
    applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
  }

  function findSectionByPiece(id) {
    for (const sec of COURSE_SECTIONS) {
      const found = sec.items.find((it) => it.id === id);
      if (found) return { sec, item: found };
    }
    return null;
  }

  function getGlobalStats(store) {
    const st = store || loadStore();
    let done = 0;
    let total = 0;
    let completedLabs = 0;
    let nextHref = null;
    let nextTitle = null;
    COURSE_SECTIONS.forEach((sec) => {
      sec.items.forEach((it) => {
        const entry = st[it.id];
        const d = entry && Array.isArray(entry.done) ? entry.done.length : 0;
        const tot = (entry && entry.total) || 4;
        done += Math.min(d, tot);
        total += tot;
        if (d >= tot) completedLabs++;
        else if (!nextHref) {
          nextHref = it.href;
          nextTitle = `Fig. ${it.num} · ${it.shortTitle}`;
        }
      });
    });
    if (!nextHref) {
      nextHref = COURSE_SECTIONS[0].items[0].href;
      nextTitle = `Fig. 01 · ${COURSE_SECTIONS[0].items[0].shortTitle}`;
    }
    return { done, total, completedLabs, totalLabs: 21, nextHref, nextTitle };
  }

  function buildSidebarHTML({ activeId = '', prefix = '' } = {}) {
    const store = loadStore();
    const g = getGlobalStats(store);
    const pct = g.total > 0 ? Math.round((g.done / g.total) * 100) : 0;
    const theme = getTheme();

    return `
      <aside class="course-sidebar" id="course-sidebar" aria-label="Temario del curso">
        <div class="sb-brand-row">
          <a class="sb-brand" href="${prefix}index.html">
            <img class="sb-mascot" src="${prefix}assets/mascot-inge.png" alt="Inge">
            <span class="sb-brand-text">IND<em>·LAB</em></span>
          </a>
          <div class="sb-actions">
            <button type="button" class="sb-icon-btn" data-theme-toggle title="${theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}" aria-label="Cambiar tema">
              ${theme === 'dark' ? UI_ICONS.sun : UI_ICONS.moon}
            </button>
            <button type="button" class="sb-icon-btn" id="sb-collapse-btn" title="Ocultar barra lateral" aria-label="Ocultar barra lateral">
              ${UI_ICONS.collapse}
            </button>
          </div>
        </div>

        <div class="sb-status-box">
          <div class="sb-status-label">Progreso local</div>
          <div class="sb-status-sub">
            <span>21 láminas 3D · 10 semestres</span>
            <strong id="sb-global-txt">${g.done}/${g.total}</strong>
          </div>
          <div class="sb-prog-track"><div class="sb-prog-fill" id="sb-global-fill" style="width:${pct}%"></div></div>
        </div>

        <div class="sb-search-wrap">
          <span class="sb-search-ico">${UI_ICONS.search}</span>
          <input type="search" class="sb-search" id="sb-search-input" placeholder="buscar lámina o tema..." aria-label="Buscar lámina">
        </div>

        <nav class="sb-scroll" id="sb-nav">
          ${COURSE_SECTIONS.map((sec) => {
            let secDone = 0;
            sec.items.forEach((it) => {
              const e = store[it.id];
              const d = e && Array.isArray(e.done) ? e.done.length : 0;
              if (d >= ((e && e.total) || 4)) secDone++;
            });
            const dots = sec.items.map((it) => {
              const e = store[it.id];
              const d = e && Array.isArray(e.done) ? e.done.length : 0;
              return d >= ((e && e.total) || 4) ? '•' : '.';
            }).join('');
            return `
              <div class="sb-sec" data-sb-sec="${sec.num}">
                <div class="sb-sec-head">
                  <span><span class="sb-sec-num">${sec.num}</span>${sec.title}</span>
                  <span class="sb-sec-count">[${dots}] ${secDone}/${sec.items.length}</span>
                </div>
                <div class="sb-tree">
                  ${sec.items.map((it) => {
                    const e = store[it.id];
                    const d = e && Array.isArray(e.done) ? e.done.length : 0;
                    const tot = (e && e.total) || 4;
                    const isDone = d >= tot;
                    const isActive = it.id === activeId;
                    return `
                      <a class="sb-item ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}"
                         href="${prefix}${it.href}"
                         data-sb-item="${it.id}"
                         data-search="${(sec.fullTitle + ' ' + it.num + ' ' + it.title + ' ' + it.shortTitle + ' ' + it.topics).toLowerCase()}">
                        <span class="sb-item-left">
                          ${ITEM_ICONS[it.icon] || ITEM_ICONS.gear}
                          <span>${it.num} · ${it.shortTitle}</span>
                        </span>
                        <span class="sb-item-count" data-sb-count="${it.id}">${d}/${tot}</span>
                      </a>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </nav>
      </aside>
      <div class="sb-backdrop" id="sb-backdrop"></div>
    `;
  }

  function updateSidebarProgress() {
    const store = loadStore();
    const g = getGlobalStats(store);
    const pct = g.total > 0 ? Math.round((g.done / g.total) * 100) : 0;
    const txt = document.getElementById('sb-global-txt');
    const fill = document.getElementById('sb-global-fill');
    if (txt) txt.textContent = `${g.done}/${g.total}`;
    if (fill) fill.style.width = `${pct}%`;

    COURSE_SECTIONS.forEach((sec) => {
      sec.items.forEach((it) => {
        const e = store[it.id];
        const d = e && Array.isArray(e.done) ? e.done.length : 0;
        const tot = (e && e.total) || 4;
        const countEl = document.querySelector(`[data-sb-count="${it.id}"]`);
        const linkEl = document.querySelector(`[data-sb-item="${it.id}"]`);
        if (countEl) countEl.textContent = `${d}/${tot}`;
        if (linkEl) linkEl.classList.toggle('done', d >= tot);
      });
    });
  }

  function bindSidebar(options = {}) {
    const { onFilter } = options;
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', toggleTheme);
    });

    const collapseBtn = document.getElementById('sb-collapse-btn');
    if (collapseBtn) {
      collapseBtn.addEventListener('click', () => {
        if (window.innerWidth <= 1220) {
          document.body.classList.remove('sidebar-open');
        } else {
          document.body.classList.toggle('sidebar-collapsed');
        }
      });
    }

    const menuBtn = document.getElementById('btn-open-sidebar');
    if (menuBtn) {
      menuBtn.addEventListener('click', () => {
        if (window.innerWidth <= 1220) {
          document.body.classList.toggle('sidebar-open');
        } else {
          document.body.classList.toggle('sidebar-collapsed');
        }
      });
    }

    const backdrop = document.getElementById('sb-backdrop');
    if (backdrop) {
      backdrop.addEventListener('click', () => {
        document.body.classList.remove('sidebar-open');
      });
    }

    const searchInput = document.getElementById('sb-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        const q = searchInput.value.trim().toLowerCase();
        document.querySelectorAll('[data-sb-sec]').forEach((secEl) => {
          let visibleCount = 0;
          secEl.querySelectorAll('[data-sb-item]').forEach((itEl) => {
            const hay = itEl.getAttribute('data-search') || '';
            const match = !q || hay.includes(q);
            itEl.style.display = match ? '' : 'none';
            if (match) visibleCount++;
          });
          secEl.style.display = visibleCount > 0 ? '' : 'none';
        });
        if (typeof onFilter === 'function') onFilter(q);
      });
    }

    const activeEl = document.querySelector('.sb-item.active');
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      try {
        activeEl.scrollIntoView({ block: 'nearest' });
      } catch (e) {}
    }
  }

  function mountLab(cfg) {
    initTheme();
    const root = document.getElementById('lab-root') || document.body;
    const q = new URLSearchParams(location.search);
    const totalLessons = (cfg.lessons || []).length;
    const quizItems = Array.isArray(cfg.quiz) ? cfg.quiz : [];
    const hasQuiz = quizItems.length > 0;

    const store = loadStore();
    const pieceStore = store[cfg.id] || { done: [], total: totalLessons, quiz: {} };
    const doneSet = new Set(Array.isArray(pieceStore.done) ? pieceStore.done : []);
    let cycle = null; // ciclo guiado opcional (shared/lab-cycle.js)
    if (cfg.cycle) {
      const ids = new Set(cfg.lessons.map((l) => l.id));
      [...doneSet].forEach((id) => { if (!ids.has(id)) doneSet.delete(id); });
    }
    const quizAnswers = (pieceStore.quiz && typeof pieceStore.quiz === 'object') ? { ...pieceStore.quiz } : {};

    const validTabs = hasQuiz ? ['lessons', 'formula', 'parts', 'quiz'] : ['lessons', 'formula', 'parts'];
    let activeTab = validTabs.includes(q.get('tab')) ? q.get('tab') : 'lessons';
    let activeIdx = Math.max(0, Math.min(totalLessons - 1, ((+q.get('lesson') || 1) - 1)));
    let interactedSinceStep = false;
    let applyGuardUntil = 0;

    function markInteracted() {
      interactedSinceStep = true;
      applyGuardUntil = 0;
    }

    const prevHref = cfg.prev ? cfg.prev.href : '#';
    const nextHref = cfg.next ? cfg.next.href : '#';
    const meta = findSectionByPiece(cfg.id);
    const bannerSrc = meta ? `../${meta.sec.banner}` : '../assets/sem-01.jpg';
    const figNum = meta ? meta.item.num : '01';
    const theme = getTheme();

    root.innerHTML = `
      <div class="course-shell">
        ${buildSidebarHTML({ activeId: cfg.id, prefix: '../' })}
        <div class="course-main">
          <div class="lab-wrap">
            <nav class="lab-topbar" aria-label="Navegación del curso">
              <div class="lab-crumbs">
                <button type="button" class="lab-menu-btn" id="btn-open-sidebar">${UI_ICONS.menu} <span>Temario</span></button>
                <a class="lab-back" href="../index.html">Inicio</a>
                <span class="lab-sem-badge">${cfg.semester} · ${cfg.stepLabel}</span>
              </div>
              <div class="lab-top-right">
                <span class="lab-prog-pill" id="lab-prog-pill">0/${totalLessons} retos</span>
                <a class="lab-nav-btn ${cfg.prev ? '' : 'disabled'}" href="${prevHref}" ${cfg.prev ? '' : 'aria-disabled="true"'}>← ${cfg.prev ? cfg.prev.label : 'Anterior'}</a>
                <a class="lab-nav-btn ${cfg.next ? '' : 'disabled'}" href="${nextHref}" ${cfg.next ? '' : 'aria-disabled="true"'}>${cfg.next ? cfg.next.label : 'Siguiente'} →</a>
                <button type="button" class="lab-theme-top" data-theme-toggle title="Cambiar modo claro/oscuro" aria-label="Cambiar modo claro/oscuro">
                  ${theme === 'dark' ? UI_ICONS.sun : UI_ICONS.moon}
                </button>
              </div>
            </nav>

            <div class="lab-grid">
              <aside class="lab-panel" aria-label="Panel de aprendizaje">
                <div class="lab-banner-strip">
                  <img class="lab-banner-img" src="${bannerSrc}" alt="${cfg.semester}">
                  <div class="lab-banner-overlay">
                    <span class="lab-banner-chip"><span class="lab-banner-dot"></span>Lámina ${figNum} de 21 · ${meta ? meta.sec.code : cfg.semester}</span>
                  </div>
                </div>
                <div class="lab-head">
                  <div class="lab-kicker">${cfg.kicker || cfg.semester}</div>
                  <h1>${cfg.title}</h1>
                  <p class="lab-subtitle">${cfg.subtitle || ''}</p>
                  ${cfg.cycle ? '' : `<div class="lab-intuition">
                    <div class="lab-intuition-head">
                      <img class="lab-intuition-ava" src="../assets/mascot-inge.png" alt="Inge">
                      <strong>Intuición industrial · Guía de Inge</strong>
                    </div>
                    <div>${cfg.intuition || ''}</div>
                  </div>`}
                </div>

                <div class="lab-tabs ${hasQuiz ? 'has-quiz' : ''}" role="tablist">
                  <button type="button" class="lab-tab" role="tab" data-tab="lessons" aria-selected="true">${UI_ICONS.book}<span>Pasos</span></button>
                  <button type="button" class="lab-tab" role="tab" data-tab="formula" aria-selected="false">${UI_ICONS.sigma}<span>Fórmula</span></button>
                  <button type="button" class="lab-tab" role="tab" data-tab="parts" aria-selected="false">${UI_ICONS.layers}<span>Partes</span></button>
                  ${hasQuiz ? `<button type="button" class="lab-tab" role="tab" data-tab="quiz" aria-selected="false">${UI_ICONS.bolt}<span>Pruébate</span></button>` : ''}
                </div>

                <div class="lab-tab-body">
                  <section id="tab-lessons" role="tabpanel"></section>
                  <section id="tab-formula" role="tabpanel" hidden></section>
                  <section id="tab-parts" role="tabpanel" hidden></section>
                  ${hasQuiz ? '<section id="tab-quiz" role="tabpanel" hidden></section>' : ''}
                </div>
              </aside>

              <main class="lab-right">
                <div class="cf-card">
                  <div id="cf-mount"></div>
                </div>
                <div class="lab-insight" id="lab-insight"></div>
                <div class="lab-extra" id="lab-extra"></div>
                <div class="lab-params" id="lab-params" ${cfg.params && cfg.params.length ? '' : 'hidden'}>
                  <div class="lab-params-title">Parámetros del experimento · mueve variables y observa el impacto en tiempo real</div>
                  <div class="params-grid" id="params-grid"></div>
                </div>
              </main>
            </div>
          </div>
        </div>
      </div>
    `;

    bindSidebar();

    const tabBtns = [...root.querySelectorAll('.lab-tab')];
    const panels = {
      lessons: root.querySelector('#tab-lessons'),
      formula: root.querySelector('#tab-formula'),
      parts: root.querySelector('#tab-parts'),
    };
    if (hasQuiz) panels.quiz = root.querySelector('#tab-quiz');

    const progPill = root.querySelector('#lab-prog-pill');
    const insightEl = root.querySelector('#lab-insight');
    const extraEl = root.querySelector('#lab-extra');
    const paramsGrid = root.querySelector('#params-grid');
    const cfMountEl = root.querySelector('#cf-mount');
    const labParamsEl = root.querySelector('#lab-params');

    [cfMountEl, labParamsEl, extraEl, panels.parts].forEach((zone) => {
      if (!zone) return;
      ['pointerdown', 'input', 'change', 'click', 'keydown'].forEach((evt) => {
        zone.addEventListener(evt, markInteracted, true);
      });
    });

    panels.parts.innerHTML = `<div class="parts-list">
      ${(cfg.parts || []).map((p, idx) => `
        <button type="button" class="part-btn" data-part="${idx}">
          <span class="part-badge">${p.badge}</span>
          <span>
            <div class="part-name">${p.name}</div>
            <div class="part-role">${p.role}</div>
          </span>
        </button>
      `).join('')}
    </div>`;

    panels.parts.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-part]');
      if (!btn) return;
      const idx = +btn.dataset.part;
      const part = cfg.parts[idx];
      const ui = cfg.getUI ? cfg.getUI() : null;
      if (part && part.focus && ui) {
        part.focus(ui.st, ui);
        ui.render();
      }
    });

    const paramInputs = [];
    (cfg.params || []).forEach((p) => {
      const item = document.createElement('div');
      item.className = 'param-item';
      const id = 'param_' + p.key;
      item.innerHTML = `
        <div class="param-head">
          <label for="${id}">${p.label}</label>
          <span class="param-val" id="${id}_val">--</span>
        </div>
        <input id="${id}" type="range" min="${p.min}" max="${p.max}" step="${p.step}" value="${p.min}">
      `;
      paramsGrid.appendChild(item);
      const input = item.querySelector('input');
      const valEl = item.querySelector('.param-val');
      input.addEventListener('input', () => {
        const ui = cfg.getUI ? cfg.getUI() : null;
        if (!ui) return;
        const val = parseFloat(input.value);
        ui.st[p.key] = val;
        if (p.onChange) p.onChange(ui.st, ui, val);
        ui.render();
      });
      paramInputs.push({ p, input, valEl });
    });

    function persistProgress() {
      const all = loadStore();
      all[cfg.id] = { done: [...doneSet], total: totalLessons, quiz: quizAnswers };
      if (cycle) all[cfg.id].cycle = cycle.data;
      saveStore(all);
      updateSidebarProgress();
    }

    function renderQuiz() {
      if (!hasQuiz || !panels.quiz) return;
      let correct = 0;
      quizItems.forEach((item) => {
        if (quizAnswers[item.id] === item.answer) correct++;
      });
      panels.quiz.innerHTML = `
        <div class="quiz-head">
          <span class="quiz-score ${correct === quizItems.length ? 'perfect' : ''}">${correct} / ${quizItems.length} aciertos</span>
          <button type="button" class="quiz-reset-btn" id="btn-reset-quiz">Reiniciar cuestionario</button>
        </div>
        <div class="quiz-list">
          ${quizItems.map((item, qi) => {
            const chosen = quizAnswers[item.id];
            const answered = chosen != null;
            const isOk = chosen === item.answer;
            return `
              <div class="quiz-card">
                <p class="quiz-q">${qi + 1}. ${item.q}</p>
                <div class="quiz-opts">
                  ${item.options.map((opt, oi) => {
                    let cls = '';
                    if (answered) {
                      if (oi === item.answer) cls = 'correct';
                      else if (oi === chosen) cls = 'wrong';
                    }
                    return `<button type="button" class="quiz-opt ${cls}" data-qid="${item.id}" data-oi="${oi}">${opt}</button>`;
                  }).join('')}
                </div>
                ${answered ? `
                  <div class="quiz-explain ${isOk ? 'ok' : 'bad'}">
                    <strong>${isOk ? '✓ Correcto:' : '✕ Revisa esto:'}</strong> ${item.explain}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;

      panels.quiz.querySelectorAll('[data-qid]').forEach((btn) => {
        btn.addEventListener('click', () => {
          quizAnswers[btn.dataset.qid] = +btn.dataset.oi;
          persistProgress();
          renderQuiz();
        });
      });
      const resetBtn = panels.quiz.querySelector('#btn-reset-quiz');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          Object.keys(quizAnswers).forEach((k) => delete quizAnswers[k]);
          persistProgress();
          renderQuiz();
        });
      }
    }

    if (hasQuiz) renderQuiz();

    function setTab(name) {
      activeTab = validTabs.includes(name) ? name : 'lessons';
      tabBtns.forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === activeTab ? 'true' : 'false'));
      Object.entries(panels).forEach(([k, el]) => { el.hidden = k !== activeTab; });
    }

    tabBtns.forEach((b) => {
      b.addEventListener('click', () => {
        setTab(b.dataset.tab);
        sync();
      });
    });

    let lastLessonKey = '';
    let lastFormulaStr = '';
    let lastExtraStr = '';
    let lastInsightStr = '';

    function selectLesson(idx, shouldApply = false) {
      if (cycle) return cycle.select(idx);
      activeIdx = Math.max(0, Math.min(totalLessons - 1, idx));
      interactedSinceStep = false;
      applyGuardUntil = shouldApply ? performance.now() + 900 : 0;
      const ui = cfg.getUI ? cfg.getUI() : null;
      const lesson = cfg.lessons[activeIdx];
      if (shouldApply && lesson && lesson.apply && ui) {
        lesson.apply(ui.st, ui);
        ui.render();
      } else {
        sync();
      }
    }

    function renderLessons(st) {
      if (!totalLessons) return;
      const cur = cfg.lessons[activeIdx];
      const canCompleteNow = interactedSinceStep && performance.now() >= applyGuardUntil;
      if (canCompleteNow && cur && cur.check && cur.check(st)) {
        if (!doneSet.has(cur.id)) {
          doneSet.add(cur.id);
          persistProgress();
        }
      }

      const doneCount = doneSet.size;
      progPill.textContent = `${doneCount}/${totalLessons} retos`;
      progPill.classList.toggle('all-done', doneCount === totalLessons);

      const rawPassed = cur.check ? !!cur.check(st) : false;
      const curDone = doneSet.has(cur.id);
      const curPassedNow = rawPassed && (curDone || canCompleteNow);
      const fb = cur.feedback ? cur.feedback(st) : '';
      const key = `${activeIdx}|${[...doneSet].join(',')}|${curPassedNow}|${fb}`;
      if (key === lastLessonKey) return;
      lastLessonKey = key;

      const isLastStep = activeIdx === totalLessons - 1;
      panels.lessons.innerHTML = `
        <div class="lesson-stepper-meta">
          <span>Paso ${activeIdx + 1} de ${totalLessons}</span>
          <span>${doneCount} / ${totalLessons} completados</span>
        </div>
        <div class="lesson-pills">
          ${cfg.lessons.map((ls, i) => `
            <button type="button" class="lesson-pill ${i === activeIdx ? 'active' : ''} ${doneSet.has(ls.id) ? 'done' : ''}" data-ls="${i}">
              ${doneSet.has(ls.id) ? '✓ ' : ''}0${i + 1}
            </button>
          `).join('')}
        </div>
        <div class="lesson-card">
          <h2>${activeIdx + 1}. ${cur.title}</h2>
          <p class="lesson-summary">${cur.summary || ''}</p>
          <div class="lesson-body">${cur.body || ''}</div>
          ${cur.apply ? `<button type="button" class="lesson-apply-btn" id="btn-apply-lesson">${UI_ICONS.play} <span>${cur.buttonLabel || 'Cargar escena de este paso'}</span></button>` : ''}
          <div class="challenge-box ${curPassedNow || curDone ? 'passed' : ''}">
            <div class="challenge-head">
              <span>${curPassedNow || curDone ? UI_ICONS.check : UI_ICONS.target} ${cur.challengeTitle || 'Pruébalo tú'}</span>
              <span class="challenge-status">${curPassedNow ? '✓ Cumplido ahora' : curDone ? '✓ Completado' : 'En curso'}</span>
            </div>
            <p class="challenge-text">${cur.challengeText || ''}</p>
            ${fb ? `<div class="challenge-feedback">${fb}</div>` : ''}
          </div>
          <div class="lesson-foot">
            <button type="button" id="btn-prev-ls" ${activeIdx === 0 ? 'disabled' : ''}>← Anterior</button>
            ${isLastStep && cfg.next
              ? `<a class="lesson-next-lab" href="${cfg.next.href}">Siguiente lámina →</a>`
              : `<button type="button" id="btn-next-ls" ${isLastStep ? 'disabled' : ''}>Siguiente paso →</button>`}
          </div>
        </div>
      `;

      panels.lessons.querySelectorAll('[data-ls]').forEach((b) => {
        b.addEventListener('click', () => selectLesson(+b.dataset.ls, false));
      });
      const applyBtn = panels.lessons.querySelector('#btn-apply-lesson');
      if (applyBtn) {
        applyBtn.addEventListener('click', () => {
          const ui = cfg.getUI ? cfg.getUI() : null;
          if (ui && cur.apply) {
            interactedSinceStep = false;
            applyGuardUntil = performance.now() + 900;
            cur.apply(ui.st, ui);
            ui.render();
          }
        });
      }
      const prevBtn = panels.lessons.querySelector('#btn-prev-ls');
      const nextBtn = panels.lessons.querySelector('#btn-next-ls');
      if (prevBtn) prevBtn.addEventListener('click', () => selectLesson(activeIdx - 1, false));
      if (nextBtn) nextBtn.addEventListener('click', () => selectLesson(activeIdx + 1, false));
    }

    function sync() {
      const ui = cfg.getUI ? cfg.getUI() : null;
      if (!ui || !ui.st) return;
      const st = ui.st;

      if (cycle) cycle.render(ui);
      else renderLessons(st);

      if (cfg.formulaHTML) {
        const html = cfg.formulaHTML(st, cycle);
        if (html !== lastFormulaStr) {
          lastFormulaStr = html;
          panels.formula.innerHTML = html;
        }
      }

      if (cfg.insightHTML) {
        const ins = cfg.insightHTML(st);
        if (ins !== lastInsightStr) {
          lastInsightStr = ins;
          insightEl.innerHTML = ins ? `
            <div class="insight-row">
              <img class="insight-ava" src="../assets/mascot-inge.png" alt="Inge">
              <div>
                <div class="insight-kicker"><span class="insight-live-dot"></span>INGE · TELEMETRÍA EN VIVO</div>
                <div>${ins}</div>
              </div>
            </div>
          ` : '';
        }
      }

      if (cfg.extraHTML) {
        const ex = cfg.extraHTML(st);
        if (ex !== lastExtraStr) {
          lastExtraStr = ex;
          extraEl.innerHTML = ex;
        }
      }

      paramInputs.forEach(({ p, input, valEl }) => {
        const v = st[p.key];
        if (v == null) return;
        if (document.activeElement !== input) input.value = v;
        valEl.textContent = p.format ? p.format(v, st) : `${v}${p.unit ? ' ' + p.unit : ''}`;
      });
    }

    setTab(activeTab);

    if (cfg.cycle && window.LabCycle) {
      cycle = window.LabCycle.create({
        cfg,
        root,
        panelEl: panels.lessons,
        doneSet,
        saved: pieceStore.cycle,
        startIdx: activeIdx,
        persist: persistProgress,
        setPill: (done, total) => {
          progPill.textContent = `${done}/${total} retos`;
          progPill.classList.toggle('all-done', done === total);
        },
      });
    }

    window.__lab = {
      sync,
      selectLesson,
      setTab,
      markInteracted,
      getProgress: () => ({ done: [...doneSet], total: totalLessons, quiz: quizAnswers }),
    };

    return {
      mountEl: root.querySelector('#cf-mount'),
      sync,
      selectLesson,
      setTab,
    };
  }

  window.LearnShell = {
    UI_ICONS,
    ITEM_ICONS,
    COURSE_SECTIONS,
    initTheme,
    getTheme,
    applyTheme,
    toggleTheme,
    loadStore,
    getGlobalStats,
    buildSidebarHTML,
    bindSidebar,
    updateSidebarProgress,
    findSectionByPiece,
  };
  window.mountLab = mountLab;
})();
