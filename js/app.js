/* Acted — everyday digital tools. Plain JavaScript, no build step. */
(function () {
  'use strict';
  var CFG = window.ACTED_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function todayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fmtNum(n, max) { if (!isFinite(n)) return '—'; return Number(n).toLocaleString('en-US', { maximumFractionDigits: max == null ? 2 : max }); }
  function fmtBytes(b) { if (b < 1024) return b + ' B'; if (b < 1048576) return (b / 1024).toFixed(1) + ' KB'; return (b / 1048576).toFixed(2) + ' MB'; }
  function num(v) { var n = parseFloat(String(v).replace(/,/g, '')); return isFinite(n) ? n : NaN; }

  /* ---------- storage (per device; never throws) ---------- */
  var S = {
    get: function (k, d) { try { var v = localStorage.getItem('acted:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('acted:' + k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- toast ---------- */
  var toastT;
  function toast(msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2600); }
  function copy(text) {
    function done() { toast('Copied'); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    function fallback() { var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('Copy is not available here'); } ta.remove(); }
  }
  /* Save a generated file: download link, plus Share where the browser supports sharing files. */
  function fileActions(box, blob, name) {
    var url = URL.createObjectURL(blob);
    box.innerHTML = '<div class="row wrap" style="margin-top:12px"><a class="btn accent" href="' + url + '" download="' + esc(name) + '">' + I.download + 'Download</a></div>';
    try {
      var f = new File([blob], name, { type: blob.type });
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        var b = document.createElement('button'); b.className = 'btn ghost'; b.innerHTML = I.share + 'Share';
        b.onclick = function () { navigator.share({ files: [f], title: name }).catch(function () {}); };
        box.firstChild.appendChild(b);
      }
    } catch (e) {}
  }

  /* ---------- icons ---------- */
  function svg(p, extra) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '>' + p + '</svg>'; }
  var I = {
    tasks: svg('<path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.5 6l1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/>'),
    calc: svg('<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M8 7h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01M8.5 19h.01M12 19h.01M15.5 19h.01"/>'),
    convert: svg('<path d="M4 7h13l-3-3M20 17H7l3 3"/>'),
    qr: svg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M17 20h4M20 17v4"/>'),
    pdf: svg('<path d="M14 2.5H7a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7.5z"/><path d="M14 2.5v5h5M8.5 13h7M8.5 16.5h5"/>'),
    image: svg('<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-9 9"/>'),
    weather: svg('<path d="M7 18a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 17 9.5a3.75 3.75 0 0 1 .5 7.45z"/><path d="M12 2v1.5M4.5 4.5l1 1M19.5 4.5l-1 1"/>'),
    personal: svg('<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/>'),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    key: svg('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l2 2M15 8l2 2"/>'),
    star: svg('<path d="M12 17.3l-6.2 3.7 1.6-7L2 9.2l7.1-.6L12 2l2.9 6.6 7.1.6-5.4 4.8 1.6 7z"/>'),
    starOn: svg('<path d="M12 17.3l-6.2 3.7 1.6-7L2 9.2l7.1-.6L12 2l2.9 6.6 7.1.6-5.4 4.8 1.6 7z" fill="currentColor"/>'),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', ' stroke="#fff" stroke-width="3"'),
    trash: svg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    download: svg('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
    share: svg('<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>'),
    copy: svg('<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>'),
    up: svg('<path d="M12 19V5M6 11l6-6 6 6"/>'),
    down: svg('<path d="M12 5v14M6 13l6 6 6-6"/>'),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
    pin: svg('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
    inbox: svg('<path d="M3 13l3-8h12l3 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M3 13h5l1 2h6l1-2h5"/>')
  };

  /* ---------- tools registry ---------- */
  var TOOLS = [
    { id: 'tasks', name: 'Tasks & Notes', desc: 'To-dos, due dates and notes', icon: 'tasks', color: '#E8552B', section: 'Productivity', keys: 'todo task note reminder plan', render: renderTasks },
    { id: 'personal', name: 'Lists & Habits', desc: 'Shopping list, habits, journal', icon: 'personal', color: '#C2397A', section: 'Productivity', keys: 'shopping habit journal diary list', render: renderPersonal },
    { id: 'calc', name: 'Calculators', desc: 'Everyday, money, date, GPA', icon: 'calc', color: '#3557D6', section: 'Calculators', keys: 'calculator percentage discount vat loan age date bmi gpa cgpa', render: renderCalc },
    { id: 'convert', name: 'Unit Converter', desc: 'Length, weight, temperature…', icon: 'convert', color: '#1F8A5B', section: 'Calculators', keys: 'unit convert length weight temperature volume area speed data', render: renderConvert },
    { id: 'qr', name: 'QR Studio', desc: 'Create and scan QR codes', icon: 'qr', color: '#15171C', section: 'Digital', keys: 'qr code scan wifi contact barcode', render: renderQR },
    { id: 'pdf', name: 'PDF Studio', desc: 'Merge, extract, images to PDF', icon: 'pdf', color: '#C2392B', section: 'Documents', keys: 'pdf merge split extract rotate image document', render: renderPDF },
    { id: 'image', name: 'Image Tools', desc: 'Compress, resize, convert', icon: 'image', color: '#7A4BD6', section: 'Documents', keys: 'image photo compress resize convert jpg png webp', render: renderImage },
    { id: 'weather', name: 'Weather', desc: 'Now and 7-day forecast', icon: 'weather', color: '#1E88C7', section: 'Daily', keys: 'weather forecast rain temperature', render: renderWeather },
    { id: 'clock', name: 'World Clock', desc: 'Time zones and converter', icon: 'clock', color: '#B7791F', section: 'Daily', keys: 'time zone world clock convert meeting', render: renderClock },
    { id: 'gen', name: 'Generators', desc: 'Passwords and random numbers', icon: 'key', color: '#4A4E57', section: 'Digital', keys: 'password random number generator dice coin', render: renderGen }
  ];
  function tool(id) { for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i].id === id) return TOOLS[i]; return null; }
  function tileHtml(t) {
    return '<button class="tile" data-open="' + t.id + '"><span class="ic" style="color:' + t.color + ';background:' + t.color + '14">' + I[t.icon] + '</span><b>' + esc(t.name) + '</b><span>' + esc(t.desc) + '</span></button>';
  }

  /* ---------- router ---------- */
  var app = $('#app');
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  function setTop(title) {
    $('#backBtn').classList.toggle('hidden', !title);
    $('#brand').classList.toggle('hidden', !!title);
    $('#topTitle').classList.toggle('hidden', !title);
    $('#topTitle').textContent = title || '';
    $('#top .spacer').classList.toggle('hidden', !!title);
  }
  function setTab(tab) { $$('nav.bottom button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === tab); }); }
  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    var parts = h.split('/');
    window.scrollTo(0, 0);
    app.innerHTML = '';
    var v = document.createElement('div'); v.className = 'view'; app.appendChild(v);
    if (parts[0] === 'tool' && tool(parts[1])) {
      var t = tool(parts[1]);
      setTop(t.name); setTab('');
      var rec = S.get('recent', []).filter(function (x) { return x !== t.id; }); rec.unshift(t.id); S.set('recent', rec.slice(0, 6));
      var favs = S.get('favs', []), fav = favs.indexOf(t.id) >= 0;
      v.innerHTML = '<div class="row" style="margin:6px 0 14px"><p class="lead" style="flex:1;margin:0">' + esc(t.desc) + '</p><button class="icon-btn" id="favBtn" aria-label="Favourite" style="color:' + (fav ? 'var(--accent)' : 'var(--ink-3)') + '">' + (fav ? I.starOn : I.star) + '</button></div><div id="toolBody"></div>';
      $('#favBtn').onclick = function () {
        var f = S.get('favs', []), i = f.indexOf(t.id);
        if (i >= 0) { f.splice(i, 1); toast('Removed from favourites'); } else { f.unshift(t.id); toast('Added to favourites'); }
        S.set('favs', f); route();
      };
      try { t.render($('#toolBody')); } catch (e) { $('#toolBody').innerHTML = '<div class="card err">This tool could not open. Please reload Acted.</div>'; }
      return;
    }
    setTop('');
    var tab = ['tools', 'saved', 'me'].indexOf(parts[0]) >= 0 ? parts[0] : 'home';
    setTab(tab);
    ({ home: viewHome, tools: viewTools, saved: viewSaved, me: viewMe })[tab](v, parts);
  }
  window.addEventListener('hashchange', route);
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]'); if (o) { go('#/tool/' + o.getAttribute('data-open')); return; }
    var nb = e.target.closest('nav.bottom button'); if (nb) { var tb = nb.getAttribute('data-tab'); go(tb === 'home' ? '#/' : '#/' + tb); }
  });
  $('#backBtn').onclick = function () { if (history.length > 1) history.back(); else go('#/'); };
  $('#brand').onclick = function () { go('#/'); };
  $('#searchBtn').onclick = function () { go('#/tools/search'); };
  window.addEventListener('scroll', function () { $('#top').classList.toggle('scrolled', window.scrollY > 4); }, { passive: true });

  /* ---------- views ---------- */
  function greeting() { var h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; }
  function viewHome(v) {
    var tasks = S.get('tasks', []), tk = todayKey();
    var open = tasks.filter(function (t) { return !t.done; });
    var dueToday = open.filter(function (t) { return t.due === tk; }).length;
    var overdue = open.filter(function (t) { return t.due && t.due < tk; }).length;
    var habits = S.get('habits', []), hDone = habits.filter(function (h) { return (h.days || []).indexOf(tk) >= 0; }).length;
    var name = Pi_.user ? ', @' + esc(Pi_.user.username) : '';
    var dateStr = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    var recent = S.get('recent', []).map(tool).filter(Boolean).slice(0, 4);
    var sections = {}; TOOLS.forEach(function (t) { (sections[t.section] = sections[t.section] || []).push(t); });
    v.innerHTML =
      '<h1>' + greeting() + name + '</h1><p class="lead">What would you like to get done today?</p>' +
      '<div class="today" style="margin-top:14px"><div class="date">' + esc(dateStr) + '</div>' +
      '<div class="big">' + (open.length ? open.length + (open.length === 1 ? ' open task' : ' open tasks') : 'No open tasks') + '</div>' +
      '<div class="stats"><button class="chip' + (dueToday ? ' hot' : '') + '" data-open="tasks">' + dueToday + ' due today</button>' +
      (overdue ? '<button class="chip hot" data-open="tasks">' + overdue + ' overdue</button>' : '') +
      (habits.length ? '<button class="chip" data-open="personal">' + hDone + '/' + habits.length + ' habits done</button>' : '') +
      '<button class="chip" data-open="tasks">' + I.plus.replace('<svg', '<svg style="width:14px;height:14px"') + ' Add task</button></div></div>' +
      (recent.length ? '<h2>Recent</h2><div class="tiles">' + recent.map(tileHtml).join('') + '</div>' : '') +
      Object.keys(sections).map(function (s) { return '<h2>' + esc(s) + '</h2><div class="tiles">' + sections[s].map(tileHtml).join('') + '</div>'; }).join('') +
      footer();
  }
  function viewTools(v, parts) {
    v.innerHTML = '<h1>All tools</h1><div class="search" style="margin-top:12px">' + I.search + '<input class="input" id="q" type="search" placeholder="Search tools" autocomplete="off" aria-label="Search tools"></div><div class="tiles" id="tl" style="margin-top:14px"></div>';
    function draw() {
      var q = $('#q').value.trim().toLowerCase();
      var list = TOOLS.filter(function (t) { return !q || (t.name + ' ' + t.desc + ' ' + t.keys + ' ' + t.section).toLowerCase().indexOf(q) >= 0; });
      $('#tl').innerHTML = list.length ? list.map(tileHtml).join('') : '<div class="empty" style="grid-column:1/-1">No tool matches “' + esc(q) + '”.</div>';
    }
    $('#q').oninput = draw; draw();
    if (parts[1] === 'search') setTimeout(function () { $('#q').focus(); }, 50);
  }
  function viewSaved(v) {
    var favs = S.get('favs', []).map(tool).filter(Boolean);
    v.innerHTML = '<h1>Favourites</h1><p class="lead">Tap the star on any tool to keep it here.</p>' +
      (favs.length ? '<div class="tiles" style="margin-top:14px">' + favs.map(tileHtml).join('') + '</div>' : '<div class="card empty" style="margin-top:14px">' + I.star + '<div>No favourites yet.</div></div>');
  }
  function viewMe(v) {
    var u = Pi_.user;
    v.innerHTML = '<h1>Me</h1>' +
      '<div class="card" style="margin-top:12px">' + (u
        ? '<h3>@' + esc(u.username) + '</h3><p class="muted small" style="margin:0 0 12px">Signed in with Pi</p><button class="btn ghost" id="signOut">Sign out</button>'
        : '<h3>Sign in with Pi</h3><p class="muted small" style="margin:0 0 12px">Use your Pi account with Acted. Your tools work without signing in.</p><button class="btn accent block" id="signIn"><b>π</b> Sign in with Pi</button><div id="authMsg" class="note"></div>') + '</div>' +
      '<h2>Support Acted</h2><div class="card"><p style="margin:0 0 12px">Acted is free. If it helps you, you can support its development with Pi. Support is optional and does not unlock features.</p>' +
      '<div class="grid3">' + [0.5, 1, 5].map(function (a) { return '<button class="btn ghost" data-pay="' + a + '">' + a + ' π</button>'; }).join('') + '</div><div id="payMsg" class="note"></div></div>' +
      '<h2>Your data</h2><div class="list"><button class="li" id="exportData"><div class="main"><div class="t">Export my data</div><div class="s">Download tasks, notes and lists as a file</div></div></button><button class="li" id="clearData"><div class="main"><div class="t" style="color:var(--bad)">Delete data on this device</div><div class="s">Removes tasks, notes, lists and settings</div></div></button></div>' +
      '<h2>About</h2><div class="list"><a class="li" href="privacy.html"><div class="main"><div class="t">Privacy Policy</div></div></a><a class="li" href="terms.html"><div class="main"><div class="t">Terms of Use</div></div></a>' +
      (CFG.SUPPORT_EMAIL ? '<a class="li" href="mailto:' + esc(CFG.SUPPORT_EMAIL) + '"><div class="main"><div class="t">Contact support</div><div class="s">' + esc(CFG.SUPPORT_EMAIL) + '</div></div></a>' : '') +
      '<div class="li"><div class="main"><div class="t">Version</div></div><span class="muted">' + esc(CFG.VERSION) + (CFG.NETWORK === 'testnet' ? ' · Testnet' : '') + '</span></div></div>' + footer();
    if ($('#signIn')) $('#signIn').onclick = function () { Pi_.signIn($('#signIn'), $('#authMsg')); };
    if ($('#signOut')) $('#signOut').onclick = function () { Pi_.signOut(); route(); toast('Signed out'); };
    $$('[data-pay]').forEach(function (b) { b.onclick = function () { Pi_.support(parseFloat(b.getAttribute('data-pay')), $('#payMsg')); }; });
    $('#exportData').onclick = function () {
      var data = {}; ['tasks', 'notes', 'shop', 'habits', 'journal', 'wxCities', 'clocks', 'favs'].forEach(function (k) { data[k] = S.get(k, null); });
      var blob = new Blob([JSON.stringify({ app: 'Acted', exported: new Date().toISOString(), data: data }, null, 2)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'acted-data.json'; document.body.appendChild(a); a.click(); a.remove();
    };
    $('#clearData').onclick = function () {
      if (!confirmInline(this, 'Tap again to delete everything on this device')) return;
      try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf('acted:') === 0) localStorage.removeItem(k); }); } catch (e) {}
      toast('Data deleted'); route();
    };
  }
  function footer() { return '<div class="footer">© ' + new Date().getFullYear() + ' Acted · acted.pi<br><a href="privacy.html">Privacy</a> · <a href="terms.html">Terms</a></div>'; }
  /* Two-tap confirmation without browser dialogs (dialogs can block the Pi Browser). */
  function confirmInline(el, msg) {
    if (el.dataset.armed === '1') { el.dataset.armed = ''; return true; }
    el.dataset.armed = '1'; toast(msg); setTimeout(function () { el.dataset.armed = ''; }, 3500); return false;
  }

  /* ================= TOOL: Tasks & Notes ================= */
  function renderTasks(box) {
    var tab = S.get('tasksTab', 'tasks');
    box.innerHTML = '<div class="seg" id="tseg"><button data-t="tasks">Tasks</button><button data-t="notes">Notes</button></div><div id="tbody" style="margin-top:14px"></div>';
    function setT(t) { tab = t; S.set('tasksTab', t); $$('#tseg button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-t') === t); }); (t === 'tasks' ? tasks : notes)(); }
    $$('#tseg button').forEach(function (b) { b.onclick = function () { setT(b.getAttribute('data-t')); }; });
    function tasks() {
      var b = $('#tbody'), filter = S.get('taskFilter', 'open');
      b.innerHTML = '<form class="card" id="tf"><div class="field"><label class="f" for="tt">New task</label><input class="input" id="tt" maxlength="160" placeholder="e.g. Submit assignment" required></div>' +
        '<div class="grid2 field"><div><label class="f" for="td">Due date</label><input class="input" id="td" type="date"></div><div><label class="f" for="tp">Priority</label><select class="input" id="tp"><option value="0">Normal</option><option value="1">High</option></select></div></div>' +
        '<button class="btn accent block" style="margin-top:12px">' + I.plus + 'Add task</button></form>' +
        '<div class="seg" id="tfil" style="margin-top:16px"><button data-f="open">Open</button><button data-f="today">Today</button><button data-f="done">Done</button><button data-f="all">All</button></div><div id="tlist" style="margin-top:12px"></div>';
      $('#tf').onsubmit = function (e) {
        e.preventDefault(); var title = $('#tt').value.trim(); if (!title) return;
        var all = S.get('tasks', []); all.unshift({ id: uid(), title: title, due: $('#td').value || '', pri: +$('#tp').value, done: false, at: Date.now() });
        S.set('tasks', all); $('#tt').value = ''; $('#td').value = ''; $('#tp').value = '0'; draw(); toast('Task added');
      };
      $$('#tfil button').forEach(function (x) { x.onclick = function () { filter = x.getAttribute('data-f'); S.set('taskFilter', filter); draw(); }; });
      function draw() {
        $$('#tfil button').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-f') === filter); });
        var tk = todayKey(), all = S.get('tasks', []);
        var list = all.filter(function (t) { return filter === 'all' || (filter === 'done' ? t.done : filter === 'today' ? !t.done && t.due && t.due <= tk : !t.done); });
        list.sort(function (a, b) { if (a.done !== b.done) return a.done ? 1 : -1; if ((b.pri || 0) !== (a.pri || 0)) return (b.pri || 0) - (a.pri || 0); return (a.due || '9999') < (b.due || '9999') ? -1 : 1; });
        if (!list.length) { $('#tlist').innerHTML = '<div class="card empty">' + I.inbox + '<div>' + (filter === 'done' ? 'No completed tasks yet.' : 'Nothing here. Add a task above.') + '</div></div>'; return; }
        $('#tlist').innerHTML = '<div class="list">' + list.map(function (t) {
          var due = '';
          if (t.due) { var od = !t.done && t.due < tk; due = '<span class="pill ' + (od ? 'bad' : t.due === tk ? 'warn' : '') + '">' + (t.due === tk ? 'Today' : od ? 'Overdue · ' + fmtDate(t.due) : fmtDate(t.due)) + '</span> '; }
          return '<div class="li' + (t.done ? ' done' : '') + '"><button class="check' + (t.done ? ' on' : '') + '" data-tog="' + t.id + '" aria-label="Mark done">' + I.check + '</button><div class="main"><div class="t">' + esc(t.title) + '</div><div class="s">' + due + (t.pri ? '<span class="pill warn">High</span>' : '') + '</div></div><button class="del" data-del="' + t.id + '" aria-label="Delete">' + I.trash + '</button></div>';
        }).join('') + '</div>';
        $$('[data-tog]', $('#tlist')).forEach(function (x) { x.onclick = function () { var a = S.get('tasks', []); a.forEach(function (t) { if (t.id === x.getAttribute('data-tog')) t.done = !t.done; }); S.set('tasks', a); draw(); }; });
        $$('[data-del]', $('#tlist')).forEach(function (x) { x.onclick = function () { S.set('tasks', S.get('tasks', []).filter(function (t) { return t.id !== x.getAttribute('data-del'); })); draw(); toast('Task deleted'); }; });
      }
      draw();
    }
    function notes() {
      var b = $('#tbody');
      b.innerHTML = '<form class="card" id="nf"><div class="field"><label class="f" for="nt">Title</label><input class="input" id="nt" maxlength="120" placeholder="Note title"></div><div class="field"><label class="f" for="nb">Note</label><textarea class="input" id="nb" maxlength="5000" placeholder="Write your note"></textarea></div><input type="hidden" id="nid"><div class="row" style="margin-top:12px"><button class="btn accent" style="flex:1">Save note</button><button type="button" class="btn ghost hidden" id="ncancel">Cancel</button></div></form><div id="nlist" style="margin-top:14px"></div>';
      $('#nf').onsubmit = function (e) {
        e.preventDefault(); var title = $('#nt').value.trim(), body = $('#nb').value.trim(); if (!title && !body) return;
        var all = S.get('notes', []), id = $('#nid').value;
        if (id) all.forEach(function (n) { if (n.id === id) { n.title = title; n.body = body; n.at = Date.now(); } });
        else all.unshift({ id: uid(), title: title, body: body, at: Date.now() });
        S.set('notes', all); reset(); draw(); toast('Note saved');
      };
      $('#ncancel').onclick = reset;
      function reset() { $('#nt').value = ''; $('#nb').value = ''; $('#nid').value = ''; $('#ncancel').classList.add('hidden'); }
      function draw() {
        var all = S.get('notes', []).sort(function (a, c) { return c.at - a.at; });
        if (!all.length) { $('#nlist').innerHTML = '<div class="card empty">' + I.inbox + '<div>No notes yet.</div></div>'; return; }
        $('#nlist').innerHTML = '<div class="list">' + all.map(function (n) {
          return '<div class="li"><button class="main" style="border:0;background:none;text-align:left;padding:0" data-edit="' + n.id + '"><div class="t">' + esc(n.title || 'Untitled') + '</div><div class="s">' + esc((n.body || '').slice(0, 90)) + '</div><div class="s">' + new Date(n.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</div></button><button class="del" data-del="' + n.id + '" aria-label="Delete">' + I.trash + '</button></div>';
        }).join('') + '</div>';
        $$('[data-edit]', $('#nlist')).forEach(function (x) { x.onclick = function () { var n = S.get('notes', []).filter(function (y) { return y.id === x.getAttribute('data-edit'); })[0]; if (!n) return; $('#nt').value = n.title; $('#nb').value = n.body; $('#nid').value = n.id; $('#ncancel').classList.remove('hidden'); window.scrollTo({ top: 0, behavior: 'smooth' }); }; });
        $$('[data-del]', $('#nlist')).forEach(function (x) { x.onclick = function () { if (!confirmInline(x, 'Tap again to delete this note')) return; S.set('notes', S.get('notes', []).filter(function (n) { return n.id !== x.getAttribute('data-del'); })); draw(); toast('Note deleted'); }; });
      }
      draw();
    }
    setT(tab);
  }
  function fmtDate(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); }

  /* ================= TOOL: Lists & Habits ================= */
  function renderPersonal(box) {
    var tab = S.get('personalTab', 'shop');
    box.innerHTML = '<div class="seg" id="pseg"><button data-t="shop">Shopping list</button><button data-t="habits">Habits</button><button data-t="journal">Journal</button></div><div id="pbody" style="margin-top:14px"></div>';
    function setT(t) { tab = t; S.set('personalTab', t); $$('#pseg button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-t') === t); }); ({ shop: shop, habits: habits, journal: journal })[t](); }
    $$('#pseg button').forEach(function (b) { b.onclick = function () { setT(b.getAttribute('data-t')); }; });
    function shop() {
      var b = $('#pbody');
      b.innerHTML = '<form class="card row" id="sf"><input class="input" id="si" maxlength="100" placeholder="Add an item" aria-label="Item"><input class="input" id="sq" style="max-width:84px" inputmode="numeric" placeholder="Qty" aria-label="Quantity"><button class="btn accent" aria-label="Add">' + I.plus + '</button></form><div id="slist" style="margin-top:12px"></div>';
      $('#sf').onsubmit = function (e) { e.preventDefault(); var n = $('#si').value.trim(); if (!n) return; var a = S.get('shop', []); a.push({ id: uid(), name: n, qty: $('#sq').value.trim(), got: false }); S.set('shop', a); $('#si').value = ''; $('#sq').value = ''; $('#si').focus(); draw(); };
      function draw() {
        var a = S.get('shop', []);
        if (!a.length) { $('#slist').innerHTML = '<div class="card empty">' + I.inbox + '<div>Your list is empty.</div></div>'; return; }
        var left = a.filter(function (x) { return !x.got; }).length;
        $('#slist').innerHTML = '<div class="row" style="margin:0 2px 8px"><span class="muted small" style="flex:1">' + left + ' of ' + a.length + ' left</span>' + (a.length - left ? '<button class="btn ghost" id="clr" style="min-height:36px;padding:0 12px;font-size:14px">Clear ticked</button>' : '') + '</div><div class="list">' +
          a.map(function (x) { return '<div class="li' + (x.got ? ' done' : '') + '"><button class="check' + (x.got ? ' on' : '') + '" data-tog="' + x.id + '" aria-label="Tick">' + I.check + '</button><div class="main"><div class="t">' + esc(x.name) + '</div>' + (x.qty ? '<div class="s">Qty ' + esc(x.qty) + '</div>' : '') + '</div><button class="del" data-del="' + x.id + '" aria-label="Delete">' + I.trash + '</button></div>'; }).join('') + '</div>';
        $$('[data-tog]', $('#slist')).forEach(function (x) { x.onclick = function () { var a2 = S.get('shop', []); a2.forEach(function (i) { if (i.id === x.getAttribute('data-tog')) i.got = !i.got; }); S.set('shop', a2); draw(); }; });
        $$('[data-del]', $('#slist')).forEach(function (x) { x.onclick = function () { S.set('shop', S.get('shop', []).filter(function (i) { return i.id !== x.getAttribute('data-del'); })); draw(); }; });
        if ($('#clr')) $('#clr').onclick = function () { S.set('shop', S.get('shop', []).filter(function (i) { return !i.got; })); draw(); };
      }
      draw();
    }
    function habits() {
      var b = $('#pbody');
      b.innerHTML = '<form class="card row" id="hf"><input class="input" id="hi" maxlength="60" placeholder="New habit, e.g. Read 20 minutes" aria-label="Habit"><button class="btn accent" aria-label="Add">' + I.plus + '</button></form><div id="hlist" style="margin-top:12px"></div>';
      $('#hf').onsubmit = function (e) { e.preventDefault(); var n = $('#hi').value.trim(); if (!n) return; var a = S.get('habits', []); a.push({ id: uid(), name: n, days: [] }); S.set('habits', a); $('#hi').value = ''; draw(); };
      function streak(days) { var s = 0, d = new Date(); if (days.indexOf(todayKey(d)) < 0) d.setDate(d.getDate() - 1); while (days.indexOf(todayKey(d)) >= 0) { s++; d.setDate(d.getDate() - 1); } return s; }
      function draw() {
        var a = S.get('habits', []);
        if (!a.length) { $('#hlist').innerHTML = '<div class="card empty">' + I.inbox + '<div>Add a habit to start tracking it each day.</div></div>'; return; }
        var last7 = []; for (var i = 6; i >= 0; i--) { var d = new Date(); d.setDate(d.getDate() - i); last7.push(d); }
        $('#hlist').innerHTML = a.map(function (h) {
          var st = streak(h.days || []);
          return '<div class="card"><div class="row"><div style="flex:1;min-width:0"><h3 style="overflow-wrap:anywhere">' + esc(h.name) + '</h3><div class="muted small">' + (st ? st + '-day streak' : 'No streak yet') + '</div></div><button class="del" data-del="' + h.id + '" aria-label="Delete habit">' + I.trash + '</button></div><div class="days" style="margin-top:12px;justify-content:space-between">' +
            last7.map(function (d) { var k = todayKey(d), on = (h.days || []).indexOf(k) >= 0; return '<button class="day' + (on ? ' on' : '') + '" data-h="' + h.id + '" data-k="' + k + '" aria-label="' + d.toDateString() + '">' + 'SMTWTFS'[d.getDay()] + '</button>'; }).join('') + '</div></div>';
        }).join('');
        $$('[data-k]', $('#hlist')).forEach(function (x) { x.onclick = function () { var a2 = S.get('habits', []); a2.forEach(function (h) { if (h.id === x.getAttribute('data-h')) { var i2 = h.days.indexOf(x.getAttribute('data-k')); if (i2 >= 0) h.days.splice(i2, 1); else h.days.push(x.getAttribute('data-k')); h.days = h.days.slice(-400); } }); S.set('habits', a2); draw(); }; });
        $$('[data-del]', $('#hlist')).forEach(function (x) { x.onclick = function () { if (!confirmInline(x, 'Tap again to delete this habit')) return; S.set('habits', S.get('habits', []).filter(function (h) { return h.id !== x.getAttribute('data-del'); })); draw(); }; });
      }
      draw();
    }
    function journal() {
      var b = $('#pbody'), tk = todayKey();
      var all = S.get('journal', {}), entry = all[tk] || '';
      b.innerHTML = '<div class="card"><label class="f" for="jt">' + esc(new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })) + '</label><textarea class="input" id="jt" maxlength="8000" placeholder="How was your day?">' + esc(entry) + '</textarea><div class="note" id="js">Saved automatically on this device.</div></div><h2>Past entries</h2><div id="jlist"></div>';
      var t; $('#jt').oninput = function () { clearTimeout(t); t = setTimeout(function () { var a = S.get('journal', {}); var v = $('#jt').value; if (v.trim()) a[tk] = v; else delete a[tk]; S.set('journal', a); $('#js').textContent = 'Saved'; }, 400); };
      var keys = Object.keys(all).filter(function (k) { return k !== tk; }).sort().reverse();
      $('#jlist').innerHTML = keys.length ? '<div class="list">' + keys.slice(0, 60).map(function (k) { return '<div class="li"><div class="main"><div class="t">' + esc(fmtDate(k)) + ' ' + k.slice(0, 4) + '</div><div class="s" style="white-space:pre-wrap">' + esc(all[k].slice(0, 400)) + '</div></div></div>'; }).join('') + '</div>' : '<div class="card empty">Earlier entries will appear here.</div>';
    }
    setT(tab);
  }

  /* ================= TOOL: Calculators ================= */
  function renderCalc(box) {
    var CALCS = [['basic', 'Basic'], ['pct', 'Percentage'], ['disc', 'Discount'], ['vat', 'VAT'], ['loan', 'Loan'], ['age', 'Age'], ['date', 'Dates'], ['bmi', 'BMI'], ['gpa', 'GPA / CGPA']];
    var cur = S.get('calcTab', 'basic');
    box.innerHTML = '<div class="seg" id="cseg">' + CALCS.map(function (c) { return '<button data-c="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div><div id="cbody" style="margin-top:14px"></div>';
    function setC(c) { cur = c; S.set('calcTab', c); $$('#cseg button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-c') === c); }); var on = $('#cseg .on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' }); C[c]($('#cbody')); }
    $$('#cseg button').forEach(function (b) { b.onclick = function () { setC(b.getAttribute('data-c')); }; });
    function form(fields, calc) {
      return function (b) {
        b.innerHTML = '<div class="card">' + fields.map(function (f) {
          var inner = f.type === 'select' ? '<select class="input" id="c_' + f.id + '">' + f.options.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('') + '</select>' :
            '<input class="input" id="c_' + f.id + '" type="' + (f.type || 'text') + '" ' + (f.type === 'date' ? '' : 'inputmode="decimal" ') + 'placeholder="' + esc(f.ph || '') + '" value="' + esc(f.val || '') + '">';
          return '<div class="field"><label class="f" for="c_' + f.id + '">' + esc(f.label) + '</label>' + inner + '</div>';
        }).join('') + '<div id="cres"></div></div>';
        function run() { var v = {}; fields.forEach(function (f) { v[f.id] = $('#c_' + f.id).value; }); var r = calc(v); $('#cres').innerHTML = r || ''; }
        fields.forEach(function (f) { $('#c_' + f.id).addEventListener('input', run); });
        run();
      };
    }
    function res(rows, main) { return '<div class="result">' + (main ? '<div class="k">' + esc(main[0]) + '</div><div class="v">' + esc(main[1]) + '</div>' : '') + (rows || []).map(function (r) { return '<div class="kv"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + '</div>'; }
    var C = {
      basic: function (b) {
        b.innerHTML = '<div class="calc-screen"><div class="exp" id="cx"></div><div class="out" id="co">0</div></div><div class="keys">' +
          ['C', '(', ')', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '%', '0', '.', '='].map(function (k) { return '<button class="' + (k === '=' ? 'eq' : /[÷×−+%()C]/.test(k) ? 'op' : '') + '" data-k="' + k + '">' + k + '</button>'; }).join('') + '</div><div class="row" style="margin-top:8px"><button class="btn ghost" id="cbk" style="flex:1">⌫ Delete</button><button class="btn ghost" id="ccp" style="flex:1">' + I.copy + 'Copy</button></div>';
        var exp = '';
        function show() { $('#cx').textContent = exp; var r = evalExpr(exp); $('#co').textContent = exp === '' ? '0' : (r === null ? (/[0-9)]$/.test(exp) ? 'Error' : $('#co').textContent) : fmtNum(r, 10)); }
        $$('.keys button', b).forEach(function (k) {
          k.onclick = function () {
            var key = k.getAttribute('data-k');
            if (key === 'C') exp = ''; else if (key === '=') { var r = evalExpr(exp); if (r !== null) exp = String(+r.toPrecision(12)); else { toast('Check the calculation'); return; } } else exp += key;
            show();
          };
        });
        $('#cbk').onclick = function () { exp = exp.slice(0, -1); show(); };
        $('#ccp').onclick = function () { copy($('#co').textContent.replace(/,/g, '')); };
      },
      pct: form([{ id: 'mode', label: 'Calculate', type: 'select', options: [['of', 'X% of Y'], ['is', 'X is what % of Y'], ['chg', '% change from X to Y']] }, { id: 'x', label: 'X', ph: 'e.g. 15' }, { id: 'y', label: 'Y', ph: 'e.g. 200' }], function (v) {
        var x = num(v.x), y = num(v.y); if (isNaN(x) || isNaN(y)) return '';
        if (v.mode === 'of') return res(null, ['Result', fmtNum(x / 100 * y, 4)]);
        if (v.mode === 'is') return y === 0 ? '<div class="err">Y cannot be zero.</div>' : res(null, ['Result', fmtNum(x / y * 100, 4) + '%']);
        return x === 0 ? '<div class="err">X cannot be zero.</div>' : res(null, ['Change', (y >= x ? '+' : '') + fmtNum((y - x) / Math.abs(x) * 100, 4) + '%']);
      }),
      disc: form([{ id: 'p', label: 'Original price', ph: 'e.g. 25000' }, { id: 'd', label: 'Discount (%)', ph: 'e.g. 15' }], function (v) {
        var p = num(v.p), d = num(v.d); if (isNaN(p) || isNaN(d)) return ''; if (d < 0 || d > 100) return '<div class="err">Discount must be between 0 and 100%.</div>';
        return res([['You save', fmtNum(p * d / 100)]], ['Price after discount', fmtNum(p * (1 - d / 100))]);
      }),
      vat: form([{ id: 'm', label: 'Mode', type: 'select', options: [['add', 'Add VAT to a price'], ['rem', 'Remove VAT from a price']] }, { id: 'a', label: 'Amount', ph: 'e.g. 10000' }, { id: 'r', label: 'VAT rate (%)', val: '7.5' }], function (v) {
        var a = num(v.a), r = num(v.r); if (isNaN(a) || isNaN(r)) return '';
        if (v.m === 'add') return res([['Net', fmtNum(a)], ['VAT', fmtNum(a * r / 100)]], ['Gross (incl. VAT)', fmtNum(a * (1 + r / 100))]);
        var net = a / (1 + r / 100); return res([['Gross', fmtNum(a)], ['VAT', fmtNum(a - net)]], ['Net (excl. VAT)', fmtNum(net)]);
      }),
      loan: form([{ id: 'p', label: 'Loan amount', ph: 'e.g. 500000' }, { id: 'r', label: 'Interest rate (% per year)', ph: 'e.g. 18' }, { id: 'n', label: 'Term (months)', ph: 'e.g. 12' }], function (v) {
        var p = num(v.p), r = num(v.r), n = Math.round(num(v.n)); if (isNaN(p) || isNaN(r) || isNaN(n)) return ''; if (n <= 0) return '<div class="err">Term must be at least 1 month.</div>';
        var i = r / 1200, m = i === 0 ? p / n : p * i / (1 - Math.pow(1 + i, -n));
        return res([['Total repaid', fmtNum(m * n)], ['Total interest', fmtNum(m * n - p)]], ['Monthly payment', fmtNum(m)]) + '<div class="note">Estimate using a fixed rate and equal monthly payments. Lenders may add fees.</div>';
      }),
      age: form([{ id: 'b', label: 'Date of birth', type: 'date' }, { id: 'o', label: 'Age on', type: 'date', val: todayKey() }], function (v) {
        if (!v.b || !v.o) return ''; var b = parseD(v.b), o = parseD(v.o); if (o < b) return '<div class="err">The second date must be after the date of birth.</div>';
        var y = o.getFullYear() - b.getFullYear(), m = o.getMonth() - b.getMonth(), d = o.getDate() - b.getDate();
        if (d < 0) { m--; d += new Date(o.getFullYear(), o.getMonth(), 0).getDate(); } if (m < 0) { y--; m += 12; }
        var next = new Date(o.getFullYear(), b.getMonth(), b.getDate()); if (next <= o) next.setFullYear(o.getFullYear() + 1);
        return res([['Total days', fmtNum(Math.round((o - b) / 864e5), 0)], ['Next birthday in', fmtNum(Math.round((next - o) / 864e5), 0) + ' days']], ['Age', y + ' years, ' + m + ' months, ' + d + ' days']);
      }),
      date: form([{ id: 'a', label: 'From', type: 'date', val: todayKey() }, { id: 'b', label: 'To', type: 'date' }, { id: 'n', label: 'Or add days to “From” (use − to subtract)', ph: 'e.g. 90' }], function (v) {
        var out = '';
        if (v.a && v.b) { var d = Math.round((parseD(v.b) - parseD(v.a)) / 864e5); out += res([['Weeks', fmtNum(d / 7, 1)], ['Working days (Mon–Fri)', fmtNum(workdays(parseD(v.a), parseD(v.b)), 0)]], ['Difference', fmtNum(d, 0) + ' days']); }
        var n = num(v.n); if (v.a && !isNaN(n)) { var t = parseD(v.a); t.setDate(t.getDate() + Math.round(n)); out += res(null, ['Date', t.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })]); }
        return out;
      }),
      bmi: form([{ id: 'w', label: 'Weight (kg)', ph: 'e.g. 68' }, { id: 'h', label: 'Height (cm)', ph: 'e.g. 172' }], function (v) {
        var w = num(v.w), h = num(v.h) / 100; if (isNaN(w) || isNaN(h) || h <= 0) return '';
        var b = w / (h * h), cat = b < 18.5 ? 'Underweight' : b < 25 ? 'Healthy weight' : b < 30 ? 'Overweight' : 'Obesity';
        return res([['Category (adults)', cat]], ['BMI', b.toFixed(1)]) + '<div class="note">BMI is a general guide for adults and does not measure body fat or health. Speak to a health worker for advice.</div>';
      }),
      gpa: renderGPA
    };
    setC(C[cur] ? cur : 'basic');
  }
  function parseD(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function workdays(a, b) { if (b < a) { var t = a; a = b; b = t; } var n = 0, d = new Date(a); while (d < b) { var w = d.getDay(); if (w && w !== 6) n++; d.setDate(d.getDate() + 1); } return n; }
  /* Safe arithmetic evaluator (no eval): numbers, + − × ÷, %, parentheses. */
  function evalExpr(s) {
    s = String(s).replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    if (!s || /[^0-9+\-*/%.() ]/.test(s)) return null;
    var toks = s.match(/\d*\.?\d+|[+\-*/%()]/g); if (!toks) return null;
    var i = 0;
    function peek() { return toks[i]; }
    function expr() { var v = term(); while (peek() === '+' || peek() === '-') { var o = toks[i++], r = term(); if (r === null || v === null) return null; v = o === '+' ? v + r : v - r; } return v; }
    function term() { var v = factor(); while (peek() === '*' || peek() === '/') { var o = toks[i++], r = factor(); if (r === null || v === null) return null; if (o === '/' && r === 0) return null; v = o === '*' ? v * r : v / r; } return v; }
    function factor() {
      var t = toks[i++], v;
      if (t === '-') { v = factor(); return v === null ? null : -v; }
      if (t === '+') return factor();
      if (t === '(') { v = expr(); if (toks[i++] !== ')') return null; }
      else if (t !== undefined && /^\d*\.?\d+$/.test(t)) v = parseFloat(t); else return null;
      while (peek() === '%') { i++; v = v / 100; }
      return v;
    }
    var r = expr(); return (i === toks.length && r !== null && isFinite(r)) ? r : null;
  }
  function renderGPA(b) {
    var SCALES = {
      ng5: { name: '5-point (A=5 … F=0)', g: [['A', 5], ['B', 4], ['C', 3], ['D', 2], ['E', 1], ['F', 0]] },
      us4: { name: '4-point (A=4 … F=0)', g: [['A', 4], ['B', 3], ['C', 2], ['D', 1], ['F', 0]] }
    };
    var st = S.get('gpa', { scale: 'ng5', rows: [{ c: '', u: '', g: 'A' }], prevCgpa: '', prevUnits: '' });
    function draw() {
      var sc = SCALES[st.scale] || SCALES.ng5;
      b.innerHTML = '<div class="card"><div class="field"><label class="f" for="gs">Grading scale</label><select class="input" id="gs">' + Object.keys(SCALES).map(function (k) { return '<option value="' + k + '"' + (k === st.scale ? ' selected' : '') + '>' + SCALES[k].name + '</option>'; }).join('') + '</select></div>' +
        '<h2 style="margin-top:16px">This semester</h2><div id="grows">' + st.rows.map(function (r, i) {
          return '<div class="row" style="margin-bottom:8px"><input class="input" data-i="' + i + '" data-f="c" placeholder="Course" value="' + esc(r.c) + '" style="flex:2;min-width:0" aria-label="Course"><input class="input" data-i="' + i + '" data-f="u" inputmode="numeric" placeholder="Units" value="' + esc(r.u) + '" style="flex:1;min-width:0" aria-label="Units"><select class="input" data-i="' + i + '" data-f="g" style="flex:1;min-width:0" aria-label="Grade">' + sc.g.map(function (g) { return '<option' + (g[0] === r.g ? ' selected' : '') + '>' + g[0] + '</option>'; }).join('') + '</select><button class="del" data-rm="' + i + '" aria-label="Remove">' + I.trash + '</button></div>';
        }).join('') + '</div><button class="btn ghost block" id="gadd">' + I.plus + 'Add course</button>' +
        '<h2>Previous results (for CGPA)</h2><div class="grid2"><div><label class="f" for="gpc">Current CGPA</label><input class="input" id="gpc" inputmode="decimal" placeholder="e.g. 3.45" value="' + esc(st.prevCgpa) + '"></div><div><label class="f" for="gpu">Units completed</label><input class="input" id="gpu" inputmode="numeric" placeholder="e.g. 96" value="' + esc(st.prevUnits) + '"></div></div><div id="gres"></div></div>';
      $('#gs').onchange = function () { st.scale = this.value; var valid = SCALES[st.scale].g.map(function (g) { return g[0]; }); st.rows.forEach(function (r) { if (valid.indexOf(r.g) < 0) r.g = valid[0]; }); save(); draw(); };
      $$('[data-f]', b).forEach(function (x) { x.oninput = x.onchange = function () { st.rows[+x.getAttribute('data-i')][x.getAttribute('data-f')] = x.value; save(); calc(); }; });
      $$('[data-rm]', b).forEach(function (x) { x.onclick = function () { st.rows.splice(+x.getAttribute('data-rm'), 1); if (!st.rows.length) st.rows.push({ c: '', u: '', g: sc.g[0][0] }); save(); draw(); }; });
      $('#gadd').onclick = function () { st.rows.push({ c: '', u: '', g: sc.g[0][0] }); save(); draw(); };
      $('#gpc').oninput = function () { st.prevCgpa = this.value; save(); calc(); };
      $('#gpu').oninput = function () { st.prevUnits = this.value; save(); calc(); };
      calc();
    }
    function save() { S.set('gpa', st); }
    function calc() {
      var sc = SCALES[st.scale] || SCALES.ng5, pts = {}, units = 0, total = 0, bad = false;
      sc.g.forEach(function (g) { pts[g[0]] = g[1]; });
      st.rows.forEach(function (r) { if (r.u === '') return; var u = num(r.u); if (isNaN(u) || u <= 0 || u > 30) { bad = true; return; } units += u; total += u * pts[r.g]; });
      if (bad) { $('#gres').innerHTML = '<div class="err">Units must be a number between 1 and 30.</div>'; return; }
      if (!units) { $('#gres').innerHTML = '<div class="note">Enter course units to see your GPA.</div>'; return; }
      var gpa = total / units, rows = [['Units this semester', fmtNum(units, 0)], ['Grade points', fmtNum(total, 2)]];
      var pc = num(st.prevCgpa), pu = num(st.prevUnits), max = sc.g[0][1];
      if (!isNaN(pc) && !isNaN(pu) && pu > 0) {
        if (pc < 0 || pc > max) { $('#gres').innerHTML = '<div class="err">CGPA must be between 0 and ' + max + '.</div>'; return; }
        rows.push(['New CGPA', ((pc * pu + total) / (pu + units)).toFixed(2)]);
      }
      $('#gres').innerHTML = '<div class="result"><div class="k">Semester GPA</div><div class="v">' + gpa.toFixed(2) + ' <span class="muted" style="font-size:16px">/ ' + max + '</span></div>' + rows.map(function (r) { return '<div class="kv"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join('') + '</div><div class="note">GPA = total grade points ÷ total units. Check your institution’s grading rules.</div>';
    }
    draw();
  }

  /* ================= TOOL: Unit Converter ================= */
  var UNITS = {
    Length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254, 'nautical mi': 1852 },
    Weight: { kg: 1, g: 0.001, mg: 1e-6, t: 1000, lb: 0.45359237, oz: 0.028349523125, st: 6.35029318 },
    Temperature: { '°C': 'c', '°F': 'f', K: 'k' },
    Volume: { L: 1, mL: 0.001, 'm³': 1000, 'gal (US)': 3.785411784, 'gal (UK)': 4.54609, 'cup (US)': 0.2365882365, 'fl oz (US)': 0.0295735295625 },
    Area: { 'm²': 1, 'km²': 1e6, 'cm²': 1e-4, ha: 1e4, acre: 4046.8564224, 'ft²': 0.09290304, 'yd²': 0.83612736 },
    Speed: { 'km/h': 1 / 3.6, 'm/s': 1, mph: 0.44704, knot: 0.514444 },
    Data: { B: 1, KB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12, KiB: 1024, MiB: 1048576, GiB: 1073741824 },
    Time: { s: 1, min: 60, h: 3600, day: 86400, week: 604800, year: 31557600 }
  };
  function convTemp(v, f, t) { var c = f === 'c' ? v : f === 'f' ? (v - 32) * 5 / 9 : v - 273.15; return t === 'c' ? c : t === 'f' ? c * 9 / 5 + 32 : c + 273.15; }
  function renderConvert(box) {
    var st = S.get('conv', { cat: 'Length', from: 'km', to: 'mi', v: '1' });
    function draw() {
      var u = UNITS[st.cat], names = Object.keys(u);
      if (names.indexOf(st.from) < 0) st.from = names[0]; if (names.indexOf(st.to) < 0) st.to = names[1];
      box.innerHTML = '<div class="seg" id="ucat">' + Object.keys(UNITS).map(function (c) { return '<button data-c="' + c + '"' + (c === st.cat ? ' class="on"' : '') + '>' + c + '</button>'; }).join('') + '</div>' +
        '<div class="card" style="margin-top:14px"><div class="field"><label class="f" for="uv">Value</label><input class="input" id="uv" inputmode="decimal" value="' + esc(st.v) + '"></div>' +
        '<div class="row field" style="align-items:flex-end"><div style="flex:1;min-width:0"><label class="f" for="uf">From</label><select class="input" id="uf">' + names.map(function (n) { return '<option' + (n === st.from ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></div><button class="icon-btn" id="usw" aria-label="Swap" style="margin-bottom:4px">' + I.convert + '</button><div style="flex:1;min-width:0"><label class="f" for="ut">To</label><select class="input" id="ut">' + names.map(function (n) { return '<option' + (n === st.to ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></div></div><div id="ures"></div></div><h2>All units</h2><div class="list" id="uall"></div>';
      var on = $('#ucat .on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' });
      $$('#ucat button').forEach(function (b) { b.onclick = function () { st.cat = b.getAttribute('data-c'); var n = Object.keys(UNITS[st.cat]); st.from = n[0]; st.to = n[1]; save(); draw(); }; });
      $('#uv').oninput = function () { st.v = this.value; save(); calc(); };
      $('#uf').onchange = function () { st.from = this.value; save(); calc(); };
      $('#ut').onchange = function () { st.to = this.value; save(); calc(); };
      $('#usw').onclick = function () { var t = st.from; st.from = st.to; st.to = t; save(); draw(); };
      calc();
    }
    function conv(v, f, t) { var u = UNITS[st.cat]; return st.cat === 'Temperature' ? convTemp(v, u[f], u[t]) : v * u[f] / u[t]; }
    function calc() {
      var v = num(st.v);
      if (isNaN(v)) { $('#ures').innerHTML = '<div class="note">Enter a number.</div>'; $('#uall').innerHTML = ''; return; }
      if (st.cat !== 'Temperature' && v < 0 && ['Length', 'Weight', 'Volume', 'Area', 'Data', 'Time'].indexOf(st.cat) >= 0) { $('#ures').innerHTML = '<div class="err">Enter a value of zero or more.</div>'; return; }
      var r = conv(v, st.from, st.to);
      $('#ures').innerHTML = '<div class="result"><div class="k">' + esc(fmtNum(v, 6) + ' ' + st.from) + ' =</div><div class="v">' + esc(fmtNum(r, 6)) + ' <span style="font-size:18px">' + esc(st.to) + '</span></div></div><button class="btn ghost" id="ucp" style="margin-top:10px">' + I.copy + 'Copy result</button>';
      $('#ucp').onclick = function () { copy(String(+r.toPrecision(10))); };
      $('#uall').innerHTML = Object.keys(UNITS[st.cat]).filter(function (n) { return n !== st.from; }).map(function (n) { return '<div class="li"><div class="main"><div class="t">' + esc(fmtNum(conv(v, st.from, n), 6)) + '</div></div><span class="muted">' + esc(n) + '</span></div>'; }).join('');
    }
    function save() { S.set('conv', st); }
    draw();
  }

  /* ================= TOOL: QR Studio ================= */
  function renderQR(box) {
    var mode = S.get('qrMode', 'create');
    box.innerHTML = '<div class="seg" id="qseg"><button data-m="create">Create</button><button data-m="scan">Scan</button></div><div id="qbody" style="margin-top:14px"></div>';
    var stopCam = null;
    function setM(m) { if (stopCam) { stopCam(); stopCam = null; } mode = m; S.set('qrMode', m); $$('#qseg button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-m') === m); }); (m === 'create' ? create : scan)(); }
    $$('#qseg button').forEach(function (b) { b.onclick = function () { setM(b.getAttribute('data-m')); }; });
    window.addEventListener('hashchange', function once() { if (stopCam) { stopCam(); stopCam = null; } window.removeEventListener('hashchange', once); });
    var TYPES = {
      text: { name: 'Text / Link', f: [['t', 'Text or link', 'textarea', 'https://']] },
      wifi: { name: 'Wi-Fi', f: [['s', 'Network name (SSID)'], ['p', 'Password'], ['e', 'Security', 'select', [['WPA', 'WPA/WPA2'], ['WEP', 'WEP'], ['nopass', 'None']]]] },
      phone: { name: 'Phone', f: [['n', 'Phone number', 'tel', '+234']] },
      email: { name: 'Email', f: [['to', 'Email address', 'email'], ['su', 'Subject'], ['bo', 'Message', 'textarea']] },
      contact: { name: 'Contact', f: [['fn', 'Full name'], ['tel', 'Phone', 'tel'], ['em', 'Email', 'email'], ['org', 'Organisation']] }
    };
    function wifiEsc(s) { return String(s).replace(/([\\;,:"])/g, '\\$1'); }
    function vEsc(s) { return String(s).replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n'); }
    function payload(type, v) {
      switch (type) {
        case 'text': return v.t.trim();
        case 'wifi': return v.s.trim() ? 'WIFI:T:' + v.e + ';S:' + wifiEsc(v.s) + ';' + (v.e !== 'nopass' ? 'P:' + wifiEsc(v.p) + ';' : '') + ';' : '';
        case 'phone': var n = v.n.replace(/[^\d+]/g, ''); return n.length > 3 ? 'tel:' + n : '';
        case 'email': return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.to.trim()) ? 'mailto:' + v.to.trim() + (v.su || v.bo ? '?' + [v.su ? 'subject=' + encodeURIComponent(v.su) : '', v.bo ? 'body=' + encodeURIComponent(v.bo) : ''].filter(Boolean).join('&') : '') : '';
        case 'contact': return v.fn.trim() ? ['BEGIN:VCARD', 'VERSION:3.0', 'FN:' + vEsc(v.fn.trim()), v.tel ? 'TEL:' + vEsc(v.tel) : '', v.em ? 'EMAIL:' + vEsc(v.em) : '', v.org ? 'ORG:' + vEsc(v.org) : '', 'END:VCARD'].filter(Boolean).join('\n') : '';
      }
      return '';
    }
    function create() {
      var st = S.get('qrCreate', { type: 'text', v: {}, dark: '#15171C', light: '#FFFFFF', ecc: 'M' });
      function draw() {
        var T = TYPES[st.type];
        $('#qbody').innerHTML = '<div class="seg" id="qtype">' + Object.keys(TYPES).map(function (k) { return '<button data-t="' + k + '"' + (k === st.type ? ' class="on"' : '') + '>' + TYPES[k].name + '</button>'; }).join('') + '</div>' +
          '<div class="card" style="margin-top:12px">' + T.f.map(function (f) {
            var id = 'q_' + f[0], val = st.v[f[0]] != null ? st.v[f[0]] : '';
            var inp = f[2] === 'textarea' ? '<textarea class="input" id="' + id + '" placeholder="' + esc(f[3] || '') + '">' + esc(val) + '</textarea>' :
              f[2] === 'select' ? '<select class="input" id="' + id + '">' + f[3].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === val ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' :
              '<input class="input" id="' + id + '" type="' + (f[2] || 'text') + '" placeholder="' + esc(f[3] || '') + '" value="' + esc(val) + '">';
            return '<div class="field"><label class="f" for="' + id + '">' + f[1] + '</label>' + inp + '</div>';
          }).join('') +
          '<div class="row field wrap"><div><label class="f" for="qd">Colour</label><input class="color-in" type="color" id="qd" value="' + st.dark + '"></div><div><label class="f" for="ql">Background</label><input class="color-in" type="color" id="ql" value="' + st.light + '"></div><div style="flex:1;min-width:140px"><label class="f" for="qe">Error correction</label><select class="input" id="qe">' + [['L', 'Low'], ['M', 'Medium'], ['Q', 'High'], ['H', 'Highest']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === st.ecc ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div></div>' +
          '<div class="qr-wrap" id="qprev"></div><div id="qmsg"></div><div class="row wrap" style="margin-top:12px"><button class="btn accent" id="qpng">' + I.download + 'PNG</button><button class="btn ghost" id="qsvg">' + I.download + 'SVG</button></div><div id="qfile"></div></div>';
        $$('#qtype button').forEach(function (b) { b.onclick = function () { st.type = b.getAttribute('data-t'); st.v = {}; save(); draw(); }; });
        T.f.forEach(function (f) { var el = $('#q_' + f[0]); if (f[2] === 'select' && st.v[f[0]] == null) st.v[f[0]] = el.value; el.oninput = el.onchange = function () { st.v[f[0]] = el.value; save(); upd(); }; });
        $('#qd').oninput = function () { st.dark = this.value; save(); upd(); };
        $('#ql').oninput = function () { st.light = this.value; save(); upd(); };
        $('#qe').onchange = function () { st.ecc = this.value; save(); upd(); };
        $('#qpng').onclick = function () { exportQR('png'); };
        $('#qsvg').onclick = function () { exportQR('svg'); };
        upd();
      }
      var cur = null;
      function values() { var v = {}; TYPES[st.type].f.forEach(function (f) { v[f[0]] = st.v[f[0]] != null ? st.v[f[0]] : (f[2] === 'select' ? f[3][0][0] : ''); }); return v; }
      function upd() {
        var p = payload(st.type, values()); cur = null; $('#qfile').innerHTML = '';
        if (!p) { $('#qprev').innerHTML = '<span class="muted">Fill in the details to create a QR code.</span>'; $('#qmsg').innerHTML = ''; toggle(false); return; }
        try {
          var q = ActedQR.encode(p, st.ecc); cur = { q: q, p: p };
          $('#qprev').innerHTML = ActedQR.toSvg(q, { dark: st.dark, light: st.light });
          $('#qmsg').innerHTML = contrast(st.dark, st.light) < 3 ? '<div class="err">Low contrast. Some phones may not read this code; use a darker colour on a light background.</div>' : '';
          toggle(true);
        } catch (e) { $('#qprev').innerHTML = ''; $('#qmsg').innerHTML = '<div class="err">This text is too long for a QR code. Shorten it or lower error correction.</div>'; toggle(false); }
      }
      function toggle(on) { $('#qpng').disabled = !on; $('#qsvg').disabled = !on; }
      function exportQR(kind) {
        if (!cur) return;
        if (kind === 'svg') { fileActions($('#qfile'), new Blob([ActedQR.toSvg(cur.q, { dark: st.dark, light: st.light })], { type: 'image/svg+xml' }), 'acted-qr.svg'); return; }
        var n = cur.q.size + 8, scale = Math.max(4, Math.floor(1024 / n)), c = document.createElement('canvas'); c.width = c.height = n * scale;
        var g = c.getContext('2d'); g.fillStyle = st.light; g.fillRect(0, 0, c.width, c.height); g.fillStyle = st.dark;
        for (var y = 0; y < cur.q.size; y++) for (var x = 0; x < cur.q.size; x++) if (cur.q.get(x, y)) g.fillRect((x + 4) * scale, (y + 4) * scale, scale, scale);
        c.toBlob(function (b) { fileActions($('#qfile'), b, 'acted-qr.png'); }, 'image/png');
      }
      function save() { S.set('qrCreate', st); }
      draw();
    }
    function scan() {
      var b = $('#qbody'), supported = 'BarcodeDetector' in window;
      b.innerHTML = '<div class="card">' + (supported
        ? '<video class="scan hidden" id="qv" playsinline muted></video><div class="row wrap" style="margin-top:12px"><button class="btn accent" id="qcam">Use camera</button><label class="btn ghost">Scan an image<input type="file" accept="image/*" id="qimg" class="sr"></label></div>'
        : '<p style="margin:0">QR scanning is not available in this browser. You can still create QR codes, or open Acted in a browser that supports scanning.</p>') +
        '<div id="qout"></div></div>';
      if (!supported) return;
      var det; try { det = new window.BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { $('#qout').innerHTML = '<div class="err">QR scanning is not available on this device.</div>'; return; }
      $('#qcam').onclick = function () {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { $('#qout').innerHTML = '<div class="err">The camera is not available here. Try “Scan an image”.</div>'; return; }
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (stream) {
          var v = $('#qv'); v.srcObject = stream; v.classList.remove('hidden'); v.play(); $('#qcam').textContent = 'Stop camera';
          var live = true, raf;
          stopCam = function () { live = false; cancelAnimationFrame(raf); stream.getTracks().forEach(function (t) { t.stop(); }); };
          $('#qcam').onclick = function () { stopCam(); stopCam = null; scan(); };
          (function loop() {
            if (!live) return;
            det.detect(v).then(function (codes) { if (codes.length && live) { stopCam(); stopCam = null; v.classList.add('hidden'); $('#qcam').textContent = 'Scan again'; $('#qcam').onclick = function () { scan(); }; show(codes[0].rawValue); } else raf = requestAnimationFrame(loop); }, function () { raf = requestAnimationFrame(loop); });
          })();
        }, function () { $('#qout').innerHTML = '<div class="err">Camera permission was not given. Allow camera access in your browser settings, or use “Scan an image”.</div>'; });
      };
      $('#qimg').onchange = function () {
        var f = this.files[0]; if (!f) return;
        createImageBitmap(f).then(function (bmp) { return det.detect(bmp); }).then(function (codes) { if (codes.length) show(codes[0].rawValue); else $('#qout').innerHTML = '<div class="err">No QR code was found in that image.</div>'; }, function () { $('#qout').innerHTML = '<div class="err">That image could not be read.</div>'; });
      };
      function show(t) {
        var isUrl = /^https?:\/\//i.test(t);
        $('#qout').innerHTML = '<div class="result"><div class="k">Scanned content</div><div class="v sm" style="white-space:pre-wrap">' + esc(t) + '</div></div><div class="row wrap" style="margin-top:10px"><button class="btn ghost" id="qcopy">' + I.copy + 'Copy</button>' + (isUrl ? '<a class="btn accent" id="qopen" href="' + esc(t) + '" target="_blank" rel="noopener noreferrer nofollow">Open link</a>' : '') + '</div>' + (isUrl ? '<div class="note">Check the full address above before opening. Only open links you trust.</div>' : '');
        $('#qcopy').onclick = function () { copy(t); };
      }
    }
    setM(mode);
  }
  function hexRgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); }
  function lum(h) { return hexRgb(h).map(function (c) { return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }).reduce(function (a, c, i) { return a + c * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }

  /* ================= TOOL: PDF Studio ================= */
  var pdfLibP = null;
  function loadPdfLib() {
    if (window.PDFLib) return Promise.resolve(window.PDFLib);
    if (!pdfLibP) pdfLibP = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = 'js/pdf-lib.min.js'; s.onload = function () { ok(window.PDFLib); }; s.onerror = function () { pdfLibP = null; no(new Error('load')); }; document.head.appendChild(s); });
    return pdfLibP;
  }
  var MAX_FILE = 50 * 1048576;
  function readBuf(f) { return f.arrayBuffer ? f.arrayBuffer() : new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = no; r.readAsArrayBuffer(f); }); }
  function pdfErr(e) { var m = String(e && e.message || e); return /encrypt/i.test(m) ? 'This PDF is password-protected. Remove the password first, then try again.' : 'This file could not be read as a PDF. It may be damaged.'; }
  function renderPDF(box) {
    var mode = S.get('pdfMode', 'merge');
    box.innerHTML = '<div class="seg" id="pseg2"><button data-m="merge">Merge</button><button data-m="extract">Extract pages</button><button data-m="images">Images to PDF</button><button data-m="rotate">Rotate</button></div><div id="pdfb" style="margin-top:14px"></div><div class="note">Files are processed on your device and are not uploaded.</div>';
    function setM(m) { mode = m; S.set('pdfMode', m); $$('#pseg2 button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-m') === m); }); P[m]($('#pdfb')); }
    $$('#pseg2 button').forEach(function (b) { b.onclick = function () { setM(b.getAttribute('data-m')); }; });
    function picker(accept, multi, label) { return '<label class="drop">' + I.inbox.replace('<svg', '<svg style="width:28px;height:28px;margin-bottom:4px"') + '<b>' + label + '</b><span class="small muted">Up to 50 MB per file</span><input type="file" class="sr" id="pf" accept="' + accept + '"' + (multi ? ' multiple' : '') + '></label>'; }
    function busy(btn, on, txt) { btn.disabled = on; btn.innerHTML = on ? 'Working…' : txt; }
    var P = {
      merge: function (b) {
        var files = [];
        b.innerHTML = '<div class="card">' + picker('application/pdf,.pdf', true, 'Choose PDF files') + '<div id="pl" style="margin-top:12px"></div><button class="btn accent block" id="go" style="margin-top:12px" disabled>Merge PDFs</button><div id="pmsg"></div><div id="pout"></div></div>';
        $('#pf').onchange = function () { Array.prototype.forEach.call(this.files, function (f) { if (f.size > MAX_FILE) toast(f.name + ' is larger than 50 MB'); else files.push(f); }); this.value = ''; list(); };
        function list() {
          $('#pl').innerHTML = files.length ? '<div class="list">' + files.map(function (f, i) { return '<div class="li"><div class="main"><div class="t">' + (i + 1) + '. ' + esc(f.name) + '</div><div class="s">' + fmtBytes(f.size) + '</div></div><button class="del" data-u="' + i + '" aria-label="Move up">' + I.up + '</button><button class="del" data-d="' + i + '" aria-label="Move down">' + I.down + '</button><button class="del" data-x="' + i + '" aria-label="Remove">' + I.trash + '</button></div>'; }).join('') + '</div>' : '';
          $('#go').disabled = files.length < 2; $('#pout').innerHTML = '';
          $$('[data-u]', b).forEach(function (x) { x.onclick = function () { var i = +x.getAttribute('data-u'); if (i > 0) { var t = files[i]; files[i] = files[i - 1]; files[i - 1] = t; list(); } }; });
          $$('[data-d]', b).forEach(function (x) { x.onclick = function () { var i = +x.getAttribute('data-d'); if (i < files.length - 1) { var t = files[i]; files[i] = files[i + 1]; files[i + 1] = t; list(); } }; });
          $$('[data-x]', b).forEach(function (x) { x.onclick = function () { files.splice(+x.getAttribute('data-x'), 1); list(); }; });
          $('#pmsg').innerHTML = files.length === 1 ? '<div class="note">Add at least one more PDF.</div>' : '';
        }
        $('#go').onclick = function () {
          var btn = this; busy(btn, true); $('#pmsg').innerHTML = '';
          loadPdfLib().then(function (L) {
            return L.PDFDocument.create().then(function (out) {
              var chain = Promise.resolve();
              files.forEach(function (f) { chain = chain.then(function () { return readBuf(f); }).then(function (buf) { return L.PDFDocument.load(buf).catch(function (e) { throw new Error(f.name + ': ' + pdfErr(e)); }); }).then(function (src) { return out.copyPages(src, src.getPageIndices()); }).then(function (pages) { pages.forEach(function (p) { out.addPage(p); }); }); });
              return chain.then(function () { return out.save(); }).then(function (bytes) { $('#pmsg').innerHTML = '<div class="okmsg">Merged ' + files.length + ' files into ' + out.getPageCount() + ' pages (' + fmtBytes(bytes.length) + ').</div>'; fileActions($('#pout'), new Blob([bytes], { type: 'application/pdf' }), 'acted-merged.pdf'); });
            });
          }).catch(function (e) { $('#pmsg').innerHTML = '<div class="err">' + esc(e.message === 'load' ? 'The PDF tools could not load. Check your connection and try again.' : e.message) + '</div>'; }).then(function () { busy(btn, false, 'Merge PDFs'); });
        };
      },
      extract: function (b) {
        var file = null, count = 0;
        b.innerHTML = '<div class="card">' + picker('application/pdf,.pdf', false, 'Choose a PDF') + '<div id="pinfo" class="note"></div><div class="field" style="margin-top:12px"><label class="f" for="pr">Pages to keep</label><input class="input" id="pr" placeholder="e.g. 1-3, 5, 8"></div><button class="btn accent block" id="go" style="margin-top:12px" disabled>Create PDF</button><div id="pmsg"></div><div id="pout"></div></div>';
        $('#pf').onchange = function () {
          var f = this.files[0]; if (!f) return; if (f.size > MAX_FILE) { toast('File is larger than 50 MB'); return; }
          $('#pinfo').textContent = 'Reading…';
          loadPdfLib().then(function (L) { return readBuf(f).then(function (buf) { return L.PDFDocument.load(buf); }); }).then(function (d) { file = f; count = d.getPageCount(); $('#pinfo').textContent = f.name + ' · ' + count + ' pages'; $('#go').disabled = false; }, function (e) { $('#pinfo').innerHTML = '<span class="err">' + esc(e.message === 'load' ? 'The PDF tools could not load.' : pdfErr(e)) + '</span>'; });
        };
        $('#go').onclick = function () {
          var idx = parseRanges($('#pr').value, count);
          if (!idx) { $('#pmsg').innerHTML = '<div class="err">Enter pages between 1 and ' + count + ', for example 1-3, 5.</div>'; return; }
          var btn = this; busy(btn, true); $('#pmsg').innerHTML = '';
          loadPdfLib().then(function (L) { return readBuf(file).then(function (buf) { return L.PDFDocument.load(buf); }).then(function (src) { return L.PDFDocument.create().then(function (out) { return out.copyPages(src, idx).then(function (pages) { pages.forEach(function (p) { out.addPage(p); }); return out.save(); }); }); }); })
            .then(function (bytes) { $('#pmsg').innerHTML = '<div class="okmsg">New PDF with ' + idx.length + ' page' + (idx.length > 1 ? 's' : '') + '.</div>'; fileActions($('#pout'), new Blob([bytes], { type: 'application/pdf' }), 'acted-pages.pdf'); }, function (e) { $('#pmsg').innerHTML = '<div class="err">' + esc(pdfErr(e)) + '</div>'; })
            .then(function () { busy(btn, false, 'Create PDF'); });
        };
      },
      images: function (b) {
        var files = [];
        b.innerHTML = '<div class="card">' + picker('image/jpeg,image/png', true, 'Choose JPG or PNG images') + '<div id="pl" style="margin-top:12px"></div><div class="field"><label class="f" for="psz">Page size</label><select class="input" id="psz"><option value="fit">Fit to each image</option><option value="a4">A4</option></select></div><button class="btn accent block" id="go" style="margin-top:12px" disabled>Create PDF</button><div id="pmsg"></div><div id="pout"></div></div>';
        $('#pf').onchange = function () { Array.prototype.forEach.call(this.files, function (f) { if (!/image\/(jpeg|png)/.test(f.type)) toast(f.name + ' is not a JPG or PNG'); else if (f.size > MAX_FILE) toast(f.name + ' is too large'); else files.push(f); }); this.value = ''; list(); };
        function list() { $('#pl').innerHTML = files.length ? '<div class="list">' + files.map(function (f, i) { return '<div class="li"><div class="main"><div class="t">' + (i + 1) + '. ' + esc(f.name) + '</div><div class="s">' + fmtBytes(f.size) + '</div></div><button class="del" data-x="' + i + '" aria-label="Remove">' + I.trash + '</button></div>'; }).join('') + '</div>' : ''; $('#go').disabled = !files.length; $('#pout').innerHTML = ''; $$('[data-x]', b).forEach(function (x) { x.onclick = function () { files.splice(+x.getAttribute('data-x'), 1); list(); }; }); }
        $('#go').onclick = function () {
          var btn = this, a4 = $('#psz').value === 'a4'; busy(btn, true); $('#pmsg').innerHTML = '';
          loadPdfLib().then(function (L) {
            return L.PDFDocument.create().then(function (out) {
              var chain = Promise.resolve();
              files.forEach(function (f) {
                chain = chain.then(function () { return readBuf(f); }).then(function (buf) { return (f.type === 'image/png' ? out.embedPng(buf) : out.embedJpg(buf)).catch(function () { throw new Error(f.name + ' could not be read.'); }); }).then(function (img) {
                  if (!a4) { var p = out.addPage([img.width, img.height]); p.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height }); return; }
                  var W = 595.28, H = 841.89, m = 28, s = Math.min((W - 2 * m) / img.width, (H - 2 * m) / img.height, 1), w = img.width * s, h = img.height * s;
                  out.addPage([W, H]).drawImage(img, { x: (W - w) / 2, y: (H - h) / 2, width: w, height: h });
                });
              });
              return chain.then(function () { return out.save(); });
            });
          }).then(function (bytes) { $('#pmsg').innerHTML = '<div class="okmsg">PDF created with ' + files.length + ' page' + (files.length > 1 ? 's' : '') + ' (' + fmtBytes(bytes.length) + ').</div>'; fileActions($('#pout'), new Blob([bytes], { type: 'application/pdf' }), 'acted-images.pdf'); }, function (e) { $('#pmsg').innerHTML = '<div class="err">' + esc(e.message === 'load' ? 'The PDF tools could not load. Check your connection.' : e.message) + '</div>'; })
            .then(function () { busy(btn, false, 'Create PDF'); });
        };
      },
      rotate: function (b) {
        var file = null;
        b.innerHTML = '<div class="card">' + picker('application/pdf,.pdf', false, 'Choose a PDF') + '<div id="pinfo" class="note"></div><div class="field" style="margin-top:12px"><label class="f" for="pa">Rotate all pages</label><select class="input" id="pa"><option value="90">90° clockwise</option><option value="180">180°</option><option value="270">90° anticlockwise</option></select></div><button class="btn accent block" id="go" style="margin-top:12px" disabled>Rotate PDF</button><div id="pmsg"></div><div id="pout"></div></div>';
        $('#pf').onchange = function () { var f = this.files[0]; if (!f) return; if (f.size > MAX_FILE) { toast('File is larger than 50 MB'); return; } file = f; $('#pinfo').textContent = f.name + ' · ' + fmtBytes(f.size); $('#go').disabled = false; $('#pout').innerHTML = ''; };
        $('#go').onclick = function () {
          var btn = this, ang = +$('#pa').value; busy(btn, true); $('#pmsg').innerHTML = '';
          loadPdfLib().then(function (L) { return readBuf(file).then(function (buf) { return L.PDFDocument.load(buf); }).then(function (d) { d.getPages().forEach(function (p) { p.setRotation(L.degrees((p.getRotation().angle + ang) % 360)); }); return d.save(); }); })
            .then(function (bytes) { $('#pmsg').innerHTML = '<div class="okmsg">All pages rotated.</div>'; fileActions($('#pout'), new Blob([bytes], { type: 'application/pdf' }), 'acted-rotated.pdf'); }, function (e) { $('#pmsg').innerHTML = '<div class="err">' + esc(pdfErr(e)) + '</div>'; })
            .then(function () { busy(btn, false, 'Rotate PDF'); });
        };
      }
    };
    setM(P[mode] ? mode : 'merge');
  }
  function parseRanges(s, max) {
    var out = [], parts = String(s).split(',');
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i].trim(); if (!p) continue;
      var m = p.match(/^(\d+)\s*-\s*(\d+)$/), a, b2;
      if (m) { a = +m[1]; b2 = +m[2]; } else if (/^\d+$/.test(p)) { a = b2 = +p; } else return null;
      if (a < 1 || b2 > max || a > b2) return null;
      for (var k = a; k <= b2; k++) out.push(k - 1);
    }
    return out.length ? out : null;
  }

  /* ================= TOOL: Image Tools ================= */
  function renderImage(box) {
    var src = null, srcFile = null;
    var st = S.get('img', { fmt: 'image/jpeg', q: 80, w: '' });
    box.innerHTML = '<div class="card"><label class="drop">' + I.image.replace('<svg', '<svg style="width:28px;height:28px;margin-bottom:4px"') + '<b>Choose an image</b><span class="small muted">JPG, PNG or WebP</span><input type="file" class="sr" id="if" accept="image/*"></label><div id="iinfo" class="note"></div>' +
      '<div class="grid2 field" style="margin-top:12px"><div><label class="f" for="ifmt">Format</label><select class="input" id="ifmt"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></div><div><label class="f" for="iw">Max width (px)</label><input class="input" id="iw" inputmode="numeric" placeholder="Original"></div></div>' +
      '<div class="field" id="iqf"><label class="f" for="iq">Quality: <span id="iqv"></span>%</label><input type="range" id="iq" min="30" max="100" step="5" style="width:100%"></div>' +
      '<button class="btn accent block" id="igo" style="margin-top:12px" disabled>Process image</button><div id="imsg"></div><img class="preview hidden" id="iprev" alt="Processed image preview"><div id="iout"></div></div><div class="note">Images are processed on your device and are not uploaded.</div>';
    $('#ifmt').value = st.fmt; $('#iq').value = st.q; $('#iqv').textContent = st.q; $('#iw').value = st.w;
    function syncQ() { $('#iqf').classList.toggle('hidden', $('#ifmt').value === 'image/png'); }
    syncQ();
    $('#ifmt').onchange = function () { st.fmt = this.value; save(); syncQ(); };
    $('#iq').oninput = function () { st.q = +this.value; $('#iqv').textContent = this.value; save(); };
    $('#iw').oninput = function () { st.w = this.value; save(); };
    $('#if').onchange = function () {
      var f = this.files[0]; if (!f) return;
      if (!/^image\//.test(f.type)) { $('#iinfo').innerHTML = '<span class="err">Please choose an image file.</span>'; return; }
      if (f.size > MAX_FILE) { $('#iinfo').innerHTML = '<span class="err">This image is larger than 50 MB.</span>'; return; }
      var img = new Image(), url = URL.createObjectURL(f);
      img.onload = function () { src = img; srcFile = f; $('#iinfo').textContent = f.name + ' · ' + img.naturalWidth + ' × ' + img.naturalHeight + ' px · ' + fmtBytes(f.size); $('#igo').disabled = false; $('#iout').innerHTML = ''; $('#iprev').classList.add('hidden'); };
      img.onerror = function () { $('#iinfo').innerHTML = '<span class="err">This image format is not supported here.</span>'; };
      img.src = url;
    };
    $('#igo').onclick = function () {
      if (!src) return;
      var maxW = Math.round(num($('#iw').value)), w = src.naturalWidth, h = src.naturalHeight;
      if ($('#iw').value && (isNaN(maxW) || maxW < 16 || maxW > 10000)) { $('#imsg').innerHTML = '<div class="err">Width must be between 16 and 10,000 pixels.</div>'; return; }
      if (maxW && maxW < w) { h = Math.round(h * maxW / w); w = maxW; }
      var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d');
      var fmt = $('#ifmt').value;
      if (fmt === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); }
      g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, w, h);
      c.toBlob(function (blob) {
        if (!blob || (fmt === 'image/webp' && blob.type !== 'image/webp')) { $('#imsg').innerHTML = '<div class="err">This browser cannot save that format. Choose JPG or PNG.</div>'; return; }
        var ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[fmt], diff = Math.round((1 - blob.size / srcFile.size) * 100);
        $('#imsg').innerHTML = '<div class="result"><div class="kv"><span>Before</span><b>' + fmtBytes(srcFile.size) + ' · ' + src.naturalWidth + '×' + src.naturalHeight + '</b></div><div class="kv"><span>After</span><b>' + fmtBytes(blob.size) + ' · ' + w + '×' + h + '</b></div><div class="kv"><span>Change</span><b>' + (diff >= 0 ? diff + '% smaller' : Math.abs(diff) + '% larger') + '</b></div></div>' + (diff < 0 ? '<div class="note">The new file is larger. Try JPG or WebP with a lower quality.</div>' : '');
        $('#iprev').src = URL.createObjectURL(blob); $('#iprev').classList.remove('hidden');
        fileActions($('#iout'), blob, (srcFile.name.replace(/\.[^.]+$/, '') || 'image') + '-acted.' + ext);
      }, fmt, fmt === 'image/png' ? undefined : st.q / 100);
    };
    function save() { S.set('img', st); }
  }

  /* ================= TOOL: Weather ================= */
  var WX = { 0: ['☀️', 'Clear'], 1: ['🌤️', 'Mainly clear'], 2: ['⛅', 'Partly cloudy'], 3: ['☁️', 'Overcast'], 45: ['🌫️', 'Fog'], 48: ['🌫️', 'Fog'], 51: ['🌦️', 'Light drizzle'], 53: ['🌦️', 'Drizzle'], 55: ['🌧️', 'Heavy drizzle'], 56: ['🌧️', 'Freezing drizzle'], 57: ['🌧️', 'Freezing drizzle'], 61: ['🌦️', 'Light rain'], 63: ['🌧️', 'Rain'], 65: ['🌧️', 'Heavy rain'], 66: ['🌧️', 'Freezing rain'], 67: ['🌧️', 'Freezing rain'], 71: ['🌨️', 'Light snow'], 73: ['🌨️', 'Snow'], 75: ['❄️', 'Heavy snow'], 77: ['🌨️', 'Snow grains'], 80: ['🌦️', 'Rain showers'], 81: ['🌧️', 'Rain showers'], 82: ['⛈️', 'Heavy showers'], 85: ['🌨️', 'Snow showers'], 86: ['🌨️', 'Snow showers'], 95: ['⛈️', 'Thunderstorm'], 96: ['⛈️', 'Thunderstorm, hail'], 99: ['⛈️', 'Thunderstorm, hail'] };
  function wx(c) { return WX[c] || ['🌡️', 'Weather']; }
  function renderWeather(box) {
    var cities = S.get('wxCities', []), sel = S.get('wxSel', 0);
    box.innerHTML = '<form class="card row" id="wf"><input class="input" id="wq" placeholder="Search a city" aria-label="City" autocomplete="off"><button class="btn accent" aria-label="Search">' + I.search + '</button></form>' +
      '<div class="row wrap" style="margin-top:10px"><button class="btn ghost" id="wloc">' + I.pin + 'Use my location</button></div><div id="wres" style="margin-top:12px"></div><div id="wcities"></div><div id="wbody" style="margin-top:12px"></div>';
    $('#wf').onsubmit = function (e) {
      e.preventDefault(); var q = $('#wq').value.trim(); if (q.length < 2) return;
      $('#wres').innerHTML = '<div class="note">Searching…</div>';
      fetch('https://geocoding-api.open-meteo.com/v1/search?count=6&language=en&format=json&name=' + encodeURIComponent(q)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
        var rs = d.results || [];
        if (!rs.length) { $('#wres').innerHTML = '<div class="note">No place found for “' + esc(q) + '”.</div>'; return; }
        $('#wres').innerHTML = '<div class="list">' + rs.map(function (r, i) { return '<button class="li" data-r="' + i + '"><div class="main"><div class="t">' + esc(r.name) + '</div><div class="s">' + esc([r.admin1, r.country].filter(Boolean).join(', ')) + '</div></div></button>'; }).join('') + '</div>';
        $$('[data-r]', $('#wres')).forEach(function (x) { x.onclick = function () { var r = rs[+x.getAttribute('data-r')]; addCity({ name: r.name, sub: [r.admin1, r.country].filter(Boolean).join(', '), lat: r.latitude, lon: r.longitude }); $('#wres').innerHTML = ''; $('#wq').value = ''; }; });
      }).catch(function () { $('#wres').innerHTML = '<div class="err">Search is unavailable right now. Check your connection.</div>'; });
    };
    $('#wloc').onclick = function () {
      if (!navigator.geolocation) { $('#wres').innerHTML = '<div class="err">Location is not available in this browser.</div>'; return; }
      $('#wres').innerHTML = '<div class="note">Finding your location…</div>';
      navigator.geolocation.getCurrentPosition(function (p) { $('#wres').innerHTML = ''; addCity({ name: 'My location', sub: p.coords.latitude.toFixed(2) + ', ' + p.coords.longitude.toFixed(2), lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3), here: true }); },
        function () { $('#wres').innerHTML = '<div class="err">Location permission was not given. Search for your city instead.</div>'; }, { timeout: 15000, maximumAge: 600000 });
    };
    function addCity(c) {
      cities = cities.filter(function (x) { return !(Math.abs(x.lat - c.lat) < 0.01 && Math.abs(x.lon - c.lon) < 0.01) && !(c.here && x.here); });
      cities.unshift(c); cities = cities.slice(0, 8); sel = 0; S.set('wxCities', cities); S.set('wxSel', 0); drawCities(); load();
    }
    function drawCities() {
      if (!cities.length) { $('#wcities').innerHTML = ''; $('#wbody').innerHTML = '<div class="card empty">' + I.weather + '<div>Search for a city or use your location to see the forecast.</div></div>'; return; }
      $('#wcities').innerHTML = '<div class="seg" style="margin-top:12px">' + cities.map(function (c, i) { return '<button data-c="' + i + '"' + (i === sel ? ' class="on"' : '') + '>' + esc(c.name) + '</button>'; }).join('') + '</div>';
      $$('[data-c]', $('#wcities')).forEach(function (x) { x.onclick = function () { sel = +x.getAttribute('data-c'); S.set('wxSel', sel); drawCities(); load(); }; });
    }
    function load() {
      var c = cities[sel]; if (!c) return;
      var cacheKey = 'wx:' + c.lat + ',' + c.lon, cached = S.get(cacheKey, null);
      if (cached) show(c, cached.d, cached.t, true); else $('#wbody').innerHTML = '<div class="card"><div class="note">Loading forecast…</div></div>';
      var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + c.lat + '&longitude=' + c.lon + '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max&timezone=auto&forecast_days=7';
      fetch(url).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { var t = Date.now(); S.set(cacheKey, { d: d, t: t }); if (cities[sel] === c) show(c, d, t, false); })
        .catch(function () { if (!cached) $('#wbody').innerHTML = '<div class="card err">The forecast could not load. Check your connection and try again.</div>'; else $('#wstale').textContent = 'Offline · showing forecast from ' + new Date(cached.t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); });
    }
    function show(c, d, t, fromCache) {
      var cu = d.current || {}, dy = d.daily || {}, w = wx(cu.weather_code);
      var days = (dy.time || []).map(function (k, i) { var dd = parseD(k); return '<div class="li"><div style="width:44px;font-weight:700">' + (i === 0 ? 'Today' : dd.toLocaleDateString('en-GB', { weekday: 'short' })) + '</div><div class="wx-ic" style="font-size:24px">' + wx(dy.weather_code[i])[0] + '</div><div class="main"><div class="s">' + wx(dy.weather_code[i])[1] + (dy.precipitation_probability_max && dy.precipitation_probability_max[i] != null ? ' · ' + dy.precipitation_probability_max[i] + '% rain' : '') + '</div></div><div><span class="hi">' + Math.round(dy.temperature_2m_max[i]) + '°</span> <span class="muted">' + Math.round(dy.temperature_2m_min[i]) + '°</span></div></div>'; }).join('');
      var tm = function (s) { return s ? s.slice(11, 16) : '—'; };
      $('#wbody').innerHTML = '<div class="card"><div class="muted small">' + esc(c.name) + (c.sub ? ' · ' + esc(c.sub) : '') + '</div><div class="wx-now" style="margin-top:8px"><div class="wx-ic">' + w[0] + '</div><div><div class="temp">' + Math.round(cu.temperature_2m) + '°C</div><div class="muted">' + w[1] + ' · Feels like ' + Math.round(cu.apparent_temperature) + '°</div></div></div>' +
        '<div class="grid2" style="margin-top:14px"><div class="kv"><span>Humidity</span><b>' + cu.relative_humidity_2m + '%</b></div><div class="kv"><span>Wind</span><b>' + Math.round(cu.wind_speed_10m) + ' km/h</b></div><div class="kv"><span>Sunrise</span><b>' + tm(dy.sunrise && dy.sunrise[0]) + '</b></div><div class="kv"><span>Sunset</span><b>' + tm(dy.sunset && dy.sunset[0]) + '</b></div><div class="kv"><span>UV index</span><b>' + (dy.uv_index_max ? Math.round(dy.uv_index_max[0]) : '—') + '</b></div><div class="kv"><span>Rain now</span><b>' + (cu.precipitation != null ? cu.precipitation + ' mm' : '—') + '</b></div></div>' +
        '<div class="note" id="wstale">Updated ' + new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + '</div></div><h2>7 days</h2><div class="list wx-days">' + days + '</div>' +
        '<button class="btn ghost" id="wrm" style="margin-top:12px">' + I.trash + 'Remove ' + esc(c.name) + '</button>';
      $('#wrm').onclick = function () { cities.splice(sel, 1); sel = 0; S.set('wxCities', cities); S.set('wxSel', 0); drawCities(); load(); };
    }
    drawCities(); load();
  }

  /* ================= TOOL: World Clock ================= */
  var ZONES = [['Lagos', 'Africa/Lagos'], ['Abuja', 'Africa/Lagos'], ['Accra', 'Africa/Accra'], ['Cairo', 'Africa/Cairo'], ['Nairobi', 'Africa/Nairobi'], ['Johannesburg', 'Africa/Johannesburg'], ['Casablanca', 'Africa/Casablanca'],
    ['London', 'Europe/London'], ['Paris', 'Europe/Paris'], ['Berlin', 'Europe/Berlin'], ['Madrid', 'Europe/Madrid'], ['Istanbul', 'Europe/Istanbul'], ['Moscow', 'Europe/Moscow'],
    ['Riyadh', 'Asia/Riyadh'], ['Makkah', 'Asia/Riyadh'], ['Dubai', 'Asia/Dubai'], ['Doha', 'Asia/Qatar'], ['Karachi', 'Asia/Karachi'], ['New Delhi', 'Asia/Kolkata'], ['Dhaka', 'Asia/Dhaka'], ['Jakarta', 'Asia/Jakarta'], ['Kuala Lumpur', 'Asia/Kuala_Lumpur'], ['Singapore', 'Asia/Singapore'], ['Hong Kong', 'Asia/Hong_Kong'], ['Beijing', 'Asia/Shanghai'], ['Manila', 'Asia/Manila'], ['Seoul', 'Asia/Seoul'], ['Tokyo', 'Asia/Tokyo'], ['Sydney', 'Australia/Sydney'], ['Auckland', 'Pacific/Auckland'],
    ['New York', 'America/New_York'], ['Toronto', 'America/Toronto'], ['Chicago', 'America/Chicago'], ['Denver', 'America/Denver'], ['Los Angeles', 'America/Los_Angeles'], ['Mexico City', 'America/Mexico_City'], ['Bogotá', 'America/Bogota'], ['Lima', 'America/Lima'], ['São Paulo', 'America/Sao_Paulo'], ['Buenos Aires', 'America/Argentina/Buenos_Aires'], ['UTC', 'UTC']];
  function zoneOffset(tz, date) {
    var p = {}; new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(date).forEach(function (x) { p[x.type] = x.value; });
    var asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
    return (asUtc - date.getTime()) / 60000;
  }
  function wallToDate(tz, y, mo, d, h, mi) { var guess = Date.UTC(y, mo, d, h, mi); var off = zoneOffset(tz, new Date(guess)); var t = guess - off * 60000; var off2 = zoneOffset(tz, new Date(t)); return new Date(guess - off2 * 60000); }
  function fmtIn(tz, date, opts) { return new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: tz }, opts)).format(date); }
  function offLabel(m) { var s = m >= 0 ? '+' : '−', a = Math.abs(m); return 'UTC' + s + Math.floor(a / 60) + (a % 60 ? ':' + pad(a % 60) : ''); }
  function renderClock(box) {
    var local = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    var clocks = S.get('clocks', [['London', 'Europe/London'], ['Riyadh', 'Asia/Riyadh'], ['New York', 'America/New_York']]);
    var opts = ZONES.map(function (z, i) { return '<option value="' + i + '">' + esc(z[0]) + '</option>'; }).join('');
    box.innerHTML = '<div class="card"><div class="muted small">Your time · ' + esc(local.replace(/_/g, ' ')) + '</div><div class="clock-t" id="ck0" style="font-size:40px"></div><div class="muted" id="ck0d"></div></div>' +
      '<h2>World clocks</h2><div class="list" id="ckl"></div><div class="row" style="margin-top:10px"><select class="input" id="cka" aria-label="Add a city">' + opts + '</select><button class="btn accent" id="ckadd" aria-label="Add">' + I.plus + '</button></div>' +
      '<h2>Convert a time</h2><div class="card"><div class="grid2"><div><label class="f" for="cvd">Date</label><input class="input" type="date" id="cvd" value="' + todayKey() + '"></div><div><label class="f" for="cvt">Time</label><input class="input" type="time" id="cvt" value="09:00"></div></div>' +
      '<div class="grid2 field"><div><label class="f" for="cvf">In</label><select class="input" id="cvf"><option value="local">Your time</option>' + opts + '</select></div><div><label class="f" for="cvto">Show in</label><select class="input" id="cvto">' + opts + '</select></div></div><div id="cvr"></div></div>';
    $('#cvto').value = String(ZONES.map(function (z) { return z[1]; }).indexOf('Europe/London'));
    function tick() {
      var now = new Date();
      if (!$('#ck0')) { clearInterval(iv); return; }
      $('#ck0').textContent = fmtIn(local, now, { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
      $('#ck0d').textContent = fmtIn(local, now, { weekday: 'long', day: 'numeric', month: 'long' });
      var lo = zoneOffset(local, now);
      $('#ckl').innerHTML = clocks.length ? clocks.map(function (c, i) {
        var o = zoneOffset(c[1], now), diff = (o - lo) / 60, dl = diff === 0 ? 'Same time' : (diff > 0 ? '+' : '−') + fmtNum(Math.abs(diff), 1) + 'h';
        return '<div class="li"><div class="main"><div class="t">' + esc(c[0]) + '</div><div class="s">' + fmtIn(c[1], now, { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + dl + '</div></div><div class="clock-t" style="font-size:22px">' + fmtIn(c[1], now, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }) + '</div><button class="del" data-rm="' + i + '" aria-label="Remove">' + I.trash + '</button></div>';
      }).join('') : '<div class="empty">Add a city below.</div>';
      $$('[data-rm]', $('#ckl')).forEach(function (x) { x.onclick = function () { clocks.splice(+x.getAttribute('data-rm'), 1); S.set('clocks', clocks); tick(); }; });
    }
    var iv = setInterval(tick, 1000); tick();
    $('#ckadd').onclick = function () { var z = ZONES[+$('#cka').value]; if (clocks.some(function (c) { return c[0] === z[0]; })) { toast(z[0] + ' is already listed'); return; } clocks.push(z); S.set('clocks', clocks); tick(); };
    function conv() {
      var d = $('#cvd').value, t = $('#cvt').value;
      if (!d || !t) { $('#cvr').innerHTML = ''; return; }
      var p = d.split('-'), q = t.split(':'), fz = $('#cvf').value === 'local' ? local : ZONES[+$('#cvf').value][1], tz = ZONES[+$('#cvto').value][1];
      var inst = wallToDate(fz, +p[0], +p[1] - 1, +p[2], +q[0], +q[1]);
      $('#cvr').innerHTML = '<div class="result"><div class="k">' + esc(ZONES[+$('#cvto').value][0]) + ' · ' + offLabel(zoneOffset(tz, inst)) + '</div><div class="v">' + fmtIn(tz, inst, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }) + '</div><div class="muted">' + fmtIn(tz, inst, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + '</div></div>';
    }
    ['cvd', 'cvt', 'cvf', 'cvto'].forEach(function (id) { $('#' + id).addEventListener('input', conv); $('#' + id).addEventListener('change', conv); });
    conv();
  }

  /* ================= TOOL: Generators ================= */
  function rnd(n) { var a = new Uint32Array(1), lim = Math.floor(4294967296 / n) * n; do { crypto.getRandomValues(a); } while (a[0] >= lim); return a[0] % n; }
  function renderGen(box) {
    var st = S.get('gen', { len: 16, up: true, lo: true, dg: true, sy: true, min: '1', max: '100' });
    box.innerHTML = '<h2 style="margin-top:4px">Password</h2><div class="card"><div class="pw" id="gpw"></div><div class="meter"><i id="gm"></i></div><div class="note" id="gml"></div>' +
      '<div class="field" style="margin-top:12px"><label class="f" for="gl">Length: <span id="glv"></span></label><input type="range" id="gl" min="8" max="64" style="width:100%"></div>' +
      '<div class="grid2">' + [['up', 'A–Z'], ['lo', 'a–z'], ['dg', '0–9'], ['sy', '!@#$']].map(function (o) { return '<label class="li" style="border:1px solid var(--line);border-radius:12px;min-height:48px"><input type="checkbox" id="g_' + o[0] + '" style="width:20px;height:20px"> <span class="t">' + o[1] + '</span></label>'; }).join('') + '</div>' +
      '<div class="row" style="margin-top:12px"><button class="btn accent" id="gnew" style="flex:1">New password</button><button class="btn ghost" id="gcp">' + I.copy + 'Copy</button></div><div class="note">Made on your device. Acted never sees or stores it.</div></div>' +
      '<h2>Random number</h2><div class="card"><div class="grid2"><div><label class="f" for="gmin">From</label><input class="input" id="gmin" inputmode="numeric"></div><div><label class="f" for="gmax">To</label><input class="input" id="gmax" inputmode="numeric"></div></div><div class="big-num" id="gn" style="margin-top:12px">—</div><div id="gnerr"></div><button class="btn accent block" id="gnb" style="margin-top:8px">Generate</button></div>' +
      '<h2>Quick picks</h2><div class="grid2"><div class="card" style="text-align:center"><div class="big-num" id="gc">🪙</div><button class="btn ghost block" id="gcb">Flip a coin</button></div><div class="card" style="text-align:center"><div class="big-num" id="gd">🎲</div><button class="btn ghost block" id="gdb">Roll a die</button></div></div>';
    $('#gl').value = st.len; ['up', 'lo', 'dg', 'sy'].forEach(function (k) { $('#g_' + k).checked = st[k]; $('#g_' + k).onchange = function () { st[k] = this.checked; if (!st.up && !st.lo && !st.dg && !st.sy) { st[k] = true; this.checked = true; toast('Keep at least one type'); } save(); gen(); }; });
    $('#gmin').value = st.min; $('#gmax').value = st.max;
    $('#gl').oninput = function () { st.len = +this.value; save(); gen(); };
    function gen() {
      $('#glv').textContent = st.len;
      var sets = []; if (st.up) sets.push('ABCDEFGHJKLMNPQRSTUVWXYZ'); if (st.lo) sets.push('abcdefghijkmnopqrstuvwxyz'); if (st.dg) sets.push('23456789'); if (st.sy) sets.push('!@#$%^&*-_=+?');
      var all = sets.join(''), pw = sets.map(function (s) { return s[rnd(s.length)]; });
      while (pw.length < st.len) pw.push(all[rnd(all.length)]);
      for (var i = pw.length - 1; i > 0; i--) { var j = rnd(i + 1), t = pw[i]; pw[i] = pw[j]; pw[j] = t; }
      $('#gpw').textContent = pw.join('');
      var bits = st.len * Math.log2(all.length), pct = Math.min(100, bits / 1.28), lab = bits < 50 ? ['Weak', 'var(--bad)'] : bits < 80 ? ['Good', 'var(--warn)'] : ['Strong', 'var(--ok)'];
      $('#gm').style.width = pct + '%'; $('#gm').style.background = lab[1]; $('#gml').textContent = lab[0] + ' · about ' + Math.round(bits) + ' bits';
    }
    $('#gnew').onclick = gen; $('#gcp').onclick = function () { copy($('#gpw').textContent); };
    $('#gnb').onclick = function () {
      var a = Math.round(num($('#gmin').value)), b = Math.round(num($('#gmax').value));
      st.min = $('#gmin').value; st.max = $('#gmax').value; save();
      if (isNaN(a) || isNaN(b) || a >= b) { $('#gnerr').innerHTML = '<div class="err">“To” must be larger than “From”.</div>'; return; }
      if (b - a > 1e9) { $('#gnerr').innerHTML = '<div class="err">Keep the range under one billion.</div>'; return; }
      $('#gnerr').innerHTML = ''; $('#gn').textContent = fmtNum(a + rnd(b - a + 1), 0);
    };
    $('#gcb').onclick = function () { $('#gc').textContent = rnd(2) ? 'Heads' : 'Tails'; };
    $('#gdb').onclick = function () { $('#gd').textContent = '⚀⚁⚂⚃⚄⚅'[rnd(6)]; };
    function save() { S.set('gen', st); }
    gen();
  }

  /* ================= Pi Network ================= */
  var Pi_ = (function () {
    var inited = false, authP = null, authAt = 0;
    var me = { user: S.get('piUser', null) };
    function init() { if (!window.Pi) return false; if (!inited) { window.Pi.init({ version: '2.0', sandbox: sandboxMode() }); inited = true; } return true; }
    /* 'auto' (testnet): sandbox mode only inside the develop.pi desktop sandbox; in the Pi Browser the app's own network is used. */
    function sandboxMode() {
      if (CFG.PI_SANDBOX !== 'auto') return !!CFG.PI_SANDBOX;
      try { var r = document.referrer || '', a = location.ancestorOrigins ? [].slice.call(location.ancestorOrigins).join(' ') : ''; return /sandbox\.minepi\.com/.test(r + ' ' + a); } catch (e) { return false; }
    }
    function post(path, body) { return fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); }).catch(function () { return { ok: false }; }); }
    function onIncomplete(p) {
      var tx = p && p.transaction && p.transaction.txid;
      if (tx) post('/complete', { paymentId: p.identifier, txid: tx }); else if (p && p.identifier) post('/cancel-payment', { paymentId: p.identifier });
    }
    function authenticate() {
      if (!authP || Date.now() - authAt >= 20000) {
        authAt = Date.now();
        var attempt = window.Pi.authenticate(['username', 'payments'], onIncomplete).then(function (a) {
          if (authP === attempt) authP = null;
          me.user = { username: a.user.username, uid: a.user.uid }; me.authed = true; S.set('piUser', me.user); return true;
        }, function () { if (authP === attempt) authP = null; return false; });
        authP = attempt;
      }
      return authP;
    }
    me.signIn = function (btn, msg) {
      if (!init()) { if (msg) msg.textContent = 'Open Acted in the Pi Browser to sign in with Pi.'; return Promise.resolve(false); }
      if (btn) { btn.disabled = true; btn.innerHTML = 'Signing in…'; }
      var p = authenticate(), slow = setTimeout(function () { if (msg) msg.textContent = 'Still connecting to Pi… you will be signed in as soon as Pi answers.'; if (btn) { btn.disabled = false; btn.innerHTML = '<b>π</b> Sign in with Pi'; } }, 15000);
      return p.then(function (ok) {
        clearTimeout(slow);
        if (ok) { toast('Welcome, @' + me.user.username); closeSheet(); if (/^#\/me/.test(location.hash) || !location.hash || location.hash === '#/') route(); }
        else { if (msg) msg.textContent = 'Sign-in was cancelled or did not complete. Please try again.'; if (btn) { btn.disabled = false; btn.innerHTML = '<b>π</b> Sign in with Pi'; } }
        return ok;
      });
    };
    me.signOut = function () { me.user = null; me.authed = false; S.set('piUser', null); };
    me.support = function (amount, msg) {
      if (!init()) { msg.textContent = 'Open Acted in the Pi Browser to support with Pi.'; return; }
      function pay() {
        msg.textContent = 'Preparing payment…';
        try {
          window.Pi.createPayment({ amount: amount, memo: 'Support Acted — ' + amount + ' Pi', metadata: { app: 'acted', kind: 'support', amount: amount } }, {
            onReadyForServerApproval: function (id) { post('/approve', { paymentId: id }).then(function (d) { if (!d.ok) msg.textContent = 'The payment could not be approved. Nothing was charged. Please try again later.'; }); },
            onReadyForServerCompletion: function (id, txid) { post('/complete', { paymentId: id, txid: txid }).then(function (d) { msg.innerHTML = d.ok ? '<span class="okmsg">Thank you for supporting Acted.</span>' : 'Payment sent. Confirmation is taking longer than usual.'; }); },
            onCancel: function () { msg.textContent = 'Payment cancelled.'; },
            onError: function (e) { msg.textContent = 'The payment did not go through. ' + (e && e.message ? e.message : 'Please try again.'); }
          });
        } catch (e) { msg.textContent = 'The payment could not start. Please try again.'; }
      }
      if (me.authed && authP === null) { pay(); return; }
      msg.textContent = 'Connecting to Pi…';
      authenticate().then(function (ok) { if (ok) pay(); else msg.textContent = 'Please sign in with Pi to continue.'; });
    };
    /* Signed-in users are reconnected quietly when Acted opens in the Pi Browser. */
    me.resume = function () { if (me.user && init()) authenticate(); };
    return me;
  })();

  /* Welcome sheet on first visit inside the Pi Browser */
  var sheet = null;
  function closeSheet() { if (sheet) { sheet.remove(); sheet = null; } }
  function welcome() {
    if (S.get('welcomed', false) || Pi_.user) return;
    S.set('welcomed', true);
    sheet = document.createElement('div'); sheet.className = 'sheet-back';
    sheet.innerHTML = '<div class="sheet" role="dialog" aria-label="Welcome to Acted"><div class="mark" style="width:52px;height:52px;border-radius:15px"><svg viewBox="0 0 24 24" style="width:32px;height:32px" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19L12 5l7 14"/><path d="M8.5 13.5l2.5 2.5 4.5-5" stroke="#E8552B"/></svg></div><h1 style="margin-top:14px">Welcome to Acted</h1><p class="lead">Everyday tools in one place: tasks, calculators, converters, QR codes, PDF and image tools, weather and more.</p><button class="btn accent block" id="wsIn" style="margin-top:14px"><b>π</b> Sign in with Pi</button><button class="btn ghost block" id="wsSkip" style="margin-top:10px">Continue without signing in</button><div class="note" id="wsMsg" style="text-align:center"></div></div>';
    document.body.appendChild(sheet);
    $('#wsIn').onclick = function () { Pi_.signIn($('#wsIn'), $('#wsMsg')); };
    $('#wsSkip').onclick = closeSheet;
    sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });
  }

  route();
  Pi_.resume();
  if (window.Pi) setTimeout(welcome, 400);
})();
