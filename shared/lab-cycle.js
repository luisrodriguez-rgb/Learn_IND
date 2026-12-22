/* ============================================================
   lab-cycle.js — Ciclo de aprendizaje guiado (opcional por lámina)
   Predice → Experimenta → Explica → Aplica

   Se activa con `cycle: true` en mountLab() y cargando este archivo
   después de lab-shell.js. Las láminas que no lo piden no cambian.

   Cada lección declara:
     id, title, story (HTML)
     setup(st, ui)      carga el caso (los datos quedan bloqueados)
     data               [[nombre, valor], ...] datos fijos visibles
     control            un control o una lista de hasta 3:
                          { key, label, min, max, step, format, onChange? }   deslizador
                          { key, label, choices: [[valor, texto], ...], onChange? }  opciones
     predict            { q, options | unit, actual }
     goal               texto del reto
     trial              { label, max, out, start, run(st) → registro, ok(registro),
                          text(registro, st), live(st)?, after(st, ui)? }
                          el módulo guarda en el registro: x (primer control) y v ({clave: valor})
     explain            { q, options: [{ t, ok, why }], concept (HTML) }
     apply              [{ q, unit, answer, tol, hint, solution }          respuesta numérica
                         { q, options, answer, hint, solution }, ...]      respuesta de opción

   Otros campos de mountLab():
     freeSetup(st, ui)  caso inicial de la exploración libre
     cycleActs          clics de la escena permitidos en los pasos (por defecto ninguno)

   Lo que la lámina lee de `st.cy`:
     { step, stage, reveal, free, trials, last }

   Ayudas: LabCycle.guided(st), .veiled(st), .narrow(), .chart(cfg),
           .formulas(cycle, lista), .fitScene(ui, opciones)
   ============================================================ */
(function () {
  const STAGES = ['Predice', 'Experimenta', 'Explica', 'Aplica'];

  const parseNum = (txt) => {
    let s = String(txt || '').trim().replace(/[\s$%]/g, '').replace('−', '-');
    // "1,200" son miles; "49,9" y "0,125" son decimales
    if (/^-?[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
    else s = s.replace(',', '.');
    return /^-?\d*\.?\d+$/.test(s) ? parseFloat(s) : NaN;
  };

  // El signo $ va antes del número; las demás unidades, después
  // '$' va antes del número; lo que siga ('$ por hora') va después
  const isMoney = (unit) => /^\$( |$)/.test(unit);
  const withUnit = (v, unit) => (isMoney(unit)
    ? `${v < 0 ? '−' : ''}$${Math.abs(v)}${unit.slice(1)}`
    : `${v} ${unit}`.trim());
  const numField = (label, unit) => {
    const input = `<input type="text" inputmode="decimal" autocomplete="off" data-cy-num aria-label="${label} en ${isMoney(unit) ? `dólares${unit.slice(1)}` : unit}">`;
    return `<label class="cy-num">${isMoney(unit) ? `<span>$</span>${input}${unit.length > 1 ? `<span>${unit.slice(2)}</span>` : ''}` : `${input}<span>${unit}</span>`}</label>`;
  };

  /* ---------- Ayudas para las láminas ---------- */
  const guided = (st) => !!st.cy && !st.cy.free;
  const veiled = (st) => guided(st) && !st.cy.reveal;
  const narrow = () => window.innerWidth <= 600;
  const MONO = 'font-family="ui-monospace,Menlo,monospace"';
  const n1 = (v) => (Math.round(v * 10) / 10).toString();

  /* Gráfica común. Todo es opcional salvo x, y:
       title, badge { text, warn }, label (texto alternativo)
       x: { min, max, ticks: [n | [n, texto]], label }, y: { min, max, ticks, fmt }
       bands:  [{ y0, y1, color, text }]
       series: [{ name, color, points: [[x, y], ...], width, dash }]
       dots:   [{ x, y, color, text, strong }]
       vline / hline: [{ at, color, text }]
       legend: [{ name, color }]   (si falta, sale de series con name) */
  function chart(c) {
    const W = narrow() ? 380 : 740, H = 228;
    const x0 = 58, x1 = W - 18, y0 = 16, y1 = 176;
    const X = (v) => x0 + ((v - c.x.min) / (c.x.max - c.x.min)) * (x1 - x0);
    const yMin = c.y.min || 0;
    const Y = (v) => y1 - (Math.max(0, Math.min(1, (v - yMin) / (c.y.max - yMin)))) * (y1 - y0);
    const inside = (p) => p[0] >= c.x.min - 1e-9 && p[0] <= c.x.max + 1e-9 && p[1] <= c.y.max + 1e-9 && p[1] >= yMin - 1e-9;
    const fmt = c.y.fmt || ((v) => n1(v));
    const T = (x, y, t, o = '') => `<text x="${n1(x)}" y="${n1(y)}" ${MONO} font-size="11" ${o}>${t}</text>`;
    const tick = (t) => (Array.isArray(t) ? t : [t, n1(t)]);
    const legend = c.legend || (c.series || []).filter((s) => s.name);
    let lx = x0 + 4;
    let out = '';
    (c.bands || []).forEach((b) => {
      out += `<rect x="${x0}" y="${n1(Y(b.y1))}" width="${x1 - x0}" height="${n1(Math.max(0, Y(b.y0) - Y(b.y1)))}" fill="${b.color}" fill-opacity=".14"/>`;
      if (b.text) out += T(x1 - 6, Y(b.y0) - 6, b.text, `text-anchor="end" fill="${b.color}"`);
    });
    (c.y.ticks || []).forEach((v) => {
      out += `<line x1="${x0}" x2="${x1}" y1="${n1(Y(v))}" y2="${n1(Y(v))}" stroke="${v === yMin ? '#857d6e' : '#e6e1d4'}"/>${T(x0 - 8, Y(v) + 4, fmt(v), 'text-anchor="end" fill="#5d6672"')}`;
    });
    (c.x.ticks || []).map(tick).forEach(([v, t]) => { out += T(X(v), 194, t, 'text-anchor="middle" fill="#5d6672"'); });
    (c.series || []).forEach((s) => {
      // corta la línea donde se sale del marco en vez de aplastarla contra el borde
      let run = [];
      const flush = () => {
        if (run.length > 1) out += `<polyline fill="none" stroke="${s.color}" stroke-width="${s.width || 2.2}" stroke-linejoin="round" ${s.dash ? 'stroke-dasharray="5 3"' : ''} points="${run.map((p) => `${n1(X(p[0]))},${n1(Y(p[1]))}`).join(' ')}"/>`;
        run = [];
      };
      s.points.forEach((p) => { if (inside(p)) run.push(p); else flush(); });
      flush();
    });
    (c.hline || []).forEach((l) => {
      out += `<line x1="${x0}" x2="${x1}" y1="${n1(Y(l.at))}" y2="${n1(Y(l.at))}" stroke="${l.color}" stroke-width="1.5" stroke-dasharray="5 3"/>`;
      if (l.text) out += T(x1 - 4, Y(l.at) - 5 < y0 + 8 ? Y(l.at) + 13 : Y(l.at) - 5, l.text, `text-anchor="end" font-weight="700" fill="${l.color}"`);
    });
    (c.vline || []).forEach((l) => {
      const right = X(l.at) > (x0 + x1) / 2;
      out += `<line x1="${n1(X(l.at))}" x2="${n1(X(l.at))}" y1="${y0}" y2="${y1}" stroke="${l.color}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
      if (l.text) out += T(X(l.at) + (right ? -6 : 6), y0 + 10, l.text, `text-anchor="${right ? 'end' : 'start'}" font-weight="700" fill="${l.color}"`);
    });
    (c.dots || []).filter((d) => inside([d.x, d.y])).forEach((d) => {
      out += `<circle cx="${n1(X(d.x))}" cy="${n1(Y(d.y))}" r="${d.strong ? 5.5 : 4}" fill="${d.color}" ${d.strong ? 'stroke="#231e16" stroke-width="1.4"' : ''}/>`;
      if (d.text) out += T(Math.max(x0 + 14, Math.min(x1 - 14, X(d.x))), Y(d.y) - 10 < y0 + 8 ? Y(d.y) + 19 : Y(d.y) - 10, d.text, 'text-anchor="middle" font-weight="700" fill="#231e16"');
    });
    legend.forEach((l) => {
      out += `<circle cx="${lx + 4}" cy="215" r="4.5" fill="${l.color}"/>${T(lx + 14, 219, l.name, 'fill="#231e16"')}`;
      lx += 14 + l.name.length * 6.7 + 18;
    });
    if (c.x.label) out += T(x1, 219, c.x.label, 'text-anchor="end" fill="#5d6672"');
    const badge = c.badge ? `<span class="cy-badge ${c.badge.warn ? 'warn' : ''}">${c.badge.text}</span>` : '';
    return `<div class="cy-chart-head"><span class="cy-chart-title">${c.title || ''}</span>${badge}</div>
      <svg class="cy-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${(c.label || c.title || '').replace(/"/g, '&quot;')}">${out}</svg>`;
  }

  /* Pestaña Fórmula: cada tarjeta se abre al explicar su paso. lista: [{ id, name, formula, note }] */
  function formulas(cycle, list) {
    return `<div class="formula-vars">${list.map((c, i) => `
      <div class="formula-var"><strong>${c.name}</strong><br>${cycle && cycle.isRevealed(c.id)
        ? `<code>${c.formula}</code><br>${c.note}`
        : `Se abre cuando expliques tu resultado en el paso ${i + 1}.`}</div>`).join('')}</div>`;
  }

  /* Recorta el aire del lienzo para que la escena y su control quepan juntos.
     top y height son fracciones del alto original; side recorta los lados en celular. */
  function fitScene(ui, o = {}) {
    const { top = 0.13, height = 0.74, side = 0.15 } = o;
    const fig = document.getElementById('fig');
    const vb = fig.viewBox.baseVal;
    const k = narrow() ? side : 0;
    fig.setAttribute('viewBox', [vb.x + vb.width * k, vb.y + vb.height * top, vb.width * (1 - 2 * k), vb.height * height].map((v) => v.toFixed(2)).join(' '));
    if (narrow() && ui.setLabels) ui.setLabels(false);
    ui.render();
  }

  function create(ctx) {
    const { cfg, root, panelEl, doneSet, saved, persist, sync, setPill } = ctx;
    const lessons = cfg.lessons;
    const data = saved && typeof saved === 'object' ? JSON.parse(JSON.stringify(saved)) : {};
    const paramsEl = root.querySelector('#lab-params');
    const box = document.createElement('div');
    box.className = 'cy-bench';
    paramsEl.hidden = false;
    paramsEl.prepend(box);
    document.body.classList.add('lab-cycle');

    // Sin ?lesson= en la dirección, retoma en el primer paso pendiente
    const pending = lessons.findIndex((l) => !doneSet.has(l.id));
    let idx = new URLSearchParams(location.search).has('lesson') || pending < 0 ? ctx.startIdx : pending;
    let ui = null;
    let free = false;
    let panelKey = '';
    let benchKey = '';
    let draft = null;     // opción o número aún sin registrar
    let notice = '';      // respuesta a un intento fallido
    let moveFocus = false;

    const cur = () => lessons[idx];
    const controls = (l) => (Array.isArray(l.control) ? l.control : [l.control]);
    const rec = () => {
      const id = cur().id;
      if (!data[id]) data[id] = { stage: 0, pred: null, trials: [], variant: 0, tries: 0, solved: false };
      return data[id];
    };
    const allDone = () => lessons.every((l) => doneSet.has(l.id));

    function writeState() {
      const r = rec();
      ui.st.cy = {
        step: idx,
        stage: r.stage,
        reveal: free || r.stage >= 2,
        free,
        trials: r.trials,
        last: r.trials[r.trials.length - 1] || null,
      };
    }

    /* El HUD cambia de alto entre pasos: se redibuja cuando los botones ya se acomodaron,
       para que las etiquetas de la escena no queden debajo */
    function paint() {
      ui.render();
      setTimeout(() => ui.render(), 80);
    }

    function loadStep() {
      draft = null;
      notice = '';
      const l = cur();
      const r = rec();
      l.setup(ui.st, ui);
      const last = r.trials[r.trials.length - 1];
      if (last) Object.assign(ui.st, last.v || { [controls(l)[0].key]: last.x });
      writeState();
      panelKey = benchKey = '';
      paint();
    }

    function goStage(n) {
      rec().stage = n;
      draft = null;
      notice = '';
      moveFocus = true;
      persist();
      writeState();
      paint();
    }

    function select(i) {
      idx = Math.max(0, Math.min(lessons.length - 1, i));
      free = false;
      document.body.classList.remove('lab-free');
      moveFocus = true;
      if (ui) loadStep();
    }

    function setFree(on) {
      free = on;
      document.body.classList.toggle('lab-free', on);
      panelKey = benchKey = '';
      if (on) {
        if (cfg.freeSetup) cfg.freeSetup(ui.st, ui);
        writeState();
        paint();
      } else {
        loadStep();
      }
    }

    function restartStep() {
      const id = cur().id;
      const wasVariant = rec().variant;
      data[id] = { stage: 0, pred: null, trials: [], variant: wasVariant, tries: 0, solved: false };
      persist();
      moveFocus = true;
      loadStep();
    }

    function runTrial() {
      const l = cur();
      const r = rec();
      if (r.stage !== 1 || r.trials.length >= l.trial.max) return;
      const t = l.trial.run(ui.st);
      t.x = ui.st[controls(l)[0].key];
      t.v = Object.fromEntries(controls(l).map((c) => [c.key, ui.st[c.key]]));
      r.trials.push(t);
      if (l.trial.after) l.trial.after(ui.st, ui);
      if (l.trial.ok(t)) goStage(2);
      else {
        persist();
        writeState();
        ui.render();
      }
    }

    /* ---------- Panel izquierdo: las cuatro etapas ---------- */
    const optionList = (opts, name) => `
      <div class="cy-opts" role="radiogroup" aria-label="${name}">
        ${opts.map((o, i) => `<button type="button" class="cy-opt ${draft === i ? 'sel' : ''}" role="radio" aria-checked="${draft === i}" data-cy-opt="${i}">${o}</button>`).join('')}
      </div>`;

    function predText(l, r) {
      if (r.pred == null) return '';
      return l.predict.options ? l.predict.options[r.pred] : withUnit(r.pred, l.predict.unit);
    }

    function stageHTML(l, r) {
      if (r.stage === 0) {
        const p = l.predict;
        return `
          <p class="cy-q">${p.q}</p>
          ${p.options
            ? optionList(p.options, 'Tu predicción')
            : `${numField('Tu predicción', p.unit)}`}
          ${notice ? `<p class="cy-note bad" role="status">${notice}</p>` : ''}
          <button type="button" class="cy-main" data-cy="predict" ${p.options && draft == null ? 'disabled' : ''}>Registrar predicción</button>
          <p class="cy-hint">No se califica. Sirve para compararla con lo que veas.</p>`;
      }
      if (r.stage === 1) {
        const left = l.trial.max - r.trials.length;
        return `
          <p class="cy-q">${l.goal}</p>
          ${left > 0
            ? `<p class="cy-hint">Elige un valor junto a la escena y pulsa <strong>${l.trial.label}</strong>. Tienes ${l.trial.max} pruebas.</p>`
            : `<p class="cy-note bad" role="status">Se acabaron las pruebas. ${l.trial.out}</p>
               <button type="button" class="cy-main" data-cy="retrials">Empezar de nuevo las pruebas</button>`}`;
      }
      if (r.stage === 2) {
        const e = l.explain;
        return `
          <p class="cy-compare"><span>Predijiste</span>${predText(l, r)}<span>Ocurrió</span>${l.predict.actual}</p>
          <p class="cy-q">${e.q}</p>
          ${optionList(e.options.map((o) => o.t), 'Tu explicación')}
          ${notice ? `<p class="cy-note bad" role="status">${notice}</p>` : ''}
          <button type="button" class="cy-main" data-cy="explain" ${draft == null ? 'disabled' : ''}>Comprobar explicación</button>
          <p class="cy-hint">Ya puedes mover el control libremente para verificarlo.</p>`;
      }
      const v = l.apply[r.variant % l.apply.length];
      const givenUp = !r.solved && r.tries >= 2;
      return `
        <div class="cy-concept">${l.explain.concept}</div>
        <p class="cy-q">${v.q}</p>
        ${r.solved
          ? `<p class="cy-note ok" role="status"><strong>Correcto.</strong> ${v.solution}</p>`
          : givenUp
            ? `<p class="cy-note bad" role="status"><strong>Así se resolvía:</strong> ${v.solution}</p>
               <button type="button" class="cy-main" data-cy="variant">Intentar con otro caso</button>`
            : `${v.options
                ? optionList(v.options, 'Tu respuesta')
                : `${numField('Tu respuesta', v.unit)}`}
               ${notice ? `<p class="cy-note bad" role="status">${notice}</p>` : ''}
               <button type="button" class="cy-main" data-cy="apply" ${v.options && draft == null ? 'disabled' : ''}>Comprobar respuesta</button>`}`;
    }

    function renderPanel() {
      const l = cur();
      const r = rec();
      const key = [idx, r.stage, r.trials.length, r.variant, r.tries, r.solved, draft, notice, free, doneSet.size].join('|');
      if (key === panelKey) return;
      panelKey = key;
      setPill(doneSet.size, lessons.length);

      const isLast = idx === lessons.length - 1;
      panelEl.innerHTML = `
        <div class="lesson-pills">
          ${lessons.map((ls, i) => `
            <button type="button" class="lesson-pill ${!free && i === idx ? 'active' : ''} ${doneSet.has(ls.id) ? 'done' : ''}" data-cy-step="${i}"
              aria-label="Paso ${i + 1}: ${ls.title}${doneSet.has(ls.id) ? ' (completado)' : ''}">${doneSet.has(ls.id) ? '✓ ' : ''}0${i + 1}</button>`).join('')}
        </div>
        ${free ? `
          <div class="lesson-card">
            <h2>Exploración libre</h2>
            <div class="lesson-body"><p>Todos los datos están abiertos y los resultados se actualizan al instante. Úsala para probar tus propios casos.</p></div>
            <button type="button" class="cy-main" data-cy="guided">Volver a los pasos</button>
          </div>` : `
          <div class="lesson-card">
            <h2>${idx + 1}. ${l.title}</h2>
            <div class="lesson-body">${l.story}</div>
            <ol class="cy-track">
              ${STAGES.map((s, i) => `<li class="${i < r.stage || r.solved ? 'past' : i === r.stage ? 'now' : ''}" ${i === r.stage ? 'aria-current="step"' : ''}>${s}</li>`).join('')}
            </ol>
            <div class="cy-stage" tabindex="-1">${stageHTML(l, r)}</div>
            <div class="lesson-foot">
              ${r.stage > 0 ? '<button type="button" data-cy="restart">Repetir paso</button>' : '<span></span>'}
              ${r.solved && !isLast ? '<button type="button" class="cy-next" data-cy="next">Siguiente paso →</button>' : ''}
              ${r.solved && isLast && cfg.next ? `<a class="lesson-next-lab" href="${cfg.next.href}">Siguiente lámina →</a>` : ''}
            </div>
            ${allDone() ? '<button type="button" class="cy-free" data-cy="free">Abrir exploración libre</button>' : ''}
          </div>`}
      `;
      if (moveFocus) {
        moveFocus = false;
        const s = panelEl.querySelector('.cy-stage');
        if (s) {
          s.focus({ preventScroll: true });
          const b = s.getBoundingClientRect();
          if (b.top < 0 || b.top > window.innerHeight - 120) panelEl.scrollIntoView({ block: 'start', behavior: 'smooth' });
        }
      }
    }

    /* ---------- Banco de trabajo: una decisión, junto a la escena ---------- */
    function renderBench() {
      if (free) {
        if (benchKey !== 'free') { benchKey = 'free'; box.innerHTML = ''; }
        return;
      }
      const l = cur();
      const r = rec();
      const cs = controls(l);
      const left = l.trial.max - r.trials.length;
      const locked = r.stage === 0 || (r.stage === 1 && left <= 0);
      const key = [idx, r.stage, r.trials.length].join('|');
      if (key !== benchKey) {
        benchKey = key;
        const last = r.trials[r.trials.length - 1];
        const msg = r.stage === 0
          ? 'Registra tu predicción para poder experimentar.'
          : last ? l.trial.text(last, ui.st) : l.trial.start;
        const controlHTML = (c, i) => (c.choices ? `
          <div class="cy-control">
            <div class="param-head"><span id="cy-lab-${i}">${c.label}</span></div>
            <div class="cy-seg" role="radiogroup" aria-labelledby="cy-lab-${i}">
              ${c.choices.map(([, t], k) => `<button type="button" role="radio" data-cy-pick="${i}:${k}" ${locked ? 'disabled' : ''}>${t}</button>`).join('')}
            </div>
          </div>` : `
          <div class="cy-control">
            <div class="param-head"><label for="cy-range${i || ''}">${c.label}</label><span class="param-val" data-cy-val="${i}"></span></div>
            <input id="cy-range${i || ''}" data-cy-range="${i}" type="range" min="${c.min}" max="${c.max}" step="${c.step}" ${locked ? 'disabled' : ''}>
          </div>`);
        box.innerHTML = `
          <dl class="cy-data" aria-label="Datos fijos del caso">${l.data.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
          <div class="cy-row">
            <div class="cy-controls">${cs.map(controlHTML).join('')}</div>
            ${r.stage <= 1 ? `
              <button type="button" class="cy-main cy-try" id="cy-try" ${locked ? 'disabled' : ''}>${l.trial.label}</button>
              <span class="cy-left">${left} de ${l.trial.max}<br>pruebas</span>` : ''}
          </div>
          <p class="cy-result" role="status">${msg}</p>`;
        const change = (c, v) => {
          ui.st[c.key] = v;
          if (c.onChange) c.onChange(ui.st, ui, v);
          ui.render();
        };
        box.querySelectorAll('[data-cy-range]').forEach((input) => {
          const c = cs[+input.dataset.cyRange];
          input.value = ui.st[c.key];
          input.addEventListener('input', () => change(c, parseFloat(input.value)));
        });
        box.querySelectorAll('[data-cy-pick]').forEach((b) => {
          const [i, k] = b.dataset.cyPick.split(':').map(Number);
          b.addEventListener('click', () => change(cs[i], cs[i].choices[k][0]));
        });
        const tryBtn = box.querySelector('#cy-try');
        if (tryBtn) tryBtn.addEventListener('click', runTrial);
      }
      cs.forEach((c, i) => {
        if (c.choices) {
          c.choices.forEach(([v], k) => box.querySelector(`[data-cy-pick="${i}:${k}"]`).setAttribute('aria-checked', ui.st[c.key] === v));
        } else {
          box.querySelector(`[data-cy-val="${i}"]`).textContent = c.format(ui.st[c.key]);
        }
      });
      const live = r.stage >= 2 && l.trial.live ? l.trial.live(ui.st) : null;
      if (live != null) {
        const el = box.querySelector('.cy-result');
        if (el.innerHTML !== live) el.innerHTML = live;
      }
    }

    panelEl.addEventListener('click', (e) => {
      const step = e.target.closest('[data-cy-step]');
      if (step) return select(+step.dataset.cyStep);
      const opt = e.target.closest('[data-cy-opt]');
      if (opt) {
        draft = +opt.dataset.cyOpt;
        notice = '';
        renderPanel();
        const again = panelEl.querySelector(`[data-cy-opt="${draft}"]`);
        if (again) again.focus({ preventScroll: true });
        return;
      }
      const b = e.target.closest('[data-cy]');
      if (!b) return;
      act(b.dataset.cy);
    });

    panelEl.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || !e.target.matches('[data-cy-num]')) return;
      e.preventDefault();
      act(rec().stage === 0 ? 'predict' : 'apply');
    });

    function act(name) {
      const l = cur();
      const r = rec();
      const numEl = panelEl.querySelector('[data-cy-num]');
      const num = numEl ? parseNum(numEl.value) : NaN;
      const refocus = () => {
        renderPanel();
        const n = panelEl.querySelector('[data-cy-num]');
        if (n) n.focus({ preventScroll: true });
      };
      if (name === 'predict') {
        if (l.predict.options) {
          if (draft == null) return;
          r.pred = draft;
        } else {
          if (!isFinite(num)) { notice = 'Escribe un número, por ejemplo 50.'; return refocus(); }
          r.pred = num;
        }
        goStage(1);
      } else if (name === 'retrials') {
        r.trials = [];
        persist();
        loadStep();
      } else if (name === 'explain') {
        const o = l.explain.options[draft];
        if (!o) return;
        if (o.ok) goStage(3);
        else { notice = o.why; draft = null; renderPanel(); }
      } else if (name === 'apply') {
        if (r.solved || r.stage !== 3) return;
        const v = l.apply[r.variant % l.apply.length];
        if (v.options ? draft == null : !isFinite(num)) { notice = v.options ? '' : 'Escribe un número.'; return refocus(); }
        if (v.options ? draft === v.answer : Math.abs(num - v.answer) <= v.tol + 1e-9) {
          r.solved = true;
          doneSet.add(l.id);
        } else {
          r.tries++;
          notice = v.options ? `No es esa. ${v.hint}` : `${withUnit(num, isMoney(v.unit || '') ? '$' : '')} no es la respuesta. ${v.hint}`;
          draft = null;
        }
        persist();
        refocus();
      } else if (name === 'variant') {
        r.variant++;
        r.tries = 0;
        notice = '';
        persist();
        refocus();
      } else if (name === 'restart') restartStep();
      else if (name === 'next') select(idx + 1);
      else if (name === 'free') setFree(true);
      else if (name === 'guided') setFree(false);
    }

    return {
      data,
      select,
      isRevealed: (id) => !!data[id] && data[id].stage >= 3,
      /* Llamado por el shell en cada sync(); el primero carga el caso */
      render(uiRef) {
        if (!ui) {
          ui = uiRef;
          // En los pasos guiados la escena no puede cambiar el caso, salvo lo que permita cycleActs
          document.getElementById('fig').addEventListener('pointerdown', (e) => {
            const a = e.target.closest('[data-act]');
            if (a && !free && !(cfg.cycleActs || []).includes(a.dataset.act)) e.stopImmediatePropagation();
          }, true);
          if (ui.setLabels && window.innerWidth > 600) ui.setLabels(true);
          if (new URLSearchParams(location.search).get('libre') === '1') setFree(true);
          else loadStep();
          return;
        }
        renderPanel();
        renderBench();
      },
    };
  }

  window.LabCycle = { create, guided, veiled, narrow, chart, formulas, fitScene };
})();
