---
title: 关于 Kaede Rei
titleTemplate: 关于 Kaede Rei
description: Kaede Rei 是华南农业大学本科生、机器人开发者、AgroTech-SCAU 会长层成员，主要开发机械臂控制软件和 MCU 固件
summary: Kaede Rei 的机器人项目和联系方式，涵盖机械臂控制、嵌入式系统与系统集成
markdownClass: about-page
comment: false
---

<script setup>
import { association, featuredProjects, profile, projects } from '../../data/site'
import { vViewportEntrance } from '../../theme/utils/viewport-entrance'
</script>

<p v-viewport-entrance="'pair'" data-scene-card="row" class="about-intro">
  <img :src="profile.avatar" data-scene-part="media" alt="" width="96" height="96">
  <span data-scene-part="body">我是 {{ profile.name }}，{{ profile.school }}本科生、{{ profile.role }}，也是 {{ association.organization }} 的{{ profile.associationRole }}</span>
</p>

## 开发方向

- **机械臂控制** · 从模型和电机的关节映射开始，用实测数据校正重力模型，再回放轨迹检查跟踪误差
- **MCU 固件** · 编写电机和传感器驱动，调试舵轮底盘、机械臂和增稳云台。遇到异常时，我会对照总线报文与设备反馈，检查每一步动作

最近我也在做巡检机器人的整机仿真，关注任务中断后设备有没有停下，以及相机是否拍齐了每个视角

<span id="参与项目"></span>

## 代表项目 {#projects}

<KaedeProjectIndex :projects="featuredProjects" show-owners />

## 近期探索与公共模块

<KaedeProjectIndex :projects="[projects.inspection, projects.embeddedSdk, projects.calibration, projects.dualArm, projects.longinus]" show-owners />

## 我在 ATIL 的工作

我和各项目负责人一起安排跨组协作、协调设备使用、跟进联调进度，也维护协会的项目导航和仓库模板

<RouterLink v-viewport-entrance="'pair'" data-scene-card="row" class="about-association" :to="association.path">
  <ATILBrand variant="compact" decorative data-scene-part="media" />
  <span data-scene-part="title">查看我在 ATIL 的工作</span>
</RouterLink>

## 阅读与交流

技术笔记记录设计取舍和调试过程，技术积累按主题整理我在嵌入式电控与机械臂系统开发中的学习和实践

技术问题可以在对应公开仓库讨论，也可以通过邮箱联系我

<ul v-viewport-entrance.fade>
  <li>GitHub <a :href="profile.github">{{ profile.githubHandle }}</a></li>
  <li>邮箱 <a :href="`mailto:${profile.email}`">{{ profile.email }}</a></li>
  <li>文章订阅 <a :href="profile.rss">RSS</a></li>
</ul>

<style scoped>
.about-intro {
  display: flex;
  align-items: center;
  gap: 16px;
}

.about-intro img {
  display: block;
  flex: none;
  width: clamp(64px, 11vw, 96px);
  height: auto;
  margin: 0;
  border-radius: 50%;
}

.about-association {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  font-weight: 600;
}

.about-association :deep(.atil-brand-mark) {
  --mark-size: 44px;
}
</style>
