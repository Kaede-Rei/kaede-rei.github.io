# 模型、估计、控制与规划的桌面算例

`experiments.py` 生成第 7、8、10、11 章使用的 10 幅数值图和一份 JSON 数值记录
`pid.c` 演示第 10 章控制状态初始化、单拍计算、接受功率限幅和对象更新的完整 C 调用

## Python

参考环境为 Windows AMD64、Python 3.14.3、NumPy 2.5.5、SciPy 1.18.1、Matplotlib 3.11.2
解压后在包目录运行

```sh
python -m pip install -r requirements.txt
python experiments.py --output results --figures figures
```

`results.json` 保存站点引用的一次运行，`results/results.json` 保存本次复算值
时间字段是桌面实测，每次运行会波动
随机序列使用固定种子，其余字段可用来对照实现

| 函数 | 输入与输出 |
| --- | --- |
| `thermal_model` | 两组独立热过程输入和噪声，输出训练参数、留出脉冲残差与 RMSE |
| `estimation` | 名义加速度、高斯过程误差、间歇位置修正，输出位置 RMSE、缺测协方差与一阶低通响应 |
| `control` | 同一热对象、参考、功率限制、冷却外扰与随机种子，输出 P、PI、LQR、ESO、MPC 的误差与功率统计、MPC 滚动序列和耗时 |
| `frequency` | 一阶对象、延迟和两种补偿器，输出开环交越、相位裕度、闭环带宽与噪声增益 |
| `planning`、`speed_profiles` | 行程、速度/加速度/加加速度限制，输出五次、三角、梯形与七段 S 曲线、转角和暂停结果 |

## C11

```sh
gcc -std=c11 -O2 -Wall -Wextra -Werror -pedantic pid.c -lm -o pid
```

Windows PowerShell 运行 `.\pid.exe`，Linux/macOS shell 运行 `./pid`
MinGW GCC 15.1.0、无测量噪声时输出如下

```text
peak request 3.000 W, final temperature rise 0.993032 K
```

程序在 120 拍中逐拍检查 0–1.5 W 功率范围，最终温差容差为 0.02 K
Python 比较中的 PI 使用 $K_d=0$ 并加入传感噪声，C 示例使用 $K_d=0.05$ 演示测量微分
