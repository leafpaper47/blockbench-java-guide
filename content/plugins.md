# 插件与有趣功能：给方块工作台加装玩具箱

> Blockbench 本体已经能打完整套基础连招。装上插件，则像给工作台换了一套彩色钻头：同样一块石头，可以磨成宝石、烤成动画，或者直接搭成一座会呼吸的小场景。

## 去哪里装，怎么判断能不能装

Blockbench 内置插件商店收录官方插件仓库中的扩展。打开软件里的插件入口，搜索本页的 **id** 或其名字，安装后按提示重新加载即可。本文所有版本号、最低软件版本、平台标注与功能描述，均读取自官方 [blockbench-plugins 索引](https://github.com/JannisX11/blockbench-plugins/blob/master/plugins.json)，核对日期 **2026-12-26**。

看索引时，有三件事比「下载量」更重要：

- **min_version 是 Blockbench 版本要求，不是 Minecraft 版本要求。** 例如最低 5.1.5 说的是 Blockbench，不是「仅支持 MC 1.21.5」。
- **variant 是运行平台标注。** 标为 `desktop` 的插件只面向桌面版，网页版不一定能用；标为 `both` 的条目索引同时面向两种。最终以商店在你当前环境显示的安装按钮为准。
- **插件能做什么，不等于目标游戏版本已经支持。** 需要模组、数据包、加载器或 OptiFine 配合的功能，下面都会单独点出来。**装之前先存好源工程**；插件是第三方代码，只从官方商店或作者明确给出的仓库获取，不运行来路不明的改包。

> [!NOTE]
> 这是一份**编辑精选**，不是 155 个插件的全量搬家。有些条目版本号仍是 0.0.x，或官方描述很简短；它们可能是很有潜力的小工具，也可能只适合愿意踩坑的人。下面用「稳妥推荐」与「进阶实验」区分，不替插件做超出官方描述的承诺。

## 第一层：让颜色和笔触更听话

### 🎨 Palette Swap —— 一键给整套色系换宝石

**id：** `palette_swap`　**作者：** Cmetanochkaa　**索引版本：** v2.2.0　**Blockbench ≥ 4.8.0　both**

这是最适合出现在「有趣功能」第一名的插件之一。它不是用油漆桶把某个颜色粗暴替换掉，而是**按色相把贴图的颜色分成家族**，改动时整组明暗一起换成新颜色，同时保留原本的亮部与阴影。官方描述强调：模型上实时预览、可针对选区、可撤销。

**玩法画面：** 做完一把青玉短刃，复制工程，用 Palette Swap 把它整组换色。青绿刃身可能变成琥珀、紫水晶或红宝石，而古铜护手和深色握柄属于别的色相家族，可以保持不动。做一整套「七色宝石武器」不再需要重新画七张贴图。

> [!TIP]
> 换色效果取决于贴图本身的色相分组。颜色画得一锅乱、什么都接近灰，家族就难分。先在原件上保存，换完色再用自己的眼睛检查轮廓与高光是否依然好认。

### 🌈 Colour Gradient Generator —— 从一颗种子色长出色板

**id：** `colour_gradient_generator`　**作者：** Ewan Howell　**索引版本：** v3.0.0　**Blockbench ≥ 5.0.0　both**

给它一个基础颜色，它生成**带色相偏移的渐变调色板**，而不是单纯把同一个颜色越调越黑或越白。可以先用它定下主色、亮部、阴影与点缀，再进 Paint 上色。对总选不好暗部颜色的人，这是非常直观的配色教练。与 Palette Swap 搭配，前者做初始色板，后者做批量换肤。

### 🖌️ Brush Tuna —— 扩展你的画笔预设库

**id：** `brush_tuna`　**作者：** SnaveSutit & Embody Games　**索引版本：** v1.0.6　**Blockbench ≥ 5.1.4　both**

重新设计并强化了画笔预设系统：更好的界面，以及若干新功能。适合已经会用种植、噪点、粉笔之类的预设、想做自己纹理工作流的人。官方索引没有逐条列出新画笔名称，本页也不替它编造一份；装好后从画笔预设界面探索即可。对一笔一划手绘党不是必须。

### 💨 Smudge Brush —— 把细节抹开，或者轻轻晕染

**id：** `smudge_brush`　**作者：** JannisX11　**索引版本：** v1.0.0　**Blockbench ≥ 4.8.0　both**

给贴图增加涂抹笔刷，可拖抹、软化或模糊细节。像素画通常珍惜硬边，但做锈迹、烟熏渐变、皮革磨损，或想把一块贴图的过渡揉得更自然时，它像用手指直接擦过画布。**别在唯一一份重要贴图上试过头**，先另存。

### 🧊 Creative Mode 与 Clone Brush —— 用「搭积木」的速度建模

| 插件 | 索引版本／平台 | 乐趣在哪 |
| --- | --- | --- |
| **Creative Mode** `creative_mode` · Caio Raphael | v1.0.0 · ≥ 4.8.0 · both | 像在 Minecraft 创造模式里一样放置、移除立方体，用搭房子的直觉堆方块。做小摆件、建筑部件时比逐个改坐标更顺。 |
| **Clone Brush** `clone_brush` · JannisX11 | v1.1.1 · ≥ 3.0.0 · both | 克隆立方体。重复的小部件、一排钉子或栏杆，先做一个好样本，再刷出队伍。 |

## 第二层：修掉那些「模型没坏，但看起来不对」的小毛病

| 插件 | 索引版本／平台 | 它解决什么 | 使用提醒 |
| --- | --- | --- | --- |
| **Plaster** `plaster` · JannisX11 | v1.1.0 · ≥ 3.0.5 · both | 略微收缩 UV 映射，修复贴图边缘的白色或彩色细线（texture bleeding）。 | 官方描述就是把 UV 稍微收小；对精心对齐的像素边缘，处理后放大复查一次。 |
| **Optimize** `optimize` · Krozi | v1.2.8 · ≥ 2.0.2 · both | 隐藏被完全遮挡的面，官方口号是为更好性能而优化掉看不见的面。 | 内部面省了，但以后拆开模型可能露洞。留原件，短期内还要大改的部件别急着全优化。 |
| **Double Sided Cubes** `double_sided_cubes` · SnaveSutit | v1.0.2 · both | 为选中立方体生成反向副本，让 Java 版渲染时两面可见。 | 适合超薄刀片、纸片、叶片；会让模型多出几何，别给每个厚方块都乱加。 |
| **Tint Preview** `tint_preview` · MrCrayfish | v1.1.2 · ≥ 4.3.0 · both | 快速预览颜色作用在已启用 tint 的面上的效果。 | 主要针对会受游戏染色影响的贴图（如植被类）；不是给任何物品随意染色的按钮。 |
| **UV Locker** `uv_locker` · nklbdev | v1.0.0 · ≥ 5.0.0 · both | 在 3D 中移动顶点时锁定 UV 坐标，类似 Blender 的 Fix Face Attributes。 | 面向会动顶点的建模操作；纯摆立方体的新手可先跳过。 |
| **Mesh to Cube Converter** `mesh_to_cube_converter` · Ewan Howell | v1.1.0 · ≥ 5.0.0 · both | 检测网格中的长方体区域，把它们转换成真正的立方体。 | 导入模型后想回归可编辑方块结构时很妙；转换完检查面与 UV。 |
| **Free Rotation** `free_rotation` · Godlander & Ewan Howell | v1.2.1 · ≥ 5.0.0 · **desktop** | 制作不受默认角度限制的 Java 物品模型。 | 仅桌面版；先确认你的 Minecraft 版本与所用导出格式能否读取这些旋转，必要时做最小测试。 |
| **Outline Creator** `outline_creator` · Wither | v1.2.1 · ≥ 4.2.0 · both | 用负缩放值为立方体或网格生成风格化描边。 | 负缩放与面朝向可能影响光照或剔除；在目标版本实机看一圈，别只看编辑器。 |

> [!TIP]
> 一个经典组合拳：用 **Palette Swap** 做出十种色系，再用 **Optimize** 隐藏永远看不见的里侧。前者属于视觉，后者属于结构，记得两份操作都保留可回退的原工程。

## 第三层：从模型到资源包、再到代码

### 📦 打包与查错

- **Resource Pack Utilities**（`resource_pack_utilities`，Ewan Howell，v1.10.0，≥ 5.0.2，**desktop**）：面向资源包制作的一组实用工具。官方索引只给总述，具体子功能装后看它自己的菜单；适合已经跨过「一个模型」阶段、开始维护整包的人。
- **Resourcepack Packager**（`resourcepack_packager`，leopoldhub，v1.0.1，≥ 4.4.0，both）：把 Java 模型与贴图导出为资源包。省去手工摆文件夹的时间，但**打包器生成的结构仍要核对目标 Minecraft 版本**，尤其是 1.21.4+ 的物品定义和 `pack_format`，不能把「自动打包成功」当成「游戏一定认」。
- **Code View**（`code_view`，wither，v1.0.1，both）：直接查看当前正在编辑的模型的原始格式。调试导出字段、确认坐标和引用时不用另开编辑器，很适合当检查器。索引未注明最低版本，安装时以商店反馈为准。
- **Texture Stitcher**（`texture_stitcher`，McHorse，v1.0.7，≥ 4.8.0，both）：把多张贴图拼合成一张。合并前先检查依赖这些贴图的模型 UV 是否仍然正确。
- **Repeating Textures**（`repeating_textures`，0x13F，v3.0.0，≥ 4.12.4，both）：让贴图支持重复平铺。若目标格式／模组要读取 UV 超出单张贴图的重复采样，它会很有用；纯原版旧式方块格式未必按你期待的方式平铺，先确认目标版本再依赖。

### ⚙️ 当你把方块交给模组代码

下面这些不是「做资源包必须」，但能让模型直接服务 Java 模组开发，属于进阶玩法：

| 插件 | 索引版本／平台 | 用途与边界 |
| --- | --- | --- |
| **VoxelShape Generators** `voxel_shape_generator` · Spectre0987 & Nyfaria | v0.2.0 · both | 根据模型生成 VoxelShape 碰撞／轮廓代码，官方标注支持 Mojang Mappings 与 MCP。版本号较早，按目标加载器实测。 |
| **VoxelShape Fabric Generator** `voxel_shape_fabric_generator` · CyberStefNef | v1.0.0 · both | 另一条路线，为 Fabric 生成 VoxelShape。别把不同映射体系的输出混着贴。 |
| **Datagen Export** `datagen_export` · itsmeow | v1.0.0 · both | 导出 BlockStateProvider 形式的数据生成代码。适合已有模组 datagen 管线的开发者；普通资源包作者不需要。 |
| **Export to Blender** `export_to_blender` · 0x13F | v2.0.0 · ≥ 4.12.4 · desktop | 把项目导出成 Blender 场景 `.blend`，方便继续做渲染、动画或高模加工。它的终点是 Blender，不是让 Java 原版直接读取 Blender 文件。 |

## 第四层：给作品拍写真，也给自己留后路

- **Cameras**（`cameras`，JannisX11，v1.2.2，≥ 4.5.0，both）——给工程添加摄像机，从不同角度观察模型，还可动画化摄像机路径。做展示短片、找有气势的主图机位时特别好玩。
- **Preview Scene Customiser**（`preview_scene_customiser`，Ewan Howell，v1.2.1，≥ 5.0.0，both）——制作自己的预览场景，还能从 Preview Scene Store 下载、编辑、管理现成场景。别总在灰底小格子里看模型，把它放进小舞台或自然光环境，灵感经常在换背景时出现。
- **Scene Recorder**（`scene_recorder`，Ewan Howell，v2.1.1，≥ 5.0.0，**desktop**）——增强 GIF 录制器，增加新格式，并以更高质量格式替代内置 GIF。配合 Cameras 与自定义场景，就是迷你模型摄影棚。
- **Minecraft Title Generator**（`minecraft_title_generator`，Ewan Howell，v1.10.5，≥ 5.0.0，both）——在 Blockbench 里制作 Minecraft 风格的立体标题模型。做片头、活动招牌、服务器纪念 Logo、甚至给朋友做一张生日贺卡，这是纯乐趣向的宝藏插件。
- **Asset Browser**（`asset_browser`，Ewan Howell，v1.2.2，≥ 5.0.0，**desktop**）——直接在 Blockbench 内浏览 Minecraft 资源。拿原版模型当结构参考很棒；**参考不等于可以原样再分发**，发布自己的资源包时仍应使用原创或授权素材。
- **Backup Viewer**（`backup_viewer`，Ewan Howell，v2.1.0，≥ 5.0.0，**desktop**）——从启动界面查看工程备份。手滑删了部件时，它可能比后悔更有用；但请把它当保险检索工具，不是代替保存和版本管理。

### 随手就能玩起来的组合

```text
「七色宝石铺」   Colour Gradient Generator → 自己画一把母版 → Palette Swap 派生变色版
「像素玻璃工坊」 Smudge Brush 柔化高光 → Plaster 收边 → Double Sided Cubes 做超薄片
「我的迷你展台」 Preview Scene Customiser 换场景 → Cameras 摆机位 → Scene Recorder 录 GIF
「祝福标题牌」   Minecraft Title Generator 做字 → 导出静态 JSON 放进自己的资源包或渲染成图
```

## 第五层：让模型「活」起来——但先知道它靠谁驱动

这是插件区最容易让人冲动，也最容易踩坑的一类。请把三类目标分开：**普通 Java 物品的静态姿势**、**逐帧替换的物品动画**、**由 GeckoLib 等模组库驱动的骨骼动画**。它们都能动，但背后引擎不同，资源包和代码需求也不同。

### Animated Java —— 用展示实体编排复杂舞台

**id：** `animated_java`　**作者：** Titus Evans（SnaveSutit）　**索引版本：** v1.11.0　**Blockbench ≥ 5.1.4　desktop**　**官方仓库：** [animated-java](https://github.com/animated-java/animated-java)

目标是在 Minecraft Java 中制作复杂动画。官方标签明确带有 **Display Entities（展示实体）**。它适合会动的雕塑、场景机关、角色演出之类更偏「动画工程」的作品，不等于把普通短刃拖进物品栏就能自动播放。安装后会出现对应项目格式或工具入口；导出往往涉及资源包与数据包，游戏版本与展示实体能力要符合其文档。

### Java Display Animator —— 按展示场景逐帧烘焙物品动画

**id：** `display_anim_preview`　**作者：** rieyi　**索引版本：** v1.1.2　**Blockbench ≥ 5.1.5　desktop**　**官方仓库：** [display-anim-preview](https://github.com/rieyi/display-anim-preview)

它允许按不同展示上下文预览由帧烘焙的 Java 物品动画，并将多个动画导出为完整资源包与驱动数据包。官方描述的关键词是 **frame-baked（逐帧预烘焙）**：屏幕里看到的「动」来自一帧帧模型状态，而不是普通物品模型文件原生支持骨骼曲线。想实现会呼吸的展柜收藏品、会挥动的纪念物，它很值得研究；但它是较新的创作工具，务必按作者仓库说明匹配 Minecraft 版本，并在测试存档验收。

### Java Item Model Animator —— 两个模型之间的手持过渡

**id：** `animator`　**作者：** Command master　**索引版本：** v1.0.0　both（索引未注明最低软件版本）

给它两个 Java 物品模型，输出一个 zip，里面是资源包与数据包，用于在玩家手中从一个模型向另一个模型做清晰的过渡。官方说明也提醒：想做其他动画也能用它起步，但数据包需要你自己编写。它更像一套「带动画驱动的起步装置」，不要把任何复杂动画都指望在一个按钮里。

### GeckoLib Models & Animations —— 真实骨骼动画，走模组路线

**id：** `geckolib`　**作者：** Eliot Lash、Tslat、Gecko、McHorse　**索引版本：** v4.2.5　**Blockbench ≥ 5.0.0，索引另标最高兼容 6.0.0　both**　**文档：** [GeckoLib Wiki](https://github.com/bernie-g/geckolib/wiki)

为 GeckoLib Java 模组库创建带动画的方块、物品、实体和盔甲。注意前提是**游戏侧要有 GeckoLib 模组与相应代码**，它不是纯原版资源包拿来就能驱动的东西。官方索引里旧的 Animation Utils 等动画辅助条目已不再推荐，新项目看 GeckoLib 即可。

### 给动画师加手感：IK、缓动与烘焙

| 插件 | 索引版本／平台 | 有什么好玩的 |
| --- | --- | --- |
| **IK Tools** `two_bone_ik` · dh | v2.6.1 · ≥ 5.1.0 · both | 两骨 IK、纯 FABRIK 链式 IK、Spline IK、瞄准 IK，另有 IK／FK 混合、保存在工程里的约束、实时预览与单帧或批量烘焙。让脚踩稳地面、手伸向目标、尾巴沿曲线摆动，不必一帧帧硬猜角度。功能很丰富，先学会基本 IK 姿势追踪再上混合。 |
| **Easing Peasy** `easing_peasy` · Titus Evans | v1.0.1 · ≥ 5.1.4 · both | 给动画关键帧添加缓动曲线，让动作不那么机械，起步与停止更柔和。适合配合烘焙工作流，具体支持的目标格式见插件页。 |
| **Bakery** `bakery` · JannisX11 | v1.1.1 · ≥ 3.7.0 · both | 把复杂动画烘焙为简单线性关键帧。缓动、约束叠了又叠后，最终交付端可能读不懂或表现不一致，烘焙成朴素关键帧能减少这种隔阂；代价是文件更「死」，原始曲线请留工程备份。 |
| **Animated Reference Models** `animated_reference_models` · Muta & ChatGPT | v1.0.0 · ≥ 5.0.0 · both | 把其他已打开 Blockbench 项目的动画作为可变形的参考模型同步预览。例如让新建的角色对着旧角色动画找节奏。把别人的工程当动态参考，不是把别人的素材直接发布。 |

### 可选支线：OptiFine 实体模型

**CEM Template Loader**（`cem_template_loader`，Ewan Howell，v9.2.0，≥ 5.0.0，both）可加载适用于 OptiFine CEM 的 Java 版实体模板，并带有动画编辑器，能创建自定义实体模型与动画。它主要服务**实体**而非普通方块／物品图标，而且游戏侧要使用支持 CEM 的环境（如 OptiFine）。如果你的目标只是让一把剑在物品栏里更立体，先不必跳到这条支线。

## 一页速查：按你的目标选插件

| 情况 | 优先试试 | 为什么是它 |
| --- | --- | --- |
| 第一次做资源包，只想少犯错 | **Plaster**、**Code View** | 一个治贴图边缘，一个让你看清导出字段 |
| 想批量换颜色 | **Palette Swap**、**Colour Gradient Generator** | 色板从无到有，家族一键换色 |
| 想让它动，但不懂模组 | 先读 **Java Display Animator** 的作者文档 | 它是明确的逐帧物品动画 + 数据包路线；别误装 GeckoLib 后期待纯原版就能用 |
| 想做复杂展示实体动画 | **Animated Java** | 面向展示实体的完整动画创作；桌面版，涉及数据包 |
| 正在开发 GeckoLib 模组 | **GeckoLib Models & Animations**、**IK Tools**、**Bakery** | 骨骼动画、姿势求解、烘焙交付，注意游戏侧依赖 |
| 做模组方块碰撞与数据生成 | **VoxelShape Generators** 或 Fabric 版本、**Datagen Export** | 从模型走向代码；先核对映射与加载器 |
| 想要好看的发布图和 GIF | **Cameras**、**Preview Scene Customiser**、**Scene Recorder** | 机位、布景、录制一条龙 |
| 喜欢做模型标题、纪念摆件 | **Minecraft Title Generator**、**Creative Mode** | 一个字模工具，一个像创造模式一样搭方块 |

## 最后的安全安装 checklist

1. **先备份工程。** 尤其是 Optimize、Palette Swap、Smudge、Outline Creator 这类会批量改模型或贴图的工具。
2. **看最低 Blockbench 版本与运行平台。** `desktop` 条目不要硬装到网页版里期待满血；旧 Blockbench 可能没有新版插件依赖的 API。
3. **搞清楚「导出」和「游戏能读」之间差什么。** 物品动画可能需要驱动数据包；GeckoLib 要模组；OptiFine CEM 要对应环境；Free Rotation 等需要目标版本验证。
4. **小模型先试，保留未优化版本。** 隐藏面、反向副本、负缩放描边都可能改变渲染表现，实机检查。
5. **只从可信来源安装。** 插件功能越强大，能访问你的工程文件就越多；读完作者仓库的说明与 issue，不要安装来源不明的修改版。

> **本页依据**：Blockbench 官方插件索引 `plugins.json`（2026-12-26 核对）、Animated Java 与 Java Display Animator 的官方仓库、GeckoLib Wiki；插件描述为对官方元数据的编辑整理与教学场景延伸，非实机评测。索引中没有的最低版本或游戏兼容性，本页明确标注未注明或不作保证。
