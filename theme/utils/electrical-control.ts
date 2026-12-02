export const electricalControlPath = '/learning-path/electrical-control'

export const electricalControlTrack = {
  title: '嵌入式电控',
  path: electricalControlPath,
  description: '从 MCU、供电与设备接口出发，沿模型、感知、执行、控制、规划与任务追踪一次操作，再用回放和实测检验结果',
  phases: [
    {
      id: 'guide',
      title: '导读、嵌入式电控系统的统一视图',
      overviewLink: `${electricalControlPath}/guide`,
      audience: '',
      description: '一次操作怎样从任务目标变成物理输入，又怎样用观测和设备状态判断完成',
    },
    {
      id: 'phase-1',
      title: '一、开发与机电基础',
      overviewLink: `${electricalControlPath}/phase-1`,
      audience: '',
      description: '从 C 对象和编译产物追到寄存器、引脚、电源与负载，建立第一条可测量的信号链',
    },
    {
      id: 'phase-2',
      title: '二、软件架构与运行基础',
      overviewLink: `${electricalControlPath}/phase-2`,
      audience: '',
      description: '从接口与状态实例出发，分清装配、服务调用、执行上下文和数据生效时刻',
    },
    {
      id: 'phase-3',
      title: '三、模型、感知与执行',
      overviewLink: `${electricalControlPath}/phase-3`,
      audience: '',
      description: '用标定参数把码值换成物理量，以模型估计状态，再将控制请求送达具体设备',
    },
    {
      id: 'phase-4',
      title: '四、控制、规划与任务',
      overviewLink: `${electricalControlPath}/phase-4`,
      audience: '',
      description: '用反馈修正偏差，用路径和配时生成可行参考，用事件与物理证据推进任务',
    },
    {
      id: 'phase-5',
      title: '五、系统联调与维护',
      overviewLink: `${electricalControlPath}/phase-5`,
      audience: '',
      description: '沿同一时钟重建请求与反馈，定位首次偏差，用带版本的参数和工况复测',
    },
    {
      id: 'topics',
      title: '专题、按需展开',
      overviewLink: `${electricalControlPath}/topics`,
      audience: '',
      description: '电机、视觉、界面、存储、主机网络和实时内核的实现细节',
    },
    {
      id: 'appendix',
      title: '附录、按需查阅',
      overviewLink: `${electricalControlPath}/appendix`,
      audience: '',
      description: '按公式、构建环境、记录字段、项目版本、症状和一手资料回查正文',
    },
  ],
}
