import { $, element, icon, symbol, button, tool, clamp, loadSetting, saveSetting, notify } from './ui.js';
import { openWindow, showDesktop, closeAll } from './windows.js';
import { createFiles } from './files.js';
import { readDirectory } from './catalog.js';
import { explorer, webView, textEditor } from './explorer.js';
import { terminal } from './terminal.js';
import { player, volumeControls } from './player.js';

const popup = $('#popup');
const desktop = $('#desktop');
const files = createFiles(loadSetting('files', null), state => saveSetting('files', state));
const apps = {
  welcome: { title: '欢迎使用', icon: 'pc', width: 494, height: 419, render: welcome },
  files: { title: '文件管理器', icon: 'folder', width: 808, height: 532, render: win => explorer(win, files, openItem) },
  terminal: { title: '终端', icon: 'terminal', width: 678, height: 413, render: win => terminal(win, files, launch, openItem) },
  player: { title: '音乐播放器', icon: 'music', width: 286, height: 181, fixed: true, render: player },
  settings: { title: '桌面设置', icon: 'gear', width: 468, height: 365, fixed: true, render: settings },
  notes: { title: '我的文档', icon: 'notes' },
  home: { title: '个人主页', icon: 'globe' },
  blog: { title: '我的博客', icon: 'book' },
  gallery: { title: '相册', icon: 'photo' },
  trash: { title: '回收站', icon: 'trash' },
  desktop: { title: '显示桌面', icon: 'pc' }
};
let fileWindow;
function browse(path) {
  fileWindow = openWindow('files', apps.files, apps.files.render);
  fileWindow.onClose = () => { fileWindow = null; };
  fileWindow.browse(path);
}
function openItem(item) {
  if (item.type === 'dir') return browse(item.path);
  if (item.type === 'site') {
    if (item.id === 'os') return launch('welcome');
    const spec = { title: item.title, icon: item.icon, kind: 'browser', width: 1160, height: 750 };
    openWindow('web-' + item.id, spec, win => webView(win, item, files, () => fileWindow?.refresh()));
    return;
  }
  const spec = { title: item.title, icon: item.icon, kind: 'editor', width: 515, height: 366 };
  openWindow('doc-' + item.name, spec, win => textEditor(win, item, files, browse));
}
function launch(id) {
  hidePopup();
  switch (id) {
    case 'files': return browse('/sites');
    case 'notes': return browse('/documents');
    case 'trash': return browse('/trash');
    case 'desktop': return showDesktop();
    case 'cat': return togglePet();
    case 'meteor': return meteors();
    default: {
      const app = apps[id];
      if (app?.render) return openWindow(id, app, app.render);
      const item = files.resolve(id);
      if (item) openItem(item);
    }
  }
}
function appButton(id, style) {
  const app = apps[id];
  return button(app.title, () => launch(id), style, app.icon);
}

function welcome(win) {
  win.pane.append($('#welcome-ui').content.cloneNode(true));
  for (const link of win.pane.querySelectorAll('[data-app]')) {
    link.onclick = () => launch(link.dataset.app);
  }
  let taps = 0;
  $('.mascot', win.pane).onclick = event => {
    taps++;
    event.currentTarget.animate([{ transform: 'scale(1)' }, { transform: 'translateY(-7px) rotate(-4deg)' }, { transform: 'scale(1)' }], { duration: 270 });
    if (taps === 3) {
      togglePet();
      taps = 0;
    } else notify(taps === 1 ? '你好呀，访客！' : '好像听到了猫叫…');
  };
}

const scenes = { twilight: '海边黄昏', summer: '夏日列车', night: '午夜海湾' };
function setScene(name) {
  $('#wallpaper').dataset.scene = name;
  document.querySelectorAll('.scene-pick').forEach(button => button.setAttribute('aria-pressed', String(name === button.dataset.scene)));
}
setScene(loadSetting('scene', 'twilight'));

function settings(win) {
  const box = element('section', 'settings-box');
  box.append(element('h2', '', '桌面壁纸'));
  const choices = element('div', 'scenes');
  for (const [id, name] of Object.entries(scenes)) {
    const choice = button(name, () => {
      setScene(id);
      saveSetting('scene', id);
    }, 'scene-pick');
    const preview = element('div', 'landscape');
    preview.dataset.scene = choice.dataset.scene = id;
    choice.prepend(preview);
    choice.setAttribute('aria-pressed', String($('#wallpaper').dataset.scene === id));
    choices.append(choice);
  }
  box.append(choices);
  for (const [option, title, fallback] of [['greet', '启动时显示欢迎窗口', true], ['music', '启动时显示播放器', true]]) {
    const label = element('label', '', title);
    const input = element('input');
    input.type = 'checkbox';
    input.checked = loadSetting(option, fallback);
    input.onchange = () => saveSetting(option, input.checked);
    label.prepend(input);
    box.append(label);
  }
  box.append(element('hr'));
  const line = element('div', 'version');
  line.append(element('span', '', 'Hachile OS 1.0  /  GPDdev'), button('桌面指南', () => openItem(files.resolve('readme.txt')), 'new-note'));
  box.append(line);
  win.pane.append(box);
}

function hidePopup() {
  popup.hidden = true;
  popup.replaceChildren();
  $('#start').setAttribute('aria-expanded', 'false');
}
function menu(kind, fill) {
  const toggle = !popup.hidden && popup.className === kind;
  hidePopup();
  if (toggle) return;
  popup.style.cssText = '';
  popup.className = kind;
  fill(popup);
  popup.hidden = false;
}

function startMenu(box) {
  $('#start').setAttribute('aria-expanded', 'true');
  const heading = element('div', 'start-heading');
  heading.append(icon('planet'), element('strong', '', 'Hachile OS'));
  box.append(heading);
  const search = element('input');
  search.type = 'search';
  search.placeholder = '搜索应用和站点';
  search.setAttribute('aria-label', search.placeholder);
  box.append(search);
  const links = element('div', 'start-list');
  const ids = ['files', 'terminal', 'welcome', 'player', 'notes', 'settings', 'home', 'blog', 'gallery', 'trash'];
  const fill = () => {
    const value = search.value.trim().toLowerCase();
    const items = ids.filter(id => !value || (apps[id].title + ' ' + id).toLowerCase().includes(value));
    links.replaceChildren(...items.map(id => appButton(id, 'menu-item')));
    if (value) {
      for (const item of files.search(value)) {
        if (items.includes(item.id)) continue;
        links.append(button(item.title, () => { hidePopup(); openItem(item); }, 'menu-item', item.icon));
      }
    }
    if (!links.childElementCount) links.append(element('p', 'empty', '没有找到匹配项'));
  };
  search.oninput = fill;
  search.onkeydown = e => {
    if (e.key === 'Enter' && !e.isComposing) $('button', links)?.click();
  };
  fill();
  const bottom = element('div', 'start-bottom');
  bottom.append(button('桌面指南', () => launch('readme.txt')), button('重新启动', () => {
    hidePopup();
    closeAll();
    $('#pet').hidden = true;
    boot();
  }));
  box.append(links, bottom);
  requestAnimationFrame(() => { if (matchMedia('(min-width: 701px)').matches) search.focus(); });
}

function calendar(box) {
  const today = new Date();
  let month = new Date(today.getFullYear(), today.getMonth(), 1);
  function draw() {
    const title = element('div', 'month');
    const move = n => { month.setMonth(month.getMonth() + n); draw(); };
    title.append(tool('left', '上月', () => move(-1)), element('b', '', month.getFullYear() + ' 年 ' + (month.getMonth() + 1) + ' 月'), tool('right', '下月', () => move(1)));
    const days = element('div', 'days');
    for (const name of '一二三四五六日') days.append(element('b', '', name));
    const start = (month.getDay() + 6) % 7;
    const last = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    for (let d = 1; d <= last; d++) {
      const date = new Date(month.getFullYear(), month.getMonth(), d);
      const cell = element('span', date.toDateString() === today.toDateString() ? 'today' : '', d);
      if (d === 1) cell.style.gridColumnStart = start + 1;
      days.append(cell);
    }
    box.replaceChildren(title, days);
  }
  draw();
}

function updateClock() {
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  $('#clock time').textContent = pad(now.getHours()) + ':' + pad(now.getMinutes());
  $('#clock span').textContent = [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('/');
}
function network() {
  $('#network').replaceChildren(symbol(navigator.onLine ? 'wifi' : 'offline'));
  $('#network').title = navigator.onLine ? '网络已连接' : '离线';
}
function fullscreenLabel() {
  const active = Boolean(document.fullscreenElement);
  $('#expand').replaceChildren(symbol(active ? 'shrink' : 'expand'));
  $('#expand').title = active ? '退出全屏' : '全屏';
  $('#expand').setAttribute('aria-label', $('#expand').title);
}

for (const id of ['files', 'terminal', 'home', 'blog', 'gallery', 'notes', 'trash']) {
  const shortcut = appButton(id, 'shortcut');
  shortcut.dataset.app = id;
  $('#shortcuts').append(shortcut);
}
$('#start').onclick = () => menu('start-menu', startMenu);
$('#clock').onclick = () => menu('calendar', calendar);
$('#sound').onclick = () => menu('sound-menu', volumeControls);
$('#network').onclick = () => menu('network-menu', box => {
  box.append(element('strong', '', navigator.onLine ? '网络已连接' : '当前离线'),
    button('查看站群状态', () => launch('status'), 'action', 'globe'));
});
if (document.fullscreenEnabled) {
  $('#expand').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { notify('当前浏览器无法切换全屏。'); }
  };
  document.addEventListener('fullscreenchange', fullscreenLabel);
  fullscreenLabel();
} else $('#expand').hidden = true;
$('#peek').onclick = showDesktop;
updateClock();
setInterval(updateClock, 10000);
network();
window.addEventListener('online', network);
window.addEventListener('offline', network);

function dismissOutside(event) {
  // Calendar navigation and the mute button replace their own DOM on click.
  if (popup.hidden || event.composedPath().includes(popup)) return;
  if (!event.target.closest('#tray button,#start')) hidePopup();
}
document.addEventListener('pointerdown', dismissOutside);
document.addEventListener('click', dismissOutside);
desktop.addEventListener('contextmenu', event => {
  if (event.target.closest('.window,button')) return;
  event.preventDefault();
  hidePopup();
  menu('context', box => {
    for (const id of ['files', 'terminal', 'player', 'desktop', 'settings']) box.append(appButton(id, 'menu-item'));
  });
  popup.style.bottom = 'auto';
  popup.style.left = clamp(event.clientX, 5, innerWidth - popup.offsetWidth - 6) + 'px';
  popup.style.top = clamp(event.clientY, 5, desktop.clientHeight - popup.offsetHeight - 5) + 'px';
});

// Little visitors that can be discovered without leaving the desktop.
function togglePet() {
  const pet = $('#pet');
  pet.hidden = !pet.hidden;
  if (!pet.hidden) notify('小猫来串门了！双击它可以让它回家。');
}
$('#pet').onclick = () => notify('喵～');
$('#pet').ondblclick = togglePet;
function meteors() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    notify('✦ 愿你今夜好梦 ✦');
    return;
  }
  const sky = $('#effects');
  sky.replaceChildren();
  for (let i = 0; i < 32; i++) {
    const meteor = element('i');
    meteor.style.left = (Math.random() * 120) + '%';
    meteor.style.top = (Math.random() * 90 - 24) + '%';
    meteor.style.animationDelay = Math.random() * 3 + 's';
    meteor.onanimationend = () => meteor.remove();
    sky.append(meteor);
  }
}
const secret = ['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright','b','a'];
let progress = 0;
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') hidePopup();
  if (e.target.matches('textarea,input') || e.isComposing) return;
  if (e.ctrlKey && e.key === '`') { e.preventDefault(); launch('terminal'); }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  progress = e.key.toLowerCase() === secret[progress] ? progress + 1 : 0;
  if (progress === secret.length) {
    progress = 0;
    meteors();
    togglePet();
  }
});

function boot() {
  if (loadSetting('greet', true)) launch('welcome');
  if (loadSetting('music', true)) {
    const player = launch('player');
    if (innerWidth < 985 || innerHeight < 540) player.minimize();
    if (loadSetting('greet', true)) launch('welcome');
  }
}
boot();
readDirectory().then(entries => {
  if (!files.addSites(entries)) return;
  fileWindow?.refresh();
  $('.start-menu input')?.dispatchEvent(new Event('input'));
}).catch(() => {
  // Network or directory unavailable. The built-in catalog remains usable.
});
