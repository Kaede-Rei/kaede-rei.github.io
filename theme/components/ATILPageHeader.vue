<script setup lang="ts">
import { useFrontmatter } from 'valaxy'
import { association, profile } from '../../data/site'
import { vRouteMasthead } from '../utils/route-masthead'
import ATILBrand from './ATILBrand.vue'

const frontmatter = useFrontmatter()
</script>

<template>
  <header v-route-masthead class="kaede-page-header" data-route-masthead="atil">
    <nav class="kaede-breadcrumb" aria-label="面包屑">
      <RouterLink to="/">首页</RouterLink>
      <span aria-hidden="true">/</span>
      <RouterLink to="/about">关于</RouterLink>
      <span aria-hidden="true">/</span>
      <span aria-current="page">{{ association.shortName }}</span>
    </nav>
    <div class="atil-page-heading">
      <ATILBrand variant="compact" decorative />
      <div>
        <KaedeMastheadTitle id="我在-atil-的工作">{{ frontmatter.title }}</KaedeMastheadTitle>
        <p data-masthead-copy>{{ association.name }} · {{ association.organization }}</p>
      </div>
    </div>
    <p id="公开工作方向" data-masthead-copy="detail" class="kaede-page-summary" tabindex="-1">
      作为 {{ association.organization }} {{ profile.associationRole }}，我和各组负责人一起梳理项目进度、协调分工与资源，跟进跨组联调。我个人的开发工作主要集中在机械臂控制和 MCU 固件
    </p>
  </header>
</template>

<style scoped>
.atil-page-heading {
  display: flex;
  align-items: center;
  gap: 16px;
}

.atil-page-heading :deep(.atil-brand-mark) {
  --mark-size: 52px;
}

.atil-page-heading p {
  margin: 4px 0 0;
  color: var(--muted);
  font-size: .875rem;
  overflow-wrap: anywhere;
}
</style>
