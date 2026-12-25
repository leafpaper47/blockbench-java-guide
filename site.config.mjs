export const site = {
  name: "方块手帖",
  enName: "BLOCK NOTES",
  tagline: "Blockbench · Java 建模手册",
  description: "写给 Java 版创作者的 Blockbench 实操手册：从第一块立方体、UV 与 Display，到资源包、效率技巧和 155 个官方索引插件里的精选。",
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
      { label: "Blockbench · Formats", url: "https://blockbench.net/wiki/blockbench/formats" },
      { label: "Blockbench · Overview & Tips", url: "https://blockbench.net/wiki/guides/blockbench-overview-tips" },
    ],
  },
  {
    slug: "block", chapter: "02", group: "入门", nav: "方块：捏出第一块", short: "方块建模", accent: "#4f9a72",
    summary: "用纯立方体做一盏苔藓灯：从新建项目、改尺寸到 Box UV 和自动贴图。",
    sources: [
      { label: "Blockbench · Formats", url: "https://blockbench.net/wiki/blockbench/formats" },
      { label: "Blockbench · Overview & Tips", url: "https://blockbench.net/wiki/guides/blockbench-overview-tips" },
      { label: "Blockbench · Minecraft Style Guide", url: "https://blockbench.net/wiki/guides/minecraft-style-guide" },
    ],
  },
  {
    slug: "item", chapter: "03", group: "入门", nav: "物品：从 2D 到 3D", short: "物品建模", accent: "#6dbfd0",
    summary: "分清 2D 贴图物品与 3D 物品模型，做出第一把能握在手里的翠羽短刃。",
    sources: [
      { label: "Blockbench · Formats", url: "https://blockbench.net/wiki/blockbench/formats" },
      { label: "Blockbench · Overview & Tips", url: "https://blockbench.net/wiki/guides/blockbench-overview-tips" },
      { label: "Minecraft Java 1.21.4 发布说明（资源包 46）", url: "https://www.minecraft.net/en-us/article/minecraft-java-edition-1-21-4" },
    ],
  },
  {
    slug: "texture", chapter: "04", group: "入门", nav: "UV 与像素贴图", short: "UV 与贴图", accent: "#e88a6a",
    summary: "Box UV 还是 Per-face UV？把像素留在该在的位置，让贴图不溢色。",
    sources: [
      { label: "Blockbench · Overview & Tips", url: "https://blockbench.net/wiki/guides/blockbench-overview-tips" },
      { label: "Blockbench · Minecraft Style Guide", url: "https://blockbench.net/wiki/guides/minecraft-style-guide" },
      { label: "官方插件索引 · plaster", url: "https://github.com/JannisX11/blockbench-plugins/tree/master/plugins/plaster" },
    ],
  },
  {
    slug: "display", chapter: "05", group: "进阶", nav: "Display 与手持视角", short: "Display 视角", accent: "#b9d65c",
    summary: "物品在 GUI、地面和手里为什么长得不一样？逐项拆开 display 变换。",
    sources: [
      { label: "Blockbench · Formats", url: "https://blockbench.net/wiki/blockbench/formats" },
      { label: "Blockbench · Overview & Tips", url: "https://blockbench.net/wiki/guides/blockbench-overview-tips" },
      { label: "官方插件索引 · free_rotation", url: "https://github.com/JannisX11/blockbench-plugins/tree/master/plugins/free_rotation" },
    ],
  },
  {
    slug: "package", chapter: "06", group: "进阶", nav: "装进资源包", short: "打包与测试", accent: "#e0a34c",
    summary: "把模型、贴图和物品定义放进正确的目录，再用最短的路径发现错误。",
    sources: [
      { label: "Minecraft Java 1.21.4 发布说明（资源包 46）", url: "https://www.minecraft.net/en-us/article/minecraft-java-edition-1-21-4" },
      { label: "Blockbench · Formats", url: "https://blockbench.net/wiki/blockbench/formats" },
      { label: "官方插件索引 · resource_pack_utilities", url: "https://github.com/JannisX11/blockbench-plugins/tree/master/plugins/resource_pack_utilities" },
    ],
  },
  {
    slug: "tips", chapter: "07", group: "进阶", nav: "高手效率技巧", short: "效率技巧", accent: "#9f8fe3",
    summary: "滑条里写公式、用 Inflate 保住 UV、用显示视图抓背面——小动作，大效率。",
    sources: [
      { label: "Blockbench · Overview & Tips", url: "https://blockbench.net/wiki/guides/blockbench-overview-tips" },
      { label: "Blockbench · Minecraft Style Guide", url: "https://blockbench.net/wiki/guides/minecraft-style-guide" },
      { label: "官方插件索引 · plugins.json", url: "https://github.com/JannisX11/blockbench-plugins/blob/master/plugins.json" },
    ],
  },
  {
    slug: "plugins", chapter: "08", group: "拓展", nav: "插件与有趣功能", short: "插件图鉴", accent: "#f0aa4e",
    summary: "从 155 个官方索引条目里选出真正常用的工具，按工作流分好抽屉。",
    sources: [
      { label: "官方插件索引 · plugins.json", url: "https://github.com/JannisX11/blockbench-plugins/blob/master/plugins.json" },
      { label: "Animated Java · 仓库", url: "https://github.com/animated-java/animated-java" },
      { label: "Blockbench · 最新发行版 v5.2.4", url: "https://github.com/JannisX11/blockbench/releases/tag/v5.2.4" },
    ],
  },
  {
    slug: "faq", chapter: "09", group: "拓展", nav: "常见问题与排错", short: "排错清单", accent: "#d97866",
    summary: "模型紫黑、手里太大、贴图白边、没有动画……先按症状查这一页。",
    sources: [
      { label: "Blockbench · Formats", url: "https://blockbench.net/wiki/blockbench/formats" },
      { label: "Blockbench · Overview & Tips", url: "https://blockbench.net/wiki/guides/blockbench-overview-tips" },
      { label: "Minecraft Java 1.21.4 发布说明（资源包 46）", url: "https://www.minecraft.net/en-us/article/minecraft-java-edition-1-21-4" },
    ],
  },
];

export const navGroups = ["入门", "进阶", "拓展"];
