---
title: "E. 术语与故障索引"
layout: "technical-doc"
contentType: "learning-chapter"
track: "electrical-control"
phase: "appendix"
order: 5
parentLink: "/learning-path/electrical-control/appendix"
summary: "从一个混淆的术语或一个现场现象，找到下一项可区分的观测"
status: "ready"
toc: true
tags: ["嵌入式电控", "学习笔记"]
categories: ["技术积累", "嵌入式电控"]
---

## E.1. 容易混用的量

| 术语 | 含义 | 回查 |
| --- | --- | --- |
| 请求、接受、实测 | 上层意图、设备承诺、对象观测 | [统一视图](/learning-path/electrical-control/guide)、[执行接口](/learning-path/electrical-control/phase-3/9) |
| 入口、实例、后端 | 调用形式、独立状态、具体实现 | [模块与接口](/learning-path/electrical-control/phase-2/4) |
| 样本年龄、延迟、抖动 | 取数时距采样的时长、两事件间隔、时间间隔的变化 | [运行时间](/learning-path/electrical-control/phase-2/6) |
| 平滑、估计 | 从邻近观测提取趋势、结合模型和观测推断状态 | [信号与估计](/learning-path/electrical-control/phase-3/8) |
| 路径、轨迹、参考 | 几何位置集合、带时标的演化、控制器本拍使用的期望值 | [规划](/learning-path/electrical-control/phase-4/11) |
| 事件、转移、动作 | 输入的离散事实、活动路径的变化、周期性执行的回调 | [层级状态机](/learning-path/electrical-control/phase-4/12) |

## E.2. 按现象查找

| 现象 | 第一项对照观测 | 对应章节 |
| --- | --- | --- |
| 收到同样的字节但换算出极大正值 | 符号位、宽度和字节序 | [C 与数值表示](/learning-path/electrical-control/phase-1/1) |
| MCU 能发送，远端偶尔收不到末字节 | 发送移位完成时刻与 RS-485 方向切换沿 | [通信外设](/learning-path/electrical-control/phase-1/2) |
| 电机启动时设备复位 | 板端供电和复位脚同次触发波形 | [供电与板级测量](/learning-path/electrical-control/phase-1/3) |
| 程序单步正常，全速运行丢状态 | 发布批次、只读视图寿命和 ISR 到任务的交接 | [服务间数据流](/learning-path/electrical-control/phase-2/5) |
| 轨迹端点正确，中途加速度过大 | 路径曲率、时间律和采样间隔 | [参考生成](/learning-path/electrical-control/phase-4/11) |
| 压力上升慢且积分持续增大 | 请求与实际接受值、供电、阀口上限 | [控制与饱和](/learning-path/electrical-control/phase-4/10) |
| 文件读回上次的内容 | DMA 缓冲归属、缓存行和文件同步 | [存储专题](/learning-path/electrical-control/topics/storage) |
| 偶发重复触发或暂停后误动作 | 单步事件序列、动作次数、当前物理状态 | [HFSM](/learning-path/electrical-control/phase-4/12)、[故障定位](/learning-path/electrical-control/phase-5/14) |
| 修改参数后旧数据回放结果变化 | 单位、配置格式、运行时参数快照 | [版本与复测](/learning-path/electrical-control/phase-5/15) |
