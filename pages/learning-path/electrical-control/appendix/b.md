---
title: "B. 工程环境与版本"
layout: "technical-doc"
contentType: "learning-chapter"
track: "electrical-control"
phase: "appendix"
order: 2
parentLink: "/learning-path/electrical-control/appendix"
summary: "用编译命令、链接产物、固件版本和主机启动入口还原一次运行"
status: "ready"
toc: true
tags: ["嵌入式电控", "学习笔记"]
categories: ["技术积累", "嵌入式电控"]
---

## B.1. 从源文件到板上程序

主机上的 C 教学程序由本机编译器生成可执行文件

MCU 固件则必须选择目标内核、指令集、浮点 ABI、启动文件和链接脚本

构建结束保存 ELF、Map 与下载镜像

Map 用于查静态对象归属和内存区域，ELF 带符号可将现场程序计数器还原为函数或行，原始二进制下载时还需给出装载地址

```sh
git rev-parse HEAD
git status --short
git submodule status --recursive
gcc --version
```

若版本包含本地修改，另外保存对应改动

使用 SDK 生成器时保存输入配置和生成器版本，一次重新生成可能同时改变引脚复用、时钟树、驱动代码与构建文件

## B.2. 下载与调试

连接调试器后先读目标标识和复位原因，核对链接地址与下载范围

在复位处理、时钟配置、外设初始化和应用首轮依次设断点，可查出程序最远走到哪里

读取外设状态寄存器前查清读清除等副作用

断点停住 CPU 时外设和外部设备可能继续运行，观察实时延迟改用时间戳或 GPIO 边沿

## B.3. 教学环境与工程环境

| 记录对象 | 对照入口 | 可复现的证据 |
| --- | --- | --- |
| 桌面 C | 第 1、4、12 章的示例与构建说明 | 输入、退出码、逐步结果或回调序列 |
| 数值实验 | 第 7、8、10、11 章的脚本、参数和图 | 固定初值及输入产生的数值结果 |
| 主机与 MCU | 固定提交的启动文件、配置和固件入口 | 选择的后端、启用的设备和任务 |
| 目标板与整机 | 板卡修订、固件哈希、接线、仪器和载荷 | 电压波形、设备生效时刻、独立物理结果 |

本轮桌面构建、示例复测和浏览器检查的版本与结果见<a href="/files/electrical-control/verification.md" download>验证记录</a>

目标板实验按[系统集成](/learning-path/electrical-control/phase-5/13)的测点记录

## B.4. 站点构建

站点使用 Valaxy 0.28.4，依赖由 pnpm 锁文件固定

在仓库根目录安装依赖后，执行静态生成

页面路由与 Markdown 的文件位置对应，发布目录为 `dist`

```sh
pnpm install --frozen-lockfile
node node_modules/valaxy/bin/valaxy.mjs build --ssg
```

检查静态站时，服务器应支持扩展名省略的 HTML 路径

直接刷新章页、含片段的旧书签和附录下载分别验证不同的资源解析过程　[参数与复测](/learning-path/electrical-control/phase-5/15)
