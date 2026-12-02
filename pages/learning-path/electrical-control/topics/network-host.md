---
title: "网络与主机协同"
layout: "technical-doc"
contentType: "learning-chapter"
track: "electrical-control"
phase: "topics"
order: 5
parentLink: "/learning-path/electrical-control/topics"
summary: "从 MCU 与网络模块的连接，追踪 MQTT 消息、主机服务与跨节点结果"
status: "ready"
toc: true
tags: ["嵌入式电控", "学习笔记"]
categories: ["技术积累", "嵌入式电控"]
---

温度曲线停在 25 °C，可能是温度稳定，也可能是连接断开后界面一直显示旧读数

上报应同时带采样时间、序号、单位和质量，主机按到达时间计算链路活动，按采样时间显示数据年龄

## 1. 连接与协议边界

STM32 可经 UART 连接 ESP8266 等网络模块，也可由带网络接口的主控运行协议栈

依次核对串口收发、Wi-Fi 关联、IP 地址、DNS、TCP 建连、TLS（启用时）及应用会话

每一步都可单独观察，例如串口回包说明模块有响应，MQTT 的 CONNACK 才描述与代理建立会话的结果

直接以太网接入时，MAC/PHY 描述链路，IP 决定寻址，TCP 提供有序字节流

应用需定义长度、编码和消息边界

远程操作的调用方、设备标识和操作权限由应用配置管理，网络重连和设备重新上电分别计数

## 2. 物模型和消息

温度可作只读属性，设定温度可作读写属性，校零可作服务，超温变化可作事件

属性或服务编码为 JSON 时，字段名、类型、单位、缺失值和版本都属于接口

MQTT 负责主题与消息传递，平台物模型把消息映射到产品定义

旧笔记中的 STM32、ESP8266 与 OneNET 组合可沿这条边界接入　[原有物联网实验课程](https://www.bilibili.com/video/BV1HH4y1o7EN/)

教学消息给定一次采样，`{"seq":42,"sample_ms":1210,"temp_c":25.0,"valid":true}` 表示设备本地时间 1210 ms 的观测

主机本地钟不能直接相减求单程网络时延，需同步时钟并记录误差，或由同一侧测往返时间

## 3. MQTT 会话与远程操作

QoS 0 为至多一次，QoS 1 为至少一次，因此同一条消息可能重复

QoS 2 在协议交换中处理重复，应用业务仍需定义请求与执行结果的关系

保留消息适合当前状态，动作指令要考虑新订阅者接收旧消息的行为

区分代理确认、设备受理与物理完成，按设备会话和业务请求号关联结果　[OASIS MQTT 3.1.1](https://docs.oasis-open.org/mqtt/mqtt/v3.1.1/mqtt-v3.1.1.html)

以设置记录周期为例，主机提交 `period_ms=500`，设备检查范围并返回本次接受值，下一条状态消息给出生效配置及修订号

请求重发时可按同一序号返回上一次结果

重新上线后读取当前配置、最后操作号和设备启动标识，再重建主机视图

## 4. Atlas 的主机桥与验证

Atlas 的 Pi 通信桥将 MCU 的串行状态与里程计转换为 ROS 2 话题，将主机速度请求、机械臂目标和吸盘服务转换成线协议

MCU 端装配串口回调，协议层和主机任务各自持有自己的状态

追踪一次操作时，应在主机服务、桥接发送、MCU 受理与设备反馈各记录同一标识　[Atlas 主机通信桥](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Atlas/blob/d7cb22733262ff9aa33bb591c4164092ea7e60b3/Atlas/chassis-pi-ws/src/mcu_comm_bridge/README.md) · [MCU 串口装配](https://github.com/AgroTech-SCAU/Competition-Robot-2026-Atlas/blob/d7cb22733262ff9aa33bb591c4164092ea7e60b3/Atlas/chassis_control_code/src/service/assemble/assemble_pi_comms.c)

复测时先让模拟客户端向本地代理上报已知序列，制造一次重连和一次相同请求号的重复上报，比较代理日志、应用接受次数和设备状态

接入实际板卡后再记录序列间隔、断线时长和首个新样本到达时间　[跨设备联调](/learning-path/electrical-control/phase-5/13)
