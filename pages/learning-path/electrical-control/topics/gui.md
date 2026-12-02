---
title: "图形界面与交互"
layout: "technical-doc"
contentType: "learning-chapter"
track: "electrical-control"
phase: "topics"
order: 3
parentLink: "/learning-path/electrical-control/topics"
summary: "以 LVGL 8.3.11 追踪输入事件、对象状态、局部刷新与显示完成"
status: "ready"
toc: true
tags: ["嵌入式电控", "学习笔记"]
categories: ["技术积累", "嵌入式电控"]
---

温控面板按下“应用”后，按钮能立即响应，测量值却只能随下一批采样更新

界面分别保存编辑中的设定值、已提交请求和设备返回值

提交后显示等待状态，收到同序号的操作结果才更新已应用值

## 1. 显示端口与刷新周期

LVGL 8.3.11 中，显示端口注册分辨率、绘图缓冲、刷新回调

库根据失效区域把像素绘入缓冲，再将区域与像素指针交给 `flush_cb`

同步拷贝结束即可调用 `lv_disp_flush_ready()`，异步 SPI/DMA 传输则在硬件完成后通知，归还缓冲的时刻决定下一次绘制能否安全复用它

给定 320×240 RGB565 显示，每像素 2 字节，全屏需要 153600 B

取 320×20 像素的条带缓冲，一块需要 12800 B，两块需要 25600 B，可在驱动支持时交叠绘制和传输

全屏 30 Hz 的纯像素吞吐为 4.608 MB/s，命令和空闲间隙再占一部分带宽

测量时记录实际刷新区域与传输完成时间

## 2. 触摸、按键、旋钮与页面

输入设备的读回调把触摸位置和按下/释放状态交给 LVGL

屏幕旋转后应同步处理触摸坐标与校准

按键按逻辑键值映射，旋钮将编码器增量与确认键交给焦点组

采样消抖和长按重复属于输入策略，设备动作结果由业务服务发布

界面由父子对象树组成

列表页用 Flex 排列按钮，参数页用 Grid 对齐标签与读数

多级菜单可把项目、目标页和动作编号放入稳定表，在按钮上关联事件数据，事件回调只传递这一项操作

删除父对象会连同子对象释放，页面销毁时一并解除长期订阅，回调持有的指针需与页面寿命一致

## 3. 心跳、线程与数据同步

`lv_tick_inc(elapsed_ms)` 提供经过的毫秒数，`lv_timer_handler()` 处理输入、动画和刷新

单一界面线程定期运行 handler，采集线程通过队列送来温度及采样时刻，由界面线程调用对象 API

若多个线程直接访问对象树，所有此类调用和 handler 都要由同一把互斥锁保护

v8 文档将 tick 递增和显示传输完成通知列为可从中断调用的特例　[LVGL 8 的运行系统说明](https://docs.lvgl.io/8.3/porting/os.html)

滑块的值变化可以高频发生，提交按钮才生成操作序号

故障时同时记录原始输入、LVGL 事件类型、请求序号及设备反馈

这样能区分触摸坐标反向、事件处理两次和设备拒绝设定三种现象

## 4. 图片、缩放与动画

本版图片对象构造为 `lv_img_create(parent)`

编译期图片描述符传 `&descriptor`，文件源传已注册驱动可识别的路径字符串（例如 `"S:/icon.bin"`）

额外压缩格式还需对应解码器

zoom 的 256 是原尺寸，384 表示 150%，参数 150 则约为 58.6%

angle 每单位为 0.1°，450 表示 45°，45 表示 4.5°

pivot 使用图片自身坐标，图片像素格式须支持变换　[v8.3.11 图片 API](https://github.com/lvgl/lvgl/blob/v8.3.11/src/widgets/lv_img.h)

调整透明度或循环切换帧图时，需保留源数据与图片描述符的寿命

动画可用时间参数、执行回调和目标对象描述，每帧只改变所需属性

源文件重写后按源失效相应图像缓存，再刷新相关对象

解码缓存、绘图缓冲和外部存储的容量分开统计，文件系统使用见[存储与文件系统](/learning-path/electrical-control/topics/storage)

## 5. 桌面事件与移植验证

实验程序在 `main` 中创建对象并传递已初始化的真彩图片描述符

此处节选实际调用，完整程序包含数据、显示注册、事件绑定及刷新回调

```c
lv_obj_t *icon = lv_img_create(lv_scr_act());
lv_img_set_src(icon, &image);
lv_img_set_pivot(icon, 4, 4);
lv_img_set_zoom(icon, 384);
lv_img_set_angle(icon, 450);
```

完整 C 程序注册 96×64 内存显示、创建按钮与标签、发送点击事件、建立 8×8 真彩图片并设置 150% 和 45°，推进 40 ms 后检查刷新回调实际发生

Windows x64、MinGW GCC 15.1.0、LVGL v8.3.11，输出 `LVGL event=pending; zoom=384; angle=450; flush=yes`

板端复测另外记录触摸原始值、RGB 顺序、显示方向与 DMA 最后一行完成时刻　[完整示例](/files/electrical-control/hw-lab/gui.c) · [下载示例包](/files/electrical-control/hw-lab.zip)
