import type { RouteRecordNormalized } from 'vue-router'
import { electricalControlTrack } from './electrical-control'
import { robotArmDevelopmentTrack } from './robot-arm-development'

export const learningPath = '/learning-path'
export const learningTitle = '技术积累'

interface LearningPhase {
  id: string
  title: string
  overviewLink: string
  audience: string
  description: string
}

export interface LearningTrack {
  title: string
  path: string
  description: string
  phases: LearningPhase[]
}

export const learningTracks = {
  'electrical-control': electricalControlTrack,
  'robot-arm-development': robotArmDevelopmentTrack,
} satisfies Record<string, LearningTrack>

export const currentLearningTracks = Object.values(learningTracks)

export type LearningTrackId = keyof typeof learningTracks
export const learningStatusLabels = {
  ready: '可阅读',
  updating: '更新中',
  planned: '规划中',
} as const

type LearningStatus = keyof typeof learningStatusLabels

export interface LearningChapter {
  path: string
  track: LearningTrackId
  phase: string
  order: number
  status: LearningStatus
  title: string
  summary: string
  updateNote?: string
}

export function learningMeta(frontmatter: unknown) {
  return (frontmatter ?? {}) as Record<string, unknown>
}

function trackId(value: unknown): value is LearningTrackId {
  return typeof value === 'string' && Object.hasOwn(learningTracks, value)
}

function status(value: unknown): value is LearningStatus {
  return typeof value === 'string' && Object.hasOwn(learningStatusLabels, value)
}

export function learningTrack(frontmatter: unknown) {
  const { track } = learningMeta(frontmatter)
  return trackId(track) ? learningTracks[track] : undefined
}

export function learningContext(frontmatter: unknown) {
  const track = learningTrack(frontmatter)
  const { phase: id } = learningMeta(frontmatter)
  const index = track?.phases.findIndex(phase => phase.id === id) ?? -1
  if (!track || index < 0)
    return undefined

  return { track, phase: track.phases[index], nextPhase: track.phases[index + 1] }
}

export function chapterFromRoute(path: string, frontmatter: unknown): LearningChapter | undefined {
  const { contentType, track, phase, order, status: chapterStatus, title, summary, updateNote } = learningMeta(frontmatter)
  if (contentType !== 'learning-chapter' || !trackId(track) || !status(chapterStatus)
    || typeof phase !== 'string' || typeof order !== 'number' || !Number.isInteger(order)
    || order < 1 || typeof title !== 'string' || !title.trim() || typeof summary !== 'string' || !summary.trim())
    return undefined

  return {
    path: path.replace(/\/$/, ''),
    track,
    phase,
    order,
    status: chapterStatus,
    title,
    summary,
    updateNote: typeof updateNote === 'string' ? updateNote : undefined,
  }
}

export function learningChapters(routes: RouteRecordNormalized[], track: LearningTrack, phase: LearningPhase) {
  const chapters = new Map<string, LearningChapter>()
  for (const route of routes) {
    if (route.aliasOf || !route.path.startsWith(`${track.path}/`))
      continue

    const chapter = chapterFromRoute(route.path, route.meta.frontmatter)
    if (chapter?.phase === phase.id && learningTracks[chapter.track].path === track.path)
      chapters.set(chapter.path, chapter)
  }
  return [...chapters.values()].sort((a, b) => a.order - b.order)
}
