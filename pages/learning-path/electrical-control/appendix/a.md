---
title: "A. 数学与信号基础"
layout: "technical-doc"
contentType: "learning-chapter"
track: "electrical-control"
phase: "appendix"
order: 1
parentLink: "/learning-path/electrical-control/appendix"
summary: "从矩阵的行列含义，到采样、协方差和频率响应的手算检查"
status: "ready"
toc: true
tags: ["嵌入式电控", "学习笔记"]
categories: ["技术积累", "嵌入式电控"]
---

## A.1. 向量、矩阵与坐标

矩阵每一行描述一个输出怎样由各输入组合

以一维位置和速度为状态 $x=[p,v]^T$，在速度恒定的间隔 $T$ 内，$x_{k+1}=Ax_k$，其中 $A=\left[\begin{smallmatrix}1&T\\0&1\end{smallmatrix}\right]$

第一行各项都要得到米，第二行都得到米每秒

取 $x_0=[0,0.4]^T$、$T=0.01$ s，第一步得到 $p_1=0.004$ m

平面旋转矩阵的列分别是源坐标系单位轴在目标系中的表示

车头向场地左侧转 90°，车体前向速度 1 m/s 在场地中的表示由第一列给出

先代入单位轴，可直接发现轴序或变换方向是否相反　[对象建模](/learning-path/electrical-control/phase-3/7)

## A.2. 导数、积分与微分方程

速度是位置对时间的导数，积分恢复的是位移，还需要初始位置

离散差分 $(p_k-p_{k-1})/T$ 会把量化台阶按 $1/T$ 放大

速度积分则会累积持续偏差，0.01 m/s 的常值零偏持续 60 s 产生 0.6 m 的位置偏差

温升可写作 $C\dot{\Delta T}=P-G\Delta T$，其中热容 $C$ 以 J/K 计，热导 $G$ 以 W/K 计，时间常数为 $C/G$ 秒

稳态温升 $P/G$，从零初值施加功率阶跃，在一个时间常数时达到终值的约 63.2%

这两个量分别检验静态比例和动态响应

## A.3. 概率与协方差

每个样本与均值的差描述偏离，方差的单位是物理量单位的平方

两个通道噪声相关时，联合协方差的非对角项记录同向或反向变化，融合时要保留这种相关性

给定相互独立、无偏且方差相同的两次测量，其算术平均的方差减半，标准差变为原来的 $1/\sqrt 2$

共同零偏会两次进入平均值，需另行标定　[观测与估计](/learning-path/electrical-control/phase-3/8)

## A.4. 复数、频率与离散系统

把正弦稳态的幅值和相位写成复数

对一阶低通 $H(j\omega)=1/(1+j\omega\tau)$，当 $\omega\tau=1$ 时，模为 $1/\sqrt 2$，相位为 −45°

横轴若用 Hz，需以 $\omega=2\pi f$ 换为 rad/s

纯延迟幅值为 1，相位随频率按 $-\omega T_d$ 下降

差分式 $y_k=a y_{k-1}+(1-a)u_k$ 需要指定初值

对 $0<a<1$，单位阶跃和 $y_{-1}=0$ 给出首个输出 $1-a$，此后单调趋于 1

若样本重复，要决定是在同一时刻复用观测还是用新时间步推进预测　[控制与频域](/learning-path/electrical-control/phase-4/10) · [采样回放](/learning-path/electrical-control/phase-5/13)
