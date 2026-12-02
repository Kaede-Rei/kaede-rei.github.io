---
title: "嵌入式电控"
layout: "technical-doc"
contentType: "learning-route"
track: "electrical-control"
order: 1
parentLink: "/learning-path"
summary: "从开发与机电基础到系统联调，沿一条命令追踪计算、设备动作与物理结果"
status: "ready"
toc: true
tags: ["嵌入式电控", "学习笔记"]
categories: ["技术积累", "嵌入式电控"]
---

同一条命令要过三道关：程序算出了什么，设备接受并施加了什么，对象最终怎样变化

以这三个问题串起 C、MCU、板级电路、软件运行和闭环控制，再用可回放的数据检查结论

从[统一视图](/learning-path/electrical-control/guide)进入五组正文

已有工程问题时，可以从现象反查：[报文正常但数据变旧](/learning-path/electrical-control/phase-5/14)、[请求返回后设备仍在运动](/learning-path/electrical-control/phase-3/9)、[重新上电后结果不一致](/learning-path/electrical-control/phase-5/15)

文中的项目案例定位到 Atlas 和 Longinus 的固定提交

数值实验给出输入、初始条件和运行方法，板级观测保留测点与待填字段　[案例版本与设备](/learning-path/electrical-control/appendix/d) · [接口与记录格式](/learning-path/electrical-control/appendix/c)
