---
title: "电机与运动系统"
layout: "technical-doc"
contentType: "learning-chapter"
track: "electrical-control"
phase: "topics"
order: 1
parentLink: "/learning-path/electrical-control/topics"
summary: "用电流、编码器和传动关系追踪驱动器内环与机械负载"
status: "ready"
toc: true
tags: ["嵌入式电控", "学习笔记"]
categories: ["技术积累", "嵌入式电控"]
---

电流已经到设定值，输出轴仍在加速

电流、力矩、速度和位置依次经过电磁与机械过程，各自有不同的时间尺度

驱动器反馈中的“位置”还需注明轴侧、方向、零点和时间戳

## 1. 电气方程与机械负载

在永磁电机的简化等效轴上，$u=Ri+L\,di/dt+k_e\omega$，其中 $u$ 为电压，$i$ 为电流，$\omega$ 为电机轴角速度，单位依次为 V、A 和 rad/s

提高转速后反电动势升高，固定母线电压能维持的电流会下降

机械侧 $J\dot\omega=\tau_e-\tau_L-b\omega$，分别考虑转动惯量、负载力矩和黏性摩擦

给定教学常数 $k_t=0.10$ N·m/A、电流 2 A、减速比 10、正向效率 0.8，稳态忽略其他损失时电机力矩为 0.20 N·m，输出轴可得 1.6 N·m

常数的电流口径要与驱动器一致，例如相峰值和相有效值之间有比例差异

温升取决于持续电流及散热

## 2. 编码器、电流采样与换相

若解码后每电机转有 $N_c$ 个计数，经过 $\Delta t$ 秒累计 $\Delta c$ 个计数，平均轴速为 $2\pi\Delta c/(N_c\Delta t)$ rad/s

低速时增量较小，可延长观测窗或对脉冲间隔计时

跨一圈差分先处理模回绕，再检查相邻采样间的最大物理转角，防止跳过半圈后的方向歧义

无刷电机换相需要电角度

电角度等于机械角乘极对数再加电气零位偏置

相序、传感器方向与该偏置共同决定力矩方向

相电流经采样电阻和放大器进入 ADC，采样时刻需避开开关边沿并落在可观测导通窗口

采到的偏置会在变换后成为周期误差

## 3. FOC 与内外环

FOC 用 Clarke 变换将三相电流投影到静止两轴，再按转子电角度用 Park 变换得到旋转坐标中的 $i_d,i_q$

在表贴式永磁电机、磁链近似恒定且远离弱磁区时，$i_q$ 主要控制力矩

电流环根据参考与实测输出两轴电压，经逆变换和调制形成 PWM

母线电压、最大电流和采样周期限制内环输出

速度环把速度误差变成力矩或电流请求，位置环再给速度参考

选择设备内部位置模式时，主控给位置和速度上限，内环实现在驱动器内

选择电流接口时，主控需明确上层速度或位置闭环的采样来源、饱和与超时条件　[控制方法与离散实现](/learning-path/electrical-control/phase-4/10)

## 4. 传动、同步与检验

教学给定两台电机的输出轴均需转过 90°，减速比分别为 10 和 20，同步完成要求的电机位移分别为 900° 和 1800°

共同的时间律可以让两端相位一致，各轴还需按可达电机速度与加速度校验

间隙、柔性和不同反馈延迟会令机械端错位，位置误差应换算到同一轴侧比较

Longinus 将 DM 转向与 DJI 驱动分成两条总线，输出轴目标对应不同设备模式，反馈时间分别记录

台架复测可锁定一项变量，逐步确认编码器一圈计数、减速比、正负方向、电流与输出速度，再在负载下观察同步误差　[Longinus 底盘装配](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Longinus/blob/03a21f23d7d08184ab6a8730baaf2299764166d9/mcu/src/service/assemble/assemble_chassis.c) · [执行接口](/learning-path/electrical-control/phase-3/9) · [多输出配时](/learning-path/electrical-control/phase-4/11)
