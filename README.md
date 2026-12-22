# IND·LAB — Ingeniería Industrial Interactiva 3D

Plataforma interactiva tridimensional de identidad propia (**Taller Técnico Suizo**: Marfil, Grafito y Verde Esmeralda Industrial `#0d6e52`) para aprender conceptos clave de **Ingeniería Industrial** semestre por semestre, causa por efecto y lámina por lámina.

Cada laboratorio combina una máquina o estación física isométrica manipulable en 360° con corte **Rayos X**, etiquetas estructurales, barra lateral curricular (`IND·LAB`) con buscador, modo claro/oscuro, guía visual con el autómata técnico **Inge**, diagramas técnicos SVG sincronizados, fórmulas interactivas, **4 retos verificables** y **cuestionario (`Pruébate`)**.

La portada incluye además una **Lámina Maestra** isométrica, accesos de inicio rápido, un método de estudio en 4 pasos y un **Atlas interactivo de fórmulas clave** en tablero grafito con diagramas vectoriales y preguntas rápidas por semestre.

Funciona de forma directa abriendo los archivos localmente con `file://` (sin servidor web, sin `fetch`, sin módulos ES externos) y también puede publicarse directamente con **GitHub Pages** desde la raíz del repositorio (`index.html`).

---

## Catálogo de Láminas Activas (`Figs. 01–21`)

### Semestre 1–2 · Cómo funciona un proceso físico
Pregunta guía: *¿Qué entra, qué se transforma, cómo se mide y dónde se pierde el tiempo o el material?*

- **Fig. 01 — DOP y Cursograma de Procesos (Norma ASME)** (`semestre-01-02/01-dop-cursograma.html`)
  Línea física con las 5 estaciones ASME (`▽`, `→`, `○`, `D`, `□`), PLC en Rayos X, cursograma interactivo, detector de cuello NVA y comparativa `% VA`.
- **Fig. 02 — Metrología, Pie de Rey y Ajustes ISO** (`semestre-01-02/02-metrologia-tolerancias.html`)
  Banco de ajuste eje–agujero, calibrador Pie de Rey 3D (`0.05 mm`), visor de nonio ampliado paso a paso y diagrama de zonas ISO (juego, transición e interferencia).
- **Fig. 03 — Balance de Materia, Mermas y Reciclaje** (`semestre-01-02/03-balance-materia.html`)
  Planta continua (tolva mezcladora, extrusora y tamiz separador) con lazo de reciclaje y diagrama PFD/Sankey de tres fronteras.

### Semestre 3–4 · Variabilidad y Trabajo Humano
Pregunta guía: *¿Por qué ningún ciclo sale igual y cómo diseñar estándares y puestos sostenibles?*

- **Fig. 04 — Teorema del Límite Central y Distribuciones** (`semestre-03-04/01-tlc-distribuciones.html`)
  Clasificador Galton 3D con poblaciones sesgada, bimodal y uniforme, histograma de 9 canales y contracción del error estándar $\sigma / \sqrt{n}$.
- **Fig. 05 — Estudio de Tiempos, Suplementos OIT y Curva de Aprendizaje** (`semestre-03-04/02-estudio-tiempos.html`)
  Estación manual en 4 elementos, normalización por valoración de ritmo, suplementos OIT y proyección sobre la Curva de Aprendizaje de Wright.
- **Fig. 06 — Ergonomía y Diseño de Puesto de Trabajo** (`semestre-03-04/03-ergonomia-puesto.html`)
  Mesa industrial regulable en altura frente al nivel de codo (`102 cm`), zonas de alcance de Barnes (normal vs. máximo) y ecuación NIOSH simplificada (`HM`, `VM`, `FM`, `RWL`, `LI`).

### Semestre 5 · Investigación de Operaciones I
Pregunta guía: *¿Cómo sacar el máximo provecho a recursos limitados y rutas con costo mínimo?*

- **Fig. 07 — Programación Lineal, Región Factible y Precio Sombra** (`semestre-05/01-programacion-lineal.html`)
  Prisma 3D de utilidad $Z(x_1, x_2)$, torres volumétricas de capacidad, plano factible 2D clicable y cálculo de holgura complementaria ($\lambda_i$).
- **Fig. 08 — Problema de Transporte y Optimización de Rutas** (`semestre-05/02-transporte-asignacion.html`)
  Red logística `2×3` con furgones sobre corredores activos comparando Esquina Noroeste, Costo Mínimo y el óptimo certificado por MODI ($\Delta_{ij}$).
- **Fig. 09 — Redes de Proyectos: Ruta Crítica (CPM) y Holguras** (`semestre-05/03-redes-cpm-pert.html`)
  Cronograma físico en 6 actividades paralelas con canales de holgura total (`HT`), red AON clicable, Gantt interactivo y referencia PERT ($T_{95}$).

### Semestre 6 · Investigación de Operaciones II y Control de Calidad
Pregunta guía: *¿Cómo gobernar la aleatoriedad en filas de espera, procesos industriales y recepción de lotes?*

- **Fig. 10 — Teoría de Colas: M/M/1 vs. M/M/c y Saturación** (`semestre-06/01-teoria-colas.html`)
  Estación de fila única con 4 bahías activables, modelo Erlang-C exacto, curva de explosión $L_q(\rho)$ y Ley de Little.
- **Fig. 11 — Control Estadístico de Procesos (SPC, Cp y Cpk)** (`semestre-06/02-spc-capacidad.html`)
  Arco micrómetro láser con desviador neumático, carta de control $\bar{X}$ de 20 subgrupos con inyección de causa especial y capacidad vs. especificación (`LSL`/`USL`).
- **Fig. 12 — Muestreo de Aceptación y Curva OC** (`semestre-06/03-muestreo-curva-oc.html`)
  Estación de recepción con lote cerrado (revelado en Rayos X), cálculo binomial exacto de la Curva OC y equilibrio de riesgos $\alpha$ (`AQL 2%`) y $\beta$ (`LTPD 10%`).

### Semestre 7 · Producción y Lean
Pregunta guía: *¿Cómo hacer fluir una planta rápida, balanceada al ritmo del cliente y sin desperdicios OEE?*

- **Fig. 13 — Push vs. Pull, Cuellos de Botella (TOC) y Ley de Little** (`semestre-07/01-push-pull-toc.html`)
  Línea física de 4 estaciones comparando empuje sin límite contra Kanban/DBR bajo la relación $WIP = TH \times CT$.
- **Fig. 14 — Balanceo de Línea y Takt Time** (`semestre-07/02-balanceo-takt.html`)
  Estaciones modulares frente al plano láser del Takt Time, gráfico Yamazumi apilado y asignación válida de precedencias.
- **Fig. 15 — OEE (6 Grandes Pérdidas), SMED y Capacidad MRP** (`semestre-07/03-oee-smed-mrp.html`)
  Prensa con carro SMED móvil, columnas volumétricas $D \times R \times Q$, cascada de 6 Grandes Pérdidas y meta de entrega MRP.

### Semestre 8 · Inventarios y Cadena
Pregunta guía: *¿Cuánto pedir, cuándo pedir y cómo coordinar la cadena?*

- **Fig. 16 — EOQ, Punto de Reorden y Stock de Seguridad** (`semestre-08/01-eoq-rop-stock.html`)
  Silo graduado de ciclo $Q$, sensor óptico de disparo $ROP$, colchón protegido $SS$, balanza anual de costos (Ordenar vs. Mantener) y diente de sierra temporal.
- **Fig. 17 — Efecto Látigo y Cadena de Suministro** (`semestre-08/02-efecto-latigo.html`)
  Cadena serial de 4 eslabones (`Minorista → Mayorista → Distribuidor → Fábrica`), torres de amplificación de varianza `BWR`, bus de telemetría POS y series semanales.
- **Fig. 18 — Diseño de Almacén, Slotting ABC y Picking** (`semestre-08/03-almacen-abc-picking.html`)
  Almacén isométrico por zonas (`Oro / Media / Fondo`), pallets reubicables por rotación Pareto 80/20, carro de *Batch Picking* y mapa de calor de tráfico.

### Semestre 9–10 · Proyectos e Industria 4.0
Pregunta guía: *¿Es financieramente rentable, operacionalmente confiable y seguro de automatizar?*

- **Fig. 19 — Evaluación de Proyectos: VPN, TIR y Punto de Equilibrio** (`semestre-09-10/01-vpn-tir-equilibrio.html`)
  Módulo CAPEX Año 0 frente a 5 torres de flujo nominal y Valor Presente descontado al WACC, perfil `VPN(r)` con bisección de TIR y gráfica de Punto de Equilibrio.
- **Fig. 20 — Confiabilidad y Mantenimiento: Curva P-F, MTBF y MTTR** (`semestre-09-10/02-confiabilidad-mantenimiento.html`)
  Motor-compresor instrumentado con sensores CBM comparando mantenimiento Correctivo, Preventivo y Predictivo bajo la regla `≤ P-F/2`, curva P–F y confiabilidad exponencial $R(t)$.
- **Fig. 21 — Automatización Industrial: PLC, Sensores y SCADA** (`semestre-09-10/03-automatizacion-plc-scada.html`)
  Banda transportadora con arco de 3 sensores, pistón desviador, gabinete PLC modular y consola HMI/SCADA con diagrama Ladder en vivo, latencia `2·Scan + 40 ms` y enclavamiento `E-STOP`.

---

## Cobertura Curricular Completa
- **Semestres 1–10 completados:** **21 láminas 3D interactivas** y **84 retos verificables** cubriendo desde procesos físicos básicos (`DOP/ASME`) hasta evaluación financiera, confiabilidad y automatización `PLC/SCADA`.

---

## Estructura del Repositorio

```text
.
├── index.html                           # Portada IND·LAB, lámina maestra y atlas de fórmulas
├── assets/
│   ├── mascot-inge.png                  # Guía técnico Inge en paleta grafito y verde esmeralda
│   ├── hero-industrial.jpg              # Escena isométrica de portada (Taller Técnico Suizo)
│   └── sem-01.jpg .. sem-07.jpg         # Ilustraciones técnicas por bloque semestral
├── shared/
│   ├── iso-core.js                      # Motor SVG isométrico 3D, zoom, Rayos X y render 60 FPS
│   ├── lab-shell.css                    # Sistema visual IND·LAB (Marfil/Grafito/Esmeralda + Dark)
│   ├── lab-shell.js                     # Temario lateral con buscador, stepper paso a paso y quiz
│   ├── lab-cycle.css                    # Estilos del ciclo guiado
│   └── lab-cycle.js                     # Ciclo predice → experimenta → explica → aplica (las 21 láminas)
├── semestre-01-02/
│   ├── 01-dop-cursograma.html
│   ├── 02-metrologia-tolerancias.html
│   └── 03-balance-materia.html
├── semestre-03-04/
│   ├── 01-tlc-distribuciones.html
│   ├── 02-estudio-tiempos.html
│   └── 03-ergonomia-puesto.html
├── semestre-05/
│   ├── 01-programacion-lineal.html
│   ├── 02-transporte-asignacion.html
│   └── 03-redes-cpm-pert.html
├── semestre-06/
│   ├── 01-teoria-colas.html
│   ├── 02-spc-capacidad.html
│   └── 03-muestreo-curva-oc.html
├── semestre-07/
│   ├── 01-push-pull-toc.html
│   ├── 02-balanceo-takt.html
│   └── 03-oee-smed-mrp.html
├── semestre-08/
│   ├── 01-eoq-rop-stock.html
│   ├── 02-efecto-latigo.html
│   └── 03-almacen-abc-picking.html
└── semestre-09-10/
    ├── 01-vpn-tir-equilibrio.html
    ├── 02-confiabilidad-mantenimiento.html
    └── 03-automatizacion-plc-scada.html
```

---

## Uso Local y Controles
1. Clona o descarga el repositorio y abre `index.html` directamente en Safari, Chrome o cualquier navegador moderno (`open index.html` en macOS).
2. Controles en cada escena 3D:
   - **Arrastrar:** rotación orbital 360° en tiempo real.
   - **Pinch / `Ctrl`+rueda / botones `−` `100%` `+`:** zoom y paneo sobre la escena.
   - **Doble clic / botón `Frente`:** restablece la vista isométrica inicial.
   - **`Rayos X` / `Etiquetas`:** revelan mecanismos internos, flujos ocultos y cotas.
   - **Tema Claro / Oscuro (`☼ / ☾`) y Buscador:** alterna entre modo estudio claro y oscuro (`learn_ii_theme_v1`) y filtra cualquiera de las 21 láminas desde el temario lateral.
   - El progreso de los retos y cuestionarios se guarda automáticamente en `localStorage` bajo `learn_ii_progress_v1`.

---

## Créditos
- Motor visual isométrico adaptado de **Colorfigures** de April Zhu (licencia MIT).
- Enfoque pedagógico guiado por retos inspirado en **Learn Arduino** de Dilum Sanjaya.
