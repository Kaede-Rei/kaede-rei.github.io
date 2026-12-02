import type { EditableTreeNode } from 'vue-router/unplugin'
import { chapterFromRoute, learningContext, learningMeta, learningPath, learningTrack, learningTracks } from './learning'

type MarkdownPage = {
  content: string
  data: unknown
  path: string
  route: { fullPath: string }
}

function validateChapter({ data, content, path, route }: MarkdownPage) {
  if (!route.fullPath.startsWith(`${learningPath}/`) || /(?:^|[/\\])index\.md$/.test(path))
    return

  const chapter = chapterFromRoute(route.fullPath, data)
  const context = learningContext(data)
  if (!chapter || !context)
    throw new Error(`${path}: 学习章节的字段或阶段无效`)

  const slug = chapter.path.slice(chapter.path.lastIndexOf('/') + 1)
  if (chapter.track === 'robot-arm-development') {
    let validNumber = false
    if (chapter.phase === 'appendix') {
      const order = ['a', 'b', 'c'].indexOf(slug) + 1
      validNumber = order > 0 && chapter.order === order
        && chapter.title.startsWith(`${slug.toUpperCase()}. `)
    } else if (slug === 'basics') {
      validNumber = ['phase-2', 'phase-3'].includes(chapter.phase)
        && chapter.order === 1 && chapter.title.startsWith('基础、')
    } else {
      const ranges: Record<string, [number, number]> = {
        'phase-1': [1, 3],
        'phase-2': [4, 9],
        'phase-3': [10, 12],
        'phase-4': [13, 15],
      }
      const range = ranges[chapter.phase]
      const number = Number(slug)
      validNumber = !!range && /^[1-9]\d?$/.test(slug)
        && number >= range[0] && number <= range[1]
        && chapter.order === number && chapter.title.startsWith(`${number}. `)
    }
    if (!validNumber || chapter.path !== `${context.phase.overviewLink}/${slug}`)
      throw new Error(`${path}: 笔记标题、编号、顺序或分组与路由不一致`)
  } else {
    const topics = ['motor-motion', 'embedded-vision', 'gui', 'storage', 'network-host', 'rtos']
    const number = Number(slug)
    const valid = chapter.phase === 'topics' ? chapter.order === topics.indexOf(slug) + 1
      : chapter.phase === 'appendix' ? /^[a-e]$/.test(slug) && chapter.order === slug.charCodeAt(0) - 96
        && chapter.title.startsWith(`${slug.toUpperCase()}. `)
        : /^[1-9]\d?$/.test(slug) && number <= 15 && chapter.order === number
          && chapter.phase === `phase-${Math.ceil(number / 3)}` && chapter.title.startsWith(`${number}. `)
    if (!valid || chapter.path !== `${context.phase.overviewLink}/${slug}`)
      throw new Error(`${path}: 笔记标题、编号、顺序或分组与路由不一致`)
  }

  const hasBody = content.replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/)
    .some(line => line.trim() && !/^\s*#{1,6}(?:\s|$)/.test(line))
  if (hasBody === (chapter.status === 'planned'))
    throw new Error(`${path}: 学习章节的状态与正文不匹配`)
  if (chapter.status === 'updating' && !chapter.updateNote?.trim())
    throw new Error(`${path}: 更新中的章节需要说明更新范围`)
}

function validateOutline(root: EditableTreeNode) {
  const paths = new Set<string>()
  const chapterOrders = new Map<string, string>()
  for (const route of root) {
    if (!route.component)
      continue

    const path = route.fullPath.replace(/\/$/, '')
    paths.add(path)
    const meta = learningMeta(route.meta.frontmatter)
    const track = learningTrack(meta)
    if (track) {
      const expectedParent = meta.contentType === 'learning-route' ? learningPath
        : meta.contentType === 'learning-phase' ? track.path
          : learningContext(meta)?.phase.overviewLink
      if (!expectedParent || expectedParent !== meta.parentLink)
        throw new Error(`${path}: 学习文档的父级与分组不一致`)
    }
    if (meta.contentType !== 'learning-chapter')
      continue

    const chapter = chapterFromRoute(route.fullPath, route.meta.frontmatter)
    if (!chapter)
      throw new Error(`${route.fullPath}: 学习章节的元数据无效`)

    const key = `${chapter.track}/${chapter.phase}/${chapter.order}`
    const duplicate = chapterOrders.get(key)
    if (duplicate && duplicate !== chapter.path)
      throw new Error(`${chapter.path}: 与 ${duplicate} 的章节顺序重复`)
    chapterOrders.set(key, chapter.path)
  }

  for (const path of [learningPath, ...Object.values(learningTracks).flatMap(track => [track.path, track.path + '/appendix/references'])]) {
    if (!paths.has(path)) throw new Error(`${path}: 技术积累入口不存在`)
  }
  for (const track of Object.values(learningTracks)) {
    for (const phase of track.phases) {
      if (!paths.has(phase.overviewLink.split('#')[0]))
        throw new Error(`${phase.overviewLink}: 阶段概览路由不存在`)
    }
  }
}

export const learningContentHooks = {
  'md:afterRender': validateChapter,
  'vue-router:beforeWriteFiles': validateOutline,
}
