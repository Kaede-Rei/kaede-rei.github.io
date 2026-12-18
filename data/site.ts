const github = 'https://github.com'
const owner = 'Kaede-Rei'
const organization = 'AgroTech-SCAU'

export const profile = {
  name: 'Kaede Rei',
  role: '机器人开发者',
  school: '华南农业大学',
  associationRole: '会长层成员',
  siteTitle: 'Kaede Rei の 小窝 · 机器人开发与技术笔记',
  url: 'https://kaede-rei.github.io/',
  description: 'Kaede Rei 的个人主页，收录机械臂控制、机器人嵌入式系统与系统集成相关的公开项目、技术笔记和技术积累',
  intro: '开发机械臂控制软件和 MCU 固件，记录建模、标定与整机联调的过程',
  avatar: '/images/kaede-rei-avatar.jpg',
  shareImage: '/images/optimized/hero-1920.webp',
  githubHandle: owner,
  github: `${github}/${owner}`,
  email: 'kaerei86@gmail.com',
  bilibili: 'https://space.bilibili.com/24410561',
  rss: '/atom.xml',
  footerText: '记录代码、工具与机器人开发中的具体问题',
}

export const association = {
  name: 'AgroTech Innovation Lab',
  shortName: 'ATIL',
  organization,
  publicName: 'AgroTech 智能机械协会',
  githubOrg: `${github}/${organization}`,
  projectNavigation: `${github}/${organization}/.github/blob/main/profile/README.md`,
  path: '/agrotech',
  brand: {
    banner: '/images/brand/atil-banner.png',
    mark: '/images/brand/atil-mark.png',
  },
  shareImage: '/images/brand/atil-share.png',
}

export interface ProjectRecord {
  id: string
  title: string
  subtitle?: string
  summary: string
  url: string
  repositoryKind: 'personal' | 'organization'
  displayGroup: 'featured' | 'exploration' | 'history' | 'resource'
  stageLabel: string
  repositoryArchived: boolean
  release?: {
    tag: string
    publishedAt: string
    url: string
    distribution: 'binary-and-source' | 'source-only'
  }
  evidence: {
    checkedAt: string
    urls: string[]
    scope: string
  }
  image?: {
    src: string
    width: number
    height: number
    alt: string
    caption: string
    purpose: 'product-ui'
  }
  action?: string
  more?: { label: string; url: string }
  detail?: string
  modules?: string[]
}

const serialArm = `${profile.github}/SerialArm-Core`
const robotStudio = `${association.githubOrg}/AT-System-Integration`
const embeddedSdk = `${association.githubOrg}/Embedded-Electronic-Control-Standard`
const calibration = `${association.githubOrg}/Handeye-Calibration-App`
const dualArm = `${profile.github}/Dual-DM-Arm-LeRobot`
const atlas = `${association.githubOrg}/Competition-Robot-2026-Atlas`
const longinus = `${association.githubOrg}/Competition-Robot-2026-Longinus`
const gimbal = `${association.githubOrg}/Three-Axis-Stabilized-Gimbal`
const inspection = `${association.githubOrg}/Inspection-Robot`
const mk1 = `${association.githubOrg}/Competition-Robot-2026-Mk.1`
const hephaestus = `${association.githubOrg}/Competition-Robot-2026-Hephaestus`
const profileAssets = `${profile.github}/${owner}/blob/630f9e56b64b3816a15bd2da8f38867a23b0bbbb/assets`

const checkedAt = '2026-11-22'

export const projects = {
  serialArm: {
    id: 'serialarm',
    title: 'SerialArm-Core',
    subtitle: '串联机械臂控制内核与 SerialArm Studio 工作台',
    summary: '我用 C++17 和 Pinocchio 实现串联机械臂的动力学计算、重力补偿、阻抗与导纳控制，在工作台里核对关节映射、辨识参数并整定增益',
    url: serialArm,
    repositoryKind: 'personal',
    displayGroup: 'featured',
    stageLabel: '已有 Linux 发行版 · 持续开发',
    repositoryArchived: false,
    release: {
      tag: 'v0.6.3',
      publishedAt: '2026-11-30',
      url: `${serialArm}/releases/tag/v0.6.3`,
      distribution: 'binary-and-source',
    },
    evidence: {
      checkedAt: '2026-12-19',
      urls: [
        `${serialArm}/blob/v0.6.3/README.md`,
        `${serialArm}/releases/tag/v0.6.3`,
        `${profileAssets}/serialarm-studio-dynamics.png`,
      ],
      scope: '公开文档、Linux deb / AppImage 发行与工作台截图',
    },
    image: {
      src: '/images/projects/serialarm-studio-dynamics.webp',
      width: 1440,
      height: 794,
      alt: 'SerialArm Studio 动力学配置工作台，左侧为三维机械臂模型，右侧为配置与标定面板',
      caption: 'SerialArm Studio 的动力学配置界面',
      purpose: 'product-ui',
    },
    action: '查看项目',
    more: { label: '查看发行版', url: `${serialArm}/releases` },
    detail: '提供 C++ 和 Python 接口，可选接入 ROS 2 与 MoveIt 2',
  },
  robotStudio: {
    id: 'robot-studio',
    title: 'ATIL Robot Studio',
    subtitle: '独立 ROS 2 系统集成工作台',
    summary: '我开发任务运行模块，用行为树编排各个 ROS 2 子系统的动作，用层级状态机管理任务进度。取消任务后，运行模块会核对设备的停止回执',
    url: robotStudio,
    repositoryKind: 'organization',
    displayGroup: 'exploration',
    stageLabel: '已有 Linux 发行版 · 持续开发',
    repositoryArchived: false,
    release: {
      tag: 'v0.2.0',
      publishedAt: '2026-12-12',
      url: `${robotStudio}/releases/tag/v0.2.0`,
      distribution: 'binary-and-source',
    },
    evidence: {
      checkedAt: '2026-12-19',
      urls: [
        `${robotStudio}/blob/v0.2.0/README.md`,
        `${robotStudio}/releases/tag/v0.2.0`,
        `${profileAssets}/atil-robot-studio-orchestration.png`,
      ],
      scope: 'ROS 2 工作台文档、Linux 发行与编排界面截图',
    },
    image: {
      src: '/images/projects/atil-robot-studio-orchestration.webp',
      width: 1200,
      height: 660,
      alt: 'ATIL Robot Studio 工作流编排界面，画布中展示层级状态机与状态之间的连线',
      caption: 'ATIL Robot Studio 的工作流编排界面',
      purpose: 'product-ui',
    },
    action: '查看工作台与源码',
    more: { label: '阅读使用指南', url: `${robotStudio}/blob/main/docs/interactive-guide.md` },
    detail: '机器人接口、启动配置和任务流程由各机器人工程提供',
  },
  embeddedSdk: {
    id: 'embedded-sdk',
    title: 'Shared MCU SDK',
    subtitle: 'MCU 软件架构 · 设备接口与板级适配',
    summary: '我把板级 I/O、设备协议和应用状态机分开。达妙与大疆电机使用同一套控制接口，各自的驱动负责报文编解码，应用层只处理控制目标和反馈',
    url: embeddedSdk,
    repositoryKind: 'organization',
    displayGroup: 'featured',
    stageLabel: '协会共用模块 · 从整车开发中提取',
    repositoryArchived: false,
    evidence: {
      checkedAt,
      urls: [
        `${embeddedSdk}/blob/71b9fbf1bc2ec876fb899cc63cfde0c888515c96/README.md`,
        `${embeddedSdk}/blob/71b9fbf1bc2ec876fb899cc63cfde0c888515c96/docs/module-status.md`,
      ],
      scope: '公共层边界与模块成熟度说明',
    },
    action: '查看 SDK',
    more: { label: '查看架构说明', url: `${embeddedSdk}/blob/main/docs/architecture.md` },
  },
  calibration: {
    id: 'handeye-calibration',
    title: 'Handeye Calibration',
    summary: '面向眼在手上场景的可视化手眼标定工作台，将相机与机器人数据接入统一流程，串联采样、诊断求解和独立验证',
    url: calibration,
    repositoryKind: 'organization',
    displayGroup: 'resource',
    stageLabel: '公开工具 · 眼在手上流程',
    repositoryArchived: false,
    evidence: {
      checkedAt,
      urls: [`${calibration}/blob/f9f61479efe4a4e0d5749bf5cccd20035dcded3b/README.md`],
      scope: '工作台与眼在手上标定流程',
    },
  },
  dualArm: {
    id: 'dual-dm-arm',
    title: 'Dual-DM-Arm-LeRobot',
    subtitle: '双臂遥操作 · 示教采集与模仿学习',
    summary: '我将 Dynamixel 主臂和达妙从臂接入 LeRobot，采集单臂和双臂示教数据。录制后，我用脚本平滑轨迹、插值处理数据，再训练和运行 ACT 与 SmolVLA 策略',
    more: { label: '查看实验脚本', url: `${dualArm}/tree/IL-RL/scripts` },
    url: `${dualArm}/tree/IL-RL`,
    repositoryKind: 'personal',
    displayGroup: 'featured',
    stageLabel: '个人实验 · IL-RL 分支',
    repositoryArchived: false,
    evidence: {
      checkedAt,
      urls: [`${dualArm}/blob/c45bc119317c5a8a72caac9863d10b916e77149d/README.md`],
      scope: 'IL-RL 分支文档中的遥操作、示教数据、模仿学习与部署流程',
    },
  },
  atlas: {
    id: 'atlas',
    title: 'Atlas',
    subtitle: 'STM32 · 比赛机器人整车控制',
    summary: '我用 STM32 协调舵轮底盘、五轴机械臂和吸盘，通过状态机切换遥控、主从遥操作和自主控制。比赛任务由 YASMIN 编排',
    url: atlas,
    repositoryKind: 'organization',
    displayGroup: 'featured',
    stageLabel: '我目前最完整的 MCU 工程 · 计划继续参赛',
    repositoryArchived: false,
    more: { label: '查看模式切换', url: `${atlas}/blob/main/Atlas/chassis_control_code/src/app/app_fsm.c` },
    evidence: {
      checkedAt: '2026-12-19',
      urls: [atlas, `${atlas}/blob/main/Atlas/chassis_control_code/src/app/app_control.c`],
      scope: '整车控制与模式切换',
    },
  },
  gimbal: {
    id: 'gimbal',
    title: '三轴增稳云台',
    subtitle: 'STM32 · 姿态估计与电机控制',
    summary: '我在团队中开发云台固件，处理电机上电握手、手动重瞄和三轴增益整定。手动调整后，控制器检查反馈与机械限位，再按当前朝向恢复增稳',
    url: gimbal,
    repositoryKind: 'organization',
    displayGroup: 'featured',
    stageLabel: '固件开发与实机调试中',
    repositoryArchived: false,
    more: { label: '查看三轴控制', url: `${gimbal}/blob/main/src/domain/gimbal_control.c` },
    evidence: {
      checkedAt: '2026-12-19',
      urls: [gimbal, `${gimbal}/blob/main/src/service/attitude.c`],
      scope: '姿态估计和增稳控制',
    },
  },
  longinus: {
    id: 'longinus',
    title: 'Longinus',
    summary: '我尝试将 Atlas 的部分底盘代码迁移到公共 SDK，分离设备驱动与整车控制逻辑，整机验证尚未完成',
    url: longinus,
    repositoryKind: 'organization',
    displayGroup: 'resource',
    stageLabel: '集成与验证中',
    repositoryArchived: false,
    detail: '低速实机测试仍待完成',
    more: { label: '查看实施计划', url: `${longinus}/blob/main/docs/plan.md` },
    evidence: {
      checkedAt,
      urls: [
        `${longinus}/blob/464cc643f60a641f3463bb82abf74c88bc0d70f9/README.md`,
        `${longinus}/blob/464cc643f60a641f3463bb82abf74c88bc0d70f9/docs/plan.md`,
      ],
      scope: '源码进展与待完成的集成验证',
    },
  },
  inspection: {
    id: 'inspection',
    title: 'Inspection-Robot',
    summary: '我负责花草巡检项目，和团队在 ROS 2 与 MuJoCo 中联调协会已有的导航系统、机械臂和腕部相机，完成两站六视角拍摄并验证缺拍检测',
    url: inspection,
    repositoryKind: 'organization',
    displayGroup: 'exploration',
    stageLabel: '巡检仿真与整机集成 · 进行中',
    repositoryArchived: false,
    detail: '在另一组仿真中，我用 SerialArm-Core 验证了机械臂腕部接触立柱后的退让与回正',
    more: { label: '查看仿真记录', url: `${inspection}/blob/main/docs/report.md` },
    evidence: {
      checkedAt: '2026-12-19',
      urls: [`${inspection}/blob/main/docs/report.md`, `${inspection}/pull/3`],
      scope: '多站拍摄与柔顺接触仿真',
    },
  },
  mk1: {
    id: 'mk1',
    title: 'Mk.1',
    summary: '比赛机器人历史工程',
    url: mk1,
    repositoryKind: 'organization',
    displayGroup: 'history',
    stageLabel: '已归档',
    repositoryArchived: true,
    evidence: { checkedAt, urls: [mk1], scope: 'GitHub 仓库归档状态' },
  },
  hephaestus: {
    id: 'hephaestus',
    title: 'Hephaestus',
    summary: '比赛机器人历史工程',
    url: hephaestus,
    repositoryKind: 'organization',
    displayGroup: 'history',
    stageLabel: '已归档',
    repositoryArchived: true,
    evidence: { checkedAt, urls: [hephaestus], scope: 'GitHub 仓库归档状态' },
  },
} satisfies Record<string, ProjectRecord>

export const featuredProjects = [projects.serialArm, projects.atlas, projects.gimbal, projects.dualArm, projects.embeddedSdk]
export const integrationProjects = [projects.robotStudio, projects.inspection]
export const historicalProjects = Object.values(projects).filter(project => project.displayGroup === 'history')
