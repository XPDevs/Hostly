/* WebForge Studio, workspace extras.
   Project folders, tags and bulk actions, named versions, an export size report,
   a page weight panel and a publish checklist. Everything stays in this browser.
   Loaded after the editor and hooked into its existing functions. */
(function () {
  'use strict';

  var doc = document;
  var byId = function (id) { return doc.getElementById(id); };

  var folderFilter = '';
  var tagFilter = '';
  var sortBy = 'updated';
  var viewMode = 'grid';
  var picked = Object.create(null);
  var versionPid = '';
  var viewBound = false;
  var installed = false;

  /* ---------- helpers ---------- */
  function clone(v) { return v == null ? v : JSON.parse(JSON.stringify(v)); }
  function txt(v) { return String(v == null ? '' : v); }
  function clean(t) { return String(t == null ? '' : t).toLowerCase().replace(/[^a-z0-9]+/g, '') || 'site'; }
  function projectOf(id) { return projectList().filter(function (p) { return p.id === id; })[0]; }
  function listOf(p) { return Array.isArray(p && p.pages) ? p.pages : []; }
  function blocksOf(p) { return listOf(p).reduce(function (n, pg) { return n + ((pg.els || []).length); }, 0); }
  function tagsOf(p) { return Array.isArray(p && p.tags) ? p.tags.filter(Boolean) : []; }
  function size(n) {
    n = Number(n) || 0;
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n < 102400 ? (n / 1024).toFixed(1) : Math.round(n / 1024)) + ' KB';
    return (n / 1048576).toFixed(1) + ' MB';
  }
  function when(ts) {
    if (!ts) return 'not saved yet';
    return new Date(ts).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }
  function optimiseOn() {
    try { return localStorage.getItem('webforge.optimise') === '1'; } catch (e) { return false; }
  }
  function setOptimise(on) {
    if (typeof window.wfExportMin === 'function') window.wfExportMin(!!on);
    else { try { localStorage.setItem('webforge.optimise', on ? '1' : '0'); } catch (e) {} }
    var box = byId('optMin');
    if (box) box.checked = !!on;
    var btn = byId('wOptimise');
    if (btn) btn.textContent = on ? 'Stop reducing the size' : 'Reduce the export size';
  }

  /* ---------- dashboard toolbar ---------- */
  function injectTools(grid) {
    if (byId('projTools')) return;
    var tools = doc.createElement('div');
    tools.className = 'proj-tools';
    tools.id = 'projTools';
    tools.innerHTML =
      '<div class="folders" id="folderBar"></div>' +
      '<div class="tool-right">' +
        '<select id="projSort" aria-label="Sort websites">' +
          '<option value="updated">Last edited</option>' +
          '<option value="created">Date created</option>' +
          '<option value="name">Name</option>' +
          '<option value="pages">Most pages</option>' +
          '<option value="blocks">Most blocks</option>' +
        '</select>' +
        '<div class="pv-seg" id="projView">' +
          '<button type="button" data-pview="grid" class="on">Grid</button>' +
          '<button type="button" data-pview="list">List</button>' +
        '</div>' +
        '<button type="button" class="btn sm" id="projSelectAll">Select all</button>' +
      '</div>';
    grid.parentNode.insertBefore(tools, grid);

    var bulk = doc.createElement('div');
    bulk.className = 'bulk-bar';
    bulk.id = 'bulkBar';
    bulk.hidden = true;
    tools.parentNode.insertBefore(bulk, tools.nextSibling);

    byId('folderBar').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-folder]');
      if (b) { folderFilter = b.dataset.folder || ''; renderHome(); return; }
      var t = ev.target.closest('[data-cleartag]');
      if (t) { tagFilter = ''; renderHome(); }
    });
    byId('projSort').addEventListener('change', function () { sortBy = this.value; renderHome(); });
    byId('projView').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-pview]');
      if (!b) return;
      viewMode = b.dataset.pview;
      renderHome();
    });
    byId('projSelectAll').addEventListener('click', function () {
      var cards = Array.prototype.slice.call(byId('projGrid').querySelectorAll('.pcard'))
        .filter(function (c) { return c.style.display !== 'none'; });
      var all = cards.length > 0 && cards.every(function (c) { return picked[c.dataset.proj]; });
      cards.forEach(function (c) { if (all) delete picked[c.dataset.proj]; else picked[c.dataset.proj] = 1; });
      renderHome();
    });
    bulk.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-bulk]');
      if (b) runBulk(b.dataset.bulk);
    });
  }

  function renderTools() {
    var bar = byId('folderBar');
    if (!bar) return;
    var list = projectList();
    var counts = {};
    list.forEach(function (p) {
      var f = txt(p.folder).trim();
      if (f) counts[f] = (counts[f] || 0) + 1;
    });
    var folders = Object.keys(counts).sort(function (a, b) { return a.localeCompare(b); });
    var html = '<button type="button" class="chip' + (folderFilter ? '' : ' on') + '" data-folder="">All websites, ' + list.length + '</button>';
    folders.forEach(function (f) {
      html += '<button type="button" class="chip' + (folderFilter === f ? ' on' : '') + '" data-folder="' + esc(f) + '">' + esc(f) + ', ' + counts[f] + '</button>';
    });
    if (tagFilter) html += '<button type="button" class="chip on" data-cleartag="">Tag, ' + esc(tagFilter) + '</button>';
    bar.innerHTML = html;
    var sel = byId('projSort');
    if (sel) sel.value = sortBy;
    var seg = byId('projView');
    if (seg) Array.prototype.forEach.call(seg.querySelectorAll('[data-pview]'), function (b) {
      b.classList.toggle('on', b.dataset.pview === viewMode);
    });
    var grid = byId('projGrid');
    if (grid) grid.classList.toggle('list', viewMode === 'list');
  }

  function decorate(card, p) {
    var id = p.id;
    if (!card.querySelector('[data-psel]')) {
      var box = doc.createElement('button');
      box.type = 'button';
      box.className = 'psel' + (picked[id] ? ' on' : '');
      box.dataset.psel = id;
      box.setAttribute('aria-label', 'Select ' + p.name);
      box.setAttribute('aria-pressed', picked[id] ? 'true' : 'false');
      box.innerHTML = '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>';
      card.querySelector('.pthumb').appendChild(box);
    }
    card.classList.toggle('selected', !!picked[id]);

    var body = card.querySelector('.pbody');
    if (body && !body.querySelector('.pchips')) {
      var row = doc.createElement('div');
      row.className = 'pchips';
      var bits = '';
      var folder = txt(p.folder).trim();
      if (folder) bits += '<span class="pfolder">' + esc(folder) + '</span>';
      tagsOf(p).slice(0, 4).forEach(function (t) {
        bits += '<button type="button" class="ptag" data-ptag="' + esc(t) + '">' + esc(t) + '</button>';
      });
      row.innerHTML = bits;
      if (bits) body.appendChild(row);
    }

    var menu = card.querySelector('.pmenu');
    if (menu && !menu.querySelector('[data-pversions]')) {
      var extra = doc.createElement('span');
      extra.innerHTML =
        '<button type="button" data-pversions="' + esc(id) + '">Named versions</button>' +
        '<button type="button" data-pfolder="' + esc(id) + '">Move to a folder</button>' +
        '<button type="button" data-ptagsedit="' + esc(id) + '">Edit tags</button>';
      menu.insertBefore(extra, menu.querySelector('hr'));
    }

    var hide = (folderFilter && txt(p.folder).trim() !== folderFilter) || (tagFilter && tagsOf(p).indexOf(tagFilter) < 0);
    card.style.display = hide ? 'none' : '';
  }

  function applyOrder(grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.pcard'));
    if (!cards.length) return;
    var key = {
      updated: function (p) { return -(p.updated || 0); },
      created: function (p) { return -(p.created || 0); },
      name: function (p) { return txt(p.name).toLowerCase(); },
      pages: function (p) { return -listOf(p).length; },
      blocks: function (p) { return -blocksOf(p); }
    }[sortBy] || function () { return 0; };
    cards.sort(function (a, b) {
      var pa = projectOf(a.dataset.proj) || {};
      var pb = projectOf(b.dataset.proj) || {};
      var va = key(pa), vb = key(pb);
      if (va < vb) return -1;
      if (va > vb) return 1;
      return 0;
    });
    cards.forEach(function (c) { grid.appendChild(c); });
  }

  function renderBulk() {
    var bar = byId('bulkBar');
    if (!bar) return;
    var ids = Object.keys(picked).filter(function (id) { return !!projectOf(id); });
    ids.forEach(function (id) { if (!projectOf(id)) delete picked[id]; });
    if (!ids.length) { bar.hidden = true; bar.innerHTML = ''; return; }
    bar.hidden = false;
    bar.innerHTML =
      '<span class="bcount">' + ids.length + ' selected</span>' +
      '<button type="button" class="btn sm" data-bulk="export">Export as one ZIP</button>' +
      '<button type="button" class="btn sm" data-bulk="folder">Move to a folder</button>' +
      '<button type="button" class="btn sm" data-bulk="tag">Add a tag</button>' +
      '<button type="button" class="btn sm" data-bulk="ready">Mark as ready</button>' +
      '<span class="bspace"></span>' +
      '<button type="button" class="btn sm danger" data-bulk="delete">Delete</button>' +
      '<button type="button" class="btn sm ghost" data-bulk="clear">Clear</button>';
  }

  function selectedIds() {
    return Object.keys(picked).filter(function (id) { return !!projectOf(id); });
  }

  function runBulk(kind) {
    var ids = selectedIds();
    if (!ids.length) return;
    if (kind === 'clear') { picked = Object.create(null); renderHome(); return; }
    if (kind === 'export') {
      var files = [], used = {};
      ids.forEach(function (id) {
        var p = projectOf(id);
        if (!p) return;
        var folder = txt(p.folder).trim();
        var base = (folder ? clean(folder) + '/' : '') + clean(p.name) + '/';
        if (used[base]) base = (folder ? clean(folder) + '/' : '') + clean(p.name) + '-' + id.slice(-3) + '/';
        used[base] = 1;
        (projectFiles(p) || []).forEach(function (f) { files.push({ name: base + f.name, text: f.text }); });
      });
      if (!files.length) return;
      download('websites.zip', zipStore(files), 'application/zip');
      toast('ZIP downloaded with ' + files.length + ' files from ' + ids.length + ' websites');
      return;
    }
    if (kind === 'delete') {
      askConfirm({
        title: 'Delete ' + ids.length + ' websites',
        msg: 'Every page in these websites is removed from this browser database. Exported files stay yours. This cannot be undone.',
        ok: 'Delete websites',
        onOk: function () {
          var active = ids.indexOf(activeProjectId) >= 0;
          var left = projectList().filter(function (p) { return ids.indexOf(p.id) < 0; });
          ids.forEach(function (id) { delete picked[id]; });
          writeProjects(left);
          if (active) { activeProjectId = ''; state.name = 'Untitled website'; rememberActive(); }
          showHome();
          renderHome();
          toast('Deleted ' + ids.length + ' websites');
        }
      });
      return;
    }
    if (kind === 'ready') {
      var list = projectList();
      ids.forEach(function (id) {
        var p = list.filter(function (x) { return x.id === id; })[0];
        if (p) { p.status = 'ready'; p.updated = Date.now(); }
      });
      writeProjects(list);
      renderHome();
      toast(ids.length + ' websites marked as ready');
      return;
    }
    if (kind === 'folder') {
      askConfirm({
        title: 'Move ' + ids.length + ' websites',
        msg: 'Type a folder name. Use the same name again to group more websites. Leave it empty to remove the folder.',
        label: 'Folder name',
        value: '',
        ok: 'Move websites',
        onOk: function (name) {
          var list = projectList();
          ids.forEach(function (id) {
            var p = list.filter(function (x) { return x.id === id; })[0];
            if (p) { p.folder = txt(name).trim(); p.updated = Date.now(); }
          });
          writeProjects(list);
          renderHome();
          toast(txt(name).trim() ? 'Moved to ' + name : 'Folder removed');
        }
      });
      return;
    }
    if (kind === 'tag') {
      askConfirm({
        title: 'Tag ' + ids.length + ' websites',
        msg: 'Type one tag or several tags separated by commas. Tags make it easy to find a group later.',
        label: 'Tags',
        value: '',
        ok: 'Add tags',
        onOk: function (value) {
          var add = txt(value).split(',').map(function (t) { return t.trim(); }).filter(Boolean);
          if (!add.length) return;
          var list = projectList();
          ids.forEach(function (id) {
            var p = list.filter(function (x) { return x.id === id; })[0];
            if (!p) return;
            p.tags = Array.isArray(p.tags) ? p.tags : [];
            add.forEach(function (t) { if (p.tags.indexOf(t) < 0) p.tags.push(t); });
            p.updated = Date.now();
          });
          writeProjects(list);
          renderHome();
          toast(add.length + ' tags added');
        }
      });
    }
  }

  function enhanceHome() {
    var grid = byId('projGrid');
    if (!grid) return;
    injectTools(grid);
    var list = projectList();
    var tools = byId('projTools');
    if (tools) tools.hidden = !list.length;
    Array.prototype.forEach.call(grid.querySelectorAll('.pcard'), function (card) {
      var p = list.filter(function (x) { return x.id === card.dataset.proj; })[0];
      if (p) decorate(card, p);
    });
    document.querySelectorAll('#projGrid .pcard').forEach(function (c) {
      if (!projectOf(c.dataset.proj)) c.remove();
    });
    applyOrder(grid);
    renderTools();
    renderBulk();
    var visible = Array.prototype.filter.call(grid.querySelectorAll('.pcard'), function (c) { return c.style.display !== 'none'; }).length;
    var count = byId('homeCount');
    if (count && (folderFilter || tagFilter)) {
      count.textContent = visible + ' of ' + list.length + ' websites in this view';
    }
    var empty = byId('folderEmpty');
    if (!visible && list.length && (folderFilter || tagFilter)) {
      if (!empty) {
        empty = doc.createElement('div');
        empty.id = 'folderEmpty';
        empty.className = 'home-empty';
        empty.style.gridColumn = '1/-1';
        empty.innerHTML = '<h3>Nothing here yet</h3><p>No website matches this folder or tag. Choose another filter in the toolbar.</p>';
        grid.appendChild(empty);
      }
    } else if (empty) empty.remove();
  }

  /* ---------- card and toolbar events ---------- */
  function bindHomeEvents() {
    if (viewBound) return;
    var grid = byId('projGrid');
    if (!grid) return;
    viewBound = true;
    grid.addEventListener('click', function (ev) {
      var sel = ev.target.closest('[data-psel]');
      if (sel) {
        var id = sel.dataset.psel;
        if (picked[id]) delete picked[id]; else picked[id] = 1;
        renderHome();
        return;
      }
      var tag = ev.target.closest('[data-ptag]');
      if (tag) { tagFilter = tag.dataset.ptag; renderHome(); return; }
      var pf = ev.target.closest('[data-pfolder]');
      if (pf) { closeMenus(); return folderFor([pf.dataset.pfolder]); }
      var pe = ev.target.closest('[data-ptagsedit]');
      if (pe) { closeMenus(); return tagsFor([pe.dataset.ptagsedit]); }
      var pv = ev.target.closest('[data-pversions]');
      if (pv) { closeMenus(); openVersions(pv.dataset.pversions); return; }
    });
  }

  function closeMenus() {
    Array.prototype.forEach.call(doc.querySelectorAll('[data-pmenubox]'), function (b) { b.classList.remove('open'); });
  }

  function folderFor(ids) {
    var p = projectOf(ids[0]);
    if (!p) return;
    askConfirm({
      title: 'Move to a folder',
      msg: 'Type a folder name, or leave it empty to remove the folder.',
      label: 'Folder name',
      value: txt(p.folder),
      ok: 'Save folder',
      onOk: function (name) {
        var list = projectList();
        ids.forEach(function (id) {
          var x = list.filter(function (y) { return y.id === id; })[0];
          if (x) { x.folder = txt(name).trim(); x.updated = Date.now(); }
        });
        writeProjects(list);
        renderHome();
        toast(txt(name).trim() ? 'Moved to ' + name : 'Folder removed');
      }
    });
  }

  function tagsFor(ids) {
    var p = projectOf(ids[0]);
    if (!p) return;
    askConfirm({
      title: 'Edit tags',
      msg: 'Type the tags separated by commas. Clear the field to remove every tag.',
      label: 'Tags',
      value: tagsOf(p).join(', '),
      ok: 'Save tags',
      onOk: function (value) {
        var tags = txt(value).split(',').map(function (t) { return t.trim(); }).filter(Boolean);
        var list = projectList();
        ids.forEach(function (id) {
          var x = list.filter(function (y) { return y.id === id; })[0];
          if (x) { x.tags = tags.slice(); x.updated = Date.now(); }
        });
        writeProjects(list);
        renderHome();
        toast(tags.length ? 'Tags saved' : 'Tags removed');
      }
    });
  }

  /* ---------- named versions ---------- */
  function ensureVersionModal() {
    if (byId('wfVersions')) return;
    var o = doc.createElement('div');
    o.className = 'overlay';
    o.id = 'wfVersions';
    o.innerHTML =
      '<div class="modal" style="max-width:680px">' +
        '<div class="modal-h"><div><h2>Named versions</h2><p id="vSub">Save a copy of this website before a large change. Compare it with the current work or restore it later.</p></div>' +
        '<button type="button" class="icon-btn close" data-vclose aria-label="Close"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg></button></div>' +
        '<div class="modal-b">' +
          '<div class="frow" style="align-items:flex-end">' +
            '<div class="fg" style="flex:1"><label class="fl">Version name</label><input class="fin" id="vName" placeholder="Before the big change"></div>' +
            '<button type="button" class="btn primary" id="vSave">Save a version</button>' +
          '</div>' +
          '<div class="stack6" id="vList" style="margin-top:12px;max-height:250px;overflow:auto"></div>' +
          '<div id="vDiff"></div>' +
        '</div>' +
        '<div class="modal-f"><button type="button" class="btn" data-vclose>Close</button></div>' +
      '</div>';
    doc.body.appendChild(o);
    o.addEventListener('mousedown', function (ev) { if (ev.target === o) closeVersions(); });
    o.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-vclose]')) return closeVersions();
      var act = ev.target.closest('[data-vact]');
      if (!act) return;
      var p = projectOf(versionPid);
      if (!p) return;
      var v = (p.versions || []).filter(function (x) { return x.id === act.dataset.vid; })[0];
      if (!v) return;
      if (act.dataset.vact === 'restore') restoreVersion(p, v);
      if (act.dataset.vact === 'compare') compareVersion(p, v);
      if (act.dataset.vact === 'del') {
        askConfirm({
          title: 'Delete this version',
          msg: 'The version is removed. The website itself is untouched.',
          ok: 'Delete version',
          onOk: function () {
            p.versions = (p.versions || []).filter(function (x) { return x.id !== v.id; });
            writeProjects(projectList());
            renderVersions();
            toast('Version deleted');
          }
        });
      }
    });
    byId('vSave').addEventListener('click', saveVersion);
    byId('vName').addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); saveVersion(); }
    });
  }

  function openVersions(id) {
    ensureVersionModal();
    versionPid = id || activeProjectId;
    var p = projectOf(versionPid);
    if (!p) return toast('Open a website first');
    byId('vSub').textContent = p.name + '. Save a copy before a large change, then compare or restore it later.';
    byId('vDiff').innerHTML = '';
    byId('vName').value = '';
    renderVersions();
    byId('wfVersions').classList.add('open');
  }
  function closeVersions() {
    var o = byId('wfVersions');
    if (o) o.classList.remove('open');
  }

  function renderVersions() {
    var box = byId('vList');
    if (!box) return;
    var p = projectOf(versionPid);
    var rows = (p && Array.isArray(p.versions)) ? p.versions : [];
    if (!rows.length) {
      box.innerHTML = '<div class="hintline">No named versions yet. Type a name above and save the first one.</div>';
      return;
    }
    box.innerHTML = rows.map(function (v) {
      var pages = Array.isArray(v.pages) ? v.pages.length : 0;
      var blocks = Array.isArray(v.pages) ? v.pages.reduce(function (n, pg) { return n + ((pg.els || []).length); }, 0) : 0;
      return '<div class="vrow"><span class="vmeta"><b>' + esc(v.n || 'Version') + '</b><small>' + esc(when(v.t)) + ', ' + pages + ' pages, ' + blocks + ' blocks</small></span>' +
        '<button type="button" class="btn" data-vact="compare" data-vid="' + esc(v.id) + '">Compare</button>' +
        '<button type="button" class="btn" data-vact="restore" data-vid="' + esc(v.id) + '">Restore</button>' +
        '<button type="button" class="btn danger" data-vact="del" data-vid="' + esc(v.id) + '">Delete</button></div>';
    }).join('');
  }

  function saveVersion() {
    var p = projectOf(versionPid);
    if (!p) return toast('That website is no longer here');
    var data = versionPid === activeProjectId
      ? clone(projectData())
      : { name: p.name, pages: clone(p.pages), pageId: p.pageId, theme: clone(p.theme), meta: clone(p.meta) };
    var name = txt(byId('vName').value).trim() || ('Version ' + (((p.versions || []).length) + 1));
    p.versions = Array.isArray(p.versions) ? p.versions : [];
    p.versions.unshift({
      id: 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4),
      n: name, t: Date.now(),
      name: data.name, pages: data.pages, pageId: data.pageId, theme: data.theme, meta: data.meta
    });
    p.versions = p.versions.slice(0, 12);
    writeProjects(projectList());
    byId('vName').value = '';
    renderVersions();
    toast('Version saved');
  }

  function restoreVersion(p, v) {
    askConfirm({
      title: 'Restore ' + (v.n || 'this version'),
      msg: 'The website returns to this version. Pages and theme settings that came later are replaced. Save a version of the current work first if you want to keep it.',
      ok: 'Restore the version',
      onOk: function () {
        p.pages = clone(v.pages) || [];
        p.pageId = v.pageId;
        p.theme = clone(v.theme) || {};
        p.meta = clone(v.meta) || {};
        p.name = v.name || p.name;
        p.updated = Date.now();
        writeProjects(projectList());
        if (versionPid === activeProjectId) {
          applyProject({ name: p.name, pages: p.pages, pageId: p.pageId, theme: p.theme, meta: p.meta });
          state.sel = null;
          byId('projName').value = state.name;
          applyTheme(); syncPage(); renderPages(); render(); renderLayers(); syncStyle(); commit(); save(true);
        }
        closeVersions();
        renderHome();
        toast('Version restored');
      }
    });
  }

  function compareVersion(p, v) {
    var now = versionPid === activeProjectId
      ? clone(projectData())
      : { name: p.name, pages: clone(p.pages), theme: clone(p.theme), meta: clone(p.meta || {}) };
    var lines = diffLines(v, now);
    var box = byId('vDiff');
    if (!box) return;
    box.innerHTML = '<div class="vdiff"><b>Changes since ' + esc(v.n || 'this version') + '</b>' +
      (lines.length ? lines.map(function (l) { return '<span class="vline"><i>' + esc(l.mark) + '</i><span>' + esc(l.text) + '</span></span>'; }).join('') : '<span class="vline"><span>No changes. The current work matches this version.</span></span>') +
      '</div>';
  }

  function diffLines(a, b) {
    var out = [];
    var ap = {}, bp = {};
    (a.pages || []).forEach(function (p) { ap[p.slug] = p; });
    (b.pages || []).forEach(function (p) { bp[p.slug] = p; });
    Object.keys(bp).forEach(function (slug) {
      if (!ap[slug]) out.push({ mark: 'New', text: 'Page ' + (bp[slug].name || slug) + ' was added.' });
    });
    Object.keys(ap).forEach(function (slug) {
      if (!bp[slug]) out.push({ mark: 'Gone', text: 'Page ' + (ap[slug].name || slug) + ' was removed.' });
      else {
        var was = (ap[slug].els || []).length, is = (bp[slug].els || []).length;
        if (was !== is) out.push({ mark: 'Blocks', text: (is > was ? '+' : '') + (is - was) + ' blocks on ' + (bp[slug].name || slug) + '.' });
        if (txt(ap[slug].title) !== txt(bp[slug].title)) out.push({ mark: 'Title', text: 'The page title changed on ' + (bp[slug].name || slug) + '.' });
        if (txt(ap[slug].desc) !== txt(bp[slug].desc)) out.push({ mark: 'Text', text: 'The description changed on ' + (bp[slug].name || slug) + '.' });
      }
    });
    [['accent', 'Accent colour'], ['bg', 'Page background'], ['head', 'Heading font'], ['body', 'Body font'], ['width', 'Content width'], ['radius', 'Corner radius']].forEach(function (pair) {
      var x = (a.theme || {})[pair[0]], y = (b.theme || {})[pair[0]];
      if (txt(x) !== txt(y)) out.push({ mark: pair[1], text: 'Changed from ' + (txt(x) || 'empty') + ' to ' + (txt(y) || 'empty') + '.' });
    });
    var am = a.meta || {}, bm = b.meta || {};
    ['author', 'org', 'version', 'date', 'lang'].forEach(function (k) {
      if (txt(am[k]) !== txt(bm[k])) out.push({ mark: 'Details', text: k + ' changed from ' + (txt(am[k]) || 'empty') + ' to ' + (txt(bm[k]) || 'empty') + '.' });
    });
    return out;
  }

  /* ---------- page weight panel ---------- */
  function ensureWeight() {
    var tabs = doc.querySelector('#right .panel-tabs');
    if (!tabs || byId('pane-weight')) return;
    var b = doc.createElement('button');
    b.className = 'ptab';
    b.dataset.rpane = 'weight';
    b.id = 'wfWeightTab';
    b.type = 'button';
    b.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 7-8"/><path d="M14 7h6v6"/></svg><span class="plbl">Weight</span>';
    b.title = 'Export weight and publish checks';
    b.setAttribute('aria-label', 'Export weight and publish checks');
    tabs.appendChild(b);

    var pane = doc.createElement('div');
    pane.className = 'pane';
    pane.id = 'pane-weight';
    pane.hidden = true;
    pane.innerHTML =
      '<div class="page-sec">' +
        '<h4>Export weight</h4>' +
        '<div class="meta-box" id="wTotal">Measuring the site.</div>' +
        '<div class="stack6" id="wPages"></div>' +
        '<div class="theme-note">These are the HTML files the export writes, measured in this browser. Images that load from a web address are not counted, because they stay on their own server.</div>' +
      '</div>' +
      '<div class="page-sec">' +
        '<h4>Heaviest blocks</h4>' +
        '<div class="stack6" id="wBlocks"></div>' +
      '</div>' +
      '<div class="page-sec">' +
        '<h4>Media and assets</h4>' +
        '<div class="meta-box" id="wMedia">No media yet.</div>' +
        '<div class="stack6" id="wHosts"></div>' +
      '</div>' +
      '<div class="page-sec">' +
        '<h4>Options</h4>' +
        '<div class="btn-row2">' +
          '<button type="button" class="btn sm" id="wRefresh">Measure again</button>' +
          '<button type="button" class="btn sm" id="wOptimise">Reduce the export size</button>' +
        '</div>' +
        '<div class="theme-note">The reduce option strips comments and extra whitespace from exported pages. It never changes how the site looks.</div>' +
      '</div>';
    byId('right').appendChild(pane);
    tabs.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-rpane]');
      if (!t) return;
      var on = t.dataset.rpane === 'weight';
      Array.prototype.forEach.call(tabs.querySelectorAll('.ptab'), function (x) { x.classList.toggle('on', x === t); });
      pane.hidden = !on;
      if (on) renderWeight();
    });
    byId('wRefresh').addEventListener('click', renderWeight);
    byId('wOptimise').addEventListener('click', function () {
      setOptimise(!optimiseOn());
      renderWeight();
      toast(optimiseOn() ? 'Export size reduction is on' : 'Export size reduction is off');
    });
    setOptimise(optimiseOn());
  }

  function renderWeight() {
    if (!byId('wPages')) return;
    var rows = [], raw = 0;
    state.pages.forEach(function (p) {
      var html = '';
      try { html = buildPageDoc(p); } catch (e) { html = ''; }
      var opt = optimiseOn() ? optimiseDoc(html) : html;
      raw += html.length;
      rows.push({ name: p.name, slug: p.slug, els: p.els.length, size: opt.length, raw: html.length });
    });
    var max = rows.reduce(function (m, r) { return Math.max(m, r.size); }, 1);
    var total = rows.reduce(function (n, r) { return n + r.size; }, 0);
    var saved = raw - total;
    var blockCount = rows.reduce(function (n, r) { return n + r.els; }, 0);
    byId('wTotal').innerHTML = '<b>' + size(total) + '</b> across ' + rows.length + (rows.length === 1 ? ' page' : ' pages') + ' and ' +
      blockCount + (blockCount === 1 ? ' block. ' : ' blocks. ') +
      (optimiseOn() ? 'The reduce option saves ' + size(saved) + ' of markup.' : 'Turn on the reduce option to make the download smaller.');
    byId('wPages').innerHTML = rows.map(function (r) {
      return '<div class="wrow"><div class="whead"><b>' + esc(r.name) + '</b><span>' + size(r.size) + '</span></div>' +
        '<div class="wbar"><i style="width:' + Math.max(3, Math.round(r.size / max * 100)) + '%"></i></div>' +
        '<small>' + r.els + ' blocks, ' + size(r.raw) + ' before reduction</small></div>';
    }).join('') || '<div class="hintline">No pages yet.</div>';

    var blocks = [];
    state.pages.forEach(function (p) {
      (p.els || []).forEach(function (e) {
        var label = e.name || (REG[e.type] && REG[e.type].lb) || e.type;
        var len = 0;
        try { len = (SD.elMarkup(e, { layout: 'flow' }) || '').length; } catch (err) { len = 0; }
        blocks.push({ label: label, page: p.name, size: len });
      });
    });
    blocks.sort(function (a, b) { return b.size - a.size; });
    byId('wBlocks').innerHTML = blocks.slice(0, 6).map(function (b) {
      return '<div class="wrow tight"><div class="whead"><b>' + esc(b.label) + '</b><span>' + size(b.size) + '</span></div><small>' + esc(b.page) + '</small></div>';
    }).join('') || '<div class="hintline">No blocks placed yet.</div>';

    var images = 0, hosts = {}, assetBytes = 0;
    state.pages.forEach(function (p) {
      (p.els || []).forEach(function (e) {
        if (!e.src) return;
        images++;
        var h = 'This device';
        if (/^https?:/i.test(e.src)) { try { h = new URL(e.src).host; } catch (err) { h = 'Remote address'; } }
        hosts[h] = (hosts[h] || 0) + 1;
      });
    });
    assetsCache.forEach(function (a) { assetBytes += txt(a && a.data).length; });
    byId('wMedia').innerHTML = '<b>' + images + '</b> media blocks on the site. ' +
      '<b>' + size(assetBytes) + '</b> of uploaded files in the asset library.';
    var hostRows = Object.keys(hosts).sort(function (a, b) { return hosts[b] - hosts[a]; });
    byId('wHosts').innerHTML = hostRows.length ? hostRows.map(function (h) {
      return '<div class="wrow tight"><div class="whead"><b>' + esc(h) + '</b><span>' + hosts[h] + (hosts[h] === 1 ? ' image' : ' images') + '</span></div></div>';
    }).join('') : '<div class="hintline">No images with a source yet.</div>';
    var btn = byId('wOptimise');
    if (btn) btn.textContent = optimiseOn() ? 'Stop reducing the size' : 'Reduce the export size';
  }

  /* ---------- publish checklist ---------- */
  function publishChecks() {
    var out = [];
    var pages = state.pages || [];
    var noTitle = pages.filter(function (p) { return !txt(p.title).trim(); }).length;
    var noDesc = pages.filter(function (p) { return !txt(p.desc).trim(); }).length;
    out.push({
      sev: noTitle ? 'warn' : 'pass',
      title: 'Page titles and descriptions',
      detail: noTitle ? noTitle + ' pages have no title, so browser tabs and search results will guess.' : (noDesc ? noDesc + ' pages have no description. ' : '') + 'Every page has a title.'
    });
    var imgs = [], missing = 0;
    pages.forEach(function (p) { (p.els || []).forEach(function (e) { if (e.src) { imgs.push(e); if (!e.alt) missing++; } }); });
    out.push({ sev: missing ? 'warn' : 'pass', title: 'Alternative text', detail: missing ? missing + ' images have no description. Add alt text in the Assets tab.' : imgs.length ? 'Every image with a source has a description.' : 'No images with a source yet.' });
    var dead = 0;
    pages.forEach(function (p) { (p.els || []).forEach(function (e) { if (e.href === '#') dead++; }); });
    out.push({ sev: dead > 2 ? 'warn' : 'pass', title: 'Links', detail: dead > 2 ? dead + ' links still point at a placeholder. Replace them before people visit the site.' : 'No placeholder links worth fixing.' });
    var forms = 0;
    pages.forEach(function (p) { (p.els || []).forEach(function (e) { if (/^form/i.test(e.type || '')) forms++; }); });
    out.push({ sev: forms ? 'warn' : 'pass', title: 'Forms', detail: forms ? forms + ' form blocks need their own form service before a submission can reach you.' : 'No forms on the site, so nothing needs a form service.' });
    var external = 0;
    pages.forEach(function (p) { (p.els || []).forEach(function (e) { if (/^https?:/i.test(e.src || '')) external++; }); });
    out.push({ sev: 'info', title: 'Images from the web', detail: external ? external + ' images load from their own server. Download them and host the files with the site if you want it to be fully portable.' : 'All media is yours or uses a built in image set.' });
    out.push({ sev: txt(state.meta.favicon) ? 'pass' : 'info', title: 'Favicon and sharing image', detail: txt(state.meta.favicon) ? 'A favicon is set.' : 'Add a favicon URL in the Page tab so browser tabs carry your mark.' });
    out.push({ sev: 'info', title: 'Keep the export safe', detail: 'The ZIP is the finished website. Keep your project file too, so you can open the site again in the studio.' });
    return out;
  }

  function ensurePublish() {
    var tabs = doc.querySelector('#m-export .tabs-mini');
    if (!tabs || byId('expPublish')) return;
    var b = doc.createElement('button');
    b.type = 'button';
    b.dataset.exp = 'publish';
    b.id = 'wfPublishTab';
    b.textContent = 'Before you publish';
    tabs.appendChild(b);

    var pane = doc.createElement('div');
    pane.id = 'expPublish';
    pane.className = 'hide';
    pane.innerHTML =
      '<div class="pub-head"><div id="pubSummary" class="meta-box">Reading the site.</div></div>' +
      '<div id="pubList" style="margin-top:10px"></div>' +
      '<div class="pub-steps">' +
        '<h4>How to put the site online</h4>' +
        '<ol>' +
          '<li>Download the ZIP and unzip it on your computer.</li>' +
          '<li>Upload the whole folder to any static host or your own web space. There is no build step and no server code.</li>' +
          '<li>Open the address in a browser and visit every page, including the one you expect at the root.</li>' +
          '<li>Check the tablet and phone widths on a real device.</li>' +
          '<li>When you change the site, export again and replace the old files with the new folder.</li>' +
        '</ol>' +
      '</div>' +
      '<div class="btn-row2" style="margin-top:12px">' +
        '<button type="button" class="btn sm" id="pubCopy">Copy the checklist</button>' +
        '<button type="button" class="btn sm primary" id="pubZip">Download the ZIP</button>' +
      '</div>';
    var zip = byId('expZip');
    zip.parentNode.insertBefore(pane, zip.nextSibling);

    tabs.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-exp]');
      if (!t) return;
      var on = t.dataset.exp === 'publish';
      pane.classList.toggle('hide', !on);
      if (!on) {
        var copy = byId('copyOut');
        if (copy) copy.classList.remove('hide');
        return;
      }
      [byId('expZip'), byId('expSite'), byId('expJson'), byId('expSplit')].forEach(function (x) { if (x) x.classList.add('hide'); });
      [byId('dlZip'), byId('dlHtml'), byId('dlJson'), byId('dlSplitZip'), byId('copyOut')].forEach(function (x) { if (x) x.classList.add('hide'); });
      renderPublish();
    });
    byId('pubCopy').addEventListener('click', async function () {
      var ok = await copyText(publishText());
      toast(ok ? 'Checklist copied' : 'Copy failed, select the text instead');
    });
    byId('pubZip').addEventListener('click', function () {
      var files = exportZipFiles();
      download((exportName() || 'site') + '.zip', zipStore(files), 'application/zip');
      toast('ZIP downloaded with ' + files.length + ' files');
    });
  }

  function renderPublish() {
    var checks = publishChecks();
    var warn = checks.filter(function (c) { return c.sev === 'warn'; }).length;
    var sum = byId('pubSummary');
    if (sum) {
      sum.innerHTML = warn
        ? '<b>' + warn + (warn === 1 ? ' thing' : ' things') + ' to fix first.</b> The site still exports, but these details decide how it reads for other people.'
        : '<b>Ready to publish.</b> Titles, images, links and forms all look reasonable. Export the ZIP and upload the folder.';
    }
    var list = byId('pubList');
    if (!list) return;
    list.innerHTML = checks.map(function (c) {
      var mark = c.sev === 'pass' ? '\u2713' : c.sev === 'warn' ? '!' : 'i';
      return '<div class="pub-row ' + c.sev + '"><span class="pdot">' + mark + '</span><span><b>' + esc(c.title) + '</b><small>' + esc(c.detail) + '</small></span></div>';
    }).join('');
  }

  function publishText() {
    var checks = publishChecks();
    var lines = ['Publish checklist for ' + (state.name || 'this website'), ''];
    checks.forEach(function (c) {
      lines.push((c.sev === 'pass' ? 'Done. ' : c.sev === 'warn' ? 'Fix. ' : 'Note. ') + c.title + '. ' + c.detail);
    });
    lines.push('', 'Steps');
    lines.push('1. Download the ZIP and unzip it.');
    lines.push('2. Upload the whole folder to a static host or your own web space.');
    lines.push('3. Visit every page and check the tablet and phone widths.');
    lines.push('4. Export again and replace the old files after each change.');
    return lines.join('\n');
  }

  /* ---------- export size report ---------- */
  function renderExportReport() {
    var box = byId('zipPrev');
    if (!box) return;
    var files = [];
    try { files = exportZipFiles(); } catch (e) { return; }
    var total = files.reduce(function (n, f) { return n + f.text.length; }, 0);
    var saved = Number(window.__wfSavedBytes) || 0;
    box.innerHTML = files.map(function (f) {
      return '<div class="zrow"><span>' + esc(f.name) + '</span><b>' + size(f.text.length) + '</b></div>';
    }).join('') +
      '<div class="zrow ztotal"><span>' + files.length + ' files</span><b>' + size(total) + '</b></div>' +
      '<div class="zsaved">' + (optimiseOn() ? 'The reduce option saved ' + size(saved) + ' of markup.' : 'Turn on the reduce option to make the download smaller.') + '</div>';
  }

  /* ---------- install ---------- */
  function install() {
    if (installed) return;
    installed = true;

    var baseHome = window.renderHome;
    window.renderHome = function () {
      var r = baseHome.apply(this, arguments);
      bindHomeEvents();
      enhanceHome();
      return r;
    };

    var baseRefresh = window.refreshExportPreview;
    window.refreshExportPreview = function () {
      var r = baseRefresh.apply(this, arguments);
      renderExportReport();
      return r;
    };

    var baseCommit = window.commit;
    window.commit = function () {
      var r = baseCommit.apply(this, arguments);
      if (byId('pane-weight') && !byId('pane-weight').hidden) renderWeight();
      return r;
    };

    ensureWeight();
    ensurePublish();
    ensureVersionModal();
    setOptimise(optimiseOn());

    var box = byId('optMin');
    if (box) box.addEventListener('change', function () {
      setOptimise(this.checked);
      refreshExportPreview();
    });

    var vbtn = byId('openVersionsBtn');
    if (vbtn) vbtn.addEventListener('click', function () { openVersions(activeProjectId); });

    if (typeof ACTIONS !== 'undefined' && Array.isArray(ACTIONS)) {
      ACTIONS.push(
        { g: 'Site', l: 'Open named versions', k: '', r: function () { openVersions(activeProjectId); } },
        { g: 'Site', l: 'Measure the export weight', k: '', r: function () { var t = byId('wfWeightTab'); if (t) t.click(); } },
        { g: 'Site', l: 'Open the publish checklist', k: '', r: function () { openModal('m-export'); var t = byId('wfPublishTab'); if (t) t.click(); } }
      );
    }

    bindHomeEvents();
    enhanceHome();
    window.__wfMoreReady = true;
  }

  window.openVersions = openVersions;
  window.WFMore = {
    openVersions: openVersions,
    renderWeight: renderWeight,
    publishChecks: publishChecks,
    renderExportReport: renderExportReport
  };

  if (window.__wfReady) install();
  else window.addEventListener('wf-ready', install, { once: true });
})();
