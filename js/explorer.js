import { $, button, element, icon, tool, symbol, loadSetting, saveSetting } from './ui.js';
import { parent } from './files.js';

export function explorer(win, files, open) {
  const body = win.pane;
  body.innerHTML = `<div class="file-tools">
      <div class="file-nav"></div>
      <nav class="path" aria-label="当前位置"></nav>
      <input type="search" placeholder="搜索站点" aria-label="搜索站点">
    </div>
    <div class="file-main"><nav class="sidebar" aria-label="文件夹"></nav>
      <div class="entries"></div></div>
    <div class="file-status"><span></span></div>`;
  const sidebar = $('.sidebar', body);
  const entries = $('.entries', body);
  const input = $('input', body);
  const status = $('.file-status span', body);
  const route = $('.path', body);
  const history = [];
  let cursor = -1;
  let current;
  let listView = loadSetting('list', false);
  const back = tool('left', '后退', () => go(history[--cursor], false));
  const forward = tool('right', '前进', () => go(history[++cursor], false));
  const up = tool('up', '上一级', () => go(parent(current.path)));
  const view = tool('list', '切换视图', () => {
    listView = !listView;
    saveSetting('list', listView);
    draw();
  });
  $('.file-nav', body).append(back, forward, up);
  $('.file-tools', body).append(view);

  function sideLink(item) {
    const link = button(item.title, () => go(item.path), 'side-item', item.icon);
    link.dataset.path = item.path;
    sidebar.append(link);
  }
  files.folders.forEach(sideLink);
  sidebar.append(element('hr'));
  files.branches.forEach(sideLink);

  function go(path, record = true) {
    if (record && current?.path !== path) {
      history.splice(++cursor, history.length, path);
    }
    current = files.resolve(path);
    input.value = '';
    draw();
  }

  function crumbs() {
    route.replaceChildren();
    let path = '';
    for (const part of current.path.split('/')) {
      if (part) path += '/' + part;
      const item = files.resolve(path || '/');
      const link = button(item.title, () => go(item.path));
      if (!part) {
        link.replaceChildren(icon('pc'));
        link.title = item.title;
        link.setAttribute('aria-label', item.title);
      } else route.append(element('span', '', '/'));
      route.append(link);
    }
    route.scrollLeft = route.scrollWidth;
  }

  function entry(item) {
    const row = element('div', 'entry');
    const main = button(item.title, () => {
      if (item.type === 'dir') go(item.path);
      else open(item);
    }, 'entry-main', item.icon);
    const detail = item.description || (item.type === 'dir' ? '文件夹' : '文本文档');
    main.title = item.title + '  ' + detail;
    main.append(element('small', '', item.host || detail));
    row.append(main);
    if (item.type === 'site') {
      const key = button('', () => {
        files.toggleFavorite(item.id);
        if (current.path === '/favorites' && !input.value) draw();
        else updateStar();
      }, 'fav');
      function updateStar() {
        const yes = files.favorites.has(item.id);
        key.title = yes ? '取消收藏' : '收藏';
        key.setAttribute('aria-label', key.title + ' ' + item.title);
        key.setAttribute('aria-pressed', String(yes));
        key.textContent = yes ? '★' : '☆';
      }
      updateStar();
      row.append(key);
    }
    row.onmouseenter = () => { status.textContent = detail; };
    row.onmouseleave = () => { status.textContent = status.dataset.default; };
    return row;
  }

  function draw() {
    const searching = input.value.trim().length > 0;
    const items = searching ? files.search(input.value) : files.list(current.path).filter(i => !i.name.startsWith('.'));
    back.disabled = cursor === 0;
    forward.disabled = cursor === history.length - 1;
    up.disabled = current.path === '/';
    view.replaceChildren(symbol(listView ? 'grid' : 'list'));
    view.title = listView ? '图标视图' : '列表视图';
    view.setAttribute('aria-label', view.title);
    for (const link of sidebar.querySelectorAll('button')) {
      link.classList.toggle('selected', !searching && current.path === link.dataset.path);
    }
    crumbs();
    entries.classList.toggle('list', listView);
    entries.replaceChildren();
    if (!searching && current.path === '/sites') {
      entries.append(element('h2', '', '站点分类'), ...items.map(entry));
      entries.append(element('h2', '', '所有站点'), ...files.links.map(entry));
    } else {
      if (searching) entries.append(element('h2', '', '搜索结果'));
      entries.append(...items.map(entry));
    }
    if (!items.length) {
      const message = searching ? '没有匹配的站点' : current.path === '/trash' ? '回收站是空的' : '点击站点旁的星标即可收藏';
      entries.append(element('p', 'empty', message));
    }
    status.dataset.default = !searching && current.path === '/sites'
      ? files.branches.length + ' 个分类，' + files.links.length + ' 个站点'
      : items.length + ' 个项目';
    status.textContent = status.dataset.default;
    entries.scrollTop = 0;
  }
  input.oninput = draw;
  input.onkeydown = event => {
    if (event.key === 'Enter' && !event.isComposing) $('.entry-main', entries)?.click();
  };
  $('.file-status', body).append(button('新建便笺', () => {
    const file = files.newNote();
    go('/documents');
    open(file);
  }, 'new-note'));
  win.browse = go;
  win.refresh = draw;
}

export function textEditor(win, item, files, browse) {
  const body = win.pane;
  const area = element('textarea');
  area.value = item.note?.text ?? item.text;
  area.placeholder = '写点什么…';
  area.setAttribute('aria-label', item.title);
  area.readOnly = !item.note || item.note.deleted;
  area.spellcheck = false;
  const foot = element('div', 'file-status');
  foot.append(element('span', '', area.readOnly ? '只读' : '自动保存到本机'));
  if (item.note) {
    area.oninput = () => files.write(item, area.value);
    const deleted = item.note.deleted;
    foot.append(button(deleted ? '还原' : '移到回收站', () => {
      files.setDeleted(item, !deleted);
      win.close();
      browse(deleted ? '/documents' : '/trash');
    }, 'new-note'));
    if (!deleted) win.onFocus = () => area.focus({ preventScroll: true });
  }
  body.append(area, foot);
}

export function webView(win, site, files, refresh) {
  const bar = element('div', 'browser-tools');
  const frame = element('iframe');
  frame.title = site.title;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads');
  const address = element('div', 'address', site.host);
  address.title = site.description;
  const external = element('a', 'external', '新标签页打开');
  external.href = site.url;
  external.target = '_blank';
  external.rel = 'noopener noreferrer';
  external.append(symbol('external'));
  const reload = tool('refresh', '重新载入', () => {
    win.node.classList.add('loading');
    frame.src = site.url;
  });
  const favorite = button('', () => {
    files.toggleFavorite(site.id);
    refresh();
    mark();
  }, 'fav');
  function mark() {
    const yes = files.favorites.has(site.id);
    favorite.title = yes ? '取消收藏' : '收藏站点';
    favorite.setAttribute('aria-label', favorite.title);
    favorite.setAttribute('aria-pressed', String(yes));
    favorite.textContent = yes ? '★' : '☆';
  }
  mark();
  win.onFocus = mark;
  bar.append(reload, address, favorite, external);
  frame.onload = () => win.node.classList.remove('loading');
  win.pane.append(bar, frame);
  reload.click();
}
