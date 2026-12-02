---
title: "F. 参考资料"
layout: "technical-doc"
contentType: "learning-reference"
track: "electrical-control"
phase: "appendix"
order: 6
parentLink: "/learning-path/electrical-control/appendix"
summary: "通信、运行、控制与规划的一手资料，参考文章勘误和 HFSM 版本维护项"
status: "ready"
toc: true
tags: ["嵌入式电控", "学习笔记"]
categories: ["技术积累", "嵌入式电控"]
---

## F.1. 通信与外设

| 材料 | 可查问题 |
| --- | --- |
| [TI RS-485 Basics](https://www.ti.com/lit/wp/slla545/slla545.pdf) | 差分电气连接、总线两端的终端和空闲偏置 |
| [ST AN5348，FDCAN 外设](https://www.st.com/resource/en/application_note/dm00625700-fdcan-peripheral-on-stm32-devices-stmicroelectronics.pdf) · [STM32G474E-EVAL 经典 CAN 帧示例](https://github.com/STMicroelectronics/STM32CubeG4/tree/master/Projects/STM32G474E-EVAL/Examples/FDCAN/FDCAN_Classic_Frame_Networking) | 控制器资源、消息 RAM 与 STM32 上的帧收发 |
| [Microchip，How USB Works](https://developerhelp.microchip.com/xwiki/bin/view/applications/usb/how-it-works/) · [USB-IF 设备类](https://usb.org/defined-class-codes) | 主机调度、描述符、设备类、接口及端点 |
| [EtherCAT 实现指南 ETG.2200](https://www.ethercat.org/download/documents/ETG2200_V3i2i3_G_R_EtherCATImplementationGuide.pdf) · [Beckhoff 同步模式](https://infosys.beckhoff.com/content/1033/ethercatsystem/2469122443.html) | 主站、ESC 与本地应用分工，过程数据及生效时刻 |

## F.2. 程序与实时运行

[MCU C 架构设计](/posts/notes/MCU%20C%20架构设计：产品、组件与平台的职责划分)给出服务、装配、算法与设备族的职责　[关于 C 语言模拟 OOP 的设计边界](/posts/notes/关于%20C%20语言模拟%20OOP%20的设计边界)和[X-Macro + 单例模式](/posts/notes/X-Macro%20+%20单例模式)分别对应状态实例及单一条目派生

单核调度、线程生命周期、进程资源和协作式挂起分别可查 [FreeRTOS 调度](https://www.freertos.org/Documentation/02-Kernel/02-Kernel-features/01-Tasks-and-co-routines/04-Task-scheduling)、[CMSIS-RTOS2 线程](https://arm-software.github.io/CMSIS_6/latest/RTOS2/group__CMSIS__RTOS__ThreadMgmt.html)、[Microsoft 进程与线程](https://learn.microsoft.com/en-us/windows/win32/procthread/about-processes-and-threads)与 [MicroPython asyncio](https://docs.micropython.org/en/latest/library/asyncio.html)

CPU 与外设搬运的并行关系见 [ST AN2548，STM32 DMA](https://www.st.com/resource/en/application_note/an2548-introduction-to-dma-controller-for-stm32-mcus-stmicroelectronics.pdf)

## F.3. 控制与规划

[可递归的闭环控制模型](/posts/notes/可递归的闭环控制模型)讨论对象边界、父子参考与物理反馈　[机械臂控制笔记](/learning-path/robot-arm-development/phase-2/7)涉及前馈、交互与控制器交接，[机械臂规划笔记](/learning-path/robot-arm-development/phase-2/8)给出路径、配时、约束及在线接续

- [MIT Underactuated Robotics · LQR](https://underactuated.mit.edu/lqr.html) 对应二次代价、Riccati 关系与反馈增益
- [MIT Underactuated Robotics · Trajectory Optimization](https://underactuated.mit.edu/trajopt.html) 对应离散动态约束、预测时域与滚动求解
- [Modern Robotics 第 9 章](https://modernrobotics.northwestern.edu/chapters/chapter9/) 对应路径参数、时间缩放和轨迹生成
- [Ruckig 文档](https://docs.ruckig.com/) 对应带当前速度、加速度与目标状态的在线参考输入

## F.4. 参考文章勘误

以下位置以本站[《层级状态机》](/posts/notes/层级状态机)原文为索引

可运行的改写见[第 12 章](/learning-path/electrical-control/phase-4/12)

| 原文位置 | 校正 |
| --- | --- |
| 状态表说明，约第 198 行 | 条目表可派生名称、声明、父子拓扑和回调绑定，转移规则、运行路径与完成条件仍由回调和事件序列决定 |
| 第 219 行附近的事件枚举 | 状态表按 `SX` 展开，事件表另按 `EX` 展开，事件枚举包含完整的右花括号、类型名与分号 |
| 两个第 6 节，约第 276 行起 | 顶层编号重复<br>“核心对象”的各子标题也需要跟随父标题重新编号 |
| `HfsmMachine`，约第 289 行 | 当前状态、当前回调状态、用户上下文和队列属于核心实例，初始状态与启动标志由包装层管理 |
| `HfsmEvent`，约第 310 行 | 事件保存编号和载荷，忽略、已处理或转移目标由 `HfsmResult` 表达 |

## F.5. HFSM 下载包维护记录

| 位置 | 当前版本行为与后续维护项 |
| --- | --- |
| `hfsm_core.c` 的祖先目标转移 | 退出到祖先时进入路径为空，当前状态指针仍可能保留为已退出的子状态<br>换版时增加“叶 → 祖先”的状态与回调回归 |
| `hfsm_core.c` 的批量处理 | 先出队再检查处理限额，达到限额时可能取走后一事件<br>持续在回调中补投可覆盖该边界 |
| 包内 README 的快速开始路径 | 该版未附 `examples/quick_start.c`<br>本站另发[教学示例包](/files/electrical-control/hfsm-lab.zip)，内核下载及校验值见附录 D |
| `hfsm.h` 的构建期绑定 | 在启动前完成父子关系和回调绑定，直接持有状态指针的设置函数依赖这一调用约定<br>处理回调签名以 `hfsm_core.h` 的类型定义为准 |

内核维护时分别记录新包哈希、配置与回归输出，保留对本次教学基准的引用
