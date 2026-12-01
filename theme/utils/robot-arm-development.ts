export const robotArmDevelopmentPath = '/learning-path/robot-arm-development'
export const robotArmDevelopmentReferencesPath = `${robotArmDevelopmentPath}/appendix/references`

export const robotArmDevelopmentTrack = {
  title: '机械臂系统开发',
  path: robotArmDevelopmentPath,
  description: '围绕一次视觉抓放，整理本体设计、软件开发、外设接入与整机验证的原理、算例和实验方法',
  referencesLink: robotArmDevelopmentReferencesPath,
  phases: [
    {
      id: 'guide',
      title: '导读、一次视觉抓放，整台机械臂怎样工作',
      overviewLink: `${robotArmDevelopmentPath}/guide`,
      audience: '',
      description: '沿抓放流程梳理模块职责、命令与反馈，关联三条开发路线和实践顺序',
    },
    {
      id: 'phase-1',
      title: '一、本体设计与机电实现',
      overviewLink: `${robotArmDevelopmentPath}/phase-1`,
      audience: '',
      description: '根据作业需求确定构型、结构、传动和驱动，整理装配、零位与质量参数，并通过实物测量核对',
    },
    {
      id: 'phase-2',
      title: '二、机械臂软件开发',
      overviewLink: `${robotArmDevelopmentPath}/phase-2`,
      audience: '',
      description: '从软件架构与运行基础出发，按模型、感知、执行、控制、规划和任务组织计算与接口',
    },
    {
      id: 'phase-3',
      title: '三、外设与作业单元开发',
      overviewLink: `${robotArmDevelopmentPath}/phase-3`,
      audience: '',
      description: '整理相机、力觉、夹爪、工具、辅助轴与示教装置的机械、电气、固件和共同接口',
    },
    {
      id: 'phase-4',
      title: '四、仿真、实机联调与验收',
      overviewLink: `${robotArmDevelopmentPath}/phase-4`,
      audience: '',
      description: '从模型仿真和单关节上机到整臂运行，沿视觉抓放核对故障、性能、参数维护与复测',
    },
    {
      id: 'appendix',
      title: '附录、按需查阅',
      overviewLink: `${robotArmDevelopmentPath}/appendix`,
      audience: '',
      description: '对照三种运行架构与仿真平台，查阅术语、故障索引和参考资料',
    },
  ],
}
