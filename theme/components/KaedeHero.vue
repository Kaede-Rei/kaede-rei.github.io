<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { useMediaQuery } from '@vueuse/core'
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { profile } from '../../data/site'

const art = ref<HTMLElement>()
const visual = ref<HTMLElement>()
const prefersMotion = useMediaQuery('(prefers-reduced-motion: no-preference)')

// This also runs in the static page's head, before the first paint
function prepareHeroEntry() {
  const root = document.documentElement
  if (location.pathname !== '/' || root.hasAttribute('data-kaede-hero-visited')) return
  root.setAttribute('data-kaede-hero-visited', '')
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  if (!location.hash && !window.scrollY && !history.state?.scroll?.top && navigation?.type !== 'back_forward'
    && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    root.setAttribute('data-kaede-hero-enter', '')
}

if (import.meta.env.SSR) {
  useHead({
    script: [{
      key: 'kaede-hero-entry',
      tagPriority: 'critical',
      innerHTML: `(${prepareHeroEntry.toString()})()`,
    }],
  })
}
else {
  prepareHeroEntry()
}

function finishEntry() {
  document.documentElement.removeAttribute('data-kaede-hero-enter')
}

watch([visual, prefersMotion], ([element, motionAllowed], _, onCleanup) => {
  if (!element || !motionAllowed) return
  const grid = element.parentElement!
  let start = 0
  let distance = 1
  let previous = -1

  const update = () => {
    const progress = Math.min(1, Math.max(0, (window.scrollY - start) / distance))
    if (progress === previous) return
    previous = progress
    element.style.setProperty('--hero-scroll', progress.toFixed(4))
  }
  const measure = () => {
    // Grid-relative layout offsets stay fixed as the illustration pitches towards the reader
    const top = grid.getBoundingClientRect().top + window.scrollY + element.offsetTop
    const nav = Number.parseFloat(getComputedStyle(grid).getPropertyValue('--nav-height'))
    start = Math.max(0, top - window.innerHeight * .68)
    distance = Math.max(1, top + element.offsetHeight * .62 - nav - start)
    update()
  }
  measure()
  const size = new ResizeObserver(measure)
  size.observe(grid)
  size.observe(element)
  window.addEventListener('resize', measure)
  window.addEventListener('scroll', update, { passive: true })
  onCleanup(() => {
    size.disconnect()
    window.removeEventListener('resize', measure)
    window.removeEventListener('scroll', update)
    element.style.removeProperty('--hero-scroll')
  })
}, { flush: 'post' })

onMounted(() => {
  const entrance = art.value?.getAnimations()[0]
  if (entrance) void entrance.finished.then(finishEntry, finishEntry)
  window.addEventListener('pagehide', finishEntry)
})

onUnmounted(() => {
  window.removeEventListener('pagehide', finishEntry)
  finishEntry()
})
</script>

<template>
  <header class="kaede-hero">
    <div class="kaede-hero-grid">
      <div class="kaede-hero-copy">
        <p class="kaede-hero-identity">{{ profile.name }} · 机器人开发者</p>
        <h1 class="kaede-hero-title" tabindex="-1">
          <span class="kaede-hero-title-line">让机器人从模型</span><br class="kaede-hero-break">
          <span class="kaede-hero-title-line">走向真实运行</span>
        </h1>
        <p class="kaede-hero-intro">我在华南农业大学做农业机器人，主要开发机械臂控制软件和 MCU 固件。作为 AgroTech-SCAU 会长层成员，我也和各项目负责人一起协调分工、推进联调</p>
        <div class="kaede-actions">
          <RouterLink to="/#projects" class="kaede-button kaede-button--primary">查看开发项目 <span aria-hidden="true" class="kaede-link-arrow">↓</span></RouterLink>
          <RouterLink to="/archives" class="kaede-button">阅读技术笔记 <span aria-hidden="true" class="kaede-link-arrow">→</span></RouterLink>
        </div>
      </div>
      <div ref="visual" class="kaede-hero-visual">
        <div ref="art" class="kaede-hero-art" @animationend.self="finishEntry">
          <picture>
            <img src="/images/optimized/hero-1920.webp"
              srcset="/images/optimized/hero-960.webp 960w, /images/optimized/hero-1920.webp 1920w"
              sizes="(max-width: 720px) calc(100vw - 36px), (max-width: 1180px) 49vw, 565px"
              alt="爱音与素世插画" width="1920" height="1358" fetchpriority="high" decoding="async">
          </picture>
          <svg class="kaede-waves" viewBox="0 0 600 52" preserveAspectRatio="none" aria-hidden="true">
            <path class="kaede-wave-back" d="M0 17C134 61 273 2 403 21s147 28 197-8v39H0Z" />
            <path class="kaede-wave-front" d="M0 33C160 5 245 68 402 34s166 10 198-8v26H0Z" />
          </svg>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.kaede-hero-art {
  --wave-height: clamp(24px, 4vw, 52px);
}

.kaede-waves {
  height: var(--wave-height);
}

@supports (mask-image: linear-gradient(black, black)) {
  .kaede-hero-art {
    mask:
      linear-gradient(black, black) top / 100% calc(100% - var(--wave-height) + 1px) no-repeat,
      url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 52' preserveAspectRatio='none'%3E%3Cpath d='M0 33C160 5 245 68 402 34s166 10 198-8V0H0Z'/%3E%3C/svg%3E") bottom / 100% var(--wave-height) no-repeat;
  }

  .kaede-wave-front {
    display: none;
  }
}

@media (min-width: 721px) {
  .kaede-hero-title-line {
    display: block;
  }

  .kaede-hero-break {
    display: none;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .kaede-hero {
    --hero-title-rise: 26px;
    --hero-title-peak: -7px;
    --hero-art-from: translateY(32px) rotate(-2deg) scale(.88);
    --hero-art-peak: translateY(-10px) rotate(.7deg) scale(1.055);
    --hero-art-settle: translateY(3px) rotate(-.2deg) scale(.985);
    --hero-art-time: 780ms;
  }

  html[data-kaede-hero-enter] .kaede-hero-title:not(:focus-visible) {
    animation: kaede-hero-title-arrive 630ms var(--ease-out) backwards;
  }

  html[data-kaede-hero-enter] .kaede-hero-art {
    animation: kaede-hero-art-arrive var(--hero-art-time) var(--ease-out) 65ms both;
    transform-origin: 52% 58%;
  }

  @media (max-width: 720px) {
    .kaede-hero {
      --hero-title-rise: 18px;
      --hero-title-peak: -5px;
      --hero-art-from: translateY(20px) rotate(-1.4deg) scale(.9);
      --hero-art-peak: translateY(-7px) rotate(.45deg) scale(1.035);
      --hero-art-settle: translateY(2px) rotate(-.15deg) scale(.991);
      --hero-art-time: 620ms;
    }
  }
}

@keyframes kaede-hero-title-arrive {
  from { opacity: .18; transform: translateY(var(--hero-title-rise)); }
  48% { opacity: 1; transform: translateY(var(--hero-title-peak)); }
  72% { transform: translateY(2px); }
  to { transform: none; }
}

@keyframes kaede-hero-art-arrive {
  from { opacity: .25; transform: var(--hero-art-from); }
  50% { opacity: 1; transform: var(--hero-art-peak); }
  75% { transform: var(--hero-art-settle); }
  to { transform: none; }
}
</style>
