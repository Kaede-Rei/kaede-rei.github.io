---
title: "二、软件架构与运行基础"
layout: "technical-doc"
contentType: "learning-phase"
track: "electrical-control"
phase: "phase-2"
order: 3
parentLink: "/learning-path/electrical-control"
summary: "从接口与状态实例出发，分清装配、服务调用、执行上下文和数据生效时刻"
status: "ready"
toc: true
tags: ["嵌入式电控", "学习笔记"]
categories: ["技术积累", "嵌入式电控"]
---

同一总线上挂两台电机，程序只需一套公共操作，但每台设备都有自己的反馈和在途命令

第 4 章确定入口、实例和端口，第 5 章把实例绑定到产品并将观测传给消费者，第 6 章给这条调用链加上时间

代码中的一次返回、调度器的一次唤醒和设备的一次更新可以落在三个时刻
