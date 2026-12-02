import { electricalControlPath } from '../theme/utils/electrical-control'
import { robotArmDevelopmentPath } from '../theme/utils/robot-arm-development'

const oldArmPath = '/learning-path/arm-motion-control'

const updatedArmPages: Record<string, string> = {
  '/phase-1/1-1': '/phase-1/1',
  '/phase-1/1-2': '/phase-1/2',
  '/phase-1/1-3': '/phase-1/3',
  '/phase-1/1-4': '/phase-1/3',
  '/phase-1/1-5': '/phase-1/3',
  '/phase-2/2-1': '/phase-2/basics',
  '/phase-2/2-2': '/phase-2/6',
  '/phase-2/2-3': '/phase-2/basics',
  '/phase-2/2-4': '/phase-2/4',
  '/phase-2/2-5': '/phase-2/4',
  '/phase-2/2-6': '/phase-2/5',
  '/phase-2/2-7': '/phase-2/7',
  '/phase-2/2-8': '/phase-2/7',
  '/phase-2/2-9': '/phase-2/8',
  '/phase-2/2-10': '/phase-2/8',
  '/phase-2/2-11': '/phase-2/9',
  '/phase-2/2-12': '/phase-2',
  '/phase-2/2-13': '/phase-2',
  '/phase-2/2-14': '/phase-4/13',
  '/phase-2/2-15': '/phase-4/13',
  '/phase-3/3-1': '/phase-3/basics',
  '/phase-3/3-2': '/phase-3/10',
  '/phase-3/3-3': '/phase-3/11',
  '/phase-3/3-4': '/phase-3/12',
  '/phase-3/3-5': '/phase-3/11',
  '/phase-3/3-6': '/phase-4/14',
  '/phase-4/4-1': '/appendix/a',
  '/phase-4/4-2': '/appendix/b',
  '/phase-4/4-3': '/appendix/b',
  '/phase-4/references': '/appendix/references',
}

const armRedirects = [
  { from: ['', '/index'], to: '' },
  { from: ['/phase-1', '/phase-1/index', '/phase-1/1-4'], to: '/phase-1' },
  { from: ['/phase-1/1-1'], to: '/phase-2/2-4' },
  { from: ['/phase-1/1-2'], to: '/phase-2/2-5' },
  { from: ['/phase-1/1-3', '/phase-2/2-1'], to: '/phase-2/2-1' },
  { from: ['/phase-2', '/phase-2/index', '/phase-2/2-2', '/phase-3', '/phase-3/index'], to: '/phase-2' },
  { from: ['/phase-2/2-3'], to: '/phase-1/1-3' },
  { from: ['/phase-2/2-4', '/phase-2/2-5', '/phase-2/2-6', '/phase-2/2-12'], to: '/phase-2/2-10' },
  { from: ['/phase-2/2-7'], to: '/phase-3/3-3' },
  { from: ['/phase-2/2-8', '/phase-2/2-9', '/phase-2/2-11'], to: '/phase-2/2-11' },
  { from: ['/phase-2/2-10'], to: '/phase-2/2-2' },
  { from: ['/phase-2/2-13', '/phase-3/3-3'], to: '/phase-2/2-15' },
  { from: ['/phase-3/3-1'], to: '/phase-2/2-13' },
  { from: ['/phase-3/3-2'], to: '/phase-4/4-3' },
]

export const legacyArmRedirects = [
  ...armRedirects.map(({ from, to }) => ({
    from: from.map(suffix => oldArmPath + suffix),
    to: robotArmDevelopmentPath + (updatedArmPages[to] ?? to),
  })),
  ...Object.entries(updatedArmPages).map(([from, to]) => ({
    from: [from, `${from}/index`].map(suffix => robotArmDevelopmentPath + suffix),
    to: robotArmDevelopmentPath + to,
  })),
]

const electricalDestinations: Record<string, string> = {
  '1': 'phase-1/1',
  '2': 'phase-1/2',
  '3-1': 'phase-4/10',
  '3-2': 'phase-3/9',
  '3-3': 'topics/embedded-vision',
  '3-4': 'phase-1/3',
  '3-5': 'phase-2/6',
  '4-1': 'phase-4/10',
  '4-2': 'topics/gui',
  '4-3': 'topics/network-host',
  '4-4': 'topics/embedded-vision',
  '5': 'phase-2/4',
}

export const electricalControlRedirects = Object.entries(electricalDestinations).map(([slug, target]) => ({
  from: [`${electricalControlPath}/${slug}`, `${electricalControlPath}/${slug}/index`],
  to: `${electricalControlPath}/${target}`,
}))
