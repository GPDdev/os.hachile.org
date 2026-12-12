import { $, button, clamp, symbol } from './ui.js';

const desk = $('#desktop');
const windows = new Map();
let level = 1;
let focused;
let peeked = [];
const compact = matchMedia('(max-width: 700px), (max-height: 480px)');

function focus(win) {
  if (focused && win !== focused) {
    focused.node.classList.remove('active');
    focused.task.removeAttribute('aria-current');
  }
  focused = win;
  if (!win) return;
  win.node.hidden = false;
  win.node.style.zIndex = ++level;
  win.node.classList.add('active');
  win.task.setAttribute('aria-current', 'true');
  win.task.classList.remove('minimized');
  win.onFocus?.();
}

function focusTop() {
  const visible = [...windows.values()].filter(item => !item.node.hidden);
  visible.sort((a, b) => b.node.style.zIndex - a.node.style.zIndex);
  focus(visible[0]);
}

export function showDesktop() {
  const visible = [...windows.values()].filter(item => !item.node.hidden);
  if (!visible.length) {
    for (const win of peeked) if (windows.has(win.id)) focus(windows.get(win.id));
    peeked = [];
    return;
  }
  peeked = visible.sort((a, b) => a.node.style.zIndex - b.node.style.zIndex);
  for (const win of visible) win.minimize();
}

function place(win) {
  const { node, spec, position } = win;
  const w = desk.clientWidth;
  const h = desk.clientHeight;
  const width = Math.min(w - 16, position?.width ?? spec.width);
  const height = Math.min(h - 16, position?.height ?? spec.height);
  const offset = win.offset;
  let x = (w - width) / 2 + offset;
  let y = (h - height) / 2 + offset;
  if (win.id === 'player') {
    x = w - width - clamp(w * .027, 16, 48);
    y = clamp(h * .048, 24, 60);
  } else if (win.id === 'welcome') {
    y = (h - height) * .46;
    x = (w - width) / 2;
    if (w >= 970 && x + width > w - 344) x = Math.max(125, w - 348 - width);
  }
  if (position) ({ x, y } = position);
  node.style.width = width + 'px';
  node.style.height = height + 'px';
  node.style.left = clamp(x, 6, w - width - 6) + 'px';
  node.style.top = clamp(y, 6, h - height - 6) + 'px';
}

function attachDrag(win, handle, resize = false) {
  const { node, spec } = win;
  handle.addEventListener('pointerdown', event => {
    if (compact.matches || event.button !== 0 || win.maximized || event.target.closest('button')) return;
    const origin = node.getBoundingClientRect();
    const w = desk.clientWidth;
    const h = desk.clientHeight;
    const x = event.clientX;
    const y = event.clientY;
    handle.setPointerCapture(event.pointerId);
    desk.classList.add('dragging');
    const move = e => {
      const dx = e.clientX - x;
      const dy = e.clientY - y;
      const rect = { x: origin.x, y: origin.y, width: origin.width, height: origin.height };
      if (resize) {
        rect.width = clamp(origin.width + dx, Math.min(spec.width, 380), w - origin.x - 6);
        rect.height = clamp(origin.height + dy, Math.min(spec.height, 255), h - origin.y - 6);
      } else {
        rect.x = origin.x + dx;
        rect.y = origin.y + dy;
      }
      win.position = rect;
      place(win);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('lostpointercapture', () => {
      desk.classList.remove('dragging');
      handle.removeEventListener('pointermove', move);
    }, { once: true });
  });
}

export function openWindow(id, spec, render) {
  const existing = windows.get(id);
  if (existing) {
    focus(existing);
    return existing;
  }
  const node = $('#window-ui').content.firstElementChild.cloneNode(true);
  node.dataset.window = id;
  node.classList.add(spec.kind ?? id);
  const bar = $('.title-bar', node);
  const pane = $('.pane', node);
  const max = $('[data-op=max]', bar);
  const task = button(spec.title, () => {
    if (win === focused) win.minimize();
    else focus(win);
  }, 'task', spec.icon);
  const win = {
    id, node, task, pane, spec, maximized: false,
    offset: id === 'welcome' || id === 'player' ? 0 : (windows.size % 4 - 1) * 19,
    setTitle(title) {
      node.setAttribute('aria-label', title);
      $('strong', bar).textContent = title;
      $('span', task).textContent = title;
      task.title = title;
    },
    minimize() {
      node.hidden = true;
      task.classList.add('minimized');
      if (focused === win) focusTop();
    },
    maximize() {
      if (spec.fixed || compact.matches) return;
      win.maximized = !win.maximized;
      node.classList.toggle('maximized', win.maximized);
      max.title = win.maximized ? '还原' : '最大化';
      max.setAttribute('aria-label', max.title);
      max.replaceChildren(symbol(win.maximized ? 'restore' : 'max'));
    },
    close() {
      win.onClose?.();
      windows.delete(id);
      node.remove();
      task.remove();
      if (focused === win) focusTop();
    }
  };
  win.setTitle(spec.title);
  $('img', bar).src = 'assets/icons/' + spec.icon + '.png';
  $('[data-op=min]', bar).append(symbol('min'));
  $('[data-op=close]', bar).append(symbol('close'));
  if (spec.fixed) max.remove();
  else max.append(symbol('max'));
  bar.addEventListener('click', event => {
    const op = event.target.closest('button')?.dataset.op;
    if (op === 'close') win.close();
    if (op === 'min') win.minimize();
    if (op === 'max') win.maximize();
  });
  bar.addEventListener('dblclick', event => {
    if (!event.target.closest('button')) win.maximize();
  });
  node.addEventListener('pointerdown', () => {
    if (focused !== win) focus(win);
  }, { capture: true });
  node.addEventListener('focusin', () => {
    if (focused !== win) focus(win);
  });
  attachDrag(win, bar);
  if (!spec.fixed && id !== 'welcome') {
    const grip = document.createElement('div');
    grip.className = 'grip';
    pane.after(grip);
    attachDrag(win, grip, true);
  }
  windows.set(id, win);
  $('#windows').append(node);
  $('#tasks').append(task);
  place(win);
  render(win);
  focus(win);
  task.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  return win;
}

export function closeAll() {
  for (const win of windows.values()) win.close();
  peeked = [];
}

window.addEventListener('resize', () => windows.forEach(place));
window.addEventListener('blur', () => {
  // Pointer events inside a cross-origin frame do not bubble into the desktop.
  setTimeout(() => {
    const frame = document.activeElement?.closest('iframe');
    if (!frame) return;
    const win = windows.get(frame.closest('.window')?.dataset.window);
    if (win && win !== focused && !win.node.hidden) focus(win);
  }, 0);
});
