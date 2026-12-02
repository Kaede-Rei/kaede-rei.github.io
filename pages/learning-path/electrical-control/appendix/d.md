---
title: "D. 设备与项目索引"
layout: "technical-doc"
contentType: "learning-chapter"
track: "electrical-control"
phase: "appendix"
order: 4
parentLink: "/learning-path/electrical-control/appendix"
summary: "按版本和职责回查 Atlas、Longinus、HFSM 下载包和通用设备实例"
status: "ready"
toc: true
tags: ["嵌入式电控", "学习笔记"]
categories: ["技术积累", "嵌入式电控"]
---

## D.1. 项目快照

| 项目 | 分支 | 固定提交或版本 |
| --- | --- | --- |
| Atlas | `main` | [d7cb22733262ff9aa33bb591c4164092ea7e60b3](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Atlas/tree/d7cb22733262ff9aa33bb591c4164092ea7e60b3) |
| Longinus | `codex/wheel-laser-map-run` | [03a21f23d7d08184ab6a8730baaf2299764166d9](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Longinus/tree/03a21f23d7d08184ab6a8730baaf2299764166d9) |
| Longinus 外部控制 SDK | 主仓的子模块指针 | `71b9fbf1bc2ec876fb899cc63cfde0c888515c96` |
| 站点 HFSM | [教学内核压缩包](/files/hfsm.zip) | SHA-256 `8E5A76EC30DFD11605B5B6FE57F13A87FC6AF4B020F522ADD8BDF4196D8A18F1` |

## D.2. Atlas 的节点与设备

| 入口 | 可定位的行为 |
| --- | --- |
| [主机启动](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Atlas/blob/d7cb22733262ff9aa33bb591c4164092ea7e60b3/Atlas/chassis-pi-ws/src/app/atlas_competition_bringup/launch/competition_stack.launch.py) · [比赛配置](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Atlas/blob/d7cb22733262ff9aa33bb591c4164092ea7e60b3/Atlas/chassis-pi-ws/src/app/atlas_competition_bringup/config/competition.yaml) | 启动参数和配置均指向 `direct_odom_competition`，Nav2 相关依赖和可选代码按所选入口解释 |
| [主机任务机](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Atlas/blob/d7cb22733262ff9aa33bb591c4164092ea7e60b3/Atlas/chassis-pi-ws/src/app/atlas_mission_yasmin/src/machine.cpp) · [任务运行](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Atlas/blob/d7cb22733262ff9aa33bb591c4164092ea7e60b3/Atlas/chassis-pi-ws/src/app/atlas_mission_yasmin/src/runtime.cpp) | 状态和操作顺序、结果与任务推进 |
| [通信桥](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Atlas/blob/d7cb22733262ff9aa33bb591c4164092ea7e60b3/Atlas/chassis-pi-ws/src/mcu_comm_bridge/src/mcu_comm_bridge_node.cpp) · [PC 后端](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Atlas/blob/d7cb22733262ff9aa33bb591c4164092ea7e60b3/Atlas/chassis-pc-ws/scripts/backend.py) | 主机与 MCU 间的数据收发、复用和状态呈现 |
| [MCU 周期入口](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Atlas/blob/d7cb22733262ff9aa33bb591c4164092ea7e60b3/Atlas/chassis_control_code/src/app/entry.h) · [模式和动作分派](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Atlas/blob/d7cb22733262ff9aa33bb591c4164092ea7e60b3/Atlas/chassis_control_code/src/app/app_runtime.c) | 输入采集、模式处理、控制请求和反馈 |
| [底盘装配](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Atlas/blob/d7cb22733262ff9aa33bb591c4164092ea7e60b3/Atlas/chassis_control_code/src/service/assemble/assemble_chassis.c) · [机械臂装配](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Atlas/blob/d7cb22733262ff9aa33bb591c4164092ea7e60b3/Atlas/chassis_control_code/src/service/assemble/assemble_arm.c) | 设备绑定、实例归属及接口边界 |

## D.3. Longinus 的观测与运行

| 入口 | 可定位的行为 |
| --- | --- |
| [周期入口](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Longinus/blob/03a21f23d7d08184ab6a8730baaf2299764166d9/mcu/src/app/entry.h) · [应用运行](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Longinus/blob/03a21f23d7d08184ab6a8730baaf2299764166d9/mcu/src/app/app_runtime.c) | 500 Hz 基准和分频，反馈、模型及应用的调用时机 |
| [底盘装配](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Longinus/blob/03a21f23d7d08184ab6a8730baaf2299764166d9/mcu/src/service/assemble/assemble_chassis.c) · [里程装配](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Longinus/blob/03a21f23d7d08184ab6a8730baaf2299764166d9/mcu/src/service/assemble/assemble_odom.c) | 四轮转向驱动，当前配置 `wheel_only=true` |
| [里程观测](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Longinus/blob/03a21f23d7d08184ab6a8730baaf2299764166d9/mcu/src/service/odom.c) | 轮速更新、样本年龄、独立 IMU 航向信息 |
| [四向测距装配](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Longinus/blob/03a21f23d7d08184ab6a8730baaf2299764166d9/mcu/src/service/assemble/assemble_laser.c) · [作业测距装配](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Longinus/blob/03a21f23d7d08184ab6a8730baaf2299764166d9/mcu/src/service/assemble/assemble_work_laser.c) | 局部距离参考和工序触发对应不同通道 |
| [分段路线](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Longinus/blob/03a21f23d7d08184ab6a8730baaf2299764166d9/mcu/src/app/map_route.c) · [路段定义](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Longinus/blob/03a21f23d7d08184ab6a8730baaf2299764166d9/mcu/src/app/map_route.h) | 固定 16 段及各段所需的速度与条件 |

场地原点、所有传感器的安装变换及误差、外部基准轨迹仍需成套记录

里程积分、局部测距修正和独立航向各有适用边界

高级估计、优化控制和在线轨迹在相应章节用独立教学数据验证

## D.4. 从器件回到知识点

| 器件或通路 | 板上条件 | 应用侧接口 |
| --- | --- | --- |
| STM32 UART、RS-485 收发器、CAN/FDCAN | 引脚、时钟、方向、终端与波形 | 帧边界、地址、反馈年龄 |
| 电机与编码器、总线舵机 | 母线、逻辑电平、供电与回流 | 模式、单位、请求、接受和实测 |
| IMU、距离传感器 | 安装姿态、测量时刻、有效范围 | 航向参考、质量和任务条件 |
| USB 设备、EtherCAT 从站 | 端点或 ESC/PDI，与 MCU 应用交接 | 应用报告或周期过程数据 |

[通信外设](/learning-path/electrical-control/phase-1/2) · [执行接口](/learning-path/electrical-control/phase-3/9) · [电机专题](/learning-path/electrical-control/topics/motor-motion)
