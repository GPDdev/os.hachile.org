import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createFiles, parent } from '../js/files.js';
import { createShell } from '../js/shell.js';

function desktop() {
  let state;
  const save = next => { state = structuredClone(next); };
  const files = createFiles(null, save);
  const events = [];
  const shell = createShell(files, {
    open: item => events.push(item.path),
    launch: app => events.push(app),
    close: () => events.push('closed'),
    clear: () => events.push('cleared')
  });
  return { files, shell, events, reload: () => createFiles(state, save) };
}

test('Each public site has one folder, a working icon and an HTTPS address', () => {
  const { files } = desktop();
  const hosts = new Set();
  assert.equal(files.branches.length, 4);
  for (const site of files.links) {
    assert.ok(files.branches.some(folder => folder.path === parent(site.path)));
    assert.ok(existsSync(new URL('../assets/icons/' + site.icon + '.png', import.meta.url)));
    assert.match(site.url, /^https:\/\/(?:[a-z0-9-]+\.)?hachile\.org\/$/);
    assert.equal(files.resolve(site.host), site);
    assert.equal(files.resolve(site.id), site);
    assert.equal(files.resolve(site.url), site);
    assert.ok(!hosts.has(site.host));
    hosts.add(site.host);
  }
  const domain = readFileSync(new URL('../CNAME', import.meta.url), 'utf8').trim();
  assert.equal(domain, 'os.hachile.org');
  assert.ok(hosts.has(domain));
});

test('Shell and file manager share paths, aliases and searches', () => {
  const { shell, files, events } = desktop();
  assert.equal(shell.run('pwd'), '/sites');
  shell.run('cd work');
  assert.equal(shell.run('pwd'), '/sites/work');
  assert.match(shell.run('ls'), /blog/);
  assert.equal(shell.run('cat ../about/home'), shell.run('cat home.hachile.org'));
  assert.match(shell.run('cat "Hachile Terminal"'), /terminal.hachile.org/);
  assert.deepEqual(files.search('BLOG 文章').map(site => site.id), ['blog']);
  assert.match(shell.run('search 具身智能'), /research/);
  assert.match(shell.run('tree /sites'), /archive\//);
  shell.run('open blog');
  shell.run('open ~/about');
  shell.run('open settings');
  assert.deepEqual(events, ['/sites/work/blog', '/sites/about', 'settings']);
  shell.run('cd /../../..');
  assert.equal(shell.cwd, '/');
  shell.run('cd');
  assert.equal(shell.cwd, '/sites');
});

test('New directory entries reach both the shell and the explorer without duplicates', () => {
  const { files, shell } = desktop();
  const entry = { id: 'example', title: 'Example', group: 'work', host: 'example.hachile.org', url: 'https://example.hachile.org/' };
  assert.ok(files.addSites([entry]));
  assert.equal(files.addSites([entry]), false);
  assert.equal(files.search('example').length, 1);
  assert.match(shell.run('cat ~/work/example'), /example.hachile.org/);
  assert.equal(desktop().files.resolve('example'), undefined);
});

test('Visitors can add and remove favorites across sessions', () => {
  const { files, reload } = desktop();
  files.toggleFavorite('sky');
  const next = reload();
  assert.equal(next.list('/favorites')[0].id, 'sky');
  assert.equal(next.resolve('/favorites/sky').id, 'sky');
  next.toggleFavorite('sky');
  assert.deepEqual(reload().list('/favorites'), []);
});

test('Notes and the recycle bin survive a reload without reusing filenames', () => {
  const { files, reload, shell } = desktop();
  const first = files.newNote();
  const text = 'Hello, 世界\n<b>text</b>';
  files.write(first, text);
  files.setDeleted(first, true);
  assert.equal(files.resolve(first.path), undefined);
  assert.notEqual(files.newNote().name, first.name);
  assert.equal(shell.run('cat /trash/' + first.name), text);
  const next = reload();
  next.setDeleted(next.resolve('/trash/' + first.name), false);
  assert.equal(reload().resolve(first.path).note.text, text);
});

test('Completion, history and secret commands work without running arbitrary input', () => {
  const { shell, events } = desktop();
  assert.equal(shell.complete('open bl').line, 'open blog');
  assert.equal(shell.complete('cd wo').line, 'cd work/');
  assert.equal(shell.complete('pw').line, 'pwd ');
  assert.doesNotMatch(shell.run('ls'), /\.wish/);
  assert.match(shell.run('ls -a'), /\.wish/);
  assert.match(shell.run('cat .wish'), /meteor/);
  assert.match(shell.run('open https://other.example/'), /找不到/);
  assert.equal(shell.run('echo <test>'), '<test>');
  assert.match(shell.run('history'), /echo <test>/);
  for (const command of ['meow', 'meteor', 'clear', 'exit']) shell.run(command);
  assert.deepEqual(events, ['cat', 'meteor', 'cleared', 'closed']);
});
