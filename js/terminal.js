import { $, element } from './ui.js';
import { createShell } from './shell.js';

export function terminal(win, files, launch, open) {
  const body = win.pane;
  body.innerHTML = `<div class="console" aria-live="polite"></div>
    <form class="prompt"><label></label><input aria-label="终端命令" autocomplete="off" autocapitalize="off" spellcheck="false"></form>`;
  const output = $('.console', body);
  const input = $('input', body);
  const shell = createShell(files, { launch, open, close: win.close, clear: () => output.replaceChildren() });
  let index = 0;
  let draft = '';
  const prompt = () => 'guest@hachile:' + shell.cwd + '$ ';
  function write(text, type) {
    if (text) output.append(element('div', type, text));
    body.scrollTop = body.scrollHeight;
  }
  write('Hachile OS   [Version 1.0]', 'terminal-logo');
  write('输入 help 查看命令，或用 ls -a 寻找隐藏文件。\n', 'muted');
  $('label', body).textContent = prompt();
  $('.prompt', body).onsubmit = event => {
    event.preventDefault();
    write(prompt() + input.value, 'command');
    const answer = shell.run(input.value);
    index = shell.history.length;
    draft = '';
    input.value = '';
    $('label', body).textContent = prompt();
    write(answer);
  };
  input.onkeydown = event => {
    if (event.isComposing) return;
    if (event.key === 'Tab') {
      event.preventDefault();
      const { line, matches } = shell.complete(input.value);
      input.value = line;
      if (matches.length) write(matches.join('  '), 'muted');
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      if (index === shell.history.length) draft = input.value;
      index += event.key === 'ArrowUp' ? -1 : 1;
      index = Math.max(0, Math.min(index, shell.history.length));
      input.value = shell.history[index] ?? draft;
      input.setSelectionRange(input.value.length, input.value.length);
    } else if (event.ctrlKey && event.key.toLowerCase() === 'l') {
      event.preventDefault();
      output.replaceChildren();
    }
  };
  win.onFocus = () => input.focus({ preventScroll: true });
  body.onclick = () => { if (!getSelection().toString()) win.onFocus(); };
}
