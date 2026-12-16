---
title: X-Macro 与单例：集中命令定义，明确访问边界
date: 2026-04-07
updated: 2026-04-07
categories: 笔记
tags:
  - C
  - C++
  - 接口设计
  - 代码组织
summary: 用一张主表维护命令、映射与分发信息，再讨论单例适用的生命周期与访问边界，减少接口扩展时的重复维护和状态分散
cover: /images/covers/ansy1.png
coverRole: decorative
featured: false
---

## 1. 引言

给机械臂加一条命令，枚举里有了，分发器也能调用，打印出来的命令名却还是旧的

改一条命令要动多少地方？把接口里跟它有关的内容列出来就知道了

- 枚举定义
- 字符串名称映射
- 描述文本
- 处理函数声明
- 分发表
- 测试项列表
- 文档说明

接口和状态枚举越加越多，同一份信息分散在不同文件里，改动时就容易漏掉一处

- 枚举已经新增，但字符串映射漏改
- 分发表已存在，但处理函数声明缺失
- 文档中的命令说明与代码实现不一致
- 测试脚本沿用旧命令名，接口层已经变更

这些地方有的单独看都写得通，麻烦在于同一条命令要维护好几份，有一份没跟着改，调用、调试和测试看到的结果就可能对不上

---

## 2. X-Macro 简介

X-Macro 把反复用到的数据集中到一张主表里，枚举、函数声明、分发表、字符串映射和说明文本都从这张表生成

一个最小例子如下

```cpp
#define FRUIT_TABLE \
    X(APPLE,  "apple") \
    X(BANANA, "banana") \
    X(PEAR,   "pear")

#define X(name, str) name,
enum class Fruit {
    FRUIT_TABLE
    MAX
};
#undef X

#define X(name, str) case Fruit::name: return str;
const char* to_string(Fruit f) {
    switch(f) {
        FRUIT_TABLE
        default: return "unknown";
    }
}
#undef X
```

以后增删水果只改 `FRUIT_TABLE`，其他几种表示就会跟着更新

---

## 3. X-Macro 的优点

### 3.1. 命令天然就是表结构

把机械臂能接收的命令按动作列出来，就得到一组可以枚举的条目

- 回零
- 回初始位
- 关节空间运动
- 末端目标运动
- 工具坐标系相对运动
- 直线运动
- 贝塞尔轨迹
- 笛卡尔路径
- 约束设置
- 查询当前状态

这张清单还会继续变长，多个模块又都要用到这些命令，把它们放在同一张表里维护，增删时就能少改几处

### 3.2. 分发表与命令表天然耦合

看一条命令从收到请求到调用处理函数的过程，分发器要做的事很具体

- 根据命令类型找到表项
- 读取名字、描述、是否支持反馈
- 调用对应成员函数

分发器用到的名字、描述和反馈标记都可以从命令表取，连最简单的 `switch-case` 分支也可以从表里生成，这样就不必再把命令和处理函数的对应关系抄一遍

### 3.3. 嵌入式与上位机都会反复遇到同类问题

从嵌入式固件换到上位机软件，下面几类条目也常被多处引用

- 状态机事件表
- 命令字表
- 执行器模式表
- 错误码表
- 服务/动作能力表

判断要不要用 X-Macro，可以先看有几处代码在分别维护同一组条目

---

## 4. 以机械臂项目为例

把上一节的回初始位、关节空间运动和末端目标运动写进主表，每行放一条命令，后面再用同一行生成枚举、处理函数声明和分发表

```cpp
#define ARM_CMD_TABLE \
    X(HOME,                     home,                       false,  "回到初始位置") \
    X(MOVE_JOINTS,              move_joints,                true,   "关节空间运动") \
    X(MOVE_TARGET,              move_target,                true,   "末端执行器空间运动") \
    X(MOVE_TARGET_IN_EEF_FRAME, move_target_in_eef_frame,   true,   "工具坐标系相对运动") \
    X(MOVE_LINE,                move_line,                  true,   "直线运动") \
    X(MOVE_BEZIER,              move_bezier,                true,   "贝塞尔曲线运动")
```

### 4.1. 生成枚举

```cpp
#define X(name, handler, has_fb, desc) name,
enum class ArmCmdType {
    ARM_CMD_TABLE
    MAX
};
#undef X
```

### 生成处理函数声明

```cpp
#define X(name, handler, has_fb, desc) \
    ArmCmdResult handle_##handler(const ArmCmdRequest&, FeedbackCb = nullptr);

struct Impl {
    ARM_CMD_TABLE
};
#undef X
```

### 生成分发表

```cpp
#define X(name, handler, has_fb, desc) \
    Entry{ ArmCmdType::name, #name, desc, has_fb, &Impl::handle_##handler },

static const std::array<Entry, static_cast<std::size_t>(ArmCmdType::MAX)> kTable{{
    ARM_CMD_TABLE
}};
#undef X
```

### X-Macro 的核心收益

再加一条命令时，先在主表里补一行，枚举、说明、处理函数声明和分发表会从同一行展开，省掉的是在几个地方同步维护这些对应关系的工作

---

## 5. X-Macro 的局限性与不适用的场景

### 5.1. Intellisense 支持不友好

由于 X-Macro 的特殊写法，IDE 的代码分析和提示功能可能无法正确识别宏展开后的结构，导致

- 跳转定位模糊：跳转定义时，IDE 通常只能定位到宏的起点而非具体的表项行
- 重构功能失灵：自动化重构工具无法识别并同步修改宏定义内部的文本，必须依赖手动查找替换
- 报错指向混乱：宏内部语法错误会导致波浪线在调用处集体报错，难以精确追踪到具体的表项逻辑
- 调试跟踪断层：调试器将宏展开视为单行指令，无法在单步执行时进入特定投影逻辑的内部

### 5.2. 不适合复杂逻辑（不适用的场景）

- 每项差异很大，无法抽象成统一列结构
- 后续派生形式并不固定
- 只有一个地方会使用这组数据
- 数据本身更适合运行时注册，而非编译期枚举

如果每个表项都要为自己那套字段开特例，读表可能比读原来的代码还费劲

---

## 6. 单例模式简介

命令表解决了多处维护的问题，轮到调用电机时，还有一个独立的选择，整个系统只能有一个电机对象，还是只需要一个统一的访问入口

在控制系统里考虑单例之前，先把下面这些需求分清楚，给全局变量换个写法解决不了这些问题

- 系统内确实只能存在一个实例
- 该实例需要上下层解耦
- 同类设备需要运行时变更
- 生命周期应当覆盖全局
- 初始化顺序需要可控
- 访问入口需要统一
- 希望在编辑器里保留好用的 IntelliSense 提示

全局日志、配置和调度等场合经常遇到这个选择

- 全局日志器
- 统一配置中心
- 硬件抽象层中的通用模块
- 全局任务调度器
- 状态机管理器

## 7. 对象唯一单例与入口唯一单例

以全局日志器为例，如果系统只允许存在一个实例，这里把它叫作对象唯一单例

设备管理器的要求可能不同，底下可以有多个实例，上层只通过同一个入口访问，下文把这种做法叫作入口唯一单例

拿电机举例，上层只看见一个 `motor` 入口，底层用哪套实现，则可以根据配置或运行条件切换

- 不同电机厂商
- 真机与仿真环境
- 不同版本的硬件

这样组织以后，换一套电机实现时可以保留原来的调用方式

- 让抽象入口稳定
- 让底层实现可替换
- 让上层只依赖接口，不依赖具体实现

如果采用这种单例，让它持有抽象接口的指针或引用，具体实现就可以留在入口之外

## 8. 单例模式的实现与局限性

### 8.1. 单例模式的实现

入口唯一单例的实现示例

```c
#ifndef _MOTOR_H_
#define _MOTOR_H_

#include <stdint.h>

/**
 * @brief 电机单例，用户自定义名称
 */
#define motor (*motor_instance)

/**
 * @brief 电机实例
 */
extern const struct MotorInterface {
    /**
     * @brief 将电机状态码转换为字符串
     * @param status 电机状态码
     */
    const char* (*status_str)(MotorStatus status);
    /**
     * @brief 将电机模式转换为字符串
     * @param mode 电机模式
     */
    const char* (*mode_str)(MotorMode mode);
    /**
     * @brief 使能电机
     * @param id 电机 ID
     * @return MotorStatus 枚举类型，表示操作结果
     */
    MotorStatus(*enable)(uint16_t id);

    /**
     * @brief 禁用电机
     * @param id 电机 ID
     * @return MotorStatus 枚举类型，表示操作结果
     */
    MotorStatus(*disable)(uint16_t id);

    /**
     * @brief 设置 MIT 模式
     * @param id 电机 ID
     * @param pos 目标位置
     * @param spd 目标速度
     * @param kp 位置环比例增益
     * @param kd 位置环微分增益
     * @param torque 目标电流
     * @return MotorStatus 枚举类型，表示操作结果
     */
    MotorStatus(*set_mit)(uint16_t id, float pos, float spd, float kp, float kd, float torque);

    /**
     * @brief 设置位置速度模式
     * @param id 电机 ID
     * @param pos 目标位置
     * @param spd 目标速度
     * @return MotorStatus 枚举类型，表示操作结果
     */
    MotorStatus(*set_pos_spd)(uint16_t id, float pos, float spd);

    /**
     * @brief 设置速度模式
     * @param id 电机 ID
     * @param spd 目标速度
     * @return MotorStatus 枚举类型，表示操作结果
     */
    MotorStatus(*set_spd)(uint16_t id, float spd);

    /**
     * @brief 设置位置速度电流模式
     * @param id 电机 ID
     * @param pos 目标位置
     * @param spd 目标速度
     * @param cur 目标电流
     * @return MotorStatus 枚举类型，表示操作结果
     */
    MotorStatus(*set_pos_spd_cur)(uint16_t id, float pos, float spd, float cur);

    /**
     * @brief 获取电机原始反馈数据
     * @param id 电机 ID
     * @param feedback 反馈数据数组，长度为8
     * @param timeout_ms 超时时间（毫秒）
     * @return MotorStatus 枚举类型，表示操作结果
     */
    MotorStatus(*get_feedback)(uint16_t id, uint8_t feedback[8], uint32_t timeout_ms);

    /**
     * @brief 获取电机错误码
     * @param id 电机 ID
     * @param err_code 错误码指针
     * @param timeout_ms 超时时间（毫秒）
     * @return MotorStatus 枚举类型，表示操作结果
     */
    MotorStatus(*get_err_code)(uint16_t id, uint8_t* err_code, uint32_t timeout_ms);

    /**
     * @brief 获取电机位置
     * @param id 电机 ID
     * @param pos 位置指针
     * @param timeout_ms 超时时间（毫秒）
     * @return MotorStatus 枚举类型，表示操作结果
     */
    MotorStatus(*get_pos)(uint16_t id, float* pos, uint32_t timeout_ms);

    /**
     * @brief 获取电机速度
     * @param id 电机 ID
     * @param spd 速度指针
     * @param timeout_ms 超时时间（毫秒）
     * @return MotorStatus 枚举类型，表示操作结果
     */
    MotorStatus(*get_spd)(uint16_t id, float* spd, uint32_t timeout_ms);

    /**
     * @brief 获取电机扭矩
     * @param id 电机 ID
     * @param torque 扭矩指针
     * @param timeout_ms 超时时间（毫秒）
     * @return MotorStatus 枚举类型，表示操作结果
     */
    MotorStatus(*get_torque)(uint16_t id, float* torque, uint32_t timeout_ms);

    /**
     * @brief 主动请求电机反馈
     * @param id 电机 ID
     * @return MotorStatus 枚举类型，表示操作结果
     */
    MotorStatus(*request_feedback)(uint16_t id);

    /**
     * @brief 更新电机反馈结构体
     * @param feedback 电机反馈结构体指针
     * @return MotorStatus 枚举类型，表示操作结果
     */
    MotorStatus(*update)(MotorFeedback* feedback);
}* motor_instance;

extern const struct MotorInterface dm_motor_instance;
extern const struct MotorInterface sim_motor_instance;

void set_motor_instance(const struct MotorInterface* instance);

#endif
```

示例里的 `motor` 是统一入口，对外暴露 `MotorInterface`，上层通过 `motor` 调用电机功能

实际调用哪套实现，取决于 `motor_instance` 指向哪里，设置函数改变这个指向，调用方的写法仍然相同

```c
// init.c 或 setting.c
#include "motor.h"
#include "dm_motor.h"

void init_system() {
    // 根据配置或运行时条件选择电机实现
    set_motor_instance(&dm_motor_instance);
}

void switch_motor() {
    // 运行时切换电机实现，例如从真机切换到仿真
    set_motor_instance(&sim_motor_instance);
}
```
```c
// app.c
#include "motor.h"
#define mt motor // 通过宏定义实现类似 import ... as ... 的效果

void app() {
    // 使用 motor 单例调用电机接口
    // 当初始化或者运行时切换不同实现时，业务层保持不变，实现上下层的解耦
    mt.enable(1);
    mt.set_pos_spd(1, 90.0f, 10.0f);
}
```

### 8.2. 单例模式的风险

当项目只需要统一访问入口，却把对象数量也限制为一个时，后面接入新设备就会遇到麻烦，常见的问题有以下几种

- 本应多实例的对象被设计成单例，导致无法支持多设备或多实例场景
- 让单例承担过多职责，导致接口臃肿，难以维护
- 隐式依赖过多，导致调试与重构困难

## 9. 总结

给机械臂增加命令时，如果枚举、说明和分发表都得跟着改，可以用 X-Macro 让它们共用一份定义，只有一处使用的数据就不必绕这一圈

换电机或从真机切到仿真时，先分清要固定的是对象数量还是访问入口，保留统一入口也可以容纳不同实现，别为了调用方便把本来需要多实例的设备限制住
