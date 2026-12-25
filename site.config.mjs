export const site = {
  name: "方块手帖",
  enName: "BLOCK NOTES",
  tagline: "Blockbench · Java 建模手册",
  description: "写给 Java 版创作者的 Blockbench 实操手册：从第一块立方体、UV 与显示调整，到资源包、效率技巧和 155 个官方索引插件里的精选。",
  url: "https://leafpaper47.github.io/blockbench-java-guide",
  repo: "https://github.com/leafpaper47/blockbench-java-guide",
  updated: "2026-12-26",
  version: "Blockbench 5.2.4",
  author: "小叶纸LP",
};

export const pages = [
  {
    slug: "start", chapter: "01", group: "入门", nav: "选型与准备", short: "选型与准备", accent: "#f0aa4e",
    summary: "先分清 Blockbench 的格式，再决定这一笔该画在什么地方。",
    sources: [
      { label: "Blockbench 官方文档 · 模型格式", url: "https://blockbench.net/wiki/blockbench/formats" },
      { label: "Blockbench 官方盘点 · 总览与技巧", url: "https://blockbench.net/wiki/guides/blockbench-overview-tips" },
    ],
  },
  {
    slug: "block", chapter: "02", group: "入门", nav: "方块：捏出第一块", short: "方块建模", accent: "#4f9a72",
    summary: "用纯立方体做一盏苔藓灯：从新建项目、改尺寸到箱型 UV 和自动贴图。",
    sources: [
      { label: "Blockbench 官方文档 · 模型格式", url: "https://blockbench.net/wiki/blockbench/formats" },
      { label: "Blockbench 官方盘点 · 总览与技巧", url: "https://blockbench.net/wiki/guides/blockbench-overview-tips" },
      { label: "Blockbench 官方样式指南 · Minecraft 风格", url: "https://blockbench.net/wiki/guides/minecraft-style-guide" },
    ],
  },
  {
    slug: "item", chapter: "03", group: "入门", nav: "物品：从 2D 到 3D", short: "物品建模", accent: "#6dbfd0",
    summary: "分清 2D 贴图物品与 3D 物品模型，做出第一把能握在手里的翠羽短刃。",
    sources: [
      { label: "Blockbench 官方文档 · 模型格式", url: "https://blockbench.net/wiki/blockbench/formats" },
      { label: "Blockbench 官方盘点 · 总览与技巧", url: "https://blockbench.net/wiki/guides/blockbench-overview-tips" },
      { label: "Minecraft Java 1.21.4 发行说明（资源包格式 46）", url: "https://www.minecraft.net/en-us/article/minecraft-java-edition-1-21-4" },
    ],
  },
  {
    slug: "texture", chapter: "04", group: "入门", nav: "UV 与像素贴图", short: "UV 与贴图", accent: "#e88a6a",
    summary: "箱型 UV 还是逐面 UV？把像素留在该在的位置，让贴图不溢色。",
    sources: [
      { label: "Blockbench 官方盘点 · 总览与技巧", url: "https://blockbench.net/wiki/guides/blockbench-overview-tips" },
      { label: "Blockbench 官方样式指南 · Minecraft 风格", url: "https://blockbench.net/wiki/guides/minecraft-style-guide" },
      { label: "官方插件仓库 · Plaster", url: "https://github.com/JannisX11/blockbench-plugins/tree/master/plugins/plaster" },
    ],
  },
  {
    slug: "display", chapter: "05", group: "进阶", nav: "显示调整与手持视角", short: "显示调整", accent: "#b9d65c",
    summary: "物品在物品栏、掉落物和手里为什么长得不一样？逐项拆开显示变换。",
    sources: [
      { label: "Blockbench 官方文档 · 模型格式", url: "https://blockbench.net/wiki/blockbench/formats" },
      { label: "Blockbench 官方盘点 · 总览与技巧", url: "https://blockbench.net/wiki/guides/blockbench-overview-tips" },
      { label: "官方插件仓库 · Free Rotation", url: "https://github.com/JannisX11/blockbench-plugins/tree/master/plugins/free_rotation" },
    ],
  },
  {
    slug: "package", chapter: "06", group: "进阶", nav: "装进资源包", short: "打包与测试", accent: "#e0a34c",
    summary: "把模型、贴图和物品定义放进正确的目录，再用最短的路径发现错误。",
    sources: [
      { label: "Minecraft Java 1.21.4 发行说明（资源包格式 46）", url: "https://www.minecraft.net/en-us/article/minecraft-java-edition-1-21-4" },
      { label: "Blockbench 官方文档 · 模型格式", url: "https://blockbench.net/wiki/blockbench/formats" },
      { label: "官方插件仓库 · Resource Pack Utilities", url: "https://github.com/JannisX11/blockbench-plugins/tree/master/plugins/resource_pack_utilities" },
    ],
  },
  {
    slug: "tips", chapter: "07", group: "进阶", nav: "高手效率技巧", short: "效率技巧", accent: "#9f8fe3",
    summary: "滑条里写公式、用膨胀保住 UV、用显示模式抓背面——把全网点子变成自己的快捷键。",
    sources: [
      { label: "Blockbench 官方盘点 · 总览与技巧", url: "https://blockbench.net/wiki/guides/blockbench-overview-tips" },
      { label: "Blockbench v5.1 发行说明 · 压感、拾色器工具切换", url: "https://github.com/JannisX11/blockbench/releases/tag/v5.1.0" },
      { label: "Blockbench v5.2 发行说明 · 屏幕空间画笔与参考图", url: "https://github.com/JannisX11/blockbench/releases/tag/v5.2.0" },
      { label: "Blockbench v5.2.4 源码 · 快捷键与官方中文语言包", url: "https://github.com/JannisX11/blockbench/tree/v5.2.4" },
      { label: "Reddit · 新手通用小技巧（英文原帖）", url: "https://www.reddit.com/r/Blockbench/comments/1ke0lur/general_tips_for_a_beginner/" },
      { label: "Reddit · 新手还需要哪些建议（英文原帖）", url: "https://www.reddit.com/r/Blockbench/comments/1l06hig/i_need_beginner_tips/" },
      { label: "Planet Minecraft · Blockbench 省时妙招（英文原帖）", url: "https://www.planetminecraft.com/blog/blockbench-life-hacks/" },
      { label: "Blockbench 官方 X · 蓝图参考图技巧", url: "https://x.com/blockbench/status/1650847557944221697" },
      { label: "Blockbench Workshop · 像素画明暗与配色（英文原帖）", url: "https://blockbenchworkshop.com/tutorial/capu0410/pixel-art-shading-light-logic-clean-colors" },
    ],
    guidance: "优先官方文档与 v5.2.4 发行版及源码；社区经验以公开搜索摘要核对，正文标明证据等级。界面中文采用官方语言包，插件名、文件名、代码字段和仍未中文化的名称保留原文。",
  },
  {
    slug: "plugins", chapter: "08", group: "拓展", nav: "插件与有趣功能", short: "插件图鉴", accent: "#f0aa4e",
    summary: "从 155 个官方索引条目里选出 39 款趁手工具，按工作流分好抽屉。",
    sources: [
      { label: "官方插件仓库 · plugins.json", url: "https://github.com/JannisX11/blockbench-plugins/blob/master/plugins.json" },
      { label: "Animated Java · 仓库", url: "https://github.com/animated-java/animated-java" },
      { label: "Blockbench 官方 · v5.2.4 发行版", url: "https://github.com/JannisX11/blockbench/releases/tag/v5.2.4" },
    ],
  },
  {
    slug: "faq", chapter: "09", group: "拓展", nav: "常见问题与排错", short: "排错清单", accent: "#d97866",
    summary: "模型紫黑、手里太大、贴图白边、没有动画……先按症状查这一页。",
    sources: [
      { label: "Blockbench 官方文档 · 模型格式", url: "https://blockbench.net/wiki/blockbench/formats" },
      { label: "Blockbench 官方盘点 · 总览与技巧", url: "https://blockbench.net/wiki/guides/blockbench-overview-tips" },
      { label: "Minecraft Java 1.21.4 发行说明（资源包格式 46）", url: "https://www.minecraft.net/en-us/article/minecraft-java-edition-1-21-4" },
    ],
  },
];

export const navGroups = ["入门", "进阶", "拓展"];
