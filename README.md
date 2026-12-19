# 两只的家 · Two Pups Home

小白和小金毛住在一起。它们会自己做饭、打闹、午睡，天黑了还会轮流凑到望远镜前。你可以进屋陪它们玩，也可以把窗口收起来，让它们在桌面一角继续过日子。

**[下载 Windows 桌面版](https://github.com/NielaoGanBu/TwoPupsHome/releases/latest/download/TwoPupsHome.exe)**　·　**[下载离线网页版](https://github.com/NielaoGanBu/TwoPupsHome/releases/latest/download/TwoPupsHome.html)**　·　[所有版本和校验文件](https://github.com/NielaoGanBu/TwoPupsHome/releases)

![夜晚，小白凑到窗边的望远镜前，小金毛站在旁边等着看星星](docs/exe-telescope.jpg)

## 第一次打开

| 版本 | 怎么玩 |
| --- | --- |
| Windows x64 | 双击 `TwoPupsHome.exe`，先看屏幕右下角。单击小狗进屋，按住约 0.3 秒可以拖动挂件。需要 .NET Framework 4.8、WebView2 和 WebGL 2。程序未签名。 |
| 离线网页 | 将 `TwoPupsHome.html` 下载到本地，用支持 WebGL 2 和 DecompressionStream 的新版 Edge 或 Chrome 打开。这个版本没有桌面挂件。 |

只需下载其中一个文件。两版都可离线运行，不用注册账号。首次点按后才会播放声音。

## 先试试，谁看见了红球？

按 **1** 看全屋。等它们闲下来，拿起地上的红球，先从两只背后移过，再慢慢绕到小白面前。留意左上角的活动提示。只有小白看见时，就只有小白先追。你转动镜头也不会替小金毛发现球。

![同一间客厅里，只有小白发现了花球，左上角显示小白在追花球](docs/win-day-one.jpg)

**轻放**时先停一下再松手。**抛球**时快速甩出去，看看球撞到柜角后往哪边弹。瓷砖上弹得高，地毯上滚得短。小狗自己跑过来，爪子碰到球也能把它带走。找不到球时，点「玩具 → 摆小球」。

墙、关上的门和家具会挡住视线。球从眼前消失后，小狗只会短暂找一找最后看见的位置。端着盘子时它们会先顾着手里的活。午睡和晚上睡觉时，挪球或抛球都不会把它们叫醒。

<details>
<summary>看看夜里把球抛起来会发生什么</summary>

![夜间移动花球，两只仍在床上睡觉](docs/win-night-flight.jpg)

</details>

## 你画的那条路，明天还能认出来

打开 **工作室 → 一起画条路**，在毯子上随手画个弯。选小白，就沿着那条线浇水种花。选小金毛，就给纸船吹风。喜欢这张毯子，可以铺回客厅，再点花朵敲一段自己的曲子。

| 第一天，一起浇水 | 第二天，小金毛学会了送花 |
| --- | --- |
| ![沿着画出来的路径浇花](docs/garden-water.jpg) | ![小金毛把花送给小白](docs/garden-tomorrow.jpg) |

想继续画，去「工作室 → 故事册 → 接着画」。也可以试试捏陶土、翻绘本、给两只换装。摸摸小狗就能拿到第一包，重复的卡可以换成星砂。卡包通过游戏获得，没有付费入口。

![小白穿着画家围裙，小金毛换上水手服](docs/outfits.jpg)

## 工作时，让它们待在桌面上

关掉主窗口会回到挂件。右键小狗可以调整大小、暂停作息，或选择「保存并彻底退出」。挂件跟随屋里的活动，后台不累计目击奖励。下面是九个不同时刻的挂件画面。

![桌面挂件中的早餐、读书、画画、传球、拥抱、跳舞、浇花、合奏和睡眠](docs/desktop-scenes.png)

| 想做什么 | 在哪里操作 |
| --- | --- |
| 临时换个活动 | 点「陪玩」搜索，结束后接回原来的作息 |
| 直接去看星星 | 点「跳时间」，选 20:26 的观星活动。白天直接点望远镜可以看远山 |
| 只看小狗 | 点「静观」隐藏界面，按 H 恢复 |
| 调整镜头 | 拖空地平移，右键拖动旋转，滚轮缩放，双击小狗跟随 |
| 继续原来的进度 | 在「存档」里导出搬家文件，再到桌面版选择文件导入。导入后会另建一间小屋 |

网页版和 Windows 版分别保存。更新前建议先导出进度，尤其是准备移动网页文件或清理浏览器数据时。桌面数据在 `%LOCALAPPDATA%\TwoPupsHome`。搬家文件可能包含私人照片，请自己保管。

## 从源码构建

在仓库根目录执行。使用 Node.js 24 验证过默认构建，渲染库、模型、卡面和音频已随仓库提供。

```powershell
# 生成 两只的家.html
node build.cjs

# Windows x64 下生成 两只的家.exe，同时重建网页
node desktop/build.cjs

# 检查碰撞、反弹、滚动与停稳
node playball/physics.cjs
```

默认构建不需要安装 npm 依赖。桌面构建使用系统 .NET Framework 的 C# 编译器。要运行额外的视野和睡眠检查，请先安装 Edge，执行 `npm ci`，再分别运行 `node playball/vision.cjs` 和 `node playball/sleep.cjs`。

- [home.blend](home.blend) 是可编辑的 Blender 工程。[home.glb](home.glb) 和 [layout.json](layout.json) 需要配套使用。默认构建直接使用现有模型。
- [runtime/rolling.js](runtime/rolling.js) 负责球的运动，[ball-sight.js](runtime/ball-sight.js) 判断能否看见球，[ball-attention.js](runtime/ball-attention.js) 决定每只小狗如何回应。
- [trails](trails) 包含故事毯和跨日互动，[desktop](desktop) 包含 Windows 挂件和客户端。

## 致谢

这是围绕 Maltese 线条小狗创作的非官方同人项目。角色相关权利归原权利人所有。项目代码、角色和美术没有统一授予开源许可。

渲染采用 [Three.js](THREE-LICENSE.txt)，桌面端使用 [Microsoft WebView2](desktop/vendor/LICENSE.txt)。感谢 Kenney 和 Freesound 的录音作者，完整名单见[声音与来源](sounds/NOTICE.md)。
