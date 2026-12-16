---
title: "C. 术语与故障索引"
layout: "technical-doc"
contentType: "learning-chapter"
track: "robot-arm-development"
order: 3
parentLink: "/learning-path/robot-arm-development/appendix"
summary: "从术语或故障现象定位相关原理、接口与验证方法"
phase: "appendix"
status: "ready"
toc: true
tags: ["机械臂", "学习笔记"]
categories: ["技术积累", "机械臂系统开发"]
---

## C.1. 术语入口

| 术语 | 阅读时先明确什么 | 正文入口 |
| --- | --- | --- |
| 工艺规格、工作空间、误差预算 | 工件、评价方向、允许误差、节拍及测量位置 | [1](/learning-path/robot-arm-development/phase-1/1) |
| 结构刚度、背隙、平衡机构 | 载荷路径、变形位置及各作用归属 | [2–4](/learning-path/robot-arm-development/phase-1/2) |
| 零位与编码器映射 | 电机侧、关节侧、方向、比例和装配基准 | [3](/learning-path/robot-arm-development/phase-1/3)、[6.1](/learning-path/robot-arm-development/phase-2/6#_6-1-%E9%A9%B1%E5%8A%A8%E6%A8%A1%E5%BC%8F%E4%B8%8E%E7%89%A9%E7%90%86%E9%87%8F%E6%98%A0%E5%B0%84) |
| URDF、运动链、坐标变换 | 关节轴、参考点、表达系和变换方向 | [4.1](/learning-path/robot-arm-development/phase-2/4#_4-1-%E7%A9%BA%E9%97%B4%E8%A1%A8%E7%A4%BA%E4%B8%8E%E6%9C%BA%E6%9E%84%E6%8F%8F%E8%BF%B0) |
| 正逆运动学、雅可比、奇异性 | 输入状态、逆解分支、输出速度或力的表达 | [4.2](/learning-path/robot-arm-development/phase-2/4#_4-2-%E8%BF%90%E5%8A%A8%E5%AD%A6%E4%B8%8E%E9%9D%99%E5%8A%9B%E5%AD%A6) |
| 惯性张量、动力学、传动模型 | 质量归属、参考点、惯量表达系、平衡与摩擦 | [4.3](/learning-path/robot-arm-development/phase-2/4#_4-3-%E5%8A%A8%E5%8A%9B%E5%AD%A6%E3%80%81%E4%BC%A0%E5%8A%A8%E4%B8%8E%E8%BD%BD%E8%8D%B7%E6%A8%A1%E5%9E%8B) |
| 标定、辨识、可辨识性 | 采样条件、未知参数、激励和独立验证数据 | [4.4](/learning-path/robot-arm-development/phase-2/4#_4-4-%E5%87%A0%E4%BD%95%E6%A0%87%E5%AE%9A%E4%B8%8E%E5%8F%82%E6%95%B0%E8%BE%A8%E8%AF%86) |
| 状态估计、滤波、偏置 | 原始测量、模型预测、估计值与时刻 | [5.1](/learning-path/robot-arm-development/phase-2/5#_5-1-%E5%85%B3%E8%8A%82%E7%8A%B6%E6%80%81%E4%B8%8E%E4%BC%A0%E6%84%9F%E5%99%A8%E5%A4%84%E7%90%86) |
| 工件位姿与持物状态 | 物体身份、观测依据和未知状态 | [5.2–5.3](/learning-path/robot-arm-development/phase-2/5#_5-2-%E8%A7%86%E8%A7%89%E6%B5%8B%E9%87%8F%E4%B8%8E%E5%B7%A5%E4%BB%B6%E5%AE%9A%E4%BD%8D) |
| 手眼关系、曝光对齐与场景更新 | 标定配置、成像时刻、坐标链和附着关系 | [4.4](/learning-path/robot-arm-development/phase-2/4#_4-4-%E5%87%A0%E4%BD%95%E6%A0%87%E5%AE%9A%E4%B8%8E%E5%8F%82%E6%95%B0%E8%BE%A8%E8%AF%86)、[5.4](/learning-path/robot-arm-development/phase-2/5#_5-4-%E6%97%B6%E9%97%B4%E5%AF%B9%E9%BD%90%E3%80%81%E4%BF%A1%E6%81%AF%E8%9E%8D%E5%90%88%E4%B8%8E%E5%9C%BA%E6%99%AF%E6%9B%B4%E6%96%B0)、[10](/learning-path/robot-arm-development/phase-3/10) |
| CSP、CSV、CST、混合命令 | 上层输入、驱动内部作用和可用反馈 | [6.1](/learning-path/robot-arm-development/phase-2/6#_6-1-%E9%A9%B1%E5%8A%A8%E6%A8%A1%E5%BC%8F%E4%B8%8E%E7%89%A9%E7%90%86%E9%87%8F%E6%98%A0%E5%B0%84) |
| 设备状态机、同步、锁存 | 连接、使能、模式、命令生效与反馈时刻 | [6.2–6.3](/learning-path/robot-arm-development/phase-2/6#_6-2-%E8%AE%BE%E5%A4%87%E9%80%9A%E4%BF%A1%E4%B8%8E%E9%A9%B1%E5%8A%A8%E7%8A%B6%E6%80%81%E6%9C%BA) |
| 请求值、接受值、实测值 | 命令在哪一步受限，反馈实际证明了什么 | [6.4](/learning-path/robot-arm-development/phase-2/6#_6-4-%E6%89%A7%E8%A1%8C%E8%83%BD%E5%8A%9B%E4%B8%8E%E5%8F%8D%E9%A6%88) |
| 串级控制、前馈、抗饱和 | 内外环输入输出、补偿归属和实际限制 | [7.1–7.2](/learning-path/robot-arm-development/phase-2/7#_7-1-%E5%85%B3%E8%8A%82%E4%BC%BA%E6%9C%8D%E4%B8%8E%E8%BD%A8%E8%BF%B9%E8%B7%9F%E8%B8%AA) |
| 力控制、阻抗、导纳、力位混合 | 控力方向、让步关系和接触模式 | [7.3–7.4](/learning-path/robot-arm-development/phase-2/7#_7-3-%E5%8A%9B%E6%8E%A7%E5%88%B6%E4%B8%8E%E6%9F%94%E9%A1%BA%E6%8E%A7%E5%88%B6) |
| 视觉伺服、拖动示教与切换 | 参考来源、反馈条件与控制器状态交接 | [7.5](/learning-path/robot-arm-development/phase-2/7#_7-5-%E8%A7%86%E8%A7%89%E4%BC%BA%E6%9C%8D%E3%80%81%E6%8B%96%E5%8A%A8%E7%A4%BA%E6%95%99%E4%B8%8E%E6%8E%A7%E5%88%B6%E5%99%A8%E5%88%87%E6%8D%A2) |
| 路径、轨迹、配时与优化 | 几何与时间中哪些量可以变化，约束施加在哪里 | [8.1–8.3](/learning-path/robot-arm-development/phase-2/8#_8-1-%E8%A7%84%E5%88%92%E9%97%AE%E9%A2%98%E4%B8%8E%E5%87%A0%E4%BD%95%E5%8F%AF%E8%A1%8C%E6%80%A7) |
| 在线缩放、重规划与接续 | 当前运动状态、参考时钟、导数及过渡段 | [8.4](/learning-path/robot-arm-development/phase-2/8#_8-4-%E5%9C%A8%E7%BA%BF%E8%BF%90%E5%8A%A8%E4%B8%8E%E8%BD%A8%E8%BF%B9%E4%BA%A4%E6%8E%A5) |
| 技能、状态机、行为树、任务规划 | 前置条件、持续条件、事件、资源与完成证据 | [9.1–9.3](/learning-path/robot-arm-development/phase-2/9#_9-1-%E6%8A%80%E8%83%BD%E4%B8%8E%E5%B7%A5%E8%89%BA%E6%9D%A1%E4%BB%B6) |
| 取消、恢复与人工接管 | 运动退出、当前持物、控制权与下一动作条件 | [9.4](/learning-path/robot-arm-development/phase-2/9#_9-4-%E4%BB%BB%E5%8A%A1%E6%81%A2%E5%A4%8D%E4%B8%8E%E4%BA%BA%E5%B7%A5%E6%8E%A5%E7%AE%A1)、[12](/learning-path/robot-arm-development/phase-3/12) |
| SIL、PIL、HIL | 用模型替代了什么、真实代码在哪运行、时间怎样推进 | [13](/learning-path/robot-arm-development/phase-4/13) |
| 日志回放与轨迹复现 | 重建历史判断，或按当前条件重新执行运动 | [14](/learning-path/robot-arm-development/phase-4/14) |
| 定位误差、重复性、任务成功率 | 工况、测点、样本单位、重试与人工介入口径 | [15](/learning-path/robot-arm-development/phase-4/15) |

## C.2. 从现象找检查入口

| 现象 | 先对照的量或记录 | 正文入口 |
| --- | --- | --- |
| 加载后编码器变化很小，工具端偏移 | 电机侧与输出侧测点、力臂、结构与传动变形 | [2–3](/learning-path/robot-arm-development/phase-1/2) |
| 换工具后重力补偿或定位改变 | TCP、工具质量与质心、安装关系和实际生效配置 | [3–4](/learning-path/robot-arm-development/phase-1/3)、[11](/learning-path/robot-arm-development/phase-3/11)、[15](/learning-path/robot-arm-development/phase-4/15) |
| 单个姿态运动学正确，其他姿态偏差大 | 零位、轴线、变换方向、几何参数与独立验证点 | [4](/learning-path/robot-arm-development/phase-2/4) |
| 静止视觉定位准，运动时抓偏 | 曝光与关节状态配对，正反运动和静止对照，外参配置 | [5.4](/learning-path/robot-arm-development/phase-2/5#_5-4-%E6%97%B6%E9%97%B4%E5%AF%B9%E9%BD%90%E3%80%81%E4%BF%A1%E6%81%AF%E8%9E%8D%E5%90%88%E4%B8%8E%E5%9C%BA%E6%99%AF%E6%9B%B4%E6%96%B0)、[10](/learning-path/robot-arm-development/phase-3/10)、[14](/learning-path/robot-arm-development/phase-4/14) |
| 裁剪、缩放或深度对齐后坐标跳变 | 像素坐标、图像流、内参、畸变和变换链 | [5.2](/learning-path/robot-arm-development/phase-2/5#_5-2-%E8%A7%86%E8%A7%89%E6%B5%8B%E9%87%8F%E4%B8%8E%E5%B7%A5%E4%BB%B6%E5%AE%9A%E4%BD%8D)、[10](/learning-path/robot-arm-development/phase-3/10) |
| 通信正常，设备仍不运动 | 网络状态、驱动使能、实际模式、许可与目标接受状态 | [6.2](/learning-path/robot-arm-development/phase-2/6#_6-2-%E8%AE%BE%E5%A4%87%E9%80%9A%E4%BF%A1%E4%B8%8E%E9%A9%B1%E5%8A%A8%E7%8A%B6%E6%80%81%E6%9C%BA) |
| 力矩请求异常增大 | 完整请求与增量的约定、基准控制和补偿的合成位置 | [6.3](/learning-path/robot-arm-development/phase-2/6#_6-3-%E5%91%A8%E6%9C%9F%E6%89%A7%E8%A1%8C%E4%B8%8E%E5%91%BD%E4%BB%A4%E4%BA%A4%E6%8E%A5)、[附录、A](/learning-path/robot-arm-development/appendix/a) |
| 增益提高后误差或振动反而增大 | 请求与接受值、饱和时间、执行滞后、噪声与采样 | [6–7](/learning-path/robot-arm-development/phase-2/6) |
| 接触后出现振荡 | 力反馈年龄、接触刚度、控制周期、增益和执行条件 | [7.3–7.4](/learning-path/robot-arm-development/phase-2/7#_7-3-%E5%8A%9B%E6%8E%A7%E5%88%B6%E4%B8%8E%E6%9F%94%E9%A1%BA%E6%8E%A7%E5%88%B6) |
| 规划点无碰撞，执行中接近障碍 | 平滑、插值、配时和接续后的最终运动及工具持物模型 | [8](/learning-path/robot-arm-development/phase-2/8) |
| 轨迹变速后前馈不匹配或出现突变 | 参考时钟及速度、加速度导数，连接段边界条件 | [8.3–8.4](/learning-path/robot-arm-development/phase-2/8#_8-3-%E6%9B%B2%E7%BA%BF%E3%80%81%E9%85%8D%E6%97%B6%E4%B8%8E%E8%BD%A8%E8%BF%B9%E4%BC%98%E5%8C%96) |
| 关节跟踪正常，但任务抓空 | 工件身份和时刻、抓姿、工具反馈与独立持物观测 | [5、9、14](/learning-path/robot-arm-development/phase-2/5) |
| 持物途中取消后状态混乱 | 取消受理与终态、实际速度、持物证据、场景和载荷 | [9.4](/learning-path/robot-arm-development/phase-2/9#_9-4-%E4%BB%BB%E5%8A%A1%E6%81%A2%E5%A4%8D%E4%B8%8E%E4%BA%BA%E5%B7%A5%E6%8E%A5%E7%AE%A1)、[14](/learning-path/robot-arm-development/phase-4/14) |
| 手柄重连后突然运动 | 初始化状态、输入事件、重新对齐及命令所有权 | [12](/learning-path/robot-arm-development/phase-3/12) |
| 仿真与实机响应不同 | 同一输入下的模型、驱动内环、限幅、采样及物理时间 | [13](/learning-path/robot-arm-development/phase-4/13)、[附录、B](/learning-path/robot-arm-development/appendix/b) |
| 日志显示成功，工件实际未到位 | 软件回执、实物测量、数据缺失和任务完成条件 | [14–15](/learning-path/robot-arm-development/phase-4/14) |

同一个现象可能对应几种原因，先从表里找出能把它们区分开的一组观测，再沿记录往回查，看实测结果从哪一刻开始偏离预期
