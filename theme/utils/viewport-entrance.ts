import type { ObjectDirective } from 'vue'
import './viewport-entrance.css'

type Entrance = 'lead' | 'feature' | 'pair' | 'editorial' | 'section' | 'reading' | 'masthead' | 'fade' | 'rise'
type Direction = 'from-bottom' | 'from-top'

interface Reveal {
  group?: string
  ready: boolean
  firstReport: boolean
  direction: Direction
}

const reveals = new Map<HTMLElement, Reveal>()
let enterObserver: IntersectionObserver | undefined
let resetObserver: IntersectionObserver | undefined

function stop(element: HTMLElement) {
  element.removeAttribute('data-scroll-enter')
  element.style.removeProperty('--reveal-delay')
}

function onFinished(event: AnimationEvent) {
  if (event.animationName === 'kaede-reveal-spring' && event.target instanceof HTMLElement)
    stop(event.target)
}

function onFocus(event: FocusEvent) {
  if (event.target instanceof Element) {
    const element = event.target.closest<HTMLElement>('[data-scroll-enter]')
    if (element) stop(element)
  }
}

function anchorTarget() {
  if (!location.hash) return null
  try { return document.getElementById(decodeURIComponent(location.hash.slice(1))) }
  catch { return null }
}

function atDestination(element: HTMLElement, target: HTMLElement | null) {
  return element.contains(document.activeElement) || !!target && (target.contains(element) || element.contains(target))
}

function prepare(entry: IntersectionObserverEntry, state: Reveal, target: HTMLElement | null) {
  const element = entry.target as HTMLElement
  const bounds = entry.boundingClientRect
  state.direction = bounds.bottom <= (entry.rootBounds?.top ?? 0) ? 'from-top' : 'from-bottom'
  const savedTop: number | undefined = history.state?.scroll?.top
  const atSavedPosition = savedTop !== undefined && bounds.bottom + window.scrollY >= savedTop
    && bounds.top + window.scrollY <= savedTop + window.innerHeight
  if (!atSavedPosition && !atDestination(element, target))
    element.setAttribute('data-scroll-wait', state.direction)
}

function enter(entries: IntersectionObserverEntry[]) {
  const target = anchorTarget()
  const savedTop: number | undefined = history.state?.scroll?.top
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const counts = new Map<string, number>()
  for (const entry of entries) {
    const element = entry.target as HTMLElement
    const state = reveals.get(element)
    if (!state) continue
    const first = state.firstReport
    state.firstReport = false
    if (!entry.isIntersecting) {
      if (state.ready && !element.hasAttribute('data-scroll-wait')) prepare(entry, state, target)
      continue
    }

    if (!state.ready) continue
    state.ready = false
    element.removeAttribute('data-scroll-wait')
    // Keep the destination immediately legible on keyboard navigation, deep links and scroll restoration.
    if (reduced || atDestination(element, target)
      || (first && (location.hash || savedTop !== undefined || window.scrollY > 24))
      || (savedTop !== undefined && Math.abs(window.scrollY - savedTop) < 3)) continue

    const index = state.group ? counts.get(state.group) ?? 0 : 0
    if (state.group) counts.set(state.group, index + 1)
    if (index) element.style.setProperty('--reveal-delay', `${Math.min(index, 2) * 38}ms`)
    element.setAttribute('data-scroll-enter', state.direction)
  }
}

function reset(entries: IntersectionObserverEntry[]) {
  const target = anchorTarget()
  for (const entry of entries) {
    if (entry.isIntersecting) continue
    const element = entry.target as HTMLElement
    const state = reveals.get(element)
    if (!state) continue
    state.ready = true
    stop(element)
    prepare(entry, state, target)
  }
}

export function observeReveal(element: HTMLElement, variant: Entrance, group?: string) {
  if (reveals.has(element) || typeof IntersectionObserver === 'undefined') return
  if (!enterObserver || !resetObserver) {
    // The gap is wider than the largest spring, so its own displacement can't re-arm it.
    enterObserver = new IntersectionObserver(enter)
    resetObserver = new IntersectionObserver(reset, { rootMargin: '96px 0px' })
    document.addEventListener('animationend', onFinished)
    document.addEventListener('animationcancel', onFinished)
    document.addEventListener('focusin', onFocus)
  }
  reveals.set(element, { group, ready: true, firstReport: true, direction: 'from-bottom' })
  element.setAttribute('data-scroll-scene', variant)
  enterObserver.observe(element)
  resetObserver.observe(element)
}

export function unobserveReveal(element: HTMLElement) {
  if (!reveals.delete(element)) return
  enterObserver?.unobserve(element)
  resetObserver?.unobserve(element)
  stop(element)
  element.removeAttribute('data-scroll-wait')
  element.removeAttribute('data-scroll-scene')
  if (!reveals.size) {
    enterObserver?.disconnect()
    resetObserver?.disconnect()
    enterObserver = resetObserver = undefined
    document.removeEventListener('animationend', onFinished)
    document.removeEventListener('animationcancel', onFinished)
    document.removeEventListener('focusin', onFocus)
  }
}

export const vViewportEntrance: ObjectDirective<HTMLElement, Entrance | false | undefined> = {
  mounted(element, { arg, modifiers, value }) {
    if (value !== false) observeReveal(element, modifiers.fade ? 'fade' : value ?? 'rise', arg)
  },
  updated(element, { arg, modifiers, value, oldValue }) {
    if (value === oldValue) return
    unobserveReveal(element)
    if (value !== false) observeReveal(element, modifiers.fade ? 'fade' : value ?? 'rise', arg)
  },
  beforeUnmount: unobserveReveal,
}

const articles = new WeakMap<HTMLElement, HTMLElement[]>()

function registerArticle(element: HTMLElement) {
  const prose = '.kaede-markdown-frame .prose'
  const blocks = element.querySelectorAll<HTMLElement>(
    `${prose} :is(h2,h3,h4)[id], ${prose} > :is(figure,blockquote,table), ${prose} .kaede-code-panel`,
  )
  const registered = []
  for (const block of blocks) {
    if (block.closest('[data-scroll-scene]')) continue
    observeReveal(block, block.matches('h2,h3,h4') ? 'section' : 'reading')
    registered.push(block)
  }
  articles.set(element, registered)
}

function clearArticle(element: HTMLElement) {
  articles.get(element)?.forEach(unobserveReveal)
  articles.delete(element)
}

export const vArticleEntrance: ObjectDirective<HTMLElement, string> = {
  mounted: registerArticle,
  updated(element, { oldValue, value }) {
    if (value === oldValue) return
    clearArticle(element)
    registerArticle(element)
  },
  beforeUnmount: clearArticle,
}
