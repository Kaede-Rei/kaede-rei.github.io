---
title: "RTOS 机制与实践"
layout: "technical-doc"
contentType: "learning-chapter"
track: "electrical-control"
phase: "topics"
order: 6
parentLink: "/learning-path/electrical-control/topics"
summary: "从 Cortex-M 上下文切换到队列、优先级反转、任务栈与实际调度条件"
status: "ready"
toc: true
tags: ["嵌入式电控", "学习笔记"]
categories: ["技术积累", "嵌入式电控"]
---

UART 已经收完一块数据，解析任务仍未运行

先确定中断有没有发出通知、任务是否进入就绪队列，再检查高优先级工作和临界区占用

唤醒与开始执行之间的间隔，就是调度链需要解释的部分

## 1. 任务状态与上下文

典型单核 Cortex-M FreeRTOS 固件共享地址空间，每个任务有自己的栈、任务入口、优先级和 TCB

异常入口由硬件保存规定的寄存器，典型 Cortex-M 移植在 PendSV 中保存其余需要保存的上下文，选择下一任务后恢复

FPU 的附加现场与实际端口及浮点使用有关

BL 指令更新 LR，嵌套调用的返回地址和局部对象位置由 ABI、寄存器分配和优化决定

![FreeRTOS 任务的就绪、运行、阻塞与挂起，源自旧学习笔记，图内标注百问网](/images/learning/electrical-control/topics-rtos-states.png)

阻塞任务等待事件或期限，挂起任务等待显式恢复

任务调度只能在当前可运行者中选择

图来自旧 RTOS 笔记，保留图内百问网署名　[查看原图](/images/learning/electrical-control/topics-rtos-states.png)

## 2. Tick、抢占和空闲任务

`configTICK_RATE_HZ` 决定常规 tick 周期，例如给定 250 Hz 则一 tick 为 4 ms

`configUSE_PREEMPTION=1` 时高优先级任务就绪可引发抢占

相同优先级多个任务同时就绪且启用 `configUSE_TIME_SLICING`，才会因 tick 轮转

任务主动阻塞或让出也会改变执行者

即使节拍在走，阻塞中的任务仍需等到事件或超时

Idle Task 优先级最低，调度器没有更高优先级就绪任务时可以运行它

在配置启用 `configUSE_IDLE_HOOK` 时，空闲任务执行到钩子才调用它，钩子须保持可返回并避免阻塞

空闲任务还会处理部分删除任务的延后回收

周期逻辑用绝对上次唤醒基准调度可减少执行耗时引入的累积漂移，定时器服务回调的响应还受其线程优先级和队列积压影响　[FreeRTOS 调度](https://www.freertos.org/Documentation/02-Kernel/02-Kernel-features/01-Tasks-and-co-routines/04-Task-scheduling) · [Idle Task](https://github.freertos.org/Documentation/02-Kernel/02-Kernel-features/01-Tasks-and-co-routines/15-Idle-task)

## 3. 中断到线程的交接

ISR 用端口允许的 `...FromISR` 接口发通知或送队列项，按端口约定请求在异常返回时切换到刚就绪的更高优先级任务

能调用内核 API 的中断必须满足端口的优先级配置

Cortex-M 的 NVIC 数值越小通常代表抢占优先级越高，还要核对优先级有效位数与分组

| 机制 | 传递内容与适用情形 | 易混点 |
| --- | --- | --- |
| 队列 | 逐项复制固定大小对象，接收者可阻塞等待 | 队列复制指针时，所指缓冲需另定寿命 |
| 二值信号量 | “发生过”一次，可用于 ISR 通知线程 | 多次 give 可能合并，无持有者 |
| 计数信号量 | 累积可用资源或事件计数至容量 | 饱和时不能继续累计 |
| 互斥锁 | 由持锁任务释放，保护多步共享访问 | 支持优先级继承，避免在 ISR 中取锁 |
| 任务通知与事件组 | 通知一个任务或组合多个条件位 | 位标志会合并重复事件，逐条载荷用队列 |

队列集可等待多条队列或信号量，返回就绪成员后再从对应成员取数据

单生产者、单消费者环形队列仍需正确发布索引并处理回绕

多个生产者需另行协调

## 4. 优先级反转、内存与移植

低优先级 L 持有互斥锁，高优先级 H 阻塞等锁，此时中优先级 M 的计算可进一步推迟 L

优先级继承让 L 暂以较高优先级运行直至满足内核的降级条件，缩短被 M 插队的时间

控制锁内操作的长度，避免锁内等待外设和相反次序嵌套取锁，才能约束 H 的等待时间

静态创建任务时由调用方提供栈数组和 TCB 存储，动态创建取决于所选堆实现

`pvPortMalloc` 的申请长度按字节计

原生 FreeRTOS 任务栈深度和高水位以 `StackType_t` 元素计，换算时乘以端口字长

总剩余堆量不能单独说明最大可分配连续块

测栈要覆盖深层错误报告、中断压力和浮点路径

移植依次确认端口、堆方案、系统节拍来源、SVC/PendSV 向量和中断优先级

## 5. 运行记录

教学工况给定每 4 ms 收到一帧，解析每帧 CPU 工作量 0.5 ms

单看这一项平均利用率为 12.5%

若消费者有一次 20 ms 的停顿，从空队列开始可能累积约 5 帧，边界上同时到达和消费时需按实际先后核算

复测记录 ISR 进入、通知完成、解析开始与结束的时间，队列峰值、丢弃次数及任务栈高水位　[多任务与时间](/learning-path/electrical-control/phase-2/6) · [时序与性能](/learning-path/electrical-control/phase-5/14)
