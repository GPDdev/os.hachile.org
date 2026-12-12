# Hachile OS

在 `os.hachile.org`，Gunpowder 的个人站点被整理成一台像素风桌面。文件管理器和模拟终端共用同一份目录，访客可以点开文件夹，也可以用命令找博客、项目和社群。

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
