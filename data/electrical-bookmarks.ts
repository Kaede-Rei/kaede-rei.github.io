import { electricalControlPath } from '../theme/utils/electrical-control'

// Bookmarks from the original chapter TOCs, grouped by their redirect landing page
const headings: Record<string, Record<string, string>> = {
  'phase-1/1': {
    '_1-1-c-语言入门以及-vs-code-编程环境搭建': 'phase-1/1#_1-6-构建与调试工具',
    '_1-2-51-单片机入门': 'phase-1/2#_2-3-gpio-与引脚复用',
  },
  'phase-1/2': {
    '_2-1-stm32-单片机入门': 'phase-1/2#_2-1-mcu-与程序运行',
    '_2-2-硬件电路设计入门': 'phase-1/3#_3-6-原理图与-pcb',
  },
  'phase-4/10': {
    '_3-1-1-pid-算法': 'phase-4/10#_10-2-基本反馈与-pid',
    '_3-1-3-卡尔曼融合滤波': 'phase-3/8#_8-5-状态估计',
    '_3-1-3-1-核心思想': 'phase-3/8#_8-5-2-预测、校正与协方差',
    '_3-1-3-2-场景一-传感器融合': 'phase-3/8#_8-6-多源融合与时间对齐',
    '_3-1-3-2-1-矩阵推导': 'phase-3/8#_8-5-2-预测、校正与协方差',
    '_3-1-3-3-场景二-信号平滑与微分': 'phase-3/8#_8-4-信号处理与延迟',
    '_3-1-3-3-1-矩阵推导': 'phase-3/8#_8-5-1-从运动关系得到可观测性',
    '_3-1-3-4-总结': 'phase-3/8#_8-5-状态估计',
    '_3-1-3-4-1-核心变量': 'phase-3/8#_8-5-1-从运动关系得到可观测性',
    '_3-1-3-4-2-核心公式': 'phase-3/8#_8-5-2-预测、校正与协方差',
    '_3-1-3-4-3-矩阵表': 'phase-3/8#_8-5-2-预测、校正与协方差',
  },
  'topics/embedded-vision': {
    '_3-3-1-openmv': 'topics/embedded-vision#_2-openmv-的颜色与形状统计',
    '_3-3-2-k230': 'topics/embedded-vision#_3-k230-输入张量和坐标还原',
  },
  'phase-2/6': {
    '_3-5-1-arm-架构概述': 'phase-2/6#_6-3-单核-mcu-的执行模型',
    '_3-5-2-堆栈': 'phase-2/6#_6-2-进程、线程、协程与状态机',
    '_3-5-3-freertos-源码': 'topics/rtos',
    '_3-5-4-任务管理': 'phase-2/6#_6-6-rtos-线程与调度',
    '_3-5-5-同步与互斥与通信': 'phase-2/6#_6-7-共享数据与上下文交接',
    '_3-5-6-数据传输方法-队列': 'phase-2/6#_6-7-共享数据与上下文交接',
    '_3-5-7-信号量与互斥量': 'phase-2/6#_6-6-rtos-线程与调度',
    '_3-5-8-事件组与任务通知': 'phase-2/6#_6-7-共享数据与上下文交接',
  },
  'topics/gui': {
    '_4-2-1-lvgl-入门': 'topics/gui#_1-显示端口与刷新周期',
    '_4-2-1-1-基础概念与核心组件': 'topics/gui#_1-显示端口与刷新周期',
    '_4-2-1-1-1-移植要求': 'topics/gui#_1-显示端口与刷新周期',
    '_4-2-1-1-2-基础概念': 'topics/gui#_2-触摸、按键、旋钮与页面',
    '_4-2-1-2-运行机制与-gui-实现': 'topics/gui#_3-心跳、线程与数据同步',
    '_4-2-1-2-1-心跳与处理': 'topics/gui#_3-心跳、线程与数据同步',
    '_4-2-1-2-2-基础布局实现': 'topics/gui#_2-触摸、按键、旋钮与页面',
    '_4-2-1-2-3-事件处理实现': 'topics/gui#_2-触摸、按键、旋钮与页面',
    '_4-2-1-2-4-多级菜单框架': 'topics/gui#_2-触摸、按键、旋钮与页面',
    '_4-2-1-3-图片显示与内存分配': 'topics/gui#_4-图片、缩放与动画',
    '_4-2-1-3-1-lv-conf-h-配置': 'topics/gui#_4-图片、缩放与动画',
    '_4-2-1-3-2-图像处理实现': 'topics/gui#_4-图片、缩放与动画',
    '_4-2-1-3-3-图像缓存优化与操作处理': 'topics/gui#_4-图片、缩放与动画',
    '_4-2-1-3-4-动画': 'topics/gui#_4-图片、缩放与动画',
    '_4-2-2-stm32h743-文件系统配置': 'topics/storage#_1-介质、块设备与记录',
    '_4-2-2-1-cubemx-配置': 'topics/storage#_2-fatfs-的调用链',
    '_4-2-2-1-1-sdmmc': 'topics/storage#_3-sdmmc-与-cortex-m7-d-cache',
    '_4-2-2-1-2-fatfs': 'topics/storage#_2-fatfs-的调用链',
    '_4-2-2-2-代码配置': 'topics/storage#_2-fatfs-的调用链',
    '_4-2-2-2-1-sdmmc-c': 'topics/storage#_3-sdmmc-与-cortex-m7-d-cache',
    '_4-2-2-2-2-sd-diskio-c': 'topics/storage#_2-fatfs-的调用链',
    '_42-2-2-3-bsp-driver-sd-c': 'topics/storage#_3-sdmmc-与-cortex-m7-d-cache',
    '_4-2-2-3-挂载文件系统': 'topics/storage#_2-fatfs-的调用链',
    '_4-2-2-3-1-裸机': 'topics/storage#_2-fatfs-的调用链',
    '_4-2-2-3-2-rtos-系统': 'topics/storage#_4-介质拔出、共享与复测',
    '_4-2-2-3-3-dcache-问题': 'topics/storage#_3-sdmmc-与-cortex-m7-d-cache',
  },
  'topics/network-host': {
    '物联网-iot-入门学习路径-从零基础到实战开发': 'topics/network-host',
  },
  'phase-2/4': {
    '_5-1-前言': 'phase-2/4#_4-1-模块职责与依赖',
    '_5-2-模块化编程': 'phase-2/4#_4-1-模块职责与依赖',
    '_5-2-1-模块化的最基本要求': 'phase-2/4#_4-1-模块职责与依赖',
    '_5-2-2-模块化不等于-文件拆开-就结束了': 'phase-2/4#_4-1-模块职责与依赖',
    '_5-2-3-从模块化走向工程化': 'phase-2/5#_5-1-产品、组件与平台',
    '_5-3-代码架构设计方法': 'phase-2/5#_5-1-产品、组件与平台',
    '_5-3-1-分层结构': 'phase-2/5#_5-1-产品、组件与平台',
    '_5-3-2-前后台系统': 'phase-2/6#_6-3-单核-mcu-的执行模型',
    '_5-3-3-事件驱动': 'phase-2/5#_5-4-服务与外部驱动',
    '_5-3-4-周期轮询': 'phase-2/6#_6-4-裸机协作式多任务',
    '_5-3-5-状态机': 'phase-4/12#_12-2-状态、事件与条件',
    '_5-3-6-时间片伪多线程': 'phase-2/6#_6-4-裸机协作式多任务',
    '_5-4-调试方法': 'phase-5/14#_14-1-现象与区分实验',
    '_5-5-git-版本管理与-github': 'appendix/b#b-1-从源文件到板上程序',
    '_5-5-1-为什么必须学-git': 'appendix/b#b-1-从源文件到板上程序',
    '_5-5-2-推荐习惯': 'phase-5/15#_15-4-软件与环境',
    '_5-5-3-构建环境也属于工程能力的一部分': 'appendix/b#b-3-教学环境与工程环境',
    '_5-5-4-教程与插件': 'appendix/b#b-1-从源文件到板上程序',
    '_5-6-c-语言模拟-oop-面向对象-与设计模式': 'phase-2/4#_4-4-入口、实例与后端',
    '_5-6-1-c-语言模拟-oop': 'phase-2/4#_4-3-普通函数与算法状态',
    '_5-6-2-设计模式': 'phase-2/4#_4-4-入口、实例与后端',
    '_5-6-2-1-观察者模式': 'phase-2/5#_5-4-服务与外部驱动',
    '_5-6-2-2-策略模式': 'phase-2/4#_4-4-3-同一入口连接多个后端',
    '_5-6-2-3-单例模式': 'phase-2/4#_4-2-配置、观测、命令与状态',
    '_5-6-2-4-状态模式': 'phase-4/12#_12-4-层级处理与转移',
    '_5-6-2-5-适配器模式': 'phase-2/4#_4-6-设备需要的-portops',
    '_5-6-2-6-命令模式': 'phase-2/4#_4-8-表驱动与-x-macro',
    '_5-6-2-7-行为树模式': 'phase-4/12#_12-8-项目流程对应',
  },
  '': {
    'phase-1': 'phase-1',
    'phase-2': 'phase-3',
    'phase-3': 'topics',
    'phase-4': 'phase-2',
  },
}

export function electricalBookmark(path: string, hash: string) {
  if (!hash || (path !== electricalControlPath && !path.startsWith(electricalControlPath + '/'))) return
  const page = path.slice(electricalControlPath.length).replace(/^\/|\/$/g, '')
  const destination = headings[page]?.[hash.slice(1)]
  if (typeof destination !== 'string') return
  const [target, anchor] = destination.split('#')
  return { path: `${electricalControlPath}/${target}`, hash: anchor ? '#' + anchor : '' }
}
