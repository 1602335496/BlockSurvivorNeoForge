# 方块幸存者 · NeoForge 1.21.1

这是《方块幸存者》网易基岩版组件的 Java 版移植工程，目标为 Minecraft Java Edition 1.21.1 + NeoForge 21.1.268。需要 Java 21。

## 在 Windows 上构建

1. 安装 Java 21 JDK 和 Minecraft 1.21.1 的 NeoForge。
2. 在本目录打开 PowerShell 或命令提示符。
3. 执行 gradlew.bat build。
4. 成品位于 `build/libs/blocksurvivor-1.1.4.jar`。

首次构建需要网络下载 Gradle 和 Minecraft/NeoForge 开发依赖。

## 安装

把 `blocksurvivor-1.1.4.jar` 放入 Minecraft 实例的 `mods` 文件夹，同一实例只启用一个版本。单人游戏只需客户端安装，多人游戏需要服务器和每位玩家的客户端都安装此模组。

进入世界时，如果随身没有游戏书，会自动领取一本；背包已满时，书会掉在脚边。手持游戏书右键或输入 /survivor 均可开始。输入 /survivorbook 可额外领取一本。/survivorend 关闭游戏屏幕。管理员可用 /survivorunlockall 解锁自己的全部角色，也可以用 /survivorunlockall <玩家> 解锁指定在线玩家。

菜单里用方向键或 WASD 移动高亮框，也可以用 Tab 和 Shift+Tab 逐项切换。按 Enter 激活高亮按钮。

战斗中按住 Minecraft 的移动键（默认 WASD）或方向键移动，可斜向走动。武器自动攻击附近敌人。Esc 暂停或继续，有多页武器时按 Tab 翻页。关卡之间可在商店购买装备，奖券可在补给柜兑换奖励。

## 项目内容

- NeoForge 模组源码、资源注册、屏幕、指令和服务器侧奖券处理。
- 原组件的 PNG 资源，以及从原 Python 数据表导出的角色、武器、道具、敌人、升级和波次 JSON，见 src/main/resources/assets/blocksurvivor/。
- 原行为包和 Python 核心代码副本，见 source_reference/。
- 已知差异和待验证内容见 PORTING_STATUS.md。

原组件没有自定义方块、实体或合成配方；游戏书和三种奖券是它的自定义物品。奖券通过游戏进度获得，而不是合成。
