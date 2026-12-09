(() => {
  const state = {
    panel: 'brief',
    briefDone: false,
    questions: new Set(),
    scanned: new Set(['s1']),
    builderRan: false,
    roadmapDone: false,
    view: 'builder'
  };

  const panels = ['brief', 'research', 'insights', 'builder', 'roadmap'];

  const signalData = {
    s1: {
      kicker: 'Insight 01',
      title: 'choice overload',
      text: 'users come for actives and price, but the catalog makes selection hard. many serums target similar concerns (niacinamide, kojic, salicylic variants), and users pick by discount or ratings. high traffic does not convert into confident, correct purchases.',
      quotes: [
        { q: 'Marketplace signal: 10% Niacinamide serum shows ~1.1L ratings on Flipkart; 1% Hyaluronic Sunscreen shows ~62k ratings. Volume is strong, but review outcomes are mixed.', src: 'flipkart listing signal' },
        { q: 'Site signal: concern/ingredient navigation is broad, but users still need to know which active, what strength, and what routine to pair it with.', src: 'thedermaco.com ux walk' }
      ],
      type: 'Education / product discovery issue',
      stage: 'Discover -> Buy',
      impact: 'High (conversion + wrong pick)',
      opportunity: 'build a routine builder: concern + skin type + sensitivity + budget -> simple AM/PM routine (max 1-2 actives for beginners) with "start with step 1" option.'
    },
    s2: {
      kicker: 'Insight 02',
      title: 'routine misuse looks like product failure',
      text: 'the same products get opposite reviews. some users see wins, others see no change or irritation. the pattern points to layering mistakes, too many actives at once, and unclear timelines rather than only product quality.',
      quotes: [
        { q: '"used 10% vitamin c and 10% niacinamide for 3 months... 0 change" / "kojic acid is my holy grail" (same brand, different outcomes).', src: 'reddit r/IndianSkincareAddicts' },
        { q: '"derma co kit is not working... gave me red marks" - replies point to too many actives and damaged barrier.', src: 'reddit / skincare community' }
      ],
      type: 'Education issue (with product trust impact)',
      stage: 'First use -> Week 4-8',
      impact: 'High (repeat purchase + trust)',
      opportunity: 'add active layering checker (safe/caution/avoid), "start slow" frequency, and a week 2/4/8 result timeline on PDP and post-purchase.'
    },
    s3: {
      kicker: 'Insight 03',
      title: 'trust breaks when experience changes',
      text: 'repeat users are sensitive to texture, packaging, and formula-feel changes. when a trusted sunscreen suddenly feels different, users do not just complain - they stop repurchasing.',
      quotes: [
        { q: '"wtf is wrong with your sunscreen?... now it feels like I\'m applying fevicol on my skin" (after packaging/ingredient change).', src: 'reddit r/IndianSkincareAddicts' },
        { q: 'Users compare Honasa brands and notice overlap; consistency becomes the differentiator.', src: 'reddit / community signal' }
      ],
      type: 'Product consistency / trust issue',
      stage: 'Repurchase',
      impact: 'Medium-high (churn)',
      opportunity: 'show "what changed" version notes on PDP, collect versioned feedback (texture/irritation/result), and offer easy exchange for affected repeat buyers.'
    },
    s4: {
      kicker: 'Insight 04',
      title: 'proof exists, but not at the decision point',
      text: 'the derma co has clinical testing and dermatologist-guide content, including in-vivo sunscreen claims. but the buying moment still leans on discounts and generic claims, so users remain skeptical.',
      quotes: [
        { q: 'Site shows "in-vivo tested" / clinical testing pages, but PDP decision area emphasizes offers, price, and broad claims.', src: 'thedermaco.com observation' },
        { q: '"is derma co just a gimmick?" appears as a real user question in community discussions.', src: 'reddit r/IndianSkincareAddicts' }
      ],
      type: 'Trust / communication issue',
      stage: 'Discover -> Buy',
      impact: 'Medium-high (conversion)',
      opportunity: 'add proof cards on pdp: test type (in-vivo/in-vitro), what was measured, who it is for, who should avoid, and expected timeline.'
    },
    s5: {
      kicker: 'Insight 05',
      title: 'd2c ops failures erase goodwill',
      text: 'a good product experience cannot survive a bad delivery/support experience. in d2c, ops is part of the product.',
      quotes: [
        { q: '"14 din ho gaye, mera order... deliver nahi hua... number block kar diya??" (delivery + support complaint).', src: 'reddit r/IndianBeautyTalks' },
        { q: 'Multiple comments on order/support issues in brand social threads (signal to validate with ticket data).', src: 'public community signal' }
      ],
      type: 'Ops / service issue',
      stage: 'Post-purchase',
      impact: 'Medium (trust + repeat)',
      opportunity: 'add in-app issue flow (delayed/wrong/refund) with visible SLA, escalation after promised date, and CX tagging into the same VOC dashboard.'
    }
  };

  function $(id) { return document.getElementById(id); }
  function qAll(sel) { return Array.from(document.querySelectorAll(sel)); }

  function showPanel(name) {
    state.panel = name;
    panels.forEach(p => {
      const panel = $('panel-' + p);
      const nav = $('nav-' + p);
      if (panel) panel.classList.toggle('active', p === name);
      if (nav) nav.classList.toggle('active', p === name);
    });
    if (name === 'roadmap' && state.builderRan) {
      state.roadmapDone = true;
    }
    render();
  }

  function calcScore() {
    let s = 0;
    if (state.briefDone) s += 20;
    if (state.questions.size >= 5) s += 20;
    if (state.scanned.size >= 4) s += 20;
    if (state.builderRan) s += 20;
    if (state.roadmapDone) s += 20;
    return s;
  }

  function renderScore() {
    const score = calcScore();
    $('scoreFill').style.width = score + '%';
    $('scoreValue').textContent = score + '%';
  }

  function renderChecks() {
    $('check-brief').classList.toggle('done', state.briefDone);
    $('check-research').classList.toggle('done', state.questions.size >= 5);
    $('check-insights').classList.toggle('done', state.scanned.size >= 4);
    $('check-builder').classList.toggle('done', state.builderRan);
    $('check-roadmap').classList.toggle('done', state.roadmapDone);
  }

  function renderResearch() {
    $('qCount').textContent = state.questions.size;
    qAll('.q-card').forEach(card => {
      card.classList.toggle('picked', state.questions.has(card.dataset.q));
    });
    const unlock = $('researchUnlock');
    if (state.questions.size >= 5) {
      unlock.textContent = 'that is the set. moving on to what I found.';
      unlock.classList.add('done');
    } else {
      unlock.textContent = `open ${5 - state.questions.size} more to get to my insights.`;
      unlock.classList.remove('done');
    }
  }

  function renderSignal() {
    qAll('.signal-item').forEach(item => {
      item.classList.toggle('active', item.dataset.signal === state.activeSignal);
    });
    $('scanCount').textContent = state.scanned.size;
    const d = signalData[state.activeSignal];
    $('signalDetail').innerHTML = `
      <div class="detail-kicker">${d.kicker}</div>
      <h2 class="detail-title">${d.title}</h2>
      <p class="detail-text">${d.text}</p>
      <div class="evidence-block">
        <div class="evidence-label">Evidence</div>
        ${d.quotes.map(x => `<div class="evidence-quote">${escapeHtml(x.q)}<span>${escapeHtml(x.src)}</span></div>`).join('')}
      </div>
      <div class="detail-grid">
        <div class="detail-metric"><div class="detail-metric-label">Type</div><div class="detail-metric-val">${escapeHtml(d.type)}</div></div>
        <div class="detail-metric"><div class="detail-metric-label">User stage</div><div class="detail-metric-val">${escapeHtml(d.stage)}</div></div>
        <div class="detail-metric"><div class="detail-metric-label">Impact</div><div class="detail-metric-val">${escapeHtml(d.impact)}</div></div>
        <div class="detail-metric"><div class="detail-metric-label">Confidence</div><div class="detail-metric-val">Medium-high (public signals, needs primary validation)</div></div>
      </div>
      <div class="opportunity-box">
        <div class="detail-metric-label">Product opportunity</div>
        <p>${escapeHtml(d.opportunity)}</p>
      </div>
    `;

    const btn = $('toBuilder');
    if (state.scanned.size >= 4) {
      btn.disabled = false;
      btn.textContent = 'see what i built';
    } else {
      btn.disabled = true;
      btn.textContent = `open ${4 - state.scanned.size} more signal(s) to see the build`;
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function renderBuilder() {
    qAll('.toggle-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === state.view);
    });
    $('sideView').innerHTML = state.view === 'builder' ? builderView() : poView();
    const btn = $('toRoadmap');
    btn.disabled = !state.builderRan;
    btn.textContent = state.builderRan ? 'See my roadmap' : 'Try the checker to see the plan';
    $('buildStatusText').textContent = state.builderRan
      ? 'the checker works. builder and product owner views line up. next is the plan.'
      : 'run the checker once to see it working.';
  }

  function builderView() {
    return `
      <div class="view-section">
        <div class="card-label">Builder view</div>
        <div class="view-section-title">what i would ship (mvp)</div>
        <ul class="spec-list">
          <li><strong>Rule engine:</strong> JSON rules for active pairs (safe / caution / avoid) with reason codes.</li>
          <li><strong>UI:</strong> 3-click flow - pick concern, pick actives, get routine plan.</li>
          <li><strong>Output:</strong> verdict, one-line reason, AM/PM plan, patch-test warning.</li>
          <li><strong>AI use:</strong> LLM rewrites reason into plain language; rules stay deterministic.</li>
          <li><strong>Tracking:</strong> events for checker_used, combo_flagged, routine_saved, pdp_cta_clicked.</li>
        </ul>
      </div>
      <div class="view-section">
        <div class="view-section-title">System flow</div>
        <div class="mini-flow">
          <span class="flow-step">user picks actives</span>
          <span class="flow-arrow">-></span>
          <span class="flow-step">rule engine scores combo</span>
          <span class="flow-arrow">-></span>
          <span class="flow-step">llm explains in plain words</span>
          <span class="flow-arrow">-></span>
          <span class="flow-step">show routine + cta</span>
        </div>
      </div>
      <div class="view-section">
        <div class="view-section-title">Build notes</div>
        <div class="kv-list">
          <div class="kv"><div class="kv-key">Stack</div><div class="kv-val">Static page now (GitHub Pages). Next: Next.js + small API for rules.</div></div>
          <div class="kv"><div class="kv-key">Data</div><div class="kv-val">Top 20 SKU ingredient tags, concern tags, usage time (AM/PM), beginner-safe flag.</div></div>
          <div class="kv"><div class="kv-key">Guardrail</div><div class="kv-val">No diagnosis. If irritation/severe acne selected, show dermatologist disclaimer.</div></div>
          <div class="kv"><div class="kv-key">Effort</div><div class="kv-val">MVP in 3-5 days (rules + UI + analytics + copy review).</div></div>
        </div>
      </div>
    `;
  }

  function poView() {
    return `
      <div class="view-section">
        <div class="card-label">Product owner view</div>
        <div class="view-section-title">Problem statement</div>
        <p class="card-text small" style="margin:0">New users buy Derma Co actives but drop off because they are unsure what to buy, how to layer, and when to expect results. This hurts trust and 60-day repeat.</p>
      </div>
      <div class="view-section">
        <div class="view-section-title">Scope (mvp)</div>
        <div class="kv-list">
          <div class="kv"><div class="kv-key">In scope</div><div class="kv-val">Top 3 concerns (acne, pigmentation, oily skin), top 20 SKUs, rule-based checker, result timeline block on PDP.</div></div>
          <div class="kv"><div class="kv-key">Out of scope</div><div class="kv-val">Medical diagnosis, photo skin analysis, full personalization, chatbot free-for-all.</div></div>
          <div class="kv"><div class="kv-key">Users</div><div class="kv-val">Beginner active users + repeat buyers who churn after "no result".</div></div>
          <div class="kv"><div class="kv-key">Success</div><div class="kv-val">+10-15% guided ATC, 60% week-2 adherence, +8-12% 60-day repeat.</div></div>
        </div>
      </div>
      <div class="view-section">
        <div class="view-section-title">Risks and guardrails</div>
        <div class="risk-flag"><strong>Risk:</strong> wrong advice causes irritation. <br><strong>Guardrail:</strong> derm-reviewed rules, conservative warnings, no diagnosis, patch-test prompt.</div>
        <div class="risk-flag"><strong>Risk:</strong> llm hallucinates. <br><strong>Guardrail:</strong> llm only rewrites pre-approved rule outputs, never decides safety.</div>
        <div class="risk-flag"><strong>Risk:</strong> low adoption. <br><strong>Guardrail:</strong> place checker on top PDPs and cart, not buried in blog.</div>
      </div>
      <div class="view-section">
        <div class="view-section-title">Go / no-go</div>
        <p class="card-text small" style="margin:0">Go if the A/B shows higher guided ATC with no rise in irritation complaints. No-go if people use the checker but do not convert, or complaints go up.</p>
      </div>
    `;
  }

  function renderRoadmap() {
    const note = $('finalNote');
    if (state.builderRan) {
      note.textContent = 'that is the loop: research -> insight -> build -> plan. this page is the whole case study in one link.';
      note.classList.add('done');
    } else {
      note.textContent = 'run the checker to see the whole loop close.';
      note.classList.remove('done');
    }
  }

  function render() {
    renderScore();
    renderChecks();
    renderResearch();
    renderSignal();
    renderBuilder();
    renderRoadmap();
  }
  // --- combo checker ---
  const activeMeta = {
    niacinamide: { name: 'Niacinamide', time: 'AM/PM', note: 'gentle, pairs well with most actives' },
    salicylic: { name: 'Salicylic acid', time: 'PM', note: 'BHA for acne/clogged pores' },
    vitaminc: { name: 'Vitamin C', time: 'AM', note: 'antioxidant, use sunscreen in day' },
    retinol: { name: 'Retinol', time: 'PM', note: 'start 2-3 nights/week, moisturize well' },
    kojic: { name: 'Kojic acid', time: 'PM', note: 'pigmentation support, watch sensitivity' },
    aha: { name: 'AHA / Glycolic', time: 'PM', note: 'exfoliant, can irritate if overused' }
  };

  function getSelectedActives() {
    return qAll('#activePicker input[type="checkbox"]:checked').map(i => i.value);
  }

  function evaluateCombo(selected) {
    const set = new Set(selected);
    const has = (x) => set.has(x);
    const names = selected.map(k => activeMeta[k].name);
    const issues = [];
    let level = 'safe'; // safe | caution | avoid

    const raise = (next, msg) => {
      issues.push(msg);
      if (next === 'avoid') level = 'avoid';
      else if (next === 'caution' && level !== 'avoid') level = 'caution';
    };

    // hard/conflict rules
    if (has('retinol') && has('aha')) {
      raise('avoid', 'Retinol + AHA/glycolic together can over-exfoliate and irritate the skin barrier.');
    }
    if (has('retinol') && has('salicylic')) {
      raise('avoid', 'Retinol + salicylic acid in the same routine is a common irritation combo, especially for beginners.');
    }
    if (has('salicylic') && has('aha')) {
      raise('caution', 'Salicylic acid + AHA stacks two exfoliants. Use on alternate nights, not same routine.');
    }
    if (has('retinol') && has('vitaminc')) {
      raise('caution', 'Retinol and vitamin C can be too much in one routine. Better split: vitamin C AM, retinol PM.');
    }
    if (has('vitaminc') && has('aha')) {
      raise('caution', 'Vitamin C + AHA can sting for sensitive skin. If you use both, separate AM/PM and start slow.');
    }
    if (has('kojic') && has('aha')) {
      raise('caution', 'Kojic acid + AHA can increase sensitivity. Alternate nights and patch test.');
    }
    if (has('kojic') && has('retinol')) {
      raise('caution', 'Kojic acid + retinol may irritate if started together. Introduce one at a time.');
    }
    if (has('kojic') && has('salicylic')) {
      raise('caution', 'Kojic acid + salicylic can be drying. Keep moisturizer strong and avoid daily stacking at first.');
    }
    if (selected.length === 3) {
      raise(level === 'safe' ? 'caution' : level, 'Using 3 actives at once is usually too much for beginners. Start with 1-2 and add slowly.');
    }

    // positive/safe cases
    if (issues.length === 0) {
      issues.push('This combo looks generally beginner-friendly. Still patch test and introduce one active at a time.');
    }

    // build routine suggestion
    const am = [];
    const pm = [];
    const notes = [];
    am.push('gentle cleanser', 'moisturizer', 'sunscreen (AM non-negotiable)');
    pm.push('gentle cleanser');

    if (has('vitaminc')) {
      am.splice(1, 0, 'vitamin c serum (AM)');
      notes.push('Use vitamin C in the morning, then sunscreen.');
    }
    if (has('niacinamide')) {
      if (has('vitaminc')) pm.splice(1, 0, 'niacinamide (PM, or alternate AM)');
      else am.splice(1, 0, 'niacinamide serum');
      notes.push('Niacinamide is a good support active for barrier + oil balance.');
    }
    if (has('salicylic')) {
      pm.splice(1, 0, 'salicylic acid (PM, 2-3 nights/week)');
      notes.push('Keep salicylic to 2-3 nights/week at first.');
    }
    if (has('kojic')) {
      pm.splice(1, 0, 'kojic acid (PM, alternate nights)');
      notes.push('Use kojic on alternate nights and track dark-spot progress over 6-8 weeks.');
    }
    if (has('aha')) {
      pm.splice(1, 0, 'AHA/glycolic (PM, 1-2 nights/week)');
      notes.push('AHA is an exfoliant; do not use every night.');
    }
    if (has('retinol')) {
      pm.splice(1, 0, 'retinol (PM, 2 nights/week to start)');
      notes.push('Start retinol slow. No retinol + exfoliant same night.');
    }

    if (has('retinol') && has('vitaminc')) {
      // adjust to split
      const amIdx = am.indexOf('vitamin c serum (AM)');
      // already there
      notes.push('Split routine: vitamin C AM, retinol PM.');
    }

    pm.push('moisturizer');

    // de-dup while preserving order
    const dedup = (arr) => arr.filter((v, i) => arr.indexOf(v) === i);
    const amFinal = dedup(am);
    const pmFinal = dedup(pm);

    // result copy
    let title = '';
    if (level === 'safe') title = 'Looks safe for a beginner routine';
    if (level === 'caution') title = 'Use with caution';
    if (level === 'avoid') title = 'Avoid this combo';

    const reason = issues.join(' ');
    return { level, title, reason, names, am: amFinal, pm: pmFinal, notes };
  }

  function renderResult(res) {
    const verdictClass = res.level;
    const verdictLabel = res.level === 'safe' ? 'SAFE' : res.level === 'caution' ? 'USE CAREFULLY' : 'AVOID';
    $('resultBox').innerHTML = `
      <div class="result-verdict ${verdictClass}">${verdictLabel}</div>
      <div class="result-title">${escapeHtml(res.title)}</div>
      <div class="result-reason"><strong>Selected:</strong> ${escapeHtml(res.names.join(', '))}. ${escapeHtml(res.reason)}</div>
      <div class="result-routine">
        <div class="result-routine-label">Suggested starter routine</div>
        <div class="routine-row"><strong>AM:</strong> ${escapeHtml(res.am.join(' -> '))}</div>
        <div class="routine-row"><strong>PM:</strong> ${escapeHtml(res.pm.join(' -> '))}</div>
      </div>
      <div class="result-note">i kept this rule-based on purpose: it is a product demo, not medical advice. patch test first. if irritation persists or acne is severe, see a dermatologist.</div>
    `;
  }
  // --- events ---
  function bindEvents() {
    // nav
    qAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.panel;
        // simple gating
        if (target === 'insights' && state.questions.size < 5) {
          pulseUnlock('researchUnlock');
          showPanel('research');
          return;
        }
        if (target === 'builder' && state.scanned.size < 4) {
          showPanel('insights');
          return;
        }
        if (target === 'roadmap' && !state.builderRan) {
          showPanel('builder');
          return;
        }
        showPanel(target);
      });
    });

    // brief
    $('confirmBrief').addEventListener('click', () => {
      state.briefDone = true;
      render();
      showPanel('research');
    });

    // questions
    qAll('.q-card').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.dataset.q;
        if (state.questions.has(id)) state.questions.delete(id);
        else state.questions.add(id);
        render();
      });
    });

    // signals
    qAll('.signal-item').forEach(item => {
      item.addEventListener('click', () => {
        state.activeSignal = item.dataset.signal;
        state.scanned.add(item.dataset.signal);
        render();
      });
    });

    $('toBuilder').addEventListener('click', () => {
      if (state.scanned.size >= 4) showPanel('builder');
    });

    // builder toggle
    qAll('.toggle-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.view = btn.dataset.view;
        renderBuilder();
      });
    });

    // checker
    $('checkCombo').addEventListener('click', () => {
      const selected = getSelectedActives();
      const hint = $('pickHint');
      if (selected.length < 2) {
        hint.textContent = 'pick at least 2 actives.';
        hint.style.color = '#b8563d';
        return;
      }
      if (selected.length > 3) {
        hint.textContent = 'pick max 3 for a clear starter routine.';
        hint.style.color = '#b8563d';
        return;
      }
      hint.textContent = 'pick 2-3 actives';
      hint.style.color = '';
      const res = evaluateCombo(selected);
      renderResult(res);
      state.builderRan = true;
      render();
    });

    $('resetCombo').addEventListener('click', () => {
      qAll('#activePicker input[type="checkbox"]').forEach(i => { i.checked = false; });
      $('resultBox').innerHTML = '<div class="result-empty">the verdict will show up here.</div>';
      $('pickHint').textContent = 'pick 2-3 actives';
      $('pickHint').style.color = '';
    });

    $('toRoadmap').addEventListener('click', () => {
      if (state.builderRan) showPanel('roadmap');
    });
  }

  function pulseUnlock(id) {
    const el = $(id);
    if (!el) return;
    el.style.transition = 'transform 0.15s ease';
    el.style.transform = 'scale(1.01)';
    setTimeout(() => { el.style.transform = ''; }, 150);
  }

  function init() {
    state.activeSignal = 's1';
    bindEvents();
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
