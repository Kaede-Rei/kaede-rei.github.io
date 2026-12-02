import type { RouteRecordNormalized } from 'vue-router'
import type { LearningTrack } from './learning'
import { learningChapters, learningMeta } from './learning'

export interface TechnicalDocumentEntry {
  title: string
  path: string
}

export interface TechnicalDocumentSection extends TechnicalDocumentEntry {
  id: string
  children: TechnicalDocumentEntry[]
}

export function technicalDocumentSections(routes: RouteRecordNormalized[], track: LearningTrack): TechnicalDocumentSection[] {
  return track.phases.map((phase) => {
    const children = learningChapters(routes, track, phase)
      .map(({ title, path }) => ({ title, path }))
    const references = routes.filter(route => !route.aliasOf && route.path.startsWith(phase.overviewLink + '/')
      && learningMeta(route.meta.frontmatter).contentType === 'learning-reference')
    for (const route of references) {
      const path = route.path.replace(/\/$/, '')
      if (!children.some(entry => entry.path === path))
        children.push({ title: String(learningMeta(route.meta.frontmatter).title), path })
    }

    return { id: phase.id, title: phase.title, path: phase.overviewLink, children }
  })
}

