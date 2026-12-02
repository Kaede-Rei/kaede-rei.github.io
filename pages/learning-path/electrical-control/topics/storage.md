---
title: "存储与文件系统"
layout: "technical-doc"
contentType: "learning-chapter"
track: "electrical-control"
phase: "topics"
order: 4
parentLink: "/learning-path/electrical-control/topics"
summary: "从记录持久化到块介质，核对 FatFs 挂载、SDMMC 和 Cortex-M7 缓存交接"
status: "ready"
toc: true
tags: ["嵌入式电控", "学习笔记"]
categories: ["技术积累", "嵌入式电控"]
---

同一份日志写入返回成功，复位后却读不到最后一条

写入可能还在应用缓冲、FatFs 扇区缓存或介质内部

验证要经过关闭、重新挂载和冷启动这几个不同边界

## 1. 介质、块设备与记录

内部 Flash 通常按页或扇区擦除，再按规定粒度编程，需记录耐擦写次数

EEPROM 适合小批参数，仍有写入等待时间与寿命

SD 卡以逻辑块接口隐藏内部擦写和重映射，顺序写吞吐与最坏单次写延迟是两项独立指标

一次配置可含格式版本、长度、序号、负载和校验

两份槽位轮换时，先完成新内容再写提交标识，恢复时只选格式与校验正确的最新记录

日志可以分批顺序写，把采样线程与慢速介质拆开，按现场允许丢失的最后几条记录选择同步频率　[参数与版本](/learning-path/electrical-control/phase-5/15)

## 2. FatFs 的调用链

应用用文件名操作 `f_open`、`f_write`、`f_sync` 和 `f_close`

FatFs 向端口层调用 `disk_initialize/read/write/ioctl`，后者负责扇区号、字节范围、超时和真实传输完成

检查返回的 FRESULT 与实际读写字节数，满卷可能出现短写

R0.15 的 `f_mount(&volume, "0:", 1)` 注册持久的 FATFS 工作区并立即尝试挂载

最后一个参数为 0 时是延迟挂载，注册成功可早于介质就绪

工作区需一直存活到卸载

文件仍打开时重新挂载会使已有对象失效

上层 GUI 的 `S:/` 是 LVGL 文件驱动盘符，要经端口映射到 FatFs 的 `0:/`　[FatFs 挂载接口](https://elm-chan.org/fsw/ff/doc/mount.html)

![旧 STM32H743 笔记中 FatFs 长文件名和扇区参数的 CubeMX 截图](/images/learning/electrical-control/topics-fatfs-cubemx.png)

旧版 STM32H743 配置截屏中，长文件名工作缓冲放在栈上，最小和最大扇区大小分别设为 512 和 1024

移植时核对实际 FatFs 修订、`ffconf.h`、块设备扇区大小及任务栈余量

图中选项是当时的配置记录　[查看原图](/images/learning/electrical-control/topics-fatfs-cubemx.png)

## 3. SDMMC 与 Cortex-M7 D-cache

H743 上的 SDMMC 时钟树、数据线宽度、卡类型和可访问 SRAM 区域须与板卡匹配

先确认 1 位模式下卡初始化和已知扇区读回，再切换 4 位，检查每条数据线与卡侧协商

高层看到目录损坏时，先用同一扇区的已知图样比较 CPU 侧、DMA 缓冲和介质实际数据

| 数据方向 | 交给 DMA 前 | 传输完成后 |
| --- | --- | --- |
| CPU 写缓冲，DMA 读取并送卡 | 将写回型缓存的脏行 clean 到 RAM，按端口要求同步，再启动 DMA | 等待完成再复用缓冲 |
| DMA 从卡写入 RAM，CPU 读取 | 使用 DMA 可达、独占完整缓存行的缓冲，先消除旧脏行，防止后续回写覆盖接收数据 | 完成后 invalidate，再由 CPU 读取 |
| 非缓存 DMA 区域 | MPU 配置匹配实际地址与大小，交接时按驱动要求排序访问 | 保持缓冲所有权，等 DMA 完成后使用 |

Cortex-M7 的典型缓存行长为 32 B，维护范围按实际内核与 CMSIS 要求对齐到完整行

若用户缓冲未对齐或与其他变量共享一行，可在块驱动中用对齐的中转缓冲分批搬运

全局关缓存可用作区分实验，最终配置还需验证 DMA 可达性、缓存行边界、时序和性能　[ST AN4839](https://www.st.com/resource/en/application_note/an4839-level-1-cache-on-stm32f7-series-and-stm32h7-series-microcontrollers-stmicroelectronics.pdf)

## 4. 介质拔出、共享与复测

下段节选自内存盘实验，在格式化完成后强制挂载并创建文件

静态的 `volume` 保存卷状态，`file` 持有当前文件，`bytes` 接收实际写入长度

```c
assert(f_mount(&volume, "0:", 1) == FR_OK);
assert(f_open(&file, "0:/LOG.TXT", FA_CREATE_ALWAYS | FA_WRITE) == FR_OK);
assert(f_write(&file, record, sizeof record - 1, &bytes) == FR_OK && bytes == sizeof record - 1);
assert(f_close(&file) == FR_OK);
```

文件系统由单个服务拥有时，记录线程和 GUI 均通过服务请求访问

允许多个任务直接操作时，按所用 FatFs 版本配置卷锁并核对端口层并发限制

若同一介质作为 USB MSC 导出给主机，本地先结束访问和卸载，主机释放后再本地挂载

桌面 C 实验使用 FatFs R0.15 和 2 MiB 内存块设备，给内存数组格式化，立即挂载，写入 7 字节 `25.0 C\n`，关闭、卸载、重新挂载并逐字节校验

Windows x64、MinGW GCC 15.1.0 输出 `FatFs remount: 7 bytes; contents=25.0 C`

SD 卡写延迟、断电持久性和缓存一致性待板测，记录卡型号、介质批次、时钟、线宽、缓存属性和最长写延迟　[完整 C 程序](/files/electrical-control/hw-lab/storage.c) · [下载示例包](/files/electrical-control/hw-lab.zip)
