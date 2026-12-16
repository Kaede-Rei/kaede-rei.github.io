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

要比较执行器响应、联调消息接口，还是复现相机看到的场景，先确定想检验的对象和接口，再选平台

仿真可以跑在开发电脑上，最后控制机械臂的仍可以是 MCU，平台版本、物理与渲染后端、桥接组件和示例要配套使用

各平台沿用[第 13 节](/learning-path/robot-arm-development/phase-4/13)的模型和时序约定；配重按实际随动关系计入质量属性，弹簧等按力元或等效广义力表达；核对后端已实现的作用，再补充当前模型所需的项

保留模型与配置、命令和反馈含义、各模块周期及时间基准，以及正常和异常运行记录；视觉数据沿用[第 10 节](/learning-path/robot-arm-development/phase-3/10)的时间、标定和坐标约定，比较指标沿用对应主题的定义

## B.2. MuJoCo 实践

用 MJCF 组织刚体、关节、惯性、碰撞体和约束；转换已有模型后，用已知姿态、静态受力和简单运动检查几何、运动关系与质量属性，对应[4.1–4.3](/learning-path/robot-arm-development/phase-2/4#_4-1-%E7%A9%BA%E9%97%B4%E8%A1%A8%E7%A4%BA%E4%B8%8E%E6%9C%BA%E6%9E%84%E6%8F%8F%E8%BF%B0)和[第 13 节](/learning-path/robot-arm-development/phase-4/13)

同样写入 `ctrl`，执行器收到的是什么？以位置执行器为例，它把 `ctrl` 解释为位置目标

把 `ctrl`、`actuator_force` 和 `qfrc_actuator` 放在一起比较，沿控制输入、执行器力、传动到关节广义力的顺序，逐步核对增益、传动和限制怎样改变结果 [[mujoco]](https://mujoco.readthedocs.io/en/stable/modeling.html)

从控制回调或步进接口接入后，可以比较补偿、阻抗和接触响应，改变步长、积分器或求解参数时，分开记录求解器调用反馈函数的次数和离散控制器更新内部状态的次数

**周期算例**　物理步长为 $0.5\ \mathrm{ms}$、控制周期为 $2\ \mathrm{ms}$，每次更新控制量，仿真要往前走四个物理步

在 $0、2、4\ \mathrm{ms}$ 等控制时刻采样、更新一次积分项与历史缓存，然后在随后的四步里保持命令，求解器在步内可以多次计算不改变内部状态的连续反馈函数，离散状态仍只按约定的采样时刻更新

RK4 对连续反馈的积分包含步内多次求值，控制回调中的积分和历史更新要与这一机制协调；采用 `mj_step1`／`mj_step2` 拆分接口时，核对实际使用的积分器；通过控制更新记录和物理步数验证这些条件[[mujoco-simulation]](https://mujoco.readthedocs.io/en/stable/programming/simulation.html#simulation-loop)

先用单关节或简化模型比较补偿开关、输出限制和接触前后的响应，再组织整臂、工具与工件场景；检查无界面与可视运行使用相同的模型、时间和接口配置

## B.3. Gazebo 实践

用 SDF 组织机器人和世界，检查运动链、惯性、碰撞、资源引用与场景关系；配置系统插件、传感器和工具模拟，明确命令输入、反馈来源及设备状态

用消息接口或 ROS 2 桥接连接模块时，核对消息类型、方向、频率、时间戳与仿真时钟，并跟踪坐标、单位和模式怎样传到使用数据的模块[[gazebo]](https://gazebosim.org/docs/latest/ros2_integration/)

选一次同时用到感知、规划、运动和工具的任务，先保存正常运行的记录，再分别观察暂停、复位、消息迟到和反馈中断时队列、缓存与任务状态的变化

如果工具模型按逻辑条件返回“已抓取”，要把这个条件记作仿真假设，实际能否夹稳还得靠相应的物理模型或实物试验判断

## B.4. Isaac Sim 实践

用 USD 组织资产、层级、引用和变换，核对导入的关节、惯性和碰撞；配置关节系统与驱动时明确外部控制器和默认驱动分别承担的反馈与补偿作用

给相机一个位置已知的目标，先核对图像定位和深度重建结果，再改变遮挡或光照作对照，每条观测都要能查到内参、光学坐标系、处理状态和采样事件，成像、渲染完成和消息到达的时刻分别记录

通过脚本或桥接组织物理、传感和渲染更新，确认控制挂接的事件；降低渲染频率、关闭界面或增加传感负载后，核对控制周期、观测使用和资源消耗[[isaacsim]](https://docs.isaacsim.omniverse.nvidia.com/latest/index.html)

连接真实控制硬件时，分别说明模型替代的对象和真实接口，按对象计算与通信时序选择同步步进、PIL 或 HIL；无界面运行用于批量实验，实时闭环条件按[第 13 节](/learning-path/robot-arm-development/phase-4/13)检验
