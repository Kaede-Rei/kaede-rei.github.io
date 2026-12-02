---
title: "三、模型、感知与执行"
layout: "technical-doc"
contentType: "learning-phase"
track: "electrical-control"
phase: "phase-3"
order: 4
parentLink: "/learning-path/electrical-control"
summary: "用标定参数把码值换成物理量，以模型估计状态，再将控制请求送达具体设备"
status: "ready"
toc: true
tags: ["嵌入式电控", "学习笔记"]
categories: ["技术积累", "嵌入式电控"]
---

小车停在标记点上，轮速读数回到零，但位置积分可能已经漂移

第 7 章把轮速、尺寸和车体运动写成带单位的关系，第 8 章解释采样、航向与测距各自约束的状态，第 9 章追踪请求怎样经总线到达驱动器

把三处时间戳排在一起，才有条件解释一次跟踪偏差
