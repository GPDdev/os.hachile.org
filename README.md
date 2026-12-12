# Hachile OS

<div align="center"><img alt="Tests: Node test suite" src="https://img.shields.io/badge/tests-node%20test-blue"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-green"><img alt="Version: 1.0.0" src="https://img.shields.io/badge/version-1.0.0-lightgrey"><img alt="Language: JavaScript" src="https://img.shields.io/badge/language-JavaScript-orange"></div>

在 `os.hachile.org`，Gunpowder 的个人站点被整理成一台像素风桌面。文件管理器和模拟终端共用同一份目录，访客可以点开文件夹，也可以用命令找博客、项目和社群。

**[进入 Hachile OS](https://os.hachile.org/)**　[桌面操作](#桌面操作)　[终端导览](#终端导览)　[本地运行](#本地运行)　[参与维护](#参与维护)　[许可](#许可)

![海边黄昏壁纸上的 Hachile OS 欢迎窗口、播放器和任务栏](docs/desktop.png)

## 桌面操作

| 想做的事 | 操作 |
| --- | --- |
| 找一个网站 | 单击「浏览站点」进入四组文件夹，或在开始菜单搜索。点击星标即可收藏。 |
| 同时看几个站点 | 单击站点图标打开独立窗口。拖动标题栏移动窗口，双击标题栏最大化或还原，拖动右下角调整大小。 |
| 切换应用 | 点击任务栏中的图标。手机上文件管理器、终端和网页占满工作区，底部任务栏始终可用。 |
| 记点东西 | 在文件管理器中新建便笺。便笺自动保存，移到回收站后仍可还原。 |
| 换个氛围 | 打开「开始」中的「桌面设置」更换壁纸，在音乐播放器中点播放。默认不会自动播放音乐。 |

便笺、收藏、音量和桌面偏好保存在当前浏览器的 `localStorage` 中。清除站点数据会移除这些内容。打开站点时，浏览器会直接访问对应域名。如果嵌入页面无法正常使用，可以点窗口右上方的「新标签页打开」。

## 终端导览

下面是网页内模拟终端的命令示例。它们浏览的是站点目录，不会访问访客电脑上的文件。

```text
help
tree
cat about.txt
open blog
```

| 命令 | 用途 |
| --- | --- |
| `ls -a` | 列出当前目录里的文件，包括隐藏项 |
| `cd work` | 进入工作目录，用 `cd ..` 返回上一级 |
| `sites` | 列出所有站点 |
| `search 关键词` | 按词查找站点 |

如果只想查找某个网站，也可以直接浏览 [Hachile 站点目录](https://site.hachile.org/)。

## 本地运行

这是一个静态网站。克隆仓库后，在项目根目录启动支持 JavaScript 模块的 HTTP 服务器即可预览，无需安装前端依赖。

```sh
git clone https://github.com/GPDdev/os.hachile.org.git
cd os.hachile.org
python -m http.server 8080 --bind 127.0.0.1
```

访问 [本地桌面](http://127.0.0.1:8080/)。生产环境由 GitHub Pages 从 `main` 分支根目录发布，`CNAME` 指向 `os.hachile.org`。

## 参与维护

站点名称、分类和简介集中在 [js/catalog.js](js/catalog.js)。启动时先显示内置目录，再从 [Site](https://site.hachile.org/) 补充新上线的子站。目录暂时无法访问时仍可使用内置清单。

文件管理器和终端通过 [js/files.js](js/files.js) 共用路径、便笺和收藏。窗口行为在 [js/windows.js](js/windows.js)，命令解析在 [js/shell.js](js/shell.js)。

修改后使用 Node.js 22 或更新版本运行 `node --test`，再用桌面和手机尺寸各打开一次网站。提交拉取请求时请说明复现或验证步骤，涉及界面的改动请附截图。

## 许可

本项目使用 [MIT 许可证](LICENSE)。链接到的独立网站及其内容遵循各自的许可条款。
