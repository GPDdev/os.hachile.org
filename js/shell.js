const help = [
  'ls [-a] [目录]       列出目录，-a 显示隐藏文件',
  'cd <目录>           进入目录，cd .. 返回上级',
  'pwd / tree          显示路径或目录树',
  'cat <文件或站点>    阅读内容或简介',
  'open <名称或路径>   打开站点、文件或应用',
  'sites / search 词   列出全部站点或检索站点',
  'whoami / date       显示访客名或系统时间',
  'history / clear     查看历史或清屏',
  'echo / exit         回显文本或关闭窗口',
  'Tab 补全，↑ ↓ 翻看历史，Ctrl + L 清屏。',
  '试试 open blog、cd work 或 cat about.txt'
].join('\n');
const commands = ['help', 'ls', 'cd', 'pwd', 'tree', 'cat', 'open', 'sites', 'search', 'whoami', 'date', 'history', 'clear', 'echo', 'exit'];
const apps = ['welcome', 'files', 'player', 'settings', 'notes', 'desktop'];
const label = item => item.name + (item.type === 'dir' ? '/' : '');
const describe = site => site.id.padEnd(12) + site.title + '  ' + site.host;

export function createShell(files, actions) {
  let cwd = '/sites';
  const history = [];
  function tree(dir, prefix = '') {
    const entries = files.list(dir.path).filter(item => !item.name.startsWith('.'));
    return entries.flatMap((item, i) => {
      const last = i === entries.length - 1;
      const row = prefix + (last ? '└─ ' : '├─ ') + label(item);
      return item.type === 'dir' ? [row, ...tree(item, prefix + (last ? '   ' : '│  '))] : [row];
    });
  }
  function complete(line) {
    const split = line.lastIndexOf(' ') + 1;
    const head = line.slice(0, split);
    const input = line.slice(split);
    let names = commands;
    if (split) {
      const prefix = input.slice(0, input.lastIndexOf('/') + 1);
      const dir = files.resolve(prefix || '.', cwd);
      names = dir?.type === 'dir' ? files.list(dir.path).map(f => prefix + label(f)) : [];
      if (!prefix && head === 'open ') names.push(...files.links.map(s => s.id), ...apps);
    }
    const matches = [...new Set(names.filter(name => name.startsWith(input)))];
    if (matches.length !== 1) return { line, matches };
    return { line: head + matches[0] + (split ? '' : ' '), matches: [] };
  }

  function run(input) {
    const line = input.trim();
    if (!line) return '';
    history.push(line);
    const [command, ...args] = line.split(/\s+/);
    const words = args.join(' ').replace(/^(['"])(.*)\1$/, '$2');
    const target = name => files.resolve(name, cwd);
    const missing = name => '找不到文件或目录：' + name;
    switch (command) {
      case 'help': return help;
      case 'whoami': return 'guest@hachile';
      case 'date': return new Date().toLocaleString('zh-CN', { hour12: false });
      case 'echo': return words;
      case 'pwd': return cwd;
      case 'history': return history.map((cmd, n) => String(n + 1).padStart(3) + '  ' + cmd).join('\n');
      case 'clear': actions.clear(); return '';
      case 'exit': actions.close(); return '';
      case 'sites': return files.links.map(describe).join('\n');
      case 'search':
      case 'find':
        if (!words) return '用法：search 关键词';
        return files.search(words).map(describe).join('\n') || '没有找到相符的站点。';
      case 'ls': {
        const hidden = args.some(arg => /^-[al]*a[al]*$/.test(arg));
        const name = args.filter(arg => !arg.startsWith('-')).join(' ') || '.';
        const dir = target(name);
        if (!dir) return missing(name);
        if (dir.type !== 'dir') return label(dir);
        return files.list(dir.path).filter(f => hidden || !f.name.startsWith('.')).map(label).join('   ') || '（空目录）';
      }
      case 'cd': {
        const dir = target(words || '/sites');
        if (!dir) return missing(words);
        if (dir.type !== 'dir') return '该项可用 open ' + words + ' 打开。';
        cwd = dir.path;
        return '';
      }
      case 'tree': {
        const dir = target(words || '.');
        if (!dir) return missing(words);
        return [dir.path, ...tree(dir)].join('\n');
      }
      case 'cat': {
        if (!words) return '用法：cat 文件名';
        const item = target(words);
        if (!item) return missing(words);
        if (item.type === 'dir') return '这是一个目录。';
        if (item.type === 'site') return [item.title, item.description, item.url].join('\n');
        return item.note?.text ?? item.text;
      }
      case 'open': {
        if (apps.includes(words)) { actions.launch(words); return ''; }
        const item = target(words || '.');
        if (!item) return missing(words);
        actions.open(item);
        return '';
      }
      case 'meow': actions.launch('cat'); return ' /\\_/\\\n( o.o )   喵！\n > ^ <';
      case 'meteor': actions.launch('meteor'); return '抬头看，流星来了。';
      case 'sudo': return '访客权限已足够探索这片星空。';
      case 'neofetch': return 'Hachile OS 1.0\nUser    guest\nHost    os.hachile.org\nSites   ' + files.links.length + '\nShell   hsh';
      default: return '未找到命令：' + command + '。输入 help 查看可用命令。';
    }
  }
  return { run, complete, history, get cwd() { return cwd; } };
}
