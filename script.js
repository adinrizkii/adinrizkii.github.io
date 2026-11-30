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
      return svg(`<text x="24" y="52" class="t-sm">Hourly demand · actual vs forecast</text>
        <polyline class="ln d" pathLength="1" points="${pts(0, 30)}"/>
        <polyline class="ln hi-s dash" points="${pts(4, 27)}"/>
        <rect class="hi" x="206" y="160" width="92" height="24" rx="12"/><text x="252" y="176" text-anchor="middle" class="on-hi">MAPE 5.96%</text>`);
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
  const card = (p, i) => {
    const link = p.status === 'github' && p.repo;
    const badge = `<span class="status ${esc(p.status)}">${p.status === 'github' ? ICON.github : ''}${esc(STATUS[p.status] || '')}</span>`;
    const v = PROJECTS.indexOf(p) % 3;
    const art = `<div class="art v${v}">${VIZ[p.viz] ? VIZ[p.viz]() : ''}</div>`;
    const thumb = link
      ? `<a class="thumb" href="${esc(p.repo)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">${badge}${art}</a>`
      : `<div class="thumb">${badge}${art}</div>`;
    const action = link
      ? `<a class="more" href="${esc(p.repo)}" target="_blank" rel="noopener">View code on GitHub ${ICON.arrow}</a>`
      : `<span class="more off">${esc(STATUS[p.status] || '')}</span>`;
    return `
    <article class="card in" style="--d:${i * 70}ms">
      ${thumb}
      <div class="body">
        <p class="meta">${esc(p.category)} · ${esc(p.period)}</p>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.desc)}</p>
        <div class="metrics">${(p.metrics || []).map(m => `<div><b title="${esc(m.value)}">${esc(m.value)}</b><span>${esc(m.label)}</span></div>`).join('')}</div>
        <ul class="tags">${(p.tags || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul>
        ${action}
      </div>
    </article>`;
  };

  const render = (delay = 1200) => {
    const list = cur === 'All' ? PROJECTS : PROJECTS.filter(p => p.category === cur);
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
  filters.addEventListener('click', e => {
    const b = e.target.closest('.fchip');
    if (!b || b.dataset.cat === cur) return;
    cur = b.dataset.cat;
    $$('.fchip', filters).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    render(550);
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

  /* ---------- Skills + certifications ---------- */
  $('#skills-groups').innerHTML = Object.entries(SKILLS).map(([g, items]) => `
    <div class="sgroup"><p class="meta">${esc(g)}</p>
      <ul class="skills">${items.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>`).join('');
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

  $('#yr').textContent = new Date().getFullYear();
}
