# 外设、图形界面与文件系统实验

命令从解压后的目录运行
Windows x64、MinGW GCC 15.1.0 和 Python 3.14 上验证

## 码值与串行事务

```sh
python run.py
```

只使用 C11 标准库，`bench.c` 验证 12 位 ADC 端点换算、32 位无符号时间差，以及一个 Modbus 读保持寄存器事务的请求、响应、截断和错误校验和

## 界面事件与存储重挂载

上游源码放在示例目录之外
使用 LVGL v8.3.11 和 FatFs R0.15 原始配置，FatFs 源目录须包含 `ff.c`、`ff.h`、`ffconf.h` 和 `diskio.h`
脚本复制一份 FatFs 源码到临时构建目录，启用 `FF_USE_MKFS` 与 `FF_FS_NORTC`

```sh
git clone --depth 1 --branch v8.3.11 https://github.com/lvgl/lvgl.git ../lvgl-8.3.11
git clone --depth 1 --branch R0.15 https://github.com/abbrev/fatfs.git ../fatfs-r015
python run.py --lvgl ../lvgl-8.3.11 --fatfs ../fatfs-r015/source
```

`gui.c` 使用内存显示端口验证点击回调、真彩图片属性和刷新完成
固定版本的 LVGL 提交为 `74d0a816a440eea53e030c4f1af842a94f7ce3d3`

`storage.c` 在 2 MiB RAM 数组上提供块读写，将 7 字节写入文件，卸载并立即重挂载后读回
FatFs R0.15 源码镜像提交为 `b11f08931929e5f2f1fe8a3a2c0bd16d222b5625`
[FatFs 作者的接口文档](https://elm-chan.org/fsw/ff/doc/mount.html)

## 本次桌面输出

```text
adc(2048)=1650 mV; elapsed=6 ticks
RTU=01 03 02 00 FA 38 07; register=250; short/bad CRC rejected
FatFs remount: 7 bytes; contents=25.0 C
LVGL event=pending; zoom=384; angle=450; flush=yes
```

板端对照分别需要基准电压与串口采样、真实显示和触摸时序、SD 卡及 DMA 缓存设置
实验方法见学习路径第 1、2、9 章和图形界面、存储专题
