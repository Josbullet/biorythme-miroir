// Biorythme Miroir — interface (étape 1)
(function () {
  const { CURVES, daysSinceBirth, value, percent, isMidlineCritical, curvesCross, phase } = Bio;
  const KEY = 'biorythme-miroir-v1';
  const $ = (id) => document.getElementById(id);
  const MONTHS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];

  // ---------- état ----------
  const pad = (x) => String(x).padStart(2, '0');
  const iso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
  const now = new Date();
  const todayIso = iso(now.getFullYear(), now.getMonth(), now.getDate());

  let state = load();
  let view = { y: now.getFullYear(), m: now.getMonth(), day: now.getDate() };

  function load() {
    const def = { people: [], current: null, cross: true,
      visible: Object.fromEntries(CURVES.map(c => [c.id, c.main])) };
    try { return Object.assign(def, JSON.parse(localStorage.getItem(KEY)) || {}); }
    catch (e) { return def; }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
  const person = () => state.people.find(p => p.id === state.current) || null;
  const fmtPct = (v) => v.toFixed(2).replace('.', ',') + ' %';
  const fmtDate = (s) => { const [y, m, d] = s.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
  const daysIn = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

  // ---------- graphique ----------
  const W = 1000, R = 14, T = 20;
  let L = 34, H = 460, B = 44, PH = H - T - B, PW = W - L - R;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };

  function drawChart() {
    const svg = $('chart');
    svg.innerHTML = '';
    const nd = daysIn(view.y, view.m);
    const x = (d) => L + ((d - 1) / (nd - 1)) * PW;          // d = jour du mois (réel)
    const y = (pct) => T + (1 - pct / 100) * PH;
    const narrow = svg.clientWidth && svg.clientWidth < 640;
    L = narrow ? 66 : 34; PW = W - L - R; H = narrow ? 820 : 460; B = narrow ? 60 : 44; PH = H - T - B;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const fs = narrow ? 2 : 1; // agrandit les textes sur petit écran

    // fond organique
    const defs = el('defs', {}, svg);
    const g = el('linearGradient', { id: 'bg', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: '0', 'stop-color': '#F6EFE2' }, g);
    el('stop', { offset: '.5', 'stop-color': '#FBF7EF' }, g);
    el('stop', { offset: '1', 'stop-color': '#F1E8D8' }, g);
    el('rect', { x: L, y: T, width: PW, height: PH, rx: 18, fill: 'url(#bg)' }, svg);

    // zones haute / basse
    el('text', { x: L + 10, y: T + 18 * fs + 4, 'font-size': 15 * fs, fill: '#B9A88F', 'font-family': 'Georgia,serif', 'font-style': 'italic' }, svg).textContent = 'phase haute';
    el('text', { x: L + 10, y: T + PH - 12, 'font-size': 15 * fs, fill: '#B9A88F', 'font-family': 'Georgia,serif', 'font-style': 'italic', opacity: .8 }, svg).textContent = 'phase basse';

    // jours
    for (let d = 1; d <= nd; d++) {
      const dt = new Date(Date.UTC(view.y, view.m, d));
      const weekend = dt.getUTCDay() === 0 || dt.getUTCDay() === 6;
      el('line', { x1: x(d), x2: x(d), y1: T + 6, y2: T + PH - 6, stroke: weekend ? '#E6D9C3' : '#EFE6D6', 'stroke-width': weekend ? 2 : 1 }, svg);
      const show = !narrow || d === 1 || d % 5 === 0;
      if (show) {
        el('text', { x: x(d), y: H - (narrow ? 18 : 16), 'text-anchor': 'middle', 'font-size': narrow ? 30 : 15,
          fill: iso(view.y, view.m, d) === todayIso ? '#7A5C3E' : '#9C8C77',
          'font-weight': iso(view.y, view.m, d) === todayIso ? 700 : 400 }, svg).textContent = d;
      }
    }
    // ligne médiane
    el('line', { x1: L, x2: L + PW, y1: y(50), y2: y(50), stroke: '#C9B79C', 'stroke-width': 1.5, 'stroke-dasharray': '2 6', 'stroke-linecap': 'round' }, svg);
    el('text', { x: L - 6, y: y(50) + 5, 'text-anchor': 'end', 'font-size': 13 * fs, fill: '#B9A88F' }, svg).textContent = '50';
    el('text', { x: L - 6, y: T + 10, 'text-anchor': 'end', 'font-size': 13 * fs, fill: '#B9A88F' }, svg).textContent = '100';
    el('text', { x: L - 6, y: T + PH, 'text-anchor': 'end', 'font-size': 13 * fs, fill: '#B9A88F' }, svg).textContent = '0';

    const p = person();
    if (!p) {
      el('text', { x: W / 2, y: H / 2, 'text-anchor': 'middle', 'font-size': 22, fill: '#9C8C77', 'font-family': 'Georgia,serif' }, svg)
        .textContent = 'Ajoutez une personne pour voir ses courbes';
      return;
    }

    // jour choisi
    const sx = x(view.day);
    el('rect', { x: sx - 9, y: T + 4, width: 18, height: PH - 8, rx: 9, fill: '#7A5C3E', opacity: .08 }, svg);
    el('line', { x1: sx, x2: sx, y1: T + 4, y2: T + PH - 4, stroke: '#7A5C3E', 'stroke-width': 1.5, opacity: .55 }, svg);

    const n0 = daysSinceBirth(p.birth, iso(view.y, view.m, 1)) - 1; // n du jour 1 = n0 + 1
    const vis = CURVES.filter(c => state.visible[c.id]);

    // courbes
    for (const c of vis) {
      let dPath = '';
      for (let t = 1; t <= nd + 1e-9; t += 0.2) {
        const px = x(t), py = y(((Math.sin(2 * Math.PI * (n0 + t) / c.period)) + 1) * 50);
        dPath += (dPath ? ' L' : 'M') + px.toFixed(1) + ' ' + py.toFixed(1);
      }
      el('path', { d: dPath, fill: 'none', stroke: c.color, 'stroke-width': (c.main ? 4.2 : 3) * (narrow ? 1.6 : 1), 'stroke-linecap': 'round',
        'stroke-linejoin': 'round', opacity: c.main ? .95 : .8, 'stroke-dasharray': c.main ? '' : '1 0' }, svg);
    }

    // croisements entre courbes (anneaux)
    if (state.cross) {
      const mains = vis.filter(c => c.main); // comme l'app de référence : courbes principales seulement
      for (let i = 0; i < mains.length; i++) for (let j = i + 1; j < mains.length; j++) {
        const a = mains[i], b = mains[j];
        for (let d = 1; d < nd; d++) {
          const n = n0 + d;
          if (!curvesCross(a.period, b.period, n)) continue;
          const fa = value(a.period, n) - value(b.period, n), fb = value(a.period, n + 1) - value(b.period, n + 1);
          const t = Math.abs(fa) < 1e-9 ? 0 : fa / (fa - fb);
          const vx = d + t, vv = (value(a.period, n0 + vx) + 1) * 50;
          el('circle', { cx: x(vx), cy: y(vv), r: narrow ? 10 : 6, fill: '#FBF7EF', stroke: '#7A5C3E', 'stroke-width': narrow ? 3 : 2, opacity: .85 }, svg);
        }
      }
    }
    // jours critiques sur la ligne médiane (pastilles)
    for (const c of vis) {
      for (let d = 1; d < nd + 1; d++) {
        const n = n0 + d;
        if (!isMidlineCritical(c.period, n)) continue;
        const fa = value(c.period, n), fb = value(c.period, n + 1);
        const t = Math.abs(fa) < 1e-9 ? 0 : fa / (fa - fb);
        if (d + t > nd) continue;
        el('ellipse', { cx: x(d + t), cy: y(50), rx: narrow ? 15 : 9, ry: narrow ? 11 : 6.5, fill: c.color, stroke: '#FBF7EF', 'stroke-width': 2 }, svg);
      }
    }

    // zone tactile
    const hit = el('rect', { x: 0, y: 0, width: W, height: H, fill: 'transparent' }, svg);
    const pick = (ev) => {
      const r = svg.getBoundingClientRect();
      const px = ((ev.clientX - r.left) / r.width) * W;
      view.day = Math.min(nd, Math.max(1, Math.round(1 + ((px - L) / PW) * (nd - 1))));
      render();
    };
    hit.addEventListener('pointerdown', (ev) => { pick(ev); hit.setPointerCapture(ev.pointerId); });
    hit.addEventListener('pointermove', (ev) => { if (ev.buttons) pick(ev); });
  }

  // ---------- panneau du jour ----------
  function drawSide() {
    const p = person();
    const dIso = iso(view.y, view.m, view.day);
    $('dayTitle').textContent = fmtDate(dIso) + (dIso === todayIso ? ' · aujourd’hui' : '');
    const rows = $('rows');
    rows.innerHTML = '';
    let n = null;
    if (p) {
      n = daysSinceBirth(p.birth, dIso);
      $('dayAge').textContent = n >= 0 ? `${n.toLocaleString('fr-FR')}ᵉ jour de vie de ${p.name}` : 'Date antérieure à la naissance';
    } else $('dayAge').textContent = '';

    const addSep = (txt) => { const s = document.createElement('div'); s.className = 'sep'; s.textContent = txt; rows.appendChild(s); };
    addSep('Courbes principales');
    CURVES.forEach((c, i) => {
      if (i === 3) addSep('Courbes complémentaires');
      const on = !!state.visible[c.id];
      const row = document.createElement('div');
      row.className = 'row' + (on ? '' : ' off');
      const crit = p && n >= 0 && isMidlineCritical(c.period, n);
      const ph = p && n >= 0 ? phase(c.period, n) : '';
      row.innerHTML = `<span class="swatch" style="background:${c.color}"></span>
        <span class="name"><b>${c.label}</b><span>cycle ${c.period} j${ph ? ' · ' + ph : ''}</span></span>
        <span class="pct${crit ? ' crit' : ''}">${p && n >= 0 ? fmtPct(percent(c.period, n)) : '—'}</span>`;
      const t = document.createElement('button');
      t.className = 'toggle'; t.style.setProperty('--c', c.color);
      t.setAttribute('aria-pressed', on); t.setAttribute('aria-label', 'Afficher ' + c.label);
      t.onclick = () => { state.visible[c.id] = !on; save(); render(); };
      row.appendChild(t);
      rows.appendChild(row);
    });
    $('avg').textContent = p && n >= 0
      ? fmtPct(CURVES.filter(c => c.main).reduce((s, c) => s + percent(c.period, n), 0) / 3) : '—';
  }

  function render() {
    $('monthTitle').textContent = `${MONTHS[view.m]} ${view.y}`;
    const p = person();
    $('personName').textContent = p ? p.name : 'Ajouter une personne';
    $('personDot').textContent = p ? p.name.trim().charAt(0).toUpperCase() : '+';
    $('optCross').setAttribute('aria-pressed', state.cross);
    $('crossNote').style.display = state.cross ? '' : 'none';
    drawChart();
    drawSide();
  }

  // ---------- navigation ----------
  function shiftMonth(k) {
    let m = view.m + k, y = view.y;
    if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; }
    view = { y, m, day: Math.min(view.day, daysIn(y, m)) };
    render();
  }
  $('prevM').onclick = () => shiftMonth(-1);
  $('nextM').onclick = () => shiftMonth(1);
  $('todayBtn').onclick = () => { view = { y: now.getFullYear(), m: now.getMonth(), day: now.getDate() }; render(); };
  $('optCross').onclick = () => { state.cross = !state.cross; save(); render(); };
  document.addEventListener('keydown', (e) => {
    if ($('dlg').open) return;
    if (e.key === 'ArrowLeft') { if (view.day > 1) { view.day--; render(); } else { shiftMonth(-1); view.day = daysIn(view.y, view.m); render(); } }
    if (e.key === 'ArrowRight') { if (view.day < daysIn(view.y, view.m)) { view.day++; render(); } else { shiftMonth(1); view.day = 1; render(); } }
  });
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(render, 120); });

  // ---------- personnes ----------
  const dlg = $('dlg');
  function drawPeople() {
    const list = $('plist');
    list.innerHTML = '';
    if (!state.people.length) { list.innerHTML = '<div class="empty">Aucune personne pour l’instant.<br>Ajoutez un nom et une date de naissance.</div>'; return; }
    [...state.people].sort((a, b) => a.name.localeCompare(b.name, 'fr')).forEach(p => {
      const it = document.createElement('div');
      it.className = 'pitem' + (p.id === state.current ? ' sel' : '');
      const who = document.createElement('div'); who.className = 'who';
      who.innerHTML = `<b></b><span>${fmtDate(p.birth)}</span>`; who.querySelector('b').textContent = p.name;
      who.onclick = () => { state.current = p.id; save(); dlg.close(); render(); };
      const ed = document.createElement('button'); ed.className = 'icon-btn'; ed.textContent = 'Modifier';
      ed.onclick = () => { $('fName').value = p.name; $('fBirth').value = p.birth; $('fId').value = p.id; $('saveBtn').textContent = 'Enregistrer'; $('fName').focus(); };
      const del = document.createElement('button'); del.className = 'icon-btn'; del.textContent = 'Supprimer';
      del.onclick = () => {
        if (!del.dataset.armed) { del.dataset.armed = '1'; del.textContent = 'Confirmer ?'; del.style.color = '#B23A2A';
          setTimeout(() => { delete del.dataset.armed; del.textContent = 'Supprimer'; del.style.color = ''; }, 3000); return; }
        state.people = state.people.filter(q => q.id !== p.id);
        if (state.current === p.id) state.current = state.people[0] ? state.people[0].id : null;
        save(); drawPeople(); render();
      };
      it.append(who, ed, del);
      list.appendChild(it);
    });
  }
  function resetForm() { $('addForm').reset(); $('fId').value = ''; $('saveBtn').textContent = 'Ajouter'; }
  $('personBtn').onclick = () => { resetForm(); drawPeople(); dlg.showModal(); };
  $('closeDlg').onclick = () => dlg.close();
  $('addForm').onsubmit = (e) => {
    e.preventDefault();
    const name = $('fName').value.trim(), birth = $('fBirth').value, id = $('fId').value;
    if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(birth)) return;
    if (id) Object.assign(state.people.find(p => p.id === id), { name, birth });
    else { const nid = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); state.people.push({ id: nid, name, birth }); state.current = nid; }
    save(); resetForm(); drawPeople(); render();
  };

  render();
  if (!state.people.length) { drawPeople(); dlg.showModal(); }

  // ---------- hors ligne ----------
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
