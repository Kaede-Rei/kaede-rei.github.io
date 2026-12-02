import type { ObjectDirective } from 'vue'
import { observeReveal, unobserveReveal } from './viewport-entrance'
import './route-masthead.css'

const titles = new WeakMap<HTMLElement, HTMLElement>()

export const vRouteMasthead: ObjectDirective<HTMLElement> = {
  mounted(element) {
    const title = element.querySelector<HTMLElement>('.kaede-page-header h1, h1.kaede-page-title')
    if (!title) return
    titles.set(element, title)
    observeReveal(title, 'masthead')
  },
  beforeUnmount(element) {
    const title = titles.get(element)
    if (title) unobserveReveal(title)
    titles.delete(element)
  },
}
