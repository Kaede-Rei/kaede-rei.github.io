# HFSM 桌面实验

`flat.c` 用四个静态状态演示请求、受理和结果

`bench_task.c` 逐步验证公共父状态、跨分支与同级转移、独立模式机和带外部时间的业务暂停

从站点下载 `/files/hfsm.zip` 与 `/files/electrical-control/hfsm-lab.zip`，把教学包解压到空目录，将原版 `hfsm.zip` 放入同一目录

原版内核 SHA-256 为 `8E5A76EC30DFD11605B5B6FE57F13A87FC6AF4B020F522ADD8BDF4196D8A18F1`

```powershell
Expand-Archive -Path hfsm.zip -DestinationPath .
gcc -std=c11 -O2 -Wall -Wextra -Werror -I hfsm flat.c hfsm/hfsm.c hfsm/hfsm_core.c -o flat.exe
gcc -std=c11 -O2 -Wall -Wextra -Werror -I hfsm bench_task.c hfsm/hfsm.c hfsm/hfsm_core.c -o bench_task.exe
.\flat.exe
.\bench_task.exe
```

两份程序是断言式测试驱动，使用上列默认开启断言的构建命令，默认内核配置为队列容量 8、池容量 16、层级深度 8，开启父动作

两次构建都编译压缩包内的 `hfsm.c`、`hfsm_core.c`，应用与内核使用同一份 `hfsm_config.h`

Windows x86-64、MinGW GCC 15.1.0 运行时得到

```text
Idle -> Requested -> Sampling -> Done -> Idle
?Idle -Idle +Work +Running *Running *Work *Root
?Running ?Work -Running +Paused *Paused *Work *Root
remaining_at_hold=22 ms, resume=50 ms, sample=68 ms, mode=Auto
queue, pause/go_on, cancel, timeout, reset and instance isolation: OK
 0 ms Manual Idle output=0
10 ms Auto Running output=1
18 ms Manual Paused output=0
32 ms Manual Paused output=0
50 ms Auto Running output=1
68 ms Auto Done output=0
```

最后一行另报 500 000 次空队列双实例单步的 `clock()` 总时长，随主机和负载变化

教学时刻、模拟使能及采样反馈均由测试驱动提供
