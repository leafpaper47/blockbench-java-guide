# 装进资源包：从导出的 JSON 到游戏里的那一眼

> 模型在 Blockbench 里会发光，不等于进游戏就会发光。中间隔着几层目录、几个命名空间，以及一条最容易漏看的物品定义。

## 先把四样东西分清

做完模型后，你会同时拥有源文件、模型 JSON、贴图和一条「物品用哪个模型」的路由。它们各住各的房间：

| 东西 | 一句话职责 | 本项目的位置示例 |
| --- | --- | --- |
| **源文件** `.bbmodel` | 保存你的立方体、UV、动画与项目设置，供 Blockbench 再次打开 | 放在工程或你的素材仓库里，**不放进**游戏资源包 |
| **物品定义** | 告诉游戏「这个物品 ID 最终显示哪个模型」；1.21.4+ 才独立成层 | `assets/jadeblade/items/jade_blade.json` |
| **模型 JSON** | 描述几何、父模型、贴图引用与 Display 变换 | `assets/jadeblade/models/item/jade_blade.json` |
| **贴图 PNG** | 模型真正画在表面上的像素 | `assets/jadeblade/textures/item/jade_blade.png` |

本文沿用[物品建模](item.html)的两个演示：2D 图标版本 `jadeblade:jade_blade_icon`，以及 3D 短刃版本 `jadeblade:jade_blade`。下面给出一份兼容 **Minecraft Java 1.21.4**（资源包格式 46）的完整目录蓝图。

## 一只最小的 Java 资源包

```text
jade-pack/
├── pack.mcmeta
├── pack.png                        ← 可选：资源包选择界面的小图标
└── assets/
    ├── jadeblade/
    │   ├── items/                  ← 1.21.4+：物品定义
    │   │   ├── jade_blade.json
    │   │   └── jade_blade_icon.json
    │   ├── models/
    │   │   └── item/               ← 模型 JSON
    │   │       ├── jade_blade.json
    │   │       └── jade_blade_icon.json
    │   └── textures/
    │       └── item/               ← 贴图 PNG
    │           ├── jade_blade.png
    │           └── jade_blade_icon.png
    └── minecraft/                  ← 只有覆盖原版资源时才需要
```

**目录里没有 `data/`。** 那是数据包的地盘。这个包只改变「长什么样」，不注册新物品、不加合成配方、不让怪物掉落它。想获得全新的 `jadeblade:jade_blade`，需要模组、服务端插件或相应的自定义物品框架来注册和发放；纯资源包能做的是替换或指向已存在物品的外观。

## 三层路径：把冒号读成目录

Blockbench 导出里常见 `jadeblade:item/jade_blade_icon` 这样的写法。冒号左边是 **命名空间（namespace）**，右边是资源路径。对应关系非常固定：

```text
模型引用 jadeblade:item/jade_blade_icon
         → assets/jadeblade/models/item/jade_blade_icon.json
贴图引用 jadeblade:item/jade_blade_icon
         → assets/jadeblade/textures/item/jade_blade_icon.png
物品 ID  jadeblade:jade_blade
         → assets/jadeblade/items/jade_blade.json（1.21.4+ 物品定义）
```

- **引用里不写 .json 或 .png 扩展名。** 游戏按资源类型去对应目录找文件；贴图的类型是 `textures`，模型是 `models`，二者可以同名而互不打架。
- **路径全小写、用下划线和短横线这类安全字符。** 资源引用区分大小写又容易挑剔特殊字符，`Jade Blade.png` 这种空格大写混用会给跨平台打包添乱；统一成 `jade_blade.png` 最安心。
- 命名空间不是文件夹里随便起的中文备注。这里全用小写 ASCII：`jadeblade`。不要随意把自己的素材放进 `minecraft` 命名空间，除非你就是要覆盖原版同路径资源。

> [!WARNING]
> Blockbench 里贴图的「名字」、模型里 `textures` 的映射、资源包里 PNG 的最终路径必须互相说得通。只把 PNG 拖进包里而不看模型 JSON 引用了什么，是「进游戏显示紫黑格」的头号原因。

## 文件一：pack.mcmeta

这是资源包的身份证，放在**资源包根目录**，文件名一个字符都不能错。

```json
{
  "pack": {
    "pack_format": 46,
    "description": "翠羽工坊 · Java 建模示例"
  }
}
```

`pack_format` 必须与目标游戏版本互相认识。本文示例的 **46 对应 Java 1.21.4**；版本不同，数字通常也要换，且数据包与资源包各有自己的格式号，不要混填。`description` 会显示在游戏资源包列表里，写玩家看得懂的介绍即可。

## 文件二：物品定义（1.21.4+）

在 1.21.4 之前，游戏一般按物品 ID 直接去找 `models/item/` 下对应的模型。从 **Java 1.21.4（资源包格式 46）** 起，「物品」和「物品用哪个模型」拆成两层，单独的物品定义放在 `assets/<命名空间>/items/<物品>.json`。这就是很多旧教程跟着做却在新区里不生效的根因。

2D 图标物品定义，保存为 `assets/jadeblade/items/jade_blade_icon.json`：

```json
{
  "model": {
    "type": "minecraft:model",
    "model": "jadeblade:item/jade_blade_icon"
  }
}
```

3D 短刃物品定义，保存为 `assets/jadeblade/items/jade_blade.json`：

```json
{
  "model": {
    "type": "minecraft:model",
    "model": "jadeblade:item/jade_blade"
  }
}
```

注意这里是 `items/`（复数，物品定义），不是 `models/item/`。`model` 字段写的是**模型资源 ID**，方向是「物品定义 → 模型」；贴图再由模型里的 `textures` 指向 PNG。物品 ID 本身是 `jadeblade:jade_blade` 或 `jadeblade:jade_blade_icon`，与文件名对应。

## 文件三：2D 与 3D 的模型 JSON

**2D 图标**没有 `elements`，靠父模型与图层引用工作。导出的核心内容应与[物品建模](item.html)路线 A 一致：

```json
{
  "parent": "minecraft:item/handheld",
  "textures": {
    "layer0": "jadeblade:item/jade_blade_icon"
  }
}
```

它保存为 `assets/jadeblade/models/item/jade_blade_icon.json`。`layer0` 指向同一命名空间 `textures/item/jade_blade_icon.png`。若做的是工具类手持物品，`item/handheld` 提供原版工具的持握预设；普通平面图标可用 `item/generated`。父模型名可以带 `minecraft:` 前缀，也可以省略，两种写法指向同一个原版父模型。

**3D 短刃**通常会带有 `elements`、`textures`，以及你在 Display 模式里调出的 `display`。它保存为 `assets/jadeblade/models/item/jade_blade.json`。模型里的 `textures` 引用必须和你导出的 PNG 文件名一致，例如引用 `jadeblade:item/jade_blade` 就应找到 `textures/item/jade_blade.png`；若你的工程用多张贴图，就逐个核对每个键对应的 PNG 是否都复制进了包里。

> [!TIP]
> **直接导出的 JSON 优先，不要用手抄示例去猜你的模型。** 本书的代码块是干净的教学展示。真实导出的文件可能多出 `credit`、`texture_size` 等字段，也可能按工程名生成贴图引用。以导出物为准，只做必要的路径修正。

## 把它装进一个测试世界

1. 建一个专门的测试存档或测试实例。不要拿正在运行的生产服务器当试验田。
2. 确认包根目录下直接能看到 `pack.mcmeta` 和 `assets`。如果压缩成 zip，应选文件夹**里面的内容**打包，而不是把外层文件夹一起塞进去；否则启动游戏后它会抱怨找不到 pack.mcmeta。
3. 把文件夹或 zip 放进游戏的 `resourcepacks` 目录，进入「选项 → 资源包」启用它并移到已选列表。
4. 用 `F3+T` 重载资源包后去游戏里看实物。首次加载前，先确认游戏版本与 `pack_format` 对应。
5. 想看 2D 图标：先让测试环境能给出你的自定义物品；或者做一份**临时的覆盖测试包**，把物品定义写到 `assets/minecraft/items/diamond_sword.json`（1.21.4+），让它指向 `jadeblade:item/jade_blade_icon`，再拿一把钻石剑观察。做法是替换原版物品的定义，**物品 ID 仍是原版的**；3D 短刃同理让 `assets/minecraft/items/diamond_sword.json` 指向 `jadeblade:item/jade_blade`。演示完记得移除覆盖，避免和别的资源包冲突。

覆盖测试的关键不是让你把整个包都塞进 `minecraft` 命名空间，而是只替换目标物品在 `items/` 下的那一条定义，你的模型和贴图仍安好自己的命名空间 `jadeblade`。

## 按症状排查，不要盲改

| 你看到的 | 先查这里 | 处理 |
| --- | --- | --- |
| 资源包列表里根本不出现 | zip 外层多了一层文件夹、`pack.mcmeta` 位置错了 | 让 `pack.mcmeta` 在包根目录 |
| 列表里出现，但物品完全没变 | 1.21.4+ 没写 `assets/<ns>/items/<id>.json`；或写错物品 ID 路径 | 补物品定义，核对定义里的模型 ID |
| 物品显示紫黑格 | 模型引用、PNG 路径或文件名大小写不一致 | 从模型 `textures` 逐个反查文件 |
| 模型加载了，但变成很奇怪的小图标 | 物品定义指向了 2D 模型而不是想要的 3D 模型；或反过来 | 检查 `items/` 里 `model` 的值 |
| 改完游戏里仍是旧样子 | 资源包没有真正启用、旧版本包也启用并覆盖、或未重载 | 调整包优先级，重载并单独测试 |
| 模型在物品栏正常，拿在手里巨大／飘走 | 不是目录问题，是 Display 或父模型预设 | 回到 [Display 与手持视角](display.html) 逐场景调 |

最后记住保存两份：**`.bbmodel` 是可继续编辑的草稿本，资源包是交给游戏的成品。** 导出后重新开一个干净项目导入 JSON 复查，是发现自己漏了哪个部件或哪张贴图的好办法。

> **本页依据**：Minecraft Java 1.21.4 发布说明（资源包格式 46、客户端物品定义从模型中分离）、Blockbench 官方 Formats。覆盖钻石剑仅是临时测试方法示例。核对日期：2026-12-26。
