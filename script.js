{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ICON = {
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>',
    github: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-4 1.3-4-2-6-2.5m12 4.5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
  };
  const STATUS = { github: 'On GitHub', progress: 'In progress', soon: 'Repo coming soon', internal: 'Internal · not public' };

  /* ---------- Toast ---------- */
  const toastEl = $('#toast');
  let toastT;
  const toast = msg => {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), 2400);
  };

  /* ---------- Ripple on every button ---------- */
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn');
    if (!b || reduce) return;
    const r = b.getBoundingClientRect();
    const d = Math.max(r.width, r.height) * 1.2;
    const s = document.createElement('span');
    s.className = 'ripple';
    s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.appendChild(s);
    s.addEventListener('animationend', () => s.remove());
  });

  /* ---------- Magnetic buttons ---------- */
  const magnet = el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left - r.width / 2) * 0.25 + 'px');
      el.style.setProperty('--my', (e.clientY - r.top - r.height / 2) * 0.35 + 'px');
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--mx', '0px');
      el.style.setProperty('--my', '0px');
    });
  };

  /* ---------- Card tilt + spotlight ---------- */
  const tilt = (el, max = 7) => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--x', x * 100 + '%');
      el.style.setProperty('--y', y * 100 + '%');
      if (reduce) return;
      el.style.setProperty('--ry', (x - 0.5) * max * 2 + 'deg');
      el.style.setProperty('--rx', (0.5 - y) * max * 2 + 'deg');
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    });
  };
  if (fine) {
    $$('.magnet').forEach(magnet);
    $$('[data-tilt]').forEach(el => tilt(el, 8));
  }

  /* ---------- Copy email ---------- */
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-copy]');
    if (!b) return;
    try {
      await navigator.clipboard.writeText(b.dataset.copy);
      b.classList.add('done');
      toast('Email copied to clipboard');
      setTimeout(() => b.classList.remove('done'), 1800);
    } catch {
      toast('Could not copy automatically. Email: ' + b.dataset.copy);
    }
  });

  /* ---------- Navigation pill + active section ---------- */
  const links = $('#links'), pill = $('.pill', links);
  const movePill = a => {
    // the link under the pill gets contrasting text (gold pill in Burgundy, lime pill in Forest)
    $$('a', links).forEach(x => x.classList.toggle('pilled', x === a));
    if (!a) { pill.style.opacity = 0; return; }
    pill.style.opacity = 1;
    pill.style.width = a.offsetWidth + 'px';
    pill.style.transform = `translateX(${a.offsetLeft}px)`;
  };
  $$('a', links).forEach(a => a.addEventListener('pointerenter', () => movePill(a)));
  links.addEventListener('pointerleave', () => movePill($('a.active', links)));
  const secIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      $$('a', links).forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
      movePill($('a.active', links));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => secIO.observe(s));

  /* ---------- Projects: filters + skeleton shimmer ---------- */
  const grid = $('#grid'), filters = $('#filters');
  const cats = ['All', ...new Set(PROJECTS.map(p => p.category))];
  let cur = 'All', loadT;

  filters.innerHTML = cats.map(c => {
    const n = c === 'All' ? PROJECTS.length : PROJECTS.filter(p => p.category === c).length;
    return `<button class="fchip${c === cur ? ' on' : ''}" data-cat="${esc(c)}" aria-pressed="${c === cur}">${esc(c)}<span>${n}</span></button>`;
  }).join('');

  const skeleton = n => Array.from({ length: n }, () => `
    <div class="card skel" aria-hidden="true">
      <div class="thumb sk"></div>
      <div class="body"><i class="sk w40"></i><i class="sk h w80"></i><i class="sk w95"></i><i class="sk w60"></i></div>
    </div>`).join('');


  /* ---------- Project thumbnails: small charts drawn from each project's results ---------- */
  const svg = (inner) => `<svg class="viz" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${inner}</svg>`;
  const dl = (i) => `style="animation-delay:${0.15 + i * 0.12}s"`;
  const VIZ = {
    sentiment() {   // real label shares from the notebook
      const rows = [['Negative', 42.5], ['Neutral', 13.7], ['Positive', 43.9]];
      return svg(`<text x="24" y="58" class="t-sm">Lexicon label share</text>` + rows.map(([n, v], i) => {
        const y = 82 + i * 36, w = (v / 50) * 150;
        return `<text x="24" y="${y + 4}">${n}</text>
          <rect class="trk" x="98" y="${y - 7}" width="150" height="14" rx="7"/>
          <rect class="${i === 2 ? 'hi' : 'ink'} g" ${dl(i)} x="98" y="${y - 7}" width="${w}" height="14" rx="7" ${i === 1 ? 'opacity=".55"' : ''}/>
          <text x="296" y="${y + 4}" text-anchor="end">${v}%</text>`;
      }).join(''));
    },
    rmse() {        // real RMSE / random walk by horizon
      const v = [[1, .964], [3, .945], [6, .922], [12, .770]], base = 176, sc = 105;
      const yRW = base - sc;
      return svg(`<text x="24" y="52" class="t-sm">RMSE relative to random walk</text>
        <line class="ln dash" x1="40" x2="296" y1="${yRW}" y2="${yRW}"/>
        <text x="296" y="${yRW - 6}" text-anchor="end" class="t-sm">Random walk = 1</text>` + v.map(([h, r], i) => {
        const x = 58 + i * 62, hgt = r * sc;
        return `<rect class="${i === 3 ? 'hi' : 'ink'} gy" ${dl(i)} x="${x}" y="${base - hgt}" width="34" height="${hgt}" rx="6" ${i < 3 ? 'opacity=".55"' : ''}/>
          ${i === 3 ? `<text x="${x + 17}" y="${base - hgt - 8}" text-anchor="middle">${r.toFixed(2)}</text>` : ''}
          <text x="${x + 17}" y="${base + 16}" text-anchor="middle" class="t-sm">${h} m</text>`;
      }).join(''));
    },
    dashboard() {   // stylised Power BI page (no company data)
      const tiles = [24, 118, 212].map((x, i) => `<rect class="ink" x="${x}" y="46" width="84" height="40" rx="8" opacity=".18"/>
        <rect class="${i === 0 ? 'hi' : 'ink'} g" ${dl(i)} x="${x + 10}" y="56" width="${[46, 38, 52][i]}" height="8" rx="4"/>
        <rect class="ink" x="${x + 10}" y="70" width="30" height="6" rx="3" opacity=".5"/>`).join('');
      const bars = [44, 62, 38, 74, 56, 80].map((h, i) => `<rect class="${i === 5 ? 'hi' : 'ink'} gy" ${dl(i)} x="${30 + i * 22}" y="${180 - h}" width="14" height="${h}" rx="4" ${i === 5 ? '' : 'opacity=".55"'}/>`).join('');
      return svg(tiles + bars + `<rect class="ink" x="176" y="98" width="120" height="82" rx="8" opacity=".14"/>
        <polyline class="ln hi-s d" pathLength="1" points="186,166 204,150 222,156 240,132 258,138 276,116 288,110"/>`);
    },
    demand() {      // hourly load: actual vs forecast
      const pts = (shift, amp) => Array.from({ length: 49 }, (_, k) => {
        const t = k / 48 * 2 * Math.PI * 2;
        return `${(20 + k * 5.83).toFixed(1)},${(128 - amp * Math.sin(t - 1.6) - 10 * Math.sin(2 * t) + shift).toFixed(1)}`;
      }).join(' ');
      return svg(`<text x="24" y="52" class="t-sm">Daily orders · actual vs forecast</text>
        <polyline class="ln d" pathLength="1" points="${pts(0, 30)}"/>
        <polyline class="ln hi-s dash" points="${pts(4, 27)}"/>
        <rect class="hi" x="196" y="160" width="102" height="24" rx="12"/><text x="247" y="176" text-anchor="middle" class="on-hi">WAPE −21%</text>`);
    },
    roc() {         // ROC curve, CV AUC 0.994
      return svg(`<rect class="trk" x="40" y="46" width="250" height="130" rx="6" opacity=".1"/>
        <line class="ln dash" x1="40" y1="176" x2="290" y2="46"/>
        <path class="ln hi-s d" pathLength="1" d="M40 176 C42 70 60 50 290 47"/>
        <text x="282" y="160" text-anchor="end">ROC-AUC 0.994</text>
        <text x="40" y="192" class="t-sm">False positive rate →</text>`);
    },
    mape() {        // out-of-fold MAPE before / after
      const base = 176, sc = 86;
      return svg(`<text x="24" y="52" class="t-sm">Out-of-fold MAPE</text>
        <rect class="ink gy" ${dl(0)} x="80" y="${base - 1.021 * sc}" width="56" height="${1.021 * sc}" rx="8" opacity=".55"/>
        <rect class="hi gy" ${dl(1)} x="184" y="${base - .825 * sc}" width="56" height="${.825 * sc}" rx="8"/>
        <text x="108" y="${base - 1.021 * sc - 8}" text-anchor="middle">1.021</text>
        <text x="212" y="${base - .825 * sc - 8}" text-anchor="middle">0.825</text>
        <text x="108" y="192" text-anchor="middle" class="t-sm">baseline</text><text x="212" y="192" text-anchor="middle" class="t-sm">tuned</text>
        <path class="ln" d="M146 112 Q160 100 174 112" /><text x="160" y="96" text-anchor="middle">−19%</text>`);
    },
    drivers() {     // strongest drivers in order (lengths are illustrative)
      const rows = [['City', 1], ['Recency', .78], ['Tenure', .62]];
      return svg(`<text x="24" y="58" class="t-sm">Strongest repurchase drivers</text>` + rows.map(([n, v], i) => {
        const y = 84 + i * 34;
        return `<text x="24" y="${y + 4}">${n}</text>
          <rect class="${i === 0 ? 'hi' : 'ink'} g" ${dl(i)} x="98" y="${y - 8}" width="${v * 190}" height="16" rx="8" ${i ? 'opacity=".55"' : ''}/>`;
      }).join(''));
    },
    stock() {       // illustrative price path vs one-step random-walk forecast
      let p = 130, seed = 11;
      const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      const closes = [], parts = [];
      for (let k = 0; k < 18; k++) {
        const o = p; p = Math.max(62, Math.min(176, p + (rnd() - .46) * 62));
        const x = 34 + k * 15, top = Math.min(o, p) - 4 - rnd() * 8, bot = Math.max(o, p) + 4 + rnd() * 8;
        closes.push([x, p]);
        parts.push(`<line class="ln" x1="${x}" x2="${x}" y1="${top.toFixed(1)}" y2="${bot.toFixed(1)}" stroke-width="1.4" opacity=".7"/>
          <rect class="${p < o ? 'hi' : 'ink'} gy" ${dl(k * .4)} x="${x - 5}" y="${Math.min(o, p).toFixed(1)}" width="10" height="${Math.max(3, Math.abs(p - o)).toFixed(1)}" rx="2" ${p < o ? '' : 'opacity=".6"'}/>`);
      }
      const rw = closes.slice(0, -1).map(([x, c], k) => `${closes[k + 1][0]},${c.toFixed(1)}`).join(' ');
      return svg(`<text x="24" y="48" class="t-sm">Daily candles · dashed = random-walk forecast</text>${parts.join('')}
        <polyline class="ln dash" points="${rw}"/>`);
    }
  };
  ICON.plus = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  ICON.image = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.6"/></svg>';
  const bySlug = s => PROJECTS.find(p => p.slug === s);
  const artFor = p => `<div class="art v${PROJECTS.indexOf(p) % 3}">${VIZ[p.viz] ? VIZ[p.viz]() : ''}</div>`;
  const badgeFor = p => `<span class="status ${esc(p.status)}">${p.status === 'github' ? ICON.github : ''}${esc(STATUS[p.status] || '')}</span>`;
  let skill = null;   // active skill from the About section

  const card = (p, i) => {
    const link = p.status === 'github' && p.repo;
    const n = (p.images || []).length;
    const match = skill && (p.skills || []).includes(skill);
    return `
    <article class="card in${match ? ' match' : ''}" style="--d:${i * 70}ms" data-slug="${esc(p.slug)}">
      <button class="thumb" type="button" data-open="${esc(p.slug)}" tabindex="-1" aria-hidden="true">
        ${badgeFor(p)}${artFor(p)}
        ${n ? `<span class="thumb-count">${ICON.image}${n} charts</span>` : ''}
        <span class="thumb-cta">${ICON.plus}Open case study</span>
      </button>
      <div class="body">
        <p class="meta">${esc(p.category)} · ${esc(p.period)}</p>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.desc)}</p>
        <div class="metrics">${(p.metrics || []).map(m => `<div><b title="${esc(m.value)}">${esc(m.value)}</b><span>${esc(m.label)}</span></div>`).join('')}</div>
        <ul class="tags">${(p.tags || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul>
        <div class="actions">
          <button class="more" type="button" data-open="${esc(p.slug)}">Case study ${ICON.plus}</button>
          ${link ? `<a class="more" href="${esc(p.repo)}" target="_blank" rel="noopener">${ICON.github}Code ${ICON.arrow}</a>`
                 : `<span class="more off">${esc(STATUS[p.status] || '')}</span>`}
        </div>
      </div>
    </article>`;
  };

  const skillBar = $('#skillFilter');
  const currentList = () => skill ? PROJECTS.filter(p => (p.skills || []).includes(skill))
                              : cur === 'All' ? PROJECTS : PROJECTS.filter(p => p.category === cur);
  const render = (delay = 1200) => {
    const list = currentList();
    grid.setAttribute('aria-busy', 'true');
    grid.innerHTML = skeleton(Math.min(list.length || 3, 6));
    clearTimeout(loadT);
    loadT = setTimeout(() => {
      grid.innerHTML = list.length ? list.map(card).join('') : '<p class="empty">No projects in this category yet.</p>';
      grid.removeAttribute('aria-busy');
      $$('.card', grid).forEach(c => {
        c.addEventListener('animationend', () => c.classList.remove('in'), { once: true });
        if (fine) tilt(c, 5);
      });
    }, reduce ? 150 : delay);
  };
  const setCat = c => {
    cur = c;
    $$('.fchip', filters).forEach(x => { const on = x.dataset.cat === c; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
  };
  filters.addEventListener('click', e => {
    const b = e.target.closest('.fchip');
    if (!b || (b.dataset.cat === cur && !skill)) return;
    setSkill(null, false);
    setCat(b.dataset.cat);
    render(550);
  });
  // Whole card opens the case study (links inside keep working)
  grid.addEventListener('click', e => {
    if (e.target.closest('a')) return;
    const c = e.target.closest('.card[data-slug]');
    if (c) openProject(c.dataset.slug);
  });
  render();

  /* ---------- Experience: tabs + timeline ---------- */
  const tl = $('#timeline'), tabs = $('.tabs'), tabPill = $('.tab-pill', tabs);
  const LISTS = { work: EXPERIENCE, activity: ACTIVITIES };
  const drawTimeline = (key, animate) => {
    tl.innerHTML = LISTS[key].map(x => `
      <li class="tl">
        <span class="tl-dot" aria-hidden="true"></span>
        <div class="tl-card">
          <div class="tl-top"><h3>${esc(x.role)}</h3><span>${esc(x.period)}</span></div>
          <p class="tl-org">${esc(x.org)}</p>
          <ul>${x.points.map(pt => `<li>${esc(pt)}</li>`).join('')}</ul>
        </div>
      </li>`).join('');
    tl.classList.toggle('swap', !!animate);
  };
  const moveTab = b => {
    tabPill.style.width = b.offsetWidth + 'px';
    tabPill.style.transform = `translateX(${b.offsetLeft - 4}px)`;
  };
  tabs.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.getAttribute('aria-selected') === 'true') return;
    $$('button', tabs).forEach(x => x.setAttribute('aria-selected', x === b));
    moveTab(b); drawTimeline(b.dataset.tab, !reduce);
  });
  drawTimeline('work', false);
  const initTab = () => moveTab($('button[aria-selected=true]', tabs));
  initTab(); addEventListener('resize', initTab);
  document.fonts?.ready.then(initTab);

  /* ---------- Skills (interactive) + certifications ---------- */
  const usedBy = s => PROJECTS.filter(p => (p.skills || []).includes(s));
  const skillsEl = $('#skills-groups');
  // Only skills used by at least one project are shown; the rest stay hidden until a project uses them
  skillsEl.innerHTML = Object.entries(SKILLS)
    .map(([g, items]) => [g, items.filter(s => usedBy(s).length)])
    .filter(([, items]) => items.length)
    .map(([g, items]) => `
    <div class="sgroup"><p class="meta">${esc(g)}</p>
      <ul class="skills">${items.map(s => {
        const n = usedBy(s).length;
        return `<li><button class="skill" type="button" data-skill="${esc(s)}" aria-pressed="false" title="${n} project${n > 1 ? 's' : ''} use${n > 1 ? '' : 's'} ${esc(s)}">${esc(s)}<span>${n}</span></button></li>`;
      }).join('')}</ul></div>`).join('');
  function setSkill(s, go = true) {
    skill = s;
    $$('.skill[data-skill]').forEach(b => b.setAttribute('aria-pressed', b.dataset.skill === s));
    if (s) {
      const n = usedBy(s).length;
      setCat('All');
      skillBar.innerHTML = `<span>Showing <b>${n}</b> project${n > 1 ? 's' : ''} that use <mark>${esc(s)}</mark></span>
        <button class="clear" type="button">Clear ${ICON.plus}</button>`;
      skillBar.hidden = false;
    } else {
      skillBar.hidden = true;
    }
    if (go) {
      render(450);
      if (s) document.getElementById('projects').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    }
  }
  skillsEl.addEventListener('click', e => {
    const b = e.target.closest('.skill[data-skill]');
    if (b) setSkill(skill === b.dataset.skill ? null : b.dataset.skill);
  });
  // hovering a skill previews which projects use it
  const hint = $('.skills-hint'), hintText = hint.textContent;
  skillsEl.addEventListener('pointerover', e => {
    const b = e.target.closest('.skill[data-skill]');
    hint.textContent = b ? 'Used in: ' + usedBy(b.dataset.skill).map(p => p.title).join(' · ') : hintText;
    hint.classList.toggle('on', !!b);
  });
  skillsEl.addEventListener('pointerleave', () => { hint.textContent = hintText; hint.classList.remove('on'); });
  skillBar.addEventListener('click', e => { if (e.target.closest('.clear')) setSkill(null); });
  const check = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5L19 7"/></svg>';
  $('#certs').innerHTML = CERTIFICATES.map(c => `
    <article class="cert-card rv">
      <div class="cert-top"><h3>${esc(c.group)}</h3><span class="cert-count">${c.items.length}</span></div>
      <ul class="cert-list">${c.items.map(it => {
        const [name, issuer] = it.split(' · ');
        return `<li>${check}<div><b>${esc(name)}</b><span>${esc(issuer || '')}</span></div></li>`;
      }).join('')}</ul>
    </article>`).join('');
  const certCount = CERTIFICATES.reduce((n, c) => n + c.items.length, 0);
  $('#cert-sub').textContent = `${certCount} Coursera courses completed in 2026, grouped by topic.`;

  /* ---------- Counts in the hero ---------- */
  $('#n-projects').textContent = PROJECTS.length;
  $('#n-repos').textContent = PROJECTS.filter(p => p.status === 'github').length;

  /* ---------- Theme switch (Burgundy light / Forest dark) ---------- */
  const root = document.documentElement, themeBtn = $('#themeBtn');
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  themeBtn.addEventListener('click', e => {
    const next = isDark() ? 'light' : 'dark';
    const apply = () => {
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (err) {}
    };
    if (!document.startViewTransition || reduce) { apply(); return; }
    const r = themeBtn.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(apply).ready.then(() => {
      root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
                   { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(() => {});
  });

  /* ---------- Reveal on scroll ---------- */
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('on'); revealIO.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  $$('.rv').forEach(el => revealIO.observe(el));

  /* ---------- Project case study (modal) ---------- */
  const modal = $('#pmodal'), pmBody = $('#pm-body'), pmInner = $('.pm-inner', modal);
  let idx = 0, lastFocus = null;
  const fillModal = (dir = 0) => {
    const p = PROJECTS[idx], d = p.details || {}, imgs = p.images || [];
    const link = p.status === 'github' && p.repo;
    const note = p.status === 'internal'
      ? 'This work uses internal company data, so screenshots are not shared.'
      : link ? 'The charts are in the GitHub repository.'
      : 'Charts will appear here once the repository is public.';
    pmBody.innerHTML = `
      <div class="pm-top">
        <div class="pm-art">${badgeFor(p)}${artFor(p)}</div>
        <div class="pm-head">
          <p class="meta">${esc(p.category)} · ${esc(p.period)}</p>
          <h2 id="pm-title">${esc(p.title)}</h2>
          <p class="pm-desc">${esc(p.desc)}</p>
          <div class="metrics">${(p.metrics || []).map(m => `<div><b>${esc(m.value)}</b><span>${esc(m.label)}</span></div>`).join('')}</div>
        </div>
      </div>
      <div class="pm-story">
        ${d.problem ? `<section><span class="pm-num">01</span><h3>The question</h3><p>${esc(d.problem)}</p></section>` : ''}
        ${d.approach ? `<section><span class="pm-num">02</span><h3>What I did</h3><ul>${d.approach.map(a => `<li>${esc(a)}</li>`).join('')}</ul></section>` : ''}
        ${d.result ? `<section class="pm-result"><span class="pm-num">03</span><h3>Result</h3><p>${esc(d.result)}</p></section>` : ''}
      </div>
      <h3 class="pm-sub">Charts from the notebook</h3>
      ${imgs.length ? `<div class="pm-gallery">${imgs.map((im, k) => `
        <figure${im.wide ? ' class="wide"' : ''}>
          <button type="button" class="pm-shot" data-lb="${k}" aria-label="Enlarge chart: ${esc(im.caption)}">
            <img src="${esc(im.src)}" alt="${esc(im.caption)}" loading="lazy">
          </button>
          <figcaption>${esc(im.caption)}</figcaption>
        </figure>`).join('')}</div>`
        : `<p class="pm-note">${ICON.image}${note}</p>`}
      <div class="pm-foot">
        <div>
          <p class="meta">Skills used · click to see related projects</p>
          <ul class="skills">${(p.skills || []).map(s => `<li><button class="skill" type="button" data-skill-jump="${esc(s)}">${esc(s)}</button></li>`).join('')}</ul>
        </div>
        ${link ? `<a class="btn btn-primary" href="${esc(p.repo)}" target="_blank" rel="noopener">${ICON.github}View code on GitHub</a>`
               : `<span class="status-line">${esc(STATUS[p.status] || '')}</span>`}
      </div>`;
    $('#pm-count').textContent = `${idx + 1} / ${PROJECTS.length}`;
    pmInner.scrollTop = 0;
    if (dir && !reduce) {
      pmBody.animate([{ opacity: 0, transform: `translateX(${dir * 28}px)` }, { opacity: 1, transform: 'none' }],
                     { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
  };
  function openProject(slug) {
    const i = PROJECTS.findIndex(p => p.slug === slug);
    if (i < 0) return;
    idx = i;
    fillModal();
    if (!modal.open) { lastFocus = document.activeElement; modal.showModal(); }
    history.replaceState(null, '', '#project-' + slug);
  }
  const step = dir => {
    idx = (idx + dir + PROJECTS.length) % PROJECTS.length;
    fillModal(dir);
    history.replaceState(null, '', '#project-' + PROJECTS[idx].slug);
  };
  modal.addEventListener('click', e => {
    if (e.target === modal || e.target.closest('[data-close]')) return modal.close();
    const st = e.target.closest('[data-step]');
    if (st) return step(+st.dataset.step);
    const sk = e.target.closest('[data-skill-jump]');
    if (sk) { modal.close(); setSkill(sk.dataset.skillJump); return; }
    const shot = e.target.closest('[data-lb]');
    if (shot) { const im = PROJECTS[idx].images[+shot.dataset.lb]; openLightbox(im.src, im.caption); }
  });
  modal.addEventListener('keydown', e => {
    if (lb.open) return;
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  modal.addEventListener('close', () => {
    if (location.hash.startsWith('#project-')) history.replaceState(null, '', location.pathname + location.search);
    lastFocus?.focus?.({ preventScroll: true });
  });

  /* ---------- Lightbox for charts and photos ---------- */
  const lb = $('#lightbox');
  const lbImg = $('#lbImg'), lbVid = $('#lbVid');
  function openLightbox(src, cap, video) {
    lbImg.hidden = !!video; lbVid.hidden = !video;
    if (video) { lbVid.src = video; lbVid.play().catch(() => {}); }
    else { lbImg.src = src; lbImg.alt = cap; }
    $('#lbCap').textContent = cap;
    lb.showModal();
  }
  lb.addEventListener('click', e => { if (e.target !== lbVid) lb.close(); });
  lb.addEventListener('close', () => { lbVid.pause(); lbVid.removeAttribute('src'); lbVid.load(); });

  /* ---------- "Inside the notebooks" chart strip ---------- */
  const shots = PROJECTS.flatMap(p => (p.images || []).map(im => ({ p, im })));
  const nbTrack = $('#nbTrack');
  if (shots.length) {
    nbTrack.innerHTML = shots.map(({ p, im }) => `
      <button class="nb-card" type="button" data-open="${esc(p.slug)}" style="--c:${esc(p.colors?.[0] || 'var(--acc)')}">
        <span class="nb-img"><img src="${esc(im.src)}" alt="" loading="lazy"></span>
        <span class="nb-cap"><b>${esc(p.title)}</b>${esc(im.caption)}</span>
      </button>`).join('');
    nbTrack.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) openProject(b.dataset.open); });
    $$('[data-nb]').forEach(b => b.addEventListener('click', () =>
      nbTrack.scrollBy({ left: +b.dataset.nb * nbTrack.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' })));
  } else {
    $('#notebooks').hidden = true;
  }

  /* ---------- Moments (own photos and videos from PHOTOS in data.js) ---------- */
  const photos = typeof PHOTOS !== 'undefined' ? PHOTOS : [];
  if (photos.length) {
    const anySize = photos.some(ph => ph.size);
    const mg = $('#momentsGrid');
    $('#moments').hidden = false;
    mg.innerHTML = photos.map((ph, k) => {
      const size = ph.size || (!anySize && k === 0 ? 'wide' : '');
      const media = ph.video
        ? `<video src="${esc(ph.video)}" data-start="${+ph.start || 0}" poster="${esc(ph.poster || '')}" muted loop playsinline preload="metadata" aria-hidden="true"${ph.focus ? ` style="object-position:${esc(ph.focus)}"` : ''}></video>
           <span class="play-badge"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></span>`
        : `<img src="${esc(ph.src)}" alt="${esc(ph.caption)}" loading="lazy"${ph.focus ? ` style="object-position:${esc(ph.focus)}"` : ''}>`;
      return `<figure class="moment${size ? ' ' + esc(size) : ''}">
        <button type="button" data-photo="${k}" aria-label="${ph.video ? 'Play video' : 'Enlarge photo'}: ${esc(ph.caption)}">${media}</button>
        <figcaption>${esc(ph.caption)}</figcaption>
      </figure>`;
    }).join('');
    // slider arrows (same behaviour as the chart strip)
    const mNav = $$('[data-mm]');
    const syncNav = () => {
      const max = mg.scrollWidth - mg.clientWidth - 2;
      mNav[0].disabled = mg.scrollLeft <= 2;
      mNav[1].disabled = mg.scrollLeft >= max;
      $('.mm-nav').hidden = max <= 0;
    };
    mNav.forEach(b => b.addEventListener('click', () =>
      mg.scrollBy({ left: +b.dataset.mm * mg.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' })));
    mg.addEventListener('scroll', () => requestAnimationFrame(syncNav), { passive: true });
    addEventListener('resize', syncNav);
    $$('img,video', mg).forEach(m => m.addEventListener(m.tagName === 'IMG' ? 'load' : 'loadedmetadata', syncNav, { once: true }));
    syncNav();
    mg.addEventListener('click', e => {
      const b = e.target.closest('[data-photo]');
      if (b) { const ph = photos[+b.dataset.photo]; openLightbox(ph.src, ph.caption, ph.video); }
    });
    // silent preview videos play only while visible (and never with reduced motion)
    if (!reduce) {
      const vio = new IntersectionObserver(es => es.forEach(en => {
        if (en.isIntersecting) en.target.play().catch(() => {}); else en.target.pause();
      }), { threshold: 0.3 });
      $$('video', mg).forEach(v => {
        // first play starts at the poster frame, later loops run the whole clip
        const s = +v.dataset.start;
        if (s) v.addEventListener('loadedmetadata', () => { v.currentTime = s; }, { once: true });
        vio.observe(v);
      });
    }
  }

  /* ---------- Reading progress + back to top ---------- */
  const bar = $('#progress'), ring = $('#ringVal'), toTop = $('#toTop');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const h = document.documentElement.scrollHeight - innerHeight;
    const p = h > 0 ? Math.min(1, scrollY / h) : 0;
    bar.style.transform = `scaleX(${p})`;
    ring.style.strokeDashoffset = 100 - p * 100;
    toTop.classList.toggle('show', scrollY > innerHeight * 0.8);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
  toTop.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    $('.logo').focus({ preventScroll: true });
  });

  /* ---------- Deep link: #project-<slug> opens that case study ---------- */
  const fromHash = () => { const m = location.hash.match(/^#project-(.+)$/); if (m) openProject(m[1]); };
  fromHash();
  addEventListener('hashchange', fromHash);

  $('#yr').textContent = new Date().getFullYear();
}
