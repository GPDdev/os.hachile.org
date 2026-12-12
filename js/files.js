import { groups, sites, texts, searchSites } from './catalog.js';

function directory(path, title, icon) {
  return { type: 'dir', path, title, icon, name: path.split('/').pop() };
}
const root = directory('/', '我的电脑', 'pc');
const folders = [
  directory('/sites', '站点目录', 'folder'),
  directory('/documents', '我的文档', 'sky'),
  directory('/favorites', '收藏夹', 'star'),
  directory('/trash', '回收站', 'trash')
];
const branches = groups.map(g => directory('/sites/' + g.id, g.title, g.icon));
const asLink = s => ({ ...s, type: 'site', name: s.id, path: '/sites/' + s.group + '/' + s.id });
const docs = Object.entries(texts).map(([name, text]) => ({
  type: 'text', name, title: name, text, icon: 'notes',
  path: name.startsWith('.') ? '/sites/' + name : '/documents/' + name
}));
const fixed = [root, ...folders, ...branches, ...docs];

export function parent(path) {
  return path.substring(0, path.lastIndexOf('/')) || '/';
}

export function createFiles(initial, save) {
  const links = sites.map(asLink);
  const favorites = new Set(initial?.favorites || []);
  const notes = initial?.notes ?? [
    { name: '不要打开.txt', text: '喵？我被藏在这里了！\n\n在终端里输入 meow，把我带回桌面吧。再输入一次，我就回家。', deleted: true }
  ];
  const commit = () => save({ favorites: [...favorites], notes });
  function fileFor(note) {
    const path = (note.deleted ? '/trash/' : '/documents/') + note.name;
    return { type: 'note', path, name: note.name, title: note.name, icon: 'notes', note };
  }
  const all = () => [...fixed, ...links, ...notes.map(fileFor)];
  function resolve(value, cwd = '/') {
    const query = value.trim().replace(/^~(?=\/|$)/, '/sites');
    const parts = query.startsWith('/') ? [] : cwd.split('/').filter(Boolean);
    for (const piece of query.split('/')) {
      if (piece === '..') parts.pop();
      else if (piece && piece !== '.') parts.push(piece);
    }
    const path = '/' + parts.join('/');
    const found = all().find(item => item.path === path);
    if (found) return found;
    const key = query.toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '');
    if (parent(path) === '/favorites') {
      const name = parts.at(-1);
      return links.find(link => link.name === name && favorites.has(name));
    }
    return links.find(link => [link.id, link.host, link.title.toLowerCase()].includes(key))
      || folders.concat(branches, docs).find(item => item.name === key || item.title === query);
  }
  function list(path) {
    if (path === '/favorites') return links.filter(link => favorites.has(link.id));
    return all().filter(item => item !== root && parent(item.path) === path);
  }
  return {
    folders, branches, links, favorites, resolve, list,
    addSites(entries) {
      const size = links.length;
      for (const entry of entries) {
        if (!links.some(link => link.id === entry.id)) links.push(asLink(entry));
      }
      return links.length !== size;
    },
    search(query) {
      return searchSites(query, links);
    },
    toggleFavorite(id) {
      if (favorites.has(id)) favorites.delete(id);
      else favorites.add(id);
      commit();
    },
    newNote() {
      let i = 1;
      while (notes.some(note => note.name === '便笺-' + i + '.txt')) i++;
      const note = { name: '便笺-' + i + '.txt', text: '', deleted: false };
      notes.push(note);
      commit();
      return fileFor(note);
    },
    setDeleted(file, deleted) {
      file.note.deleted = deleted;
      commit();
      return fileFor(file.note);
    },
    write(file, text) {
      file.note.text = text;
      commit();
    }
  };
}
