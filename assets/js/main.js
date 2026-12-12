(function () {
  var root = document.documentElement;
  var body = document.querySelector('.doc-body');

  /* ---------- 1. 테마: auto → dark → light 순서로 바뀜 ---------- */
  var themeBtn = document.querySelector('[data-theme-toggle]');
  var themeLabel = document.querySelector('[data-theme-label]');
  var order = ['auto', 'dark', 'light'];
  function showTheme(t) { if (themeLabel) themeLabel.textContent = t; }
  showTheme(root.getAttribute('data-theme') || 'auto');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var cur = root.getAttribute('data-theme') || 'auto';
      var next = order[(order.indexOf(cur) + 1) % order.length];
      root.setAttribute('data-theme', next);
      showTheme(next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* ---------- 2. 모바일 메뉴 ---------- */
  var menuBtn = document.querySelector('[data-menu-toggle]');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    if (menuBtn) menuBtn.setAttribute('aria-expanded', String(open));
  }
  if (menuBtn) menuBtn.addEventListener('click', function () {
    setMenu(!document.body.classList.contains('menu-open'));
  });
  document.querySelectorAll('[data-menu-close]').forEach(function (el) {
    el.addEventListener('click', function () { setMenu(false); });
  });

  // 현재 페이지가 사이드바에서 보이도록 스크롤
  var current = document.querySelector('.sidebar a[aria-current="page"]');
  if (current) current.scrollIntoView({ block: 'center' });

  if (!body) return;

  /* ---------- 3. 제목 앵커 + 오른쪽 목차 ---------- */
  var headings = Array.prototype.slice.call(body.querySelectorAll('h2, h3'));
  var used = {};
  headings.forEach(function (h, i) {
    if (!h.id) {
      var base = h.textContent.trim().toLowerCase()
        .replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s+/g, '-') || 'section-' + i;
      var id = base, n = 1;
      while (used[id] || document.getElementById(id)) id = base + '-' + n++;
      h.id = id;
    }
    used[h.id] = true;
    var a = document.createElement('a');
    a.className = 'heading-anchor';
    a.href = '#' + h.id;
    a.setAttribute('aria-label', '이 섹션 링크');
    a.textContent = '#';
    h.appendChild(a);
  });

  function buildToc() {
    if (!headings.length) return null;
    var top = document.createElement('ul');
    var sub = null;
    var first = document.createElement('li');
    first.innerHTML = '<a href="#_top">top</a>';
    top.appendChild(first);
    headings.forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = h.textContent.replace(/#$/, '').trim();
      li.appendChild(a);
      if (h.tagName === 'H2') { top.appendChild(li); sub = null; }
      else {
        if (!sub) {
          sub = document.createElement('ul');
          (top.lastElementChild || top).appendChild(sub);
        }
        sub.appendChild(li);
      }
    });
    return top;
  }
  var tocNavs = document.querySelectorAll('.toc-list');
  var tocTree = buildToc();
  if (tocTree) {
    tocNavs.forEach(function (nav) { nav.appendChild(tocTree.cloneNode(true)); });
  } else {
    document.querySelectorAll('.toc, .toc-mobile').forEach(function (el) { el.style.visibility = 'hidden'; });
  }

  // 스크롤 위치에 맞춰 목차 강조
  var tocLinks = document.querySelectorAll('.toc .toc-list a');
  function onScroll() {
    var y = window.scrollY + 120;
    var activeId = '_top';
    headings.forEach(function (h) { if (h.offsetTop <= y) activeId = h.id; });
    tocLinks.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === '#' + activeId);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 표가 넓으면 가로 스크롤
  body.querySelectorAll('table').forEach(function (t) {
    var w = document.createElement('div');
    w.className = 'table-wrap';
    t.parentNode.insertBefore(w, t);
    w.appendChild(t);
  });

  /* ---------- 4. 코드 블록: 위쪽 바(언어 + [ 복사 ]) ---------- */
  body.querySelectorAll('div.highlighter-rouge').forEach(function (block) {
    var m = block.className.match(/language-(\S+)/);
    var lang = m ? m[1] : '';
    var labels = { shell: 'terminal', bash: 'terminal', sh: 'terminal', console: 'terminal', plaintext: 'text' };
    var bar = document.createElement('div');
    bar.className = 'code-bar';
    var tag = document.createElement('span');
    tag.textContent = labels[lang] || lang || 'text';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = '[ 복사 ]';
    btn.addEventListener('click', function () {
      var code = block.querySelector('pre');
      navigator.clipboard.writeText(code.innerText).then(function () {
        btn.textContent = '[ 복사됨 ✓ ]';
        setTimeout(function () { btn.textContent = '[ 복사 ]'; }, 1500);
      });
    });
    bar.appendChild(tag);
    bar.appendChild(btn);
    block.insertBefore(bar, block.firstChild);
  });

  /* ---------- 5. 안내 박스:  > [!NOTE] / [!TIP] / [!IMPORTANT] / [!WARNING] / [!CAUTION] ---------- */
  var calloutNames = { note: '[NOTE]', tip: '[TIP]', important: '[IMPORTANT]', warning: '[WARN]', caution: '[CAUTION]' };
  body.querySelectorAll('blockquote').forEach(function (bq) {
    var p = bq.querySelector('p');
    if (!p) return;
    var m = p.innerHTML.match(/^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]([^\n<]*)(?:<br\s*\/?>|\n)?/i);
    if (!m) return;
    var type = m[1].toLowerCase();
    var title = calloutNames[type] + (m[2].trim() ? ' ' + m[2].trim() : '');
    p.innerHTML = p.innerHTML.slice(m[0].length);
    if (!p.innerHTML.trim()) p.remove();
    bq.classList.add('callout', type);
    var t = document.createElement('span');
    t.className = 'callout-title';
    t.textContent = title;
    bq.insertBefore(t, bq.firstChild);
  });
})();

/* ---------- 6. 검색 (Ctrl+K) ---------- */
(function () {
  var modal = document.querySelector('[data-search-modal]');
  if (!modal) return;
  var input = modal.querySelector('[data-search-input]');
  var list = modal.querySelector('[data-search-results]');
  var index = null;
  var selected = 0;

  function load() {
    if (index) return Promise.resolve(index);
    return fetch((window.SITE_BASEURL || '') + '/search.json')
      .then(function (r) { return r.json(); })
      .then(function (data) { index = data; return data; })
      .catch(function () { index = []; return index; });
  }
  function open() {
    modal.hidden = false;
    input.value = '';
    list.innerHTML = '';
    input.focus();
    load();
  }
  function close() { modal.hidden = true; }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function search(q) {
    q = q.trim();
    if (!q) { list.innerHTML = ''; return; }
    var words = q.toLowerCase().split(/\s+/);
    var results = index.map(function (d) {
      var t = d.title.toLowerCase(), x = d.text.toLowerCase(), score = 0;
      for (var i = 0; i < words.length; i++) {
        var inTitle = t.indexOf(words[i]) >= 0, inText = x.indexOf(words[i]) >= 0;
        if (!inTitle && !inText) return null;
        score += (inTitle ? 10 : 0) + (inText ? 1 : 0);
      }
      return { d: d, score: score };
    }).filter(Boolean).sort(function (a, b) { return b.score - a.score; }).slice(0, 12);

    if (!results.length) {
      list.innerHTML = '<li class="search-empty">"' + esc(q) + '"에 대한 결과가 없어요</li>';
      return;
    }
    var re = new RegExp('(' + words.map(escRe).join('|') + ')', 'gi');
    list.innerHTML = results.map(function (r, i) {
      var text = r.d.text, pos = text.toLowerCase().indexOf(words[0]);
      var start = Math.max(0, pos - 40);
      var snip = (start > 0 ? '…' : '') + text.slice(start, start + 140) + '…';
      return '<li><a href="' + r.d.url + '"' + (i === 0 ? ' class="selected"' : '') + '><strong>' +
        esc(r.d.title).replace(re, '<mark>$1</mark>') + '</strong><small>' +
        esc(snip).replace(re, '<mark>$1</mark>') + '</small></a></li>';
    }).join('');
    selected = 0;
  }

  document.querySelectorAll('[data-search-open]').forEach(function (b) { b.addEventListener('click', open); });
  modal.querySelector('[data-search-close]').addEventListener('click', close);
  modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
  input.addEventListener('input', function () { load().then(function () { search(input.value); }); });
  input.addEventListener('keydown', function (e) {
    var links = list.querySelectorAll('a');
    if (!links.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      links[selected].classList.remove('selected');
      selected = (selected + (e.key === 'ArrowDown' ? 1 : links.length - 1)) % links.length;
      links[selected].classList.add('selected');
      links[selected].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      links[selected].click();
    }
  });
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); modal.hidden ? open() : close(); }
    else if (e.key === 'Escape' && !modal.hidden) close();
    else if (e.key === '/' && modal.hidden && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); open(); }
  });
})();
