---
title: "B. 仿真平台对照"
layout: "technical-doc"
contentType: "learning-chapter"
track: "robot-arm-development"
order: 2
parentLink: "/learning-path/robot-arm-development/appendix"
summary: "按验证问题选择仿真平台，核对模型、接口、时间与实际物理作用"
phase: "appendix"
status: "ready"
toc: true
tags: ["机械臂", "学习笔记"]
categories: ["技术积累", "机械臂系统开发"]
---

## B.1. 按当前问题选择平台

| 平台 | 正文入口 | 实践内容 | 主要工作 |
| --- | --- | --- | --- |
| MuJoCo | [4、6–8、13](/learning-path/robot-arm-development/phase-2/4) | 动力学、执行器、传动和接触控制 | 物理参数、命令映射、控制采样与数值求解 |
| Gazebo | [5–6、8–14](/learning-path/robot-arm-development/phase-2/5) | 传感器、设备接口、规划与整机软件联调 | 模型、插件、消息桥接和仿真时间 |
| Isaac Sim | [5、7–8、10、13–14](/learning-path/robot-arm-development/phase-2/5) | 场景、机器人、相机及系统测试 | 资产、物理、传感、渲染和计算资源 |

平台按要检验的对象和接口选择；仿真运行在开发端，最终控制器仍可采用 MCU；确定平台版本、物理与渲染后端、桥接组件和配套示例，使用相互匹配的配置

各平台沿用[第 13 节](/learning-path/robot-arm-development/phase-4/13)的模型和时序约定；配重按实际随动关系计入质量属性，弹簧等按力元或等效广义力表达；核对后端已实现的作用，再补充当前模型所需的项

保留模型与配置、命令和反馈含义、各模块周期及时间基准，以及正常和异常运行记录；视觉数据沿用[第 10 节](/learning-path/robot-arm-development/phase-3/10)的时间、标定和坐标约定，比较指标沿用对应主题的定义

## B.2. MuJoCo 实践

用 MJCF 组织刚体、关节、惯性、碰撞体和约束；转换已有模型后，用已知姿态、静态受力和简单运动检查几何、运动关系与质量属性，对应[4.1–4.3](/learning-path/robot-arm-development/phase-2/4#_4-1-%E7%A9%BA%E9%97%B4%E8%A1%A8%E7%A4%BA%E4%B8%8E%E6%9C%BA%E6%9E%84%E6%8F%8F%E8%BF%B0)和[第 13 节](/learning-path/robot-arm-development/phase-4/13)

沿控制输入、执行器力、传动和关节广义力检查命令链；`ctrl` 的含义由执行器模型决定，例如位置执行器将 `ctrl` 解释为位置目标；比较 `ctrl`、`actuator_force` 和 `qfrc_actuator` 时，说明增益、传动和限制怎样参与映射[[mujoco]](https://mujoco.readthedocs.io/en/stable/modeling.html)

连接控制回调或步进接口，比较补偿、阻抗和接触响应；调整步长、积分器或求解参数时，分别记录离散控制器的状态更新与求解器对反馈函数的求值

**周期算例**：物理步长为 $0.5\ \mathrm{ms}$、控制周期为 $2\ \mathrm{ms}$ 时，在 $0、2、4\ \mathrm{ms}$ 等控制时刻采样状态、更新一次积分项和历史缓存，并保持命令经过随后四个物理步；无副作用的连续反馈函数可以由求解器在子阶段多次求值，离散内部状态按约定采样时刻推进

RK4 对连续反馈的积分包含步内多次求值，控制回调中的积分和历史更新要与这一机制协调；采用 `mj_step1`／`mj_step2` 拆分接口时，核对实际使用的积分器；通过控制更新记录和物理步数验证这些条件[[mujoco-simulation]](https://mujoco.readthedocs.io/en/stable/programming/simulation.html#simulation-loop)

先用单关节或简化模型比较补偿开关、输出限制和接触前后的响应，再组织整臂、工具与工件场景；检查无界面与可视运行使用相同的模型、时间和接口配置

## B.3. Gazebo 实践

用 SDF 组织机器人和世界，检查运动链、惯性、碰撞、资源引用与场景关系；配置系统插件、传感器和工具模拟，明确命令输入、反馈来源及设备状态

用消息接口或 ROS 2 桥接连接模块时，核对消息类型、方向、频率、时间戳与仿真时钟，并跟踪坐标、单位和模式怎样传到使用数据的模块[[gazebo]](https://gazebosim.org/docs/latest/ros2_integration/)

围绕一次感知、规划、运动和工具动作的组合任务联调；保存正常过程，再检查暂停、复位、消息延迟和反馈中断下的队列、缓存与任务状态；若工具模型以逻辑条件产生“已抓取”，将该逻辑条件作为仿真假设记录，实际夹持稳定性由相应物理模型或实物试验评价

## B.4. Isaac Sim 实践

用 USD 组织资产、层级、引用和变换，核对导入的关节、惯性和碰撞；配置关节系统与驱动时明确外部控制器和默认驱动分别承担的反馈与补偿作用

配置相机、深度、光照和材质，以已知位置目标检查图像定位和深度重建，再改变遮挡或光照作对照；每条观测均关联对应的内参、光学坐标帧、处理状态和采样事件，成像事件与渲染完成、消息到达分别记录

通过脚本或桥接组织物理、传感和渲染更新，确认控制挂接的事件；降低渲染频率、关闭界面或增加传感负载后，核对控制周期、观测使用和资源消耗[[isaacsim]](https://docs.isaacsim.omniverse.nvidia.com/latest/index.html)

连接真实控制硬件时，分别说明模型替代的对象和真实接口，按对象计算与通信时序选择同步步进、PIL 或 HIL；无界面运行用于批量实验，实时闭环条件按[第 13 节](/learning-path/robot-arm-development/phase-4/13)检验
