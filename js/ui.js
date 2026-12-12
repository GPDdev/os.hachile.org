// Pixel controls share a 16 by 16 grid. All user text is inserted with textContent.
const symbols = {
  min: 'M3 11h10v2H3z',
  max: 'M2 2h12v12H2z M4 5v7h8V5z',
  restore: 'M5 1h10v10h-3v-2h1V4H7v1H5z M1 5h10v10H1z M3 8v5h6V8z',
  close: 'M2 2h3v2h2v2h2V4h2V2h3v3h-2v2h-2v2h2v2h2v3h-3v-2H9v-2H7v2H5v2H2v-3h2V9h2V7H4V5H2z',
  play: 'M4 2h2v1h2v1h2v1h2v1h2v4h-2v1h-2v1H8v1H6v1H4z',
  pause: 'M3 2h4v12H3z M9 2h4v12H9z',
  prev: 'M2 3h2v10H2z M14 3v10h-2v-1h-2v-1H8v-1H6V9H4V7h2V6h2V5h2V4h2V3z',
  next: 'M12 3h2v10h-2z M2 3v10h2v-1h2v-1h2v-1h2V9h2V7h-2V6H8V5H6V4H4V3z',
  volume: 'M1 6h3V5h1V4h1V3h1V2h2v12H7v-1H6v-1H5v-1H4v-1H1z M10 6h1v1h1v2h-1v1h-1z M12 3h1v1h1v2h1v4h-1v2h-1v1h-1v-2h1V5h-1z',
  muted: 'M1 6h3V5h1V4h1V3h1V2h2v12H7v-1H6v-1H5v-1H4v-1H1z M10 6h1v1h1v1h1V7h1V6h1v2h-1v1h1v2h-1v-1h-1V9h-1v1h-1v1h-1V9h1V8h-1z',
  wifi: 'M0 5h2V4h2V3h8v1h2v1h2v2h-2V6h-2V5H4v1H2v1H0z M3 8h2V7h6v1h2v2h-2V9H5v1H3z M6 11h4v2H9v1H7v-1H6z',
  offline: 'M1 3l1-1 13 11-1 1z M7 3h5v1h2v1h2v2h-2V6h-2V5H9z M0 5h2v2H0z M3 8h2V7h1v2H5v1H3z M6 11h4v2H9v1H7v-1H6z',
  expand: 'M2 2h5v2H4v3H2z M9 2h5v5h-2V4H9z M2 9h2v3h3v2H2z M12 9h2v5H9v-2h3z',
  shrink: 'M1 5h4V1h2v6H1z M9 1h2v4h4v2H9z M1 9h6v6H5v-4H1z M9 9h6v2h-4v4H9z',
  left: 'M10 2h2v2h-2v2H8v2H6v1h2v2h2v2h2v2h-2v-1H8v-2H6v-2H4V7h2V5h2V3h2z',
  right: 'M4 2h2v1h2v2h2v2h2v3h-2v2H8v2H6v1H4v-2h2v-2h2V9h2V8H8V6H6V4H4z',
  up: 'M7 2h2v2h2v2h2v2h2v2h-3V8h-2V6H9v8H7V6H6v2H4v2H1V8h2V6h2V4h2z',
  list: 'M1 2h3v3H1z M6 2h9v3H6z M1 7h3v3H1z M6 7h9v3H6z M1 12h3v3H1z M6 12h9v3H6z',
  grid: 'M1 1h6v6H1z M9 1h6v6H9z M1 9h6v6H1z M9 9h6v6H9z',
  external: 'M8 1h7v7h-2V5l-6 6-2-2 6-6H8z M1 3h5v2H3v8h8v-3h2v5H1z',
  refresh: 'M5 1h6v1h2v2h1V2h2v6h-6V6h2V4h-2V3H5v1H4v1H3v2H1V4h1V3h1V2h2z M0 8h6v2H4v2h2v1h5v-1h1v-1h1V9h2v3h-1v1h-1v1h-2v1H5v-1H3v-2H2v2H0z'
};

export const $ = (selector, scope = document) => scope.querySelector(selector);
export const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
export function element(tag, classes, text) {
  const el = document.createElement(tag);
  if (classes) el.className = classes;
  if (text !== undefined) el.textContent = text;
  return el;
}
export function icon(name) {
  const image = element('img', 'pixel');
  image.src = 'assets/icons/' + name + '.png';
  image.alt = '';
  image.draggable = false;
  return image;
}
export function symbol(name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', symbols[name]);
  path.setAttribute('fill', 'currentColor');
  path.setAttribute('fill-rule', 'evenodd');
  svg.append(path);
  return svg;
}
export function button(label, handler, classes = '', image) {
  const el = element('button', classes);
  el.type = 'button';
  if (image) el.append(icon(image));
  el.append(element('span', '', label));
  el.addEventListener('click', handler);
  return el;
}
export function tool(name, label, handler) {
  const el = button(label, handler, 'tool');
  el.replaceChildren(symbol(name));
  el.title = label;
  el.setAttribute('aria-label', label);
  return el;
}

export function loadSetting(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('hachile-os:' + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
export function saveSetting(key, value) {
  try {
    localStorage.setItem('hachile-os:' + key, JSON.stringify(value));
  } catch {
    notify('浏览器未能保存，当前更改仅在本次访问中有效。');
  }
}
let noticeTimer;
export function notify(text) {
  const el = $('#notice');
  clearTimeout(noticeTimer);
  el.textContent = text;
  el.hidden = false;
  noticeTimer = setTimeout(() => { el.hidden = true; }, 3000);
}
