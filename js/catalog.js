export const groups = [
  { id: 'about', title: '认识我', icon: 'sky' },
  { id: 'work', title: '创作与项目', icon: 'folder' },
  { id: 'community', title: '社群与兴趣', icon: 'red' },
  { id: 'archive', title: '专题与档案', icon: 'mint' }
];

const records = [
  ["about", "portal", "Hachile Portal", "整个站群的门户。选择查看简历、个人主页，或进入更私人化的 Sky 世界。"],
  ["about", "home", "Home", "关于我、常用站点、运营的社群与联系方式，也可以在讨论区留言。"],
  ["about", "1", "Gunpowder Lab", "从研究、开发项目、写作和社群认识 Gunpowder，沿着作品找到各个个人站点。"],
  ["about", "2", "Gunpowder Central 像素车站", "沿着像素列车的线路认识我，听着《末班车》看上海的昼夜交替。"],
  ["about", "cv", "CV", "学历、研究经历、开发项目、竞赛与荣誉的正式履历展示。"],
  ["about", "research", "Research", "科研与项目成果展示，涵盖数字孪生、计算机视觉、具身智能与 AI for Science。"],
  ["work", "blog", "Blog", "文章、课程笔记与思考的归档地。"],
  ["work", "news", "HACH News", "AI 早报与 HACH 日报的每日归档，按栏目和日期阅读，支持文字条目与日报长图。"],
  ["work", "dev", "Dev", "开发项目展示：从工具、模拟器到地图与智能系统。"],
  ["work", "terminal", "Hachile Terminal", "用命令行查找站群里的文章、项目和图像，阅读正文或打开原站。"],
  ["work", "tap", "循济 TongjiTap", "编排 Android 点击步骤、调节歌速、按屏幕状态切换 Wi-Fi。查看应用界面与使用指南，下载正式版 APK。"],
  ["work", "gallery", "Gallery", "图像、创作与收藏构成的小型视觉档案。"],
  ["work", "tools", "Tools", "常用在线工具与推荐资源的快捷入口。"],
  ["work", "mail", "Hachmail", "申请自己的 @hachile.org 邮箱地址，通过常用邮箱接收开通通知。"],
  ["work", "status", "Hachile Status", "查看各站点的可访问性、最近检查时间和故障记录，浏览 Hachile 站群。"],
  ["work", "os", "Hachile OS", "回到这台电脑的欢迎窗口。"],
  ["work", "site", "The Hachile Project", "查看站点目录、Hachile 的宗旨与更新日志。"],
  ["community", "groups", "Groups", "校园与兴趣社群档案，以及重点社群的独立展览。"],
  ["community", "tjai", "TJAI", "同济 AI 大模型交流群官网，按日常交流、学术讨论、校内交流和商业推广查找 QQ 群号。"],
  ["community", "team", "同济组队广场", "按项目类型、技能和校区找队友，发布招募，处理入队申请。"],
  ["community", "bot", "Bot Lab", "小五、Ponylonia 与 Hachile 等 QQ 机器人的展示空间。"],
  ["community", "sky", "Sky", "以小马国地图展开的个人主题站，认识 Pegasus Bluie 的世界。"],
  ["community", "cloud", "云中城", "蓝色小天马天蓝晨风的个人主页。在云中城探索场景，翻阅小马画册，找到常去的站点。"],
  ["community", "pony", "Pony", "天蓝晨风 Skyblue Mornbreeze 的小马个人主页，介绍自己、创作和喜欢的音乐。"],
  ["community", "bronymap", "Brony Map", "以隐私保护为前提，探索同城小马迷分布的地图项目。"],
  ["community", "furpony", "Furpony Institute", "研究 Furry 与 Brony 文化异同及关系的三语博客，欢迎文化观察、文章投稿与讨论。"],
  ["archive", "tj", "同济账号证明", "通过同济统一身份认证生成匿名证明码，或验证收到的证明码；认证待学校批准后开放。"],
  ["archive", "events", "Tongji Events", "按学院查找同济校园活动、竞赛赛程和奖学金评审依据，可收藏或订阅日程。"],
  ["archive", "tjwild", "同济野史", "从校友回忆、报刊与中外档案中查访同济大学的校园轶事，逐条标注出处和置信度。"],
  ["archive", "ghc", "GHC", "围绕同济大学国豪书院的故事、资料与专题记录。"],
  ["archive", "ponylonia", "Ponylonia", "从机器马 Bot 出发，探索学业、生活和网络社交的个人穿越系统。"],
  ["archive", "old", "Old Hachile", "旧版个人站点与早期内容的存档入口。"]
];

const covers = {
  home: 'pc', '2': 'photo', blog: 'book', gallery: 'photo', terminal: 'terminal', os: 'planet',
  old: 'pc', tools: 'gear', cv: 'notes', news: 'book', sky: 'star', cloud: 'photo',
  site: 'folder', tjwild: 'book', research: 'notes', dev: 'terminal', pony: 'star'
};

export const sites = records.map(([group, id, title, description]) => {
  const host = id === 'portal' ? 'hachile.org' : id + '.hachile.org';
  return { group, id, title, description, host, url: 'https://' + host + '/', icon: covers[id] || 'globe' };
});

// Supplement the bundled list in the background. Only read text and first-party
// root URLs from the directory. Its HTML is never attached to the desktop.
export async function readDirectory() {
  const response = await fetch('https://site.hachile.org/', { credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!response.ok) return [];
  const page = new DOMParser().parseFromString(await response.text(), 'text/html');
  const entries = [];
  for (const { id: group } of groups) {
    for (const link of page.querySelectorAll('#branch-' + group + ' .site-link')) {
      const url = link.getAttribute('href');
      const title = link.querySelector('.site-name')?.firstChild?.textContent.trim();
      const description = link.querySelector('.site-description')?.textContent.trim();
      const match = /^https:\/\/([a-z0-9-]+)\.hachile\.org\/$/.exec(url);
      if (match && title && description) {
        entries.push({ id: match[1], host: match[1] + '.hachile.org', url, group, title, description, icon: 'globe' });
      }
    }
  }
  return entries;
}

export function searchSites(query, directory = sites) {
  const words = query.toLowerCase().trim().split(/\s+/);
  return directory.filter(site => {
    const text = [site.host, site.title, site.description, site.id].join(' ').toLowerCase();
    return words.every(word => text.includes(word));
  });
}

export const texts = {
  'about.txt': '你好，我是 Gunpowder！\n\n我在同济大学学习机器人，正在探索具身智能与世界模型。我喜欢把网站、项目和社群串在一起，让不同地方的朋友能够相遇。\n\n这里是我的网上桌面。你可以逛逛我的博客、去 Gallery 看照片，或从 Groups 找到感兴趣的社群。\n\nGitHub    github.com/GPDdev\n主页      home.hachile.org',
  'readme.txt': 'Hachile OS  /  桌面指南\n\n单击图标就能打开应用。拖动标题栏可以移动窗口，双击标题栏可以最大化。点击任务栏上的窗口按钮可切换或最小化。\n\n站点按四组分在 /sites 目录里，也能直接搜索。使用终端时，输入 help 查看命令，按 Tab 补全路径。\n\nPS. 有些文件只会在 ls -a 时出现。',
  '.wish': '在终端中输入 meteor，等流星划过时许个愿吧。'
};
