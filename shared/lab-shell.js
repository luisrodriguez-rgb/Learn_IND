/* ============================================================
   lab-shell.js — Panel pedagógico estilo Learn Arduino + progreso local
   Incluye: Lecciones con retos, Fórmula viva, Partes, Narrador vivo y Pruébate (quiz)
   Compatible con file:// (sin type="module" ni fetch)
   ============================================================ */
(function () {
  const STORAGE_KEY = 'learn_ii_progress_v1';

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
    } catch (e) {
      // Ignorar si localStorage está restringido en file://
    }
  }

  function mountLab(cfg) {
    const root = document.getElementById('lab-root') || document.body;
    const q = new URLSearchParams(location.search);
    const totalLessons = (cfg.lessons || []).length;
    const quizItems = Array.isArray(cfg.quiz) ? cfg.quiz : [];
    const hasQuiz = quizItems.length > 0;

    const store = loadStore();
    const pieceStore = store[cfg.id] || { done: [], total: totalLessons, quiz: {} };
    const doneSet = new Set(Array.isArray(pieceStore.done) ? pieceStore.done : []);
    const quizAnswers = (pieceStore.quiz && typeof pieceStore.quiz === 'object') ? { ...pieceStore.quiz } : {};

    const validTabs = hasQuiz ? ['lessons', 'formula', 'parts', 'quiz'] : ['lessons', 'formula', 'parts'];
    let activeTab = validTabs.includes(q.get('tab')) ? q.get('tab') : 'lessons';
    let activeIdx = Math.max(0, Math.min(totalLessons - 1, ((+q.get('lesson') || 1) - 1)));

    const prevHref = cfg.prev ? cfg.prev.href : '#';
    const nextHref = cfg.next ? cfg.next.href : '#';

    root.innerHTML = `
      <div class="lab-wrap">
        <nav class="lab-topbar" aria-label="Navegación del curso">
          <div class="lab-crumbs">
            <a class="lab-back" href="../index.html">← Mapa de Semestres</a>
            <span class="lab-sem-badge">${cfg.semester} · ${cfg.stepLabel}</span>
          </div>
          <div class="lab-top-right">
            <span class="lab-prog-pill" id="lab-prog-pill">0/${totalLessons} retos</span>
            <a class="lab-nav-btn ${cfg.prev ? '' : 'disabled'}" href="${prevHref}" ${cfg.prev ? '' : 'aria-disabled="true"'}>← ${cfg.prev ? cfg.prev.label : 'Anterior'}</a>
            <a class="lab-nav-btn ${cfg.next ? '' : 'disabled'}" href="${nextHref}" ${cfg.next ? '' : 'aria-disabled="true"'}>${cfg.next ? cfg.next.label : 'Siguiente'} →</a>
          </div>
        </nav>

        <div class="lab-grid">
          <aside class="lab-panel" aria-label="Panel de aprendizaje">
            <div class="lab-head">
              <div class="lab-kicker">${cfg.kicker || cfg.semester}</div>
              <h1>${cfg.title}</h1>
              <p class="lab-subtitle">${cfg.subtitle || ''}</p>
              <div class="lab-intuition">
                <strong>Intuición industrial</strong>
                ${cfg.intuition || ''}
              </div>
            </div>

            <div class="lab-tabs ${hasQuiz ? 'has-quiz' : ''}" role="tablist">
              <button type="button" class="lab-tab" role="tab" data-tab="lessons" aria-selected="true">Lecciones</button>
              <button type="button" class="lab-tab" role="tab" data-tab="formula" aria-selected="false">${hasQuiz ? 'Fórmula' : 'Fórmula viva'}</button>
              <button type="button" class="lab-tab" role="tab" data-tab="parts" aria-selected="false">Partes</button>
              ${hasQuiz ? '<button type="button" class="lab-tab" role="tab" data-tab="quiz" aria-selected="false">Pruébate</button>' : ''}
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
              <div class="lab-params-title">Parámetros del experimento (mueve variables y observa causa y efecto)</div>
              <div class="params-grid" id="params-grid"></div>
            </div>
          </main>
        </div>
      </div>
    `;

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

    // Renderizar lista de partes una vez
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

    // Construir sliders de parámetros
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
      saveStore(all);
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
      activeIdx = Math.max(0, Math.min(totalLessons - 1, idx));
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
      let changedDone = false;
      cfg.lessons.forEach((ls) => {
        if (ls.check && ls.check(st)) {
          if (!doneSet.has(ls.id)) {
            doneSet.add(ls.id);
            changedDone = true;
          }
        }
      });
      if (changedDone) persistProgress();

      const doneCount = doneSet.size;
      progPill.textContent = `${doneCount}/${totalLessons} retos`;
      progPill.classList.toggle('all-done', doneCount === totalLessons);

      const cur = cfg.lessons[activeIdx];
      const curPassedNow = cur.check ? !!cur.check(st) : false;
      const curDone = doneSet.has(cur.id);
      const fb = cur.feedback ? cur.feedback(st) : '';
      const key = `${activeIdx}|${[...doneSet].join(',')}|${curPassedNow}|${fb}`;
      if (key === lastLessonKey) return;
      lastLessonKey = key;

      panels.lessons.innerHTML = `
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
          ${cur.apply ? `<button type="button" class="lesson-apply-btn" id="btn-apply-lesson">${cur.buttonLabel || 'Cargar escena de esta lección'}</button>` : ''}
          <div class="challenge-box ${curPassedNow || curDone ? 'passed' : ''}">
            <div class="challenge-head">
              <span>${cur.challengeTitle || 'Pruébalo tú'}</span>
              <span class="challenge-status">${curPassedNow ? '✓ Cumplido ahora' : curDone ? '✓ Completado' : 'En curso'}</span>
            </div>
            <p class="challenge-text">${cur.challengeText || ''}</p>
            ${fb ? `<div class="challenge-feedback">${fb}</div>` : ''}
          </div>
          <div class="lesson-foot">
            <button type="button" id="btn-prev-ls" ${activeIdx === 0 ? 'disabled' : ''}>← Lección anterior</button>
            <button type="button" id="btn-next-ls" ${activeIdx === totalLessons - 1 ? 'disabled' : ''}>Siguiente lección →</button>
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

      renderLessons(st);

      if (cfg.formulaHTML) {
        const html = cfg.formulaHTML(st);
        if (html !== lastFormulaStr) {
          lastFormulaStr = html;
          panels.formula.innerHTML = html;
        }
      }

      if (cfg.insightHTML) {
        const ins = cfg.insightHTML(st);
        if (ins !== lastInsightStr) {
          lastInsightStr = ins;
          insightEl.innerHTML = ins ? `<div class="insight-kicker">¿Qué está pasando ahora?</div><div>${ins}</div>` : '';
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

    window.__lab = {
      sync,
      selectLesson,
      setTab,
      getProgress: () => ({ done: [...doneSet], total: totalLessons, quiz: quizAnswers }),
    };

    return {
      mountEl: root.querySelector('#cf-mount'),
      sync,
      selectLesson,
      setTab,
    };
  }

  window.mountLab = mountLab;
})();
