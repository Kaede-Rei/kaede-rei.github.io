# 设备绑定、滤波与时序实验

`arch_demo.c` 的入口同时装配左右两轴，向模拟总线提交设定值，计算两路滤波，再对两批观测执行到位判定

`runtime_trace.py` 按给定时间戳计算四轮响应与数据年龄

解压后，在该目录使用 GCC 和 Python 3 运行

```powershell
gcc -std=c11 -O2 -Wall -Wextra -Werror arch_demo.c -lm -o arch_demo.exe
.\arch_demo.exe
python runtime_trace.py
```

Windows x86-64、MinGW GCC 15.1.0、Python 3.14.3 的运行记录

```text
position left: addr=3 raw=1000
position right: addr=9 raw=3000
filtered left=0.25 right=0.75 rad
readback batch=7 reached=0
readback batch=8 reached=1
dispatch delay (us): [100, 250, 520, 50]
response (us): [510, 670, 980, 470]
sample age (us): [100, 2250, 520, 2050]
start periods (us): [2150, 2270, 1530]
```

左右后端的原始单位是教学编码，时序来自脚本给定的逻辑时间，目标板应另行记录实际采样和执行时刻
