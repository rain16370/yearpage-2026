/* 岁页 YEARPAGE · single-page app (behaviour-only quiz → rule-derived annual report) */
(function () {
  const D = window.YP_DATA, R = window.YP_RULES, P = window.YP_POSTER, X = window.YP_DOCX;
  const UI = D.ui;
  const KEY = 'yearpage.v1';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const randSeed = () => (Math.floor(Math.random() * 0xFFFFFFFE) + 1) >>> 0;

  /* ── state ─────────────────────────── */
  function defaultState() {
    return {
      screen: 'cover', lang: 'zh', name: '', avatar: { type: 'preset', id: 'sun' },
      tier: 'normal', tierChosen: false, answers: {}, goalIds: [], seed: randSeed(),
      chapterIdx: 0, qIndex: 0, editingGoals: false, fromShare: false
    };
  }
  let state = defaultState();
  let renderToken = 0;
  let currentSpec = null;
  let currentReport = null;
  let modalState = null;
  let advanceTimer = null;
  let genTimer = null;

  function t(key, vars) {
    const entry = UI[key];
    let s = entry ? (entry[state.lang] || entry.zh) : key;
    if (vars) Object.keys(vars).forEach(k => { s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]); });
    return s;
  }
  const tl = (obj) => (obj ? (obj[state.lang] || obj.zh) : '');
  const tierObj = (id) => D.tiers.find(x => x.id === (id || state.tier)) || D.tiers[1];

  /* ── answers helpers ────────────────── */
  function sanitizeAnswers(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object') return out;
    D.questions.forEach(q => {
      const v = raw[q.id];
      if (typeof v === 'number' && isFinite(v)) out[q.id] = Math.max(-3, Math.min(3, Math.round(v)));
    });
    return out;
  }
  function tierQs(tier) {
    const ids = D.tierQuestions[tier || state.tier] || D.tierQuestions.normal;
    return ids.map(id => D.questions.find(q => q.id === id)).filter(Boolean);
  }
  function isAnswered(q) { return typeof state.answers[q.id] === 'number'; }
  function allAnswered(tier) { return tierQs(tier).every(isAnswered); }
  function firstUnansweredIndex(tier) {
    const qs = tierQs(tier);
    const i = qs.findIndex(q => !isAnswered(q));
    return i < 0 ? -1 : i;
  }
  function dimMeta(key) { return D.dimensions.find(d => d.key === key); }
  function facetMeta(q) { const dm = dimMeta(q.dim); return dm ? dm.facets.find(f => f.key === q.facet) : null; }
  function answeredCount(tier) { return tierQs(tier).filter(isAnswered).length; }
  function hasProgress() { return Object.keys(state.answers).length > 0; }

  /* ── persistence ────────────────────── */
  function loadSaved() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const o = JSON.parse(raw);
      if (!o || typeof o !== 'object') return null;
      const s = defaultState();
      s.lang = o.lang === 'en' ? 'en' : 'zh';
      s.name = typeof o.name === 'string' ? o.name.slice(0, 20) : '';
      if (o.avatar && o.avatar.type === 'image' && typeof o.avatar.dataUrl === 'string') s.avatar = { type: 'image', dataUrl: o.avatar.dataUrl };
      else if (o.avatar && P.avatarIds.includes(o.avatar.id)) s.avatar = { type: 'preset', id: o.avatar.id };
      if (D.tiers.some(x => x.id === o.tier)) s.tier = o.tier;
      s.tierChosen = !!o.tierChosen;
      s.answers = sanitizeAnswers(o.answers);
      s.goalIds = Array.isArray(o.goalIds) ? o.goalIds.filter(id => typeof id === 'string').slice(0, 3) : [];
      if (o.seed) s.seed = o.seed >>> 0;
      return s;
    } catch (e) { return null; }
  }
  function save() {
    if (state.fromShare) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({
        lang: state.lang, name: state.name, avatar: state.avatar,
        tier: state.tier, tierChosen: state.tierChosen,
        answers: state.answers, goalIds: state.goalIds, seed: state.seed
      }));
    } catch (e) { /* storage may be full or blocked */ }
  }

  /* ── share link v4 ──────────────────── */
  function encodeShare() {
    const presetId = state.avatar.type === 'preset' && P.avatarIds.includes(state.avatar.id) ? state.avatar.id : 'sun';
    const payload = { v: 4, l: state.lang, n: state.name, a: state.answers, p: presetId, s: state.seed, t: state.tier, g: state.goalIds };
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decodeShare(str) {
    try {
      const b64 = str.replace(/-/g, '+').replace(/_/g, '/');
      const bin = atob(b64);
      const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
      const o = JSON.parse(new TextDecoder().decode(bytes));
      if (!o || o.v !== 4) return null;
      return o;
    } catch (e) { return null; }
  }
  function shareUrl() { return location.origin + location.pathname + '?r=' + encodeShare(); }

  /* ── platform helpers ───────────────── */
  const isWeChat = () => /MicroMessenger/i.test(navigator.userAgent || '');
  const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = () => /Android/i.test(navigator.userAgent || '');
  function canShareFiles(blob, filename) {
    try {
      if (!navigator.canShare || !window.File) return false;
      const f = new File([blob], filename, { type: blob.type });
      return navigator.canShare({ files: [f] });
    } catch (e) { return false; }
  }
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); return true; }
    } catch (e) { /* fall through */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }

  /* ── toast & modals ─────────────────── */
  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), 2800);
  }
  function closeModal() {
    const root = $('#modal-root');
    if (modalState && modalState.urls) modalState.urls.forEach(u => { try { URL.revokeObjectURL(u); } catch (e) { /* ignore */ } });
    modalState = null;
    if (root) root.innerHTML = '';
    document.body.classList.remove('modal-open');
  }
  function openModal(html, st) {
    closeModal();
    modalState = st || {};
    const root = $('#modal-root');
    root.innerHTML = `<div class="modal-backdrop" data-action="backdrop-close"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
    document.body.classList.add('modal-open');
    const btn = root.querySelector('.modal-x, button');
    if (btn) btn.focus();
  }
  function openHowModal() {
    const points = [t('howPoint1'), t('howPoint2'), t('howPoint3'), t('howPoint4')];
    openModal(`
      <button class="modal-x" type="button" data-action="close-modal" aria-label="${esc(t('ariaClose'))}">×</button>
      <p class="modal-kicker">${esc(t('navHow'))}</p>
      <h3>${esc(t('howModalTitle'))}</h3>
      <p class="modal-lead">${esc(t('howModalLead'))}</p>
      <ol class="how-list">${points.map(p => `<li>${esc(p)}</li>`).join('')}</ol>
      <div class="modal-actions"><button class="btn btn-primary" type="button" data-action="close-modal">${esc(t('howClose'))}</button></div>
    `);
  }
  const tx = (zh, en) => (state.lang === 'zh' ? zh : en);

  /* ── screens ────────────────────────── */
  function coverHTML() {
    const progress = hasProgress();
    return `<section class="view view-cover">
      <div class="cover-grid">
        <div class="cover-copy">
          <p class="kicker">${esc(t('coverKicker'))}</p>
          <h1 class="display">${esc(t('coverTitleA'))}<br><em>${esc(t('coverTitleB'))}</em></h1>
          <p class="lead">${esc(t('coverLead'))}</p>
          <div class="cover-actions">
            <button class="btn btn-primary btn-lg" type="button" data-action="start">${esc(t('coverCta'))}</button>
            ${progress ? `<button class="btn btn-ghost btn-lg" type="button" data-action="resume">${esc(tx('继续上次', 'Continue'))}</button>` : ''}
          </div>
          <p class="meta">${esc(t('coverMeta'))}</p>
          <p class="privacy">${esc(t('coverPrivacy'))}</p>
        </div>
        <figure class="cover-poster">
          <figcaption>${esc(t('coverSampleTag'))}</figcaption>
          <div class="poster-frame"><canvas id="coverCanvas" aria-label="${esc(tx('海报预览', 'Poster preview'))}"></canvas></div>
          <p class="cover-note">${esc(t('coverNote'))}</p>
        </figure>
      </div>
      <div class="ticker" aria-hidden="true"><span>${esc(t('ticker') + t('ticker'))}</span></div>
    </section>`;
  }

  function identityHTML() {
    const av = state.avatar;
    const previewSrc = av.type === 'image' ? av.dataUrl : P.avatarUri(av.id, D.palettes[0]);
    return `<section class="view view-identity"><div class="narrow">
      <p class="kicker">${esc(t('identityKicker'))}</p>
      <h1 class="display">${esc(t('identityTitleA'))}<br><em>${esc(t('identityTitleB'))}</em></h1>
      <p class="lead">${esc(t('identityLead'))}</p>
      <div class="identity-grid">
        <div class="identity-avatar">
          <img class="avatar-preview" src="${esc(previewSrc)}" alt="avatar">
          <p class="field-label">${esc(t('identityAvatar'))}</p>
          <div class="avatar-grid">
            ${P.avatarIds.map(id => `<button type="button" class="avatar-opt${av.type === 'preset' && av.id === id ? ' is-active' : ''}" data-action="avatar-preset" data-id="${id}" aria-label="${id}"><img src="${esc(P.avatarUri(id, D.palettes[0]))}" alt=""></button>`).join('')}
          </div>
          <label class="upload-btn btn btn-ghost btn-sm">
            <input type="file" id="avatarFile" accept="image/jpeg,image/png,image/webp" hidden>
            ${esc(t('identityUpload'))}
          </label>
          <p class="hint">${esc(av.type === 'image' ? t('identityUploaded') : t('identityUploadHint'))}</p>
        </div>
        <div class="identity-name">
          <label class="field-label" for="nameInput">${esc(t('identityName'))}</label>
          <input id="nameInput" class="text-input" type="text" maxlength="20" placeholder="${esc(t('identityNamePh'))}" value="${esc(state.name)}" autocomplete="nickname">
          <p class="hint">${esc(t('identityPrivacy'))}</p>
        </div>
      </div>
      <div class="view-actions">
        <button class="btn btn-ghost" type="button" data-action="home">${esc(t('tierBack'))}</button>
        <button class="btn btn-primary btn-lg" type="button" data-action="identity-next">${esc(t('identityCta'))}</button>
      </div>
    </div></section>`;
  }

  function tierHTML() {
    const cur = tierObj();
    return `<section class="view view-tier"><div class="narrow">
      <p class="kicker">${esc(t('tierKicker'))}</p>
      <h1 class="display">${esc(t('tierTitleA'))}<br><em>${esc(t('tierTitleB'))}</em></h1>
      <p class="lead">${esc(t('tierLead'))}</p>
      <div class="tier-grid">
        ${D.tiers.map(tier => `<button type="button" class="tier-card${tier.id === state.tier ? ' is-active' : ''}" data-action="tier-select" data-id="${tier.id}" aria-pressed="${tier.id === state.tier}">
          <span class="tier-top"><span class="tier-no">${String(tier.count).padStart(2, '0')}</span><span class="tier-tag">${tier.id === state.tier ? esc(t('tierSelected')) : ''}</span></span>
          <span class="tier-name">${esc(tl(tier))}</span>
          <span class="tier-meta">${esc(state.lang === 'zh' ? tier.zhMeta : tier.enMeta)}</span>
          <span class="tier-desc">${esc(state.lang === 'zh' ? tier.zhDesc : tier.enDesc)}</span>
        </button>`).join('')}
      </div>
      <p class="hint center">${esc(t('tierNote'))}</p>
      <div class="view-actions">
        <button class="btn btn-ghost" type="button" data-action="tier-back">${esc(t('tierBack'))}</button>
        <button class="btn btn-primary btn-lg" type="button" data-action="tier-start">${esc(t('tierCta'))} · ${esc(tl(cur))}</button>
      </div>
    </div></section>`;
  }

  function quizHTML() {
    const qs = tierQs();
    const q = qs[Math.min(state.qIndex, qs.length - 1)];
    if (!q) return coverHTML();
    const total = qs.length, n = state.qIndex + 1, isLast = n >= total;
    const cur = state.answers[q.id];
    const has = typeof cur === 'number';
    const pct = Math.round(((state.qIndex + (has ? 1 : 0)) / total) * 100);
    const opts = D.scale.map(s => {
      const on = has && cur === s.v;
      return `<button type="button" class="likert-opt${on ? ' is-selected' : ''}${s.v === 0 ? ' is-neutral' : ''}" data-action="answer" data-qid="${q.id}" data-val="${s.v}" role="radio" aria-checked="${on}" aria-label="${esc(tl(s))}">
        <span class="likert-dot" aria-hidden="true"></span>
        <span class="likert-label">${esc(state.lang === 'zh' ? s.zh : s.en)}</span>
      </button>`;
    }).join('');
    const selText = has ? `${t('quizSelectedLabel')} · ${R.scaleLabel(cur, state.lang)}` : tx('还没选，选一个刻度继续', 'Not answered yet — pick a point to continue');
    return `<section class="view view-quiz"><div class="quiz-wrap">
      <div class="quiz-top">
        <div class="quiz-progress-label"><b>${n}</b><span>/ ${total}</span></div>
        <div class="likert-progress" aria-hidden="true"><span style="width:${pct}%"></span></div>
        <button class="pill-btn" type="button" data-action="quiz-change-tier">${esc(t('quizTierPrefix'))} · ${esc(tl(tierObj()))} · ${esc(t('quizChangeTier'))}</button>
      </div>
      <div class="q-card likert-card" data-qid="${q.id}">
        <p class="q-dim-tag">${esc(t('typeSingle'))}</p>
        <h1 class="q-title likert-statement">${esc(tl(q.text))}</h1>
        <p class="q-hint">${esc(t('quizScaleHint'))}</p>
        <div class="likert-scale" role="radiogroup" aria-label="${esc(tl(q.text))}">${opts}</div>
        <p class="likert-selected${has ? ' is-on' : ''}" id="likertSelected">${esc(selText)}</p>
      </div>
      <div class="quiz-nav">
        <button class="btn btn-ghost" type="button" data-action="quiz-back">${esc(t('quizBack'))}</button>
        <p class="autosave">${esc(t('quizKeyboardHint'))}</p>
        <button class="btn btn-primary" type="button" data-action="quiz-next"${has ? '' : ' disabled'}>${esc(isLast ? t('quizFinish') : t('quizNext'))}</button>
      </div>
    </div></section>`;
  }

  function goalsHTML() {
    const rec = R.recommendGoals(state.answers, state.tier);
    const selected = state.goalIds.slice(0, 3);
    const cards = rec.map(g => ({ id: g.id, text: tl(g.text), due: tl(g.due), why: tl(g.why), whyType: tl(g.whyType) }));
    selected.forEach(id => {
      if (!cards.some(c => c.id === id)) {
        const info = R.goalInfo(id, state.lang);
        if (info) cards.push({ id, text: info.text, due: info.due, why: info.why, whyType: info.whyType });
      }
    });
    const n = selected.length;
    return `<section class="view view-goals"><div class="narrow">
      <p class="kicker">${esc(t('goalsKicker'))}</p>
      <h1 class="display">${esc(t('goalsTitleA'))}<br><em>${esc(t('goalsTitleB'))}</em></h1>
      <p class="lead">${esc(t('goalsLead'))}</p>
      <div class="goals-head"><p class="goal-count">${esc(t('goalCount', { n }))}</p><p class="hint">${esc(t('goalPickHint'))}</p></div>
      <div class="goal-grid">
        ${cards.map((c, i) => {
          const on = selected.includes(c.id);
          return `<button type="button" class="goal-card${on ? ' is-selected' : ''}" data-action="goals-toggle" data-id="${esc(c.id)}" aria-pressed="${on}">
            <span class="goal-top"><span class="goal-no">${String(i + 1).padStart(2, '0')}</span><span class="goal-pick">${on ? esc(t('goalSelectedTag')) : ''}</span></span>
            <span class="goal-text">${esc(c.text)}</span>
            <span class="goal-due">${esc(c.due)}</span>
            <span class="goal-why"><b>${esc(t('goalWhy'))}</b>${esc(c.why)}</span>
            ${c.whyType ? `<span class="goal-why goal-why-type"><b>${esc(t('goalWhyType'))}</b>${esc(c.whyType)}</span>` : ''}
          </button>`;
        }).join('')}
      </div>
      <p class="hint center">${esc(t('goalsHint'))}</p>
      <div class="view-actions">
        <button class="btn btn-ghost" type="button" data-action="goals-back">${esc(state.editingGoals ? t('goalsBackToReport') : t('goalsBack'))}</button>
        <button class="btn btn-primary btn-lg" type="button" data-action="goals-cta">${esc(state.editingGoals ? t('goalsEditCta') : t('goalsCta', { n }))}</button>
      </div>
    </div></section>`;
  }

  function generatingHTML() {
    return `<section class="view view-generating"><div class="gen-box">
      <div class="gen-ring" aria-hidden="true"><i></i><i></i><i></i></div>
      <h1 class="gen-title">${esc(t('generatingTitle'))}</h1>
      <ul class="gen-steps"><li>${esc(t('generatingA'))}</li><li>${esc(t('generatingB'))}</li><li>${esc(t('generatingC'))}</li></ul>
    </div></section>`;
  }

  function buildCurrent() {
    currentSpec = P.buildSpec({ lang: state.lang, seed: state.seed, name: state.name, avatar: state.avatar, answers: state.answers, goalIds: state.goalIds, tier: state.tier });
    currentReport = R.derive({ lang: state.lang, seed: state.seed, answers: state.answers, goalIds: state.goalIds, tier: state.tier });
    return currentSpec;
  }

  function resultHTML() {
    const spec = buildCurrent();
    const report = currentReport;
    const qs = tierQs();
    const answeredN = qs.filter(isAnswered).length;
    const zh = state.lang === 'zh';
    const fromShare = state.fromShare;
    const sharedBanner = fromShare ? `<div class="shared-banner">
      <div><p class="shared-title">${esc(t('sharedBanner', { name: spec.name }))}</p><p class="shared-lead">${esc(t('sharedLead'))}</p></div>
      <button class="btn btn-accent" type="button" data-action="make-mine">${esc(t('sharedCta'))}</button>
    </div>` : '';
    const hasGoals = (report.goals || []).length > 0;
    const goalRows = hasGoals
      ? report.goals.map((g, i) => `<li><span class="goal-no">${String(i + 1).padStart(2, '0')}</span><span class="goal-row-main"><b>${esc(g.text)}</b>${g.due ? `<small>${esc(t('resultGoalDue'))}：${esc(g.due)}</small>` : ''}</span></li>`).join('')
      : `<div class="empty-goals"><p>${esc(t('resultGoalsEmpty'))}</p>${fromShare ? '' : `<button class="btn btn-ghost btn-sm" type="button" data-action="edit-goals">${esc(t('resultGoalsEmptyCta'))}</button>`}</div>`;
    const indexRows = qs.map((q, i) => {
      const dm = dimMeta(q.dim);
      const fm = facetMeta(q);
      const ans = isAnswered(q) ? R.scaleLabel(state.answers[q.id], state.lang) : t('noAnswer');
      return `<li><span class="idx-no">${String(i + 1).padStart(2, '0')}</span><div class="idx-body"><span class="idx-ch">${dm ? esc(zh ? dm.zhName : dm.enName) : ''}${fm ? ' · ' + esc(zh ? fm.zhName : fm.enName) : ''}</span><p class="idx-q">${esc(tl(q.text))}</p><p class="idx-a">${esc(ans)}</p></div></li>`;
    }).join('');
    const dimsHTML = (report.dims || []).map(d => {
      const onLeft = d.letter === d.left;
      const badge = d.swing ? t('resultDimSwing') : (d.intensity === 'clear' ? t('resultDimClear') : t('resultDimLean'));
      return `<div class="dim-row${d.swing ? ' is-swing' : ''}">
        <div class="dim-head">
          <span class="dim-name">${esc(d.dimName)}</span>
          <span class="dim-badge${d.swing ? ' is-swing' : ''}">${esc(badge)} · ${esc(d.letter)}</span>
        </div>
        <div class="dim-poles">
          <span class="dim-pole${onLeft ? ' is-on' : ''}"><b>${esc(d.left)}</b>${esc(d.leftName)}</span>
          <span class="dim-pole right${onLeft ? '' : ' is-on'}"><b>${esc(d.right)}</b>${esc(d.rightName)}</span>
        </div>
        <div class="dim-bar" role="img" aria-label="${esc(`${d.dimName}: ${d.left} ${d.leftPct}% / ${d.right} ${d.rightPct}%`)}">
          <span class="dim-mid" aria-hidden="true"></span>
          <span class="dim-fill${d.swing ? ' is-swing' : ''}" style="width:${d.score}%"></span>
          <span class="dim-dot${d.swing ? ' is-swing' : ''}" style="left:${d.score}%"></span>
        </div>
        <div class="dim-pcts">
          <span class="${onLeft ? 'is-on' : ''}">${esc(d.left)} ${d.leftPct}%</span>
          <span class="dim-letter">${esc(d.letter)}</span>
          <span class="${onLeft ? '' : 'is-on'}">${d.rightPct}% ${esc(d.right)}</span>
        </div>
      </div>`;
    }).join('');
    const facetsHTML = (report.dims || []).map(d => {
      const rows = d.facets.map(f => {
        const pct = f.letter === d.right ? f.rightPct : f.leftPct;
        return `<div class="facet-row${f.pushes ? ' is-push' : ''}${f.swing ? ' is-swing' : ''}">
          <span class="facet-name">${esc(f.name)}</span>
          <div class="facet-bar" role="img" aria-label="${esc(`${f.name}: ${f.leftName} ${f.leftPct}% / ${f.rightName} ${f.rightPct}%`)}">
            <span class="facet-mid" aria-hidden="true"></span>
            <span class="facet-fill" style="width:${f.score}%"></span>
          </div>
          <span class="facet-pct">${esc(f.letter)} ${pct}%${f.swing ? ` · ${esc(t('resultFacetSwing'))}` : ''}<small>${esc(t('resultFacetBasis', { n: f.n }))}</small></span>
        </div>`;
      }).join('');
      const landPct = d.letter === d.right ? d.rightPct : d.leftPct;
      return `<div class="facet-group">
        <div class="facet-group-head">
          <span class="facet-dim"><b>${esc(d.left)} / ${esc(d.right)}</b> · ${esc(d.dimName)}</span>
          <span class="facet-dim-land">→ ${esc(d.letter)} ${landPct}%</span>
        </div>
        <div class="facet-rows">${rows}</div>
        <p class="facet-summary${(d.pushers || []).length ? '' : ' is-none'}">${esc(d.pusherLine || '')}</p>
      </div>`;
    }).join('');
    const evidenceHTML = (report.dims || []).map(d => {
      const rows = (report.dimEvidence && report.dimEvidence[d.key]) || [];
      const items = rows.map((r, i) => `<li>
        <span class="ev-no">${String(i + 1).padStart(2, '0')}</span>
        <div class="ev-body">
          <p class="ev-q">${esc(r.statement)}</p>
          <p class="ev-choice">${esc(r.answerLabel)} <small>· ${esc(r.facetName)}</small></p>
        </div>
        <span class="ev-dir${r.signed > 0 ? ' is-right' : ' is-left'}">${esc(r.dirLabel)}</span>
      </li>`).join('');
      const landPct = d.letter === d.right ? d.rightPct : d.leftPct;
      return `<details class="dim-evidence">
        <summary>
          <span class="dim-ev-key"><b>${esc(d.left)} / ${esc(d.right)}</b> · ${esc(d.dimName)}</span>
          <span class="dim-ev-land">→ ${esc(d.letter)} ${landPct}% · ${esc(t('resultEvidenceCount', { n: rows.length }))}</span>
        </summary>
        ${rows.length ? `<ol class="dim-ev-list">${items}</ol>` : `<p class="hint">${esc(t('resultEvidenceEmpty'))}</p>`}
      </details>`;
    }).join('');
    const traitList = (arr) => (arr || []).map(x => `<li>${esc(x)}</li>`).join('');
    return `<section class="view view-result${fromShare ? ' is-shared' : ''}">
      ${sharedBanner}
      <header class="result-head">
        <p class="kicker">${esc(t('resultKicker'))}</p>
        <h1 class="display">${esc(t('resultTitleA'))}<br><em>${esc(t('resultTitleB'))}</em></h1>
        <p class="lead">${esc(t('resultLead', { n: answeredN }))}</p>
      </header>
      <div class="result-grid">
        <div class="poster-panel">
          <div class="poster-frame"><canvas id="resultCanvas" width="1080" height="1350"></canvas></div>
          <p class="poster-caption" id="posterCaption">${esc(t('resultLangNote'))} · ${esc(t('resultSeed'))} NO.${spec.seedCode} · ${esc(tl(spec.style))}</p>
          <div class="result-actions">
            <button class="btn btn-primary" type="button" data-action="save-png">${esc(t('resultSave'))}</button>
            <button class="btn btn-ink" type="button" data-action="export-docx">${esc(t('resultSaveDocx'))}</button>
            <button class="btn btn-ghost" type="button" data-action="shuffle">${esc(t('resultShuffle'))}</button>
            <button class="btn btn-ghost" type="button" data-action="share">${esc(t('resultShare'))}</button>
            <button class="btn btn-ghost" type="button" data-action="copy-link">${esc(t('resultCopy'))}</button>
            ${fromShare
              ? `<button class="btn btn-accent" type="button" data-action="make-mine">${esc(t('sharedCta'))}</button>`
              : `<button class="btn btn-ghost" type="button" data-action="restart">${esc(t('resultRestart'))}</button>`}
          </div>
          <p class="poster-note">${esc(t('sharedNote'))}</p>
        </div>
        <div class="report-panel">
          <section class="card card-type">
            <p class="card-kicker">${esc(t('resultTypeKicker'))}</p>
            <div class="type-hero">
              <span class="type-prefix">${esc(t('resultTypePrefix'))}</span>
              <span class="type-code">${esc(report.code)}</span>
              <span class="type-suffix">${esc(t('resultTypeSuffix'))}</span>
            </div>
            <p class="type-name-row"><b>${esc(report.typeName)}</b><span class="type-temp">${esc(t('resultTemperamentLabel'))} · ${esc(report.temperamentName)} · ${esc(t('resultIdentityLabel'))} · ${esc(report.identityName)}</span></p>
            <blockquote class="type-verdict">${esc(report.typeVerdict)}</blockquote>
            <p class="type-desc">${esc(report.type.desc)}</p>
            <p class="identity-desc"><b>${esc(report.identityName)}</b>${esc(report.identityDesc)}</p>
            <p class="swing-note${report.swingKeys.length ? ' is-swing' : ''}">${esc(report.swingNote)}</p>
            <div class="conclusion-grid">
              <div class="conclusion"><span class="label">${esc(t('resultEmotionLabel'))}</span><b>${esc(report.emotion.name)}</b><small>${esc(report.emotion.desc)}</small></div>
              <div class="conclusion"><span class="label">${esc(t('resultAdjectiveLabel'))}</span><b class="is-accent">${esc(report.adjectives.join(' · '))}</b></div>
              <div class="conclusion"><span class="label">${esc(t('resultKeywordLabel'))}</span><b>${esc(report.keywords.join(' · '))}</b></div>
              <div class="conclusion"><span class="label">${esc(t('resultTemperamentLabel'))}</span><b>${esc(report.temperamentName)}</b><small>${esc(report.temperamentDesc)}</small></div>
            </div>
          </section>
          <section class="card card-verdict">
            <p class="card-kicker">${esc(tx('年度判词', 'THE VERDICT'))}</p>
            <p class="verdict-long">${esc(report.verdict)}</p>
          </section>
          <section class="card card-dims">
            <header class="card-head">
              <div><p class="card-kicker">${esc(t('resultDimsKicker'))}</p><h2>${esc(t('resultDimsTitle'))}</h2></div>
            </header>
            <div class="dims-list">${dimsHTML}</div>
          </section>
          <section class="card card-facets">
            <p class="card-kicker">${esc(t('resultFacetsKicker'))}</p>
            <h2>${esc(t('resultFacetsTitle'))}</h2>
            <div class="facets-list">${facetsHTML}</div>
          </section>
          <section class="card card-evidence">
            <p class="card-kicker">${esc(t('resultDimEvidenceKicker'))}</p>
            <h2>${esc(t('resultDimEvidenceTitle'))}</h2>
            <div class="dim-evidence-list">${evidenceHTML}</div>
          </section>
          <section class="card card-traits">
            <div class="trait-grid">
              <div class="trait-col"><p class="card-kicker">${esc(t('resultStrengthLabel'))}</p><ul class="trait-list">${traitList(report.type.strengths)}</ul></div>
              <div class="trait-col"><p class="card-kicker">${esc(t('resultBlindLabel'))}</p><ul class="trait-list trait-list-blind">${traitList(report.type.blindspots)}</ul></div>
            </div>
          </section>
          <section class="card card-advice">
            <p class="card-kicker">${esc(t('resultAdviceLabel'))}</p>
            <h2>${esc(t('resultAdviceTitle'))}</h2>
            <ol class="advice-list">${traitList(report.type.advice)}</ol>
          </section>
          <section class="card card-goals">
            <header class="card-head">
              <div><p class="card-kicker">${esc(t('resultGoalsSub'))}</p><h2>${esc(t('resultGoalsTitle'))}</h2></div>
              ${fromShare ? '' : `<button class="btn btn-ghost btn-sm" type="button" data-action="edit-goals">${esc(t('resultGoalsEdit'))}</button>`}
            </header>
            ${hasGoals ? `<ol class="goal-rows">${goalRows}</ol>` : goalRows}
          </section>
          <section class="card card-index">
            <details>
              <summary><span><p class="card-kicker">${esc(tx('YOUR ANSWERS', '全部作答'))}</p><h2>${esc(t('resultIndex'))}</h2></span><span class="idx-hint">${esc(t('resultIndexHint'))}</span></summary>
              <ol class="index-list">${indexRows}</ol>
            </details>
          </section>
          <p class="report-foot">${esc(tx('题量', 'Length'))}：${esc(tl(tierObj()))} · ${esc(t('resultLangNote'))} · ${esc(t('sharedNote'))}</p>
        </div>
      </div>
    </section>`;
  }

  /* ── render dispatch ────────────────── */
  function updateChrome() {
    const zh = state.lang === 'zh';
    $$('.lang-opt').forEach(el => el.classList.toggle('is-active', el.dataset.lang === state.lang));
    const brandCn = $('#brandCn'); if (brandCn) brandCn.textContent = zh ? '岁页' : 'YEARPAGE';
    const brandEn = $('#brandEn'); if (brandEn) brandEn.textContent = zh ? 'YEARPAGE' : '2026 REPORT';
    const howBtn = $('#howBtn'); if (howBtn) howBtn.textContent = t('navHow');
    const fTag = $('#footTagline'); if (fTag) fTag.textContent = t('footerTagline');
    const fMeta = $('#footMeta'); if (fMeta) fMeta.textContent = t('footerMeta');
    const fHow = $('#footHow'); if (fHow) fHow.textContent = t('footHow');
    const fBrand = $('#footBrand'); if (fBrand) fBrand.textContent = zh ? '岁页 YEARPAGE · 2026 年度类型报告' : 'YEARPAGE · THE 2026 TYPE REPORT';
  }

  async function drawPoster(canvas, payload, token) {
    try {
      const spec = P.buildSpec(payload);
      await P.render(canvas, spec);
      if (token != null && token !== renderToken) return;
    } catch (e) { /* leave canvas blank if rendering fails */ }
  }

  function render() {
    clearTimeout(advanceTimer);
    if (state.screen !== 'generating') clearTimeout(genTimer);
    const app = $('#app');
    if (!app) return;
    renderToken++;
    const token = renderToken;
    document.body.dataset.screen = state.screen;
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
    updateChrome();
    let html = '';
    switch (state.screen) {
      case 'identity': html = identityHTML(); break;
      case 'tier': html = tierHTML(); break;
      case 'quiz': html = quizHTML(); break;
      case 'goals': html = goalsHTML(); break;
      case 'generating': html = generatingHTML(); break;
      case 'result': html = resultHTML(); break;
      default: html = coverHTML();
    }
    app.innerHTML = html;
    if (state.screen === 'cover') {
      const c = $('#coverCanvas');
      if (c) drawPoster(c, P.sampleState(state.lang), token);
    } else if (state.screen === 'result') {
      const c = $('#resultCanvas');
      if (c) drawPoster(c, { lang: state.lang, seed: state.seed, name: state.name, avatar: state.avatar, answers: state.answers, goalIds: state.goalIds, tier: state.tier }, token);
    }
    if (state.screen === 'generating') {
      clearTimeout(genTimer);
      genTimer = setTimeout(() => {
        if (state.screen !== 'generating') return;
        state.screen = 'result';
        save();
        render();
        window.scrollTo(0, 0);
      }, 1500);
    }
  }

  /* ── navigation ─────────────────────── */
  function resume() {
    const qs = tierQs();
    const idx = qs.findIndex(q => !isAnswered(q));
    if (idx < 0) {
      if (state.goalIds.length >= 2) state.screen = 'result';
      else { state.screen = 'goals'; state.editingGoals = false; }
    } else {
      state.qIndex = idx; state.screen = 'quiz';
    }
    render();
    window.scrollTo(0, 0);
  }
  function startWithTier() {
    state.tierChosen = true; save();
    const qs = tierQs();
    const idx = qs.findIndex(q => !isAnswered(q));
    if (idx < 0) {
      if (state.goalIds.length >= 2) state.screen = 'result';
      else { state.screen = 'goals'; state.editingGoals = false; }
      render(); window.scrollTo(0, 0); return;
    }
    state.qIndex = idx;
    state.screen = 'quiz';
    render();
    window.scrollTo(0, 0);
  }
  function quizBack() {
    const qs = tierQs();
    const q = qs[state.qIndex];
    if (!q) { state.screen = 'tier'; render(); return; }
    if (state.qIndex <= 0) { state.screen = 'tier'; render(); window.scrollTo(0, 0); return; }
    state.qIndex -= 1;
    render();
    window.scrollTo(0, 0);
  }
  function selectAnswer(qid, val) {
    const q = D.questions.find(x => x.id === qid);
    if (!q) return;
    state.answers[qid] = val;
    save();
    const card = document.querySelector(`.likert-card[data-qid="${qid}"]`);
    if (card) {
      $$('.likert-opt', card).forEach(el => {
        const on = Number(el.dataset.val) === val;
        el.classList.toggle('is-selected', on);
        el.setAttribute('aria-checked', on ? 'true' : 'false');
      });
      const sel = $('#likertSelected');
      if (sel) { sel.textContent = `${t('quizSelectedLabel')} · ${R.scaleLabel(val, state.lang)}`; sel.classList.add('is-on'); }
      const next = document.querySelector('[data-action="quiz-next"]');
      if (next) next.disabled = false;
      const bar = document.querySelector('.likert-progress > span');
      if (bar) bar.style.width = Math.round(((state.qIndex + 1) / tierQs().length) * 100) + '%';
    }
    clearTimeout(advanceTimer);
    advanceTimer = setTimeout(() => { quizNext(); }, 320);
  }
  function quizNext() {
    const qs = tierQs();
    const q = qs[state.qIndex];
    if (!q || !isAnswered(q)) return;
    if (state.qIndex >= qs.length - 1) { finishQuiz(); return; }
    state.qIndex += 1;
    render();
    window.scrollTo(0, 0);
  }
  function finishQuiz() {
    if (!allAnswered()) {
      const idx = firstUnansweredIndex();
      if (idx >= 0) { state.qIndex = idx; state.screen = 'quiz'; render(); window.scrollTo(0, 0); }
      return;
    }
    state.editingGoals = false;
    state.screen = 'goals';
    render();
    window.scrollTo(0, 0);
  }
  function toggleGoal(id) {
    const cur = state.goalIds.slice();
    const i = cur.indexOf(id);
    if (i >= 0) cur.splice(i, 1);
    else if (cur.length >= 3) { toast(t('goalMaxToast')); return; }
    else cur.push(id);
    state.goalIds = cur;
    save();
    render();
  }
  function confirmGoals() {
    if (state.goalIds.length < 2) { toast(t('goalMinToast')); return; }
    if (state.editingGoals) {
      state.editingGoals = false;
      state.screen = 'result';
      save();
      render();
      toast(t('goalsSaved'));
      window.scrollTo(0, 0);
      return;
    }
    state.screen = 'generating';
    render();
    window.scrollTo(0, 0);
  }
  function goalsBack() {
    if (state.editingGoals) {
      state.editingGoals = false;
      state.screen = 'result';
      render();
      window.scrollTo(0, 0);
      return;
    }
    const qs = tierQs();
    state.qIndex = Math.max(0, qs.length - 1);
    state.screen = 'quiz';
    render();
    window.scrollTo(0, 0);
  }
  function shufflePoster() {
    if (!currentSpec) return;
    const cur = currentSpec;
    let nextSeed = state.seed, nextSpec = cur;
    for (let i = 0; i < 60; i++) {
      nextSeed = randSeed();
      nextSpec = P.buildSpec({ lang: state.lang, seed: nextSeed, name: state.name, avatar: state.avatar, answers: state.answers, goalIds: state.goalIds, tier: state.tier });
      // type, scores, adjectives and keywords are fixed by the answers — shuffle only layout & palette
      if (nextSpec.style.id !== cur.style.id || nextSpec.palette.id !== cur.palette.id) break;
    }
    state.seed = nextSeed;
    save();
    const y = window.scrollY;
    render();
    window.scrollTo(0, y);
  }
  function restart() {
    const keepLang = state.lang, keepName = state.name, keepAvatar = state.avatar;
    state = defaultState();
    state.lang = keepLang; state.name = keepName; state.avatar = keepAvatar;
    state.tierChosen = false;
    state.screen = 'tier';
    save();
    render();
    window.scrollTo(0, 0);
  }
  function makeMine() {
    try { history.replaceState(null, '', location.pathname); } catch (e) { /* ignore */ }
    const lang = state.lang;
    const own = loadSaved();
    state = defaultState();
    state.lang = lang;
    if (own && Object.keys(own.answers).length) {
      state = own;
      state.lang = lang;
      state.screen = 'cover';
      const qs = tierQs();
      const idx = qs.findIndex(q => !isAnswered(q));
      if (idx < 0) state.screen = state.goalIds.length >= 2 ? 'result' : 'goals';
      else { state.qIndex = idx; state.screen = 'quiz'; }
    } else {
      state.screen = 'identity';
    }
    save();
    render();
    window.scrollTo(0, 0);
  }
  function toggleLang() {
    state.lang = state.lang === 'zh' ? 'en' : 'zh';
    save();
    render();
  }

  /* ── exports ────────────────────────── */
  async function savePng() {
    const canvas = $('#resultCanvas');
    if (!canvas || !currentSpec) return;
    try {
      const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
      if (!blob) throw new Error('no blob');
      const filename = `yearpage-2026-${currentSpec.seedCode}.png`;
      if (isWeChat() || isIOS()) openSaveModal(blob, filename);
      else { downloadBlob(blob, filename); toast(t('savedToast')); }
    } catch (e) { toast(t('savedFail')); }
  }
  function openSaveModal(blob, filename) {
    const url = URL.createObjectURL(blob);
    const canShare = canShareFiles(blob, filename);
    const note = isWeChat() ? t('saveModalWechat') : (isIOS() ? t('saveModalIos') : t('saveModalAndroid'));
    openModal(`
      <button class="modal-x" type="button" data-action="close-modal" aria-label="${esc(t('ariaClose'))}">×</button>
      <p class="modal-kicker">${esc(t('resultLangNote'))}</p>
      <h3>${esc(t('saveModalTitle'))}</h3>
      <p class="modal-lead">${esc(t('saveModalTip'))}</p>
      <div class="save-img-wrap"><img src="${url}" alt="${esc(t('saveModalTitle'))}"></div>
      <p class="modal-note">${esc(note)}</p>
      ${isWeChat() ? `<p class="modal-fine">${esc(t('saveModalWechatNote'))}</p>` : ''}
      <div class="modal-actions">
        ${canShare ? `<button class="btn btn-ink" type="button" data-action="share-file">${esc(t('saveModalShare'))}</button>` : ''}
        <a class="btn btn-primary" href="${url}" download="${esc(filename)}">${esc(t('saveModalDownload'))}</a>
        <button class="btn btn-ghost" type="button" data-action="close-modal">${esc(t('saveModalClose'))}</button>
      </div>
    `, { type: 'save', blob, filename, urls: [url] });
  }
  async function shareFile() {
    if (!modalState || !modalState.blob) return;
    try {
      const file = new File([modalState.blob], modalState.filename, { type: modalState.blob.type });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: '岁页 YEARPAGE · 2026' });
      }
    } catch (e) { /* cancelled */ }
  }
  function buildDocxModel() {
    const spec = currentSpec || buildCurrent();
    const report = currentReport || spec;
    const qs = tierQs();
    return {
      lang: state.lang, name: spec.name, seedCode: spec.seedCode, styleName: tl(spec.style),
      tierLabel: tl(tierObj()), dateText: new Date().toISOString().slice(0, 10),
      code: report.code, code4: report.code4, typeName: report.typeName, typeNameZh: report.typeNameZh, typeNameEn: report.typeNameEn,
      temperamentName: report.temperamentName, temperamentDesc: report.temperamentDesc,
      identityName: report.identityName, identityDesc: report.identityDesc, identityVerdict: report.identityVerdict,
      typeVerdict: report.typeVerdict, verdict: report.verdict, desc: report.type.desc,
      adjectives: report.adjectives, keywords: report.keywords,
      emotionName: report.emotion.name, emotionDesc: report.emotion.desc,
      strengths: report.type.strengths, blindspots: report.type.blindspots, advice: report.type.advice,
      dims: report.dims.map(d => ({
        key: d.key, left: d.left, right: d.right, leftName: d.leftName, rightName: d.rightName,
        dimName: d.dimName, score: d.score, leftPct: d.leftPct, rightPct: d.rightPct,
        letter: d.letter, swing: d.swing, intensity: d.intensity, n: d.n,
        pusherLine: d.pusherLine, pushers: d.pushers,
        facets: d.facets.map(f => ({
          key: f.key, name: f.name, leftName: f.leftName, rightName: f.rightName,
          score: f.score, leftPct: f.leftPct, rightPct: f.rightPct,
          letter: f.letter, swing: f.swing, strength: f.strength, n: f.n, pushes: f.pushes
        }))
      })),
      dimEvidence: report.dimEvidence,
      answers: qs.map((q, i) => {
        const dm = dimMeta(q.dim), fm = facetMeta(q);
        return {
          n: i + 1,
          dim: dm ? (state.lang === 'zh' ? dm.zhName : dm.enName) : '',
          facet: fm ? (state.lang === 'zh' ? fm.zhName : fm.enName) : '',
          statement: tl(q.text),
          answer: isAnswered(q) ? R.scaleLabel(state.answers[q.id], state.lang) : t('noAnswer')
        };
      }),
      goals: report.goals
    };
  }
  function exportDocx() {
    try {
      const model = buildDocxModel();
      const blob = X.build(model);
      const filename = `yearpage-2026-${model.seedCode}.docx`;
      openDocxModal(blob, filename, model);
      if (!isWeChat()) { downloadBlob(blob, filename); toast(t('docxToast')); }
    } catch (e) { toast(t('docxFail')); }
  }
  function openDocxModal(blob, filename, model) {
    const url = URL.createObjectURL(blob);
    const canShare = canShareFiles(blob, filename);
    const tip = isWeChat() ? t('docxWechatTip') : (isIOS() ? t('docxIosTip') : (isAndroid() ? t('docxAndroidTip') : t('docxDesktopTip')));
    openModal(`
      <button class="modal-x" type="button" data-action="close-modal" aria-label="${esc(t('ariaClose'))}">×</button>
      <p class="modal-kicker">.docx · Office Open XML</p>
      <h3>${esc(t('docxModalTitle'))}</h3>
      <p class="modal-lead">${esc(t('docxModalLead'))}</p>
      <p class="modal-note">${esc(tip)}</p>
      ${isWeChat() ? `<p class="modal-fine">${esc(t('docxWechatLimit'))}</p>` : ''}
      <div class="modal-actions">
        <a class="btn btn-primary" href="${url}" download="${esc(filename)}">${esc(t('docxDownload'))}</a>
        ${canShare ? `<button class="btn btn-ink" type="button" data-action="share-file">${esc(t('docxShare'))}</button>` : ''}
        <button class="btn btn-ghost" type="button" data-action="copy-text">${esc(t('docxCopyText'))}</button>
        ${isWeChat() ? `<button class="btn btn-ghost" type="button" data-action="copy-link">${esc(t('copyLinkForBrowser'))}</button>` : ''}
        <button class="btn btn-ghost" type="button" data-action="close-modal">${esc(t('saveModalClose'))}</button>
      </div>
    `, { type: 'docx', blob, filename, model, urls: [url] });
  }
  async function shareLink() {
    const url = shareUrl();
    const title = state.lang === 'zh' ? '岁页 YEARPAGE · 2026 年度类型报告' : 'Yearpage · The 2026 Type Report';
    if (navigator.share) {
      try { await navigator.share({ title, text: t('sharedNote'), url }); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    const ok = await copyText(url);
    toast(ok ? t('resultCopyDone') : t('resultCopyFail'));
  }
  async function copyLink() {
    const ok = await copyText(shareUrl());
    toast(ok ? t('resultCopyDone') : t('resultCopyFail'));
  }
  function handleUpload(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { toast(t('identityErrorType')); return; }
    if (file.size > 15 * 1024 * 1024) { toast(t('identityErrorBig')); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = 512; c.height = 512;
        const ctx = c.getContext('2d');
        const s = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 512, 512);
        state.avatar = { type: 'image', dataUrl: c.toDataURL('image/jpeg', 0.86) };
        save();
        render();
      };
      img.onerror = () => toast(t('identityErrorType'));
      img.src = reader.result;
    };
    reader.onerror = () => toast(t('identityErrorType'));
    reader.readAsDataURL(file);
  }

  /* ── events ─────────────────────────── */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    switch (action) {
      case 'home': state.screen = 'cover'; render(); window.scrollTo(0, 0); break;
      case 'how': openHowModal(); break;
      case 'toggle-lang': toggleLang(); break;
      case 'start': state.screen = 'identity'; render(); window.scrollTo(0, 0); break;
      case 'resume': resume(); break;
      case 'identity-next': state.screen = 'tier'; save(); render(); window.scrollTo(0, 0); break;
      case 'avatar-preset': state.avatar = { type: 'preset', id: el.dataset.id }; save(); render(); break;
      case 'tier-select': {
        const prev = state.tier;
        state.tier = el.dataset.id; state.tierChosen = true; save(); render();
        if (prev !== state.tier && Object.keys(state.answers).length) toast(t('tierChanged', { tier: tl(tierObj()) }));
        break;
      }
      case 'tier-back': state.screen = 'identity'; render(); window.scrollTo(0, 0); break;
      case 'tier-start': startWithTier(); break;
      case 'answer': selectAnswer(el.dataset.qid, Number(el.dataset.val)); break;
      case 'quiz-back': quizBack(); break;
      case 'quiz-next': quizNext(); break;
      case 'quiz-change-tier': state.screen = 'tier'; render(); window.scrollTo(0, 0); break;
      case 'goals-toggle': toggleGoal(el.dataset.id); break;
      case 'goals-cta': confirmGoals(); break;
      case 'goals-back': goalsBack(); break;
      case 'shuffle': shufflePoster(); break;
      case 'save-png': savePng(); break;
      case 'export-docx': exportDocx(); break;
      case 'share': shareLink(); break;
      case 'copy-link': copyLink(); break;
      case 'restart': restart(); break;
      case 'edit-goals': state.editingGoals = true; state.screen = 'goals'; render(); window.scrollTo(0, 0); break;
      case 'make-mine': makeMine(); break;
      case 'close-modal': closeModal(); break;
      case 'backdrop-close': if (e.target.classList.contains('modal-backdrop')) closeModal(); break;
      case 'share-file': shareFile(); break;
      case 'copy-text':
        if (modalState && modalState.model) {
          copyText(X.plainText(modalState.model)).then(ok => toast(ok ? t('docxCopied') : t('resultCopyFail')));
        }
        break;
    }
  });
  document.addEventListener('input', (e) => {
    if (e.target && e.target.id === 'nameInput') { state.name = e.target.value.slice(0, 20); save(); }
  });
  document.addEventListener('change', (e) => {
    if (e.target && e.target.id === 'avatarFile') {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (f) handleUpload(f);
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalState) { closeModal(); return; }
    if (state.screen !== 'quiz' || modalState) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const opts = Array.from(document.querySelectorAll('.likert-opt'));
      if (!opts.length) return;
      e.preventDefault();
      let idx = opts.findIndex(el => el === document.activeElement);
      if (idx < 0) {
        const sel = opts.findIndex(el => el.classList.contains('is-selected'));
        idx = sel >= 0 ? sel : 3;
      } else {
        idx = Math.max(0, Math.min(opts.length - 1, idx + (e.key === 'ArrowRight' ? 1 : -1)));
      }
      opts[idx].focus();
      return;
    }
    if (/^[1-7]$/.test(e.key)) {
      const qs = tierQs();
      const q = qs[state.qIndex];
      if (q) { e.preventDefault(); selectAnswer(q.id, Number(e.key) - 4); }
    }
  });

  /* ── init ───────────────────────────── */
  function init() {
    const params = new URLSearchParams(location.search);
    const r = params.get('r');
    const decoded = r ? decodeShare(r) : null;
    if (decoded) {
      const s = defaultState();
      s.lang = decoded.l === 'en' ? 'en' : 'zh';
      s.name = String(decoded.n || '').slice(0, 20);
      s.avatar = { type: 'preset', id: P.avatarIds.includes(decoded.p) ? decoded.p : 'sun' };
      s.answers = sanitizeAnswers(decoded.a);
      s.tier = D.tiers.some(x => x.id === decoded.t) ? decoded.t : 'normal';
      s.tierChosen = true;
      s.goalIds = Array.isArray(decoded.g) ? decoded.g.filter(id => typeof id === 'string').slice(0, 3) : [];
      s.seed = (decoded.s >>> 0) || 20261231;
      s.fromShare = true;
      s.screen = 'result';
      state = s;
    } else {
      const saved = loadSaved();
      if (saved) state = saved;
      state.screen = 'cover';
    }
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
