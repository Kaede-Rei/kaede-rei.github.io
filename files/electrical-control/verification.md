# 嵌入式电控学习笔记验证记录

记录日期为 2026-12-02，环境为 Windows x64
项目案例按固定提交阅读，教学程序在桌面运行
目标板和整机的测量字段见第 13–15 章

## 示例与输入

| 实验 | 环境、输入和检查 |
| --- | --- |
| 架构与运行 | MinGW GCC 15.1.0，C11，编译并运行设备接口与多实例示例，Python 3.14.3 运行固定时序，最大响应 980 µs，最大年龄 2250 µs |
| HFSM | 用站点 hfsm.zip 解压所得内核编译两个教学程序，比较事件序列、活动路径、回调次序、暂停队列、复位和两个实例的独立状态 |
| 硬件接口 | GCC 15.1.0，理想 ADC 输入 2048 得 1650 mV，示例 RTU 回包读数 250，错误校验与截断输入分别检查 |
| 图形与存储 | LVGL 8.3.11 使用桌面显示回调检查事件、缩放 384 和角度 450，FatFs R0.15 在内存块设备写入 7 字节，重新挂载并核对读回值 |
| 轮速记录 | Python 3.14.3 读取 wheel.csv，32 位时间回绕，重复序号 101，序号 102 缺失，5 个新样本的平均年龄 3.6 ms，最终位移 0.012 m |
| 模型、估计、控制与规划 | 输入和初值见数值包说明，计算结果见 results.json，C11 PID 示例限幅前请求峰值 3 W，接受功率上限 1.5 W，最终温升 0.993032 K |

## 项目与硬件记录

Atlas 的 main 和 Longinus 的 codex/wheel-laser-map-run 分支在本轮检查时分别指向 d7cb22733262ff9aa33bb591c4164092ea7e60b3、03a21f23d7d08184ab6a8730baaf2299764166d9
HFSM 的站点下载包与 Longinus SDK gitlink 分别记录
板端供电、真实总线波形、传感器安装外参和整机误差需使用对应硬件测量

## 站点构建与浏览结果

2026-12-02 在 Windows x64 使用 Node 22.22.2、Valaxy 0.28.4 和仓库现有依赖，运行 `node node_modules/valaxy/bin/valaxy.mjs build --ssg`，退出码为 0

| 检查 | 本轮结果 |
| --- | --- |
| 静态文档 | 36 个电控页面均有 HTML，包含首页、导读、5 个主线分组、15 章、6 篇专题、6 篇附录及专题和附录目录 |
| 链接与资源 | 检查页面 HTML 中的 3775 处站内链接或图片引用，覆盖 238 个不同的片段目标和 46 项资源，缺失目标为 0 |
| 数学 | 电控页面渲染 388 个公式，其中 16 个行间式，KaTeX 严格解析通过，整站日志另有机械臂既有公式中顿号与“放”字的数学排版提示 |
| 浏览和导航 | Edge 158.0.4370.45，在 1440 × 900 和 390 × 844 各打开 36 个电控页和 4 个机械臂页，核对面包屑、前后篇、侧栏、移动抽屉和页内跳转，未发现页面级横向溢出、控制台错误或本地资源请求失败 |
| 旧地址 | 12 个旧页及相应的 12 个 `/index` 别名逐个跳转成功并保留查询串，84 个旧标题和阶段书签逐个打开，均到达相应页面或实际标题，电控首页及分组的 `/index` 入口另行刷新确认 |
| 下载 | 5 组压缩包与公开源文件对应，数值包在空目录复算得到相同的 10 幅 SVG 和全部非计时输出，MPC 桌面求解 120 拍，该次中位 24.2 µs、最大 62.7 µs |

### 旧页面去向

以下路径相对于 `/learning-path/electrical-control`

| 旧页面 | 新入口 | 拆分后的内容 |
| --- | --- | --- |
| `/1` | `/phase-1/1` | 单片机实验与第 2 章互链 |
| `/2` | `/phase-1/2` | 电路和 PCB 转至第 3 章 |
| `/3-1`、`/4-1` | `/phase-4/10` | 滤波与 Kalman 转至第 8 章，建模与规划分别见第 7、11 章 |
| `/3-2` | `/phase-3/9` | 通信外设见第 2 章 |
| `/3-3`、`/4-4` | `/topics/embedded-vision` | OpenMV、K230、图像变换与量化推理 |
| `/3-4` | `/phase-1/3` | 供电、布线、驱动与实测 |
| `/3-5` | `/phase-2/6` | RTOS 内核进入专题 |
| `/4-2` | `/topics/gui` | SDMMC、FatFs 和 D-cache 的旧标题直达存储专题 |
| `/4-3` | `/topics/network-host` | 网络、主机协同与跨节点记录 |
| `/5` | `/phase-2/4` | 装配与运行在第 5、6 章，状态机在第 12 章，调试与版本见第 14、15 章 |

### 文件归属

| 内容 | 仓库位置 |
| --- | --- |
| 正文、分组、专题、附录及勘误 | `pages/learning-path/electrical-control/`，文章勘误和 HFSM 内核维护记录见 `appendix/references/index.md` |
| 配图 | `public/images/learning/electrical-control/`，导读沿用 `public/images/notes/recursive-control/01-control-system.svg` |
| 实验 | `public/files/electrical-control/` 中的 `arch-lab`、`hfsm-lab`、`hw-lab`、`numerics`、`replay`，各自附独立压缩包 |
| 路线与目录 | `theme/utils/electrical-control.ts`、`learning.ts`、`learning-content.ts`、`technical-documents.ts` 与生成的 `.valaxy/route-map.d.ts` |
| 阅读导航 | `layouts/technical-doc.vue`、`components/TechnicalDocumentTree.vue`、`components/LearningOutline.vue` |
| 静态重定向、历史标题与入口别名 | `data/redirects.ts`、`data/electrical-bookmarks.ts`、`site.config.ts`、`setup/main.ts` |
