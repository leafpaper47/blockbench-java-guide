# 方块手帖 · Block Notes

写给 Minecraft Java 版创作者的 Blockbench 中文实操手册：从第一块方块的箱型 UV，到物品的手持视角、资源包接入、长读小技巧与值得折腾的插件。

**在线阅读：[leafpaper47.github.io/blockbench-java-guide](https://leafpaper47.github.io/blockbench-java-guide/)**

本站是一个零运行时依赖的静态文档站。九篇原创手帖以 [Markdown](content/) 编写，构建时渲染成 HTML、离线搜索索引与样式脚本，直接由 GitHub Pages 托管。

## 内容地图

| 路线 | 手帖 | 你会遇到什么 |
| --- | --- | --- |
| 入门 | [01 选型与准备](content/start.md) | 模型格式怎么选、`.bbmodel` 与 `.json` 的区别、资源包目录与安装 |
| 入门 | [02 方块建模](content/block.md) | 用积木搭出萤光苔藓灯、箱型 UV、贴图绘制、z-fighting 与导出 |
| 入门 | [03 物品建模](content/item.md) | 2D 图标与 3D 短刃两条路线、物品定义文件、1.21.4 的变化 |
| 入门 | [04 UV 与贴图](content/texture.md) | 箱型 UV、逐面 UV、像素画、色相偏移、贴图出血、染色与帧动画 |
| 进阶 | [05 显示调整与手持视角](content/display.md) | 八种展示上下文、位移旋转缩放、父级模型继承、逐舞台调校 |
| 进阶 | [06 资源包打包](content/package.md) | 完成 `jade-pack`、模型引用、物品定义覆盖、进游戏验收 |
| 进阶 | [07 高手效率技巧](content/tips.md) | 八类主题、动作与选择、绘画快捷键、显示调整、蓝图、参考图、备份与交付前巡检；官方说明与社区经验分开标注 |
| 拓展 | [08 插件与有趣功能](content/plugins.md) | 从画笔、打包到动画驱动，五层玩法与 39 个精选插件 |
| 拓展 | [09 常见问题](content/faq.md) | 按症状排查紫黑格、UV 线、显示调整异常、版本与插件问题 |

## 阅读体验

- **原创视觉**：手写的等距体素萤光苔藓灯 SVG，首页可切换纹理 / 实体 / 线框三种观察方式；无外部图片、字体或追踪脚本依赖。
- **离线搜索**：`Ctrl` / `Cmd` + `K` 打开全站检索，覆盖九篇文档的 126 个正文分节；支持关键词高亮、无结果推荐与键盘操作。
- **专注长读**：九篇手帖约 94 分钟，页面右侧目录随滚动高亮，并在自身栏内滚到当前章节；还有阅读进度、上一章 / 下一章、深浅色主题。移动端提供章节抽屉，宽表格与长代码行在各自容器内横滑。
- **中文界面用词**：按 Blockbench 5.2.4 官方简体语言包统一为「显示调整」「箱型 UV」「逐面 UV」「绘画模式」「编辑模式」「膨胀」等；插件名、作者、文件名、代码字段与快捷键字母保留原名。
- **示例可带走**：关键代码块带语言高亮与一键复制，JSON 示例是可直接改命名空间使用的最小片段。

## 本地运行

环境：Node.js（开发与验收使用 v24.16.0）及 npm。

```bash
npm ci
npm run build
npm run check
```

预览构建产物：

```bash
python -m http.server 8000 --directory docs
# 打开 http://127.0.0.1:8000/
```

如果 npm 默认镜像不可用，可加 `--registry=https://registry.npmjs.org`。

### 脚本与验收

| 命令 | 作用 |
| --- | --- |
| `npm run build` | 清空并重建 `docs/`：首页、九篇文档、离线索引、资源、sitemap 与 robots |
| `npm run check` | 静态完整性检查：重复 id、站内链接与锚点、搜索索引、标题与代码高亮、必需页面内容；另含界面术语回归，防止旧英文界面词、英文提示角标回潮 |
| `npm run verify` | 用真实 Chromium 做 111 项桌面 / 手机验收：术语与提示框、三种显示方式切换、主题、搜索、复制、目录高亮与长目录自动滚动、阅读进度、抽屉、表格内横滑、横向溢出与运行时错误，并写入 `.artifacts/` 截图 |

`verify` 使用本机 Playwright Chromium。默认寻找 `C:/Users/VOS-User/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe`；其他环境可把 `CHROMIUM_PATH` 指向自己的 Chrome / Chromium 可执行文件。验收前请先构建；它是维护者回归工具，不是阅读本站的前提。

## 工程结构

```text
content/          九篇手稿（唯一正文来源）
src/              styles.css 与 app.js 源文件
site.config.mjs   站名、SEO、章节元数据与参考来源
scripts/
  art.mjs         原创等距体素 SVG
  markdown.mjs    Markdown → 高亮 / callout / TOC 的渲染层
  ui.mjs          页眉、侧栏、页脚与搜索对话框
  build.mjs       静态站生成器
  check.mjs       静态检查
  verify.mjs      浏览器验收
docs/             已构建的发布目录（GitHub Pages 直接读取）
research/         插件索引、精选依据、5.2.4 界面语言词表快照与可复跑的小脚本
```

改稿后重新 `npm run build && npm run check`，把 `content/`、`src/` 或 `site.config.mjs` 的改动连同重建后的 `docs/` 一起提交。不要手改 `docs/` 里的生成文件。

## 发布到 GitHub Pages

仓库的 Pages 使用 `main` 分支的 `/docs` 目录作为发布源，`docs/.nojekyll` 避免下划线路径被 Jekyll 处理。无需额外构建工作流。若 fork 本项目：把 `site.config.mjs` 中的 `url` 改成你的站点地址、`repo` 改成你的 GitHub 仓库，并在仓库 Settings → Pages 中选择 Branch `main` / Folder `/docs`；也要检查 `scripts/ui.mjs` 与页面元数据中引用的仓库地址。

## 内容口径与署名

- 官方资料核对日：**2026-12-26**；工具版本参照 **Blockbench 5.2.4**，资源包例使用 **Minecraft Java 1.21.4（pack format 46）**。游戏与 Blockbench 都在更新，请把具体版本行为以你实际使用的软件为准。
- 界面名称以 Blockbench **5.2.4 官方简体语言包**为准。`research/lang-zh-5.2.4.json` 与 `research/lang-en-5.2.4.json` 是自定义渲染、构图、显示调整等术语时对照的中英词表快照（分别 2778 / 2774 个键），不是本站运行时依赖。中文文案之外的插件名、专有格式名、JSON 键、文件名、快捷键字母不硬译；不同版本的官方译名可能微调，以所用语言包为准。
- [高手效率技巧](content/tips.md) 把官方可核对的操作与社区长期经验分开写：官方来源包括 Blockbench 总览与技巧、v5.1/v5.2 发行说明、v5.2.4 源码与默认键位、官方蓝图功能说明；社区来源包括 Reddit、Planet Minecraft 与 Blockbench Workshop 的公开帖子，共九条，页底逐条给出中文概述和原帖链接。社区条目是经验而非官方保证；其中未能取得全文的帖子只按公开搜索摘要收录并已在文内注明证据限度，没有把摘要当作实测结论。
- 插件索引的快照共 155 条，正文按可上手程度和有趣程度精选 39 个，保留作者、索引版本、最低 Blockbench 版本与注意事项。索引数据来自 [JannisX11/blockbench-plugins](https://github.com/JannisX11/blockbench-plugins)，研究快照与复跑脚本见 [research/](research/)。
- 每篇末尾有「本页依据」与官方延伸链接；案例、配色、积木造型与 [art.mjs](scripts/art.mjs) 中的插画为本手册原创示例，第一方文档与插件作者保留各自内容权利。
- 这是爱好者编写的非官方文档，与 Mojang Studios、Microsoft 或 Blockbench 官方无隶属关系；Minecraft 是 Mojang Studios 的商标，Blockbench 与各插件归各自作者所有。

认为哪里讲错了、示例可更好？欢迎到 [Issues](https://github.com/leafpaper47/blockbench-java-guide/issues) 指出；若能附上游戏版本和现象，就更容易一起把问题修准。
