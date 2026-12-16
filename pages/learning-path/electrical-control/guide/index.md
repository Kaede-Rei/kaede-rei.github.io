---
title: "导读、嵌入式电控系统的统一视图"
layout: "technical-doc"
contentType: "learning-phase"
track: "electrical-control"
phase: "guide"
order: 1
parentLink: "/learning-path/electrical-control"
summary: "以压力调节、底盘里程和主机任务为例，区分目标、观测、设备状态和物理完成条件"
status: "ready"
toc: true
tags: ["嵌入式电控", "学习笔记"]
categories: ["技术积累", "嵌入式电控"]
---

给气路下达 80 kPa 的表压目标，主机立即收到“已受理”的回执

此时阀口可能刚开始改变，容腔压力仍是 65 kPa

把请求、实际施加的输入和物理输出分别记下来，才能回答系统究竟完成了哪一步

## 对象与边界

选一段可压缩气路作为对象，状态可以取容腔表压，输入取阀口实际流量，出口用气是扰动

传感器测得带偏置和噪声的压力，任务限制允许的压力区间、调节时间和阀门开度

改变边界后，阀内的位置伺服也能作为一个有参考、有观测的控制对象

| 对象 | 状态与测量 | 实际输入与约束 | 任务输出 |
| --- | --- | --- | --- |
| 热台 | 台体和工件温度，热电偶测安装点 | 加热功率 W，受供电与散热限制 | 工件温度进入工艺窗口并保持 |
| 电感支路 | 电流 A，由采样电阻和放大器测量 | 电感两端电压 V，受母线与开关状态限制 | 电流纹波和峰值 |
| 直线工位 | 滑台位置与速度，编码器测传动轴 | 驱动力 N，受行程和负载限制 | 工件相对工位的位置 |
| 离散输送工序 | 空闲、进料、到位和移交，限位开关提供事件 | 辊筒启停与夹紧命令，两个动作共用工件 | 工件进入下一站且本站释放 |

连续对象可写成 $\dot x=f(x,u,d)$，传感器给出 $y=h(x,u)+n$，验收量为 $z=g(x,u)$

这里 $x$ 是状态，$d$ 是扰动，$n$ 是测量噪声

轴编码器精确只能保证该轴的测量精度，工件端的间隙、滑动和弹性要沿 $g$ 另行处理

## 六类职责与反馈

![控制系统统一模型，显示目标、实际输入、物理反馈与模块状态](/images/notes/recursive-control/01-control-system.svg)

[查看统一模型原图](/images/notes/recursive-control/01-control-system.svg) · [可递归的闭环控制模型](/posts/notes/可递归的闭环控制模型)

| 职责 | 依据 | 交付 | 压力工位中的实现 |
| --- | --- | --- | --- |
| 模型 | 几何、守恒关系、离线辨识或手册 | 给定输入下的预测和可行范围 | 阀口流量和压力变化的局部关系 |
| 感知 | 采样、时间和标定参数 | 物理量、状态估计及有效性 | ADC → 表压和采样时刻 |
| 执行 | 当前请求、设备能力、资源归属 | 对象上的实际作用，设备受理或限幅状态 | 阀驱动将开度请求换为电流 |
| 控制 | 此刻参考、反馈、模型、上次状态 | 本周期控制请求 | 压差与积分状态决定开度 |
| 规划 | 子目标、时间和能力上限 | 可行设定值或带时标参考 | 以规定升压率达到 80 kPa |
| 任务 | 模式、外部事件、设备和物理结果 | 子目标、转移和完成条件 | 进入保压阶段，满足持续时间后移交 |

模型可以同时服务标定、估计、前馈与规划

固定设定值的局部伺服可以直接接收上层参考

控制更新和状态机可以在同一主循环，多个设备又可以共用一个接口实现

功能职责、代码模块、运行实例、执行上下文与部署设备各回答一个问题

## 部署与一次操作的证据

![主机、MCU 与驱动器在一次压力操作中交换的请求和反馈](/images/learning/electrical-control/deployment.svg)

[查看部署图原图](/images/learning/electrical-control/deployment.svg)

在主机边界，工位调度持有操作编号和任务状态

在 MCU 边界，一份服务状态保存参考、观测和限幅结果，定时器决定控制更新的机会

在驱动器边界，电流反馈闭合局部环

主机要判断保压完成，还要拿到带时间的压力观测

![压力工位的命令、状态回传与实测教学时间轴](/images/learning/electrical-control/operation-time.svg)

[查看命令与反馈时间轴原图](/images/learning/electrical-control/operation-time.svg)

教学条件为目标 80 kPa、允许带 ±2 kPa、带内保持 100 ms，压力以 10 ms 周期采样

0 ms 发请求，2 ms 受理，4 ms 更新输出，120 ms 起每个样本都在带内，220 ms 首次满足保持条件

若 200 ms 样本越界，计时从下一个带内样本重新开始

设备未开放接受值时，该字段记为未知，仍保留上层请求和实测曲线

## 两条工程案例

- **Atlas** 的主机启动入口选择 `direct_odom_competition`，任务机组织操作，通信桥交换命令与状态，MCU 根据模式执行\
  主机请求成功、MCU 处理、机构到位分别取证　[启动入口](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Atlas/blob/d7cb22733262ff9aa33bb591c4164092ea7e60b3/Atlas/chassis-pi-ws/src/app/atlas_competition_bringup/launch/competition_stack.launch.py) · [服务调用与数据流](/learning-path/electrical-control/phase-2/5)
- **Longinus** 的四轮转向驱动提供轮速观测，固定 16 段路线用轮速积分衡量进度，IMU 提供航向参考，四向测距参与局部修正，独立作业测距参与工序触发\
  车体到场地的完整坐标链、安装标定和全状态估计仍需要实测补足　[里程计装配](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Longinus/blob/03a21f23d7d08184ab6a8730baaf2299764166d9/mcu/src/service/assemble/assemble_odom.c) · [设备与项目索引](/learning-path/electrical-control/appendix/d)
