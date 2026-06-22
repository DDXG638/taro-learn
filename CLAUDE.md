# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

# Taro 框架深度学习计划

## 学习目标

1. 掌握 Taro 4.x 的 Vue3 + TypeScript 开发方式，能独立搭建多端项目
2. 理解 Taro 内部架构：编译管线、运行时适配层、平台差异处理机制
3. 能够针对微信小程序、支付宝小程序、H5、React Native 四个平台编写和调优代码
4. 了解跨端框架的边界，知道哪些场景需要平台特殊处理

## 学习路线（6 个阶段）

### 阶段一：Taro 基础与环境搭建

**学习内容：**
- Taro 是什么：跨端框架的定位，与其他方案（uni-app、Flutter、React Native）的对比
- Taro 4.x 项目结构详解：`config/`、`src/`、`dist/` 目录职责
- `@tarojs/cli` 的使用：`taro init`、`taro build`、`taro doctor`
- 编译配置：`config/index.ts` 中的 `compiler`（vite/webpack5）、`plugins`、`framework` 配置
- 设计稿尺寸转换：`designWidth`、`deviceRatio`、`pxtransform` 的原理
- 环境变量 `TARO_ENV` 的作用与使用

**关键命令：**
```bash
npm install -g @tarojs/cli@latest
taro init taro-learn
# 选择：Vue3 + TypeScript + NutUI + Vite
```

### 阶段二：Vue3 在 Taro 中的开发方式

**学习内容：**
- Taro 中 Vue3 SFC（单文件组件）的写法规范
- Taro 内置组件体系：`View`、`Text`、`Image`、`ScrollView`、`Swiper` 等与 HTML 标签的映射关系
- Taro 中的事件系统：`@tap`、`@longpress`、`@touchstart` 等与 Web 事件的对应
- 页面生命周期 vs 组件生命周期：`onLoad`、`onReady`、`onShow`、`onHide` 与 Vue 生命周期的关系
- Composition API 在 Taro 中的使用：`setup()`、`ref`、`reactive`、`computed`、`watch`
- `Taro.getCurrentInstance()` 获取当前页面/组件实例
- NutUI 4.x（Vue3 版本）组件库的使用

### 阶段三：路由、状态管理与数据流

**学习内容：**
- Taro 路由系统：`Taro.navigateTo`、`Taro.redirectTo`、`Taro.switchTab`、`Taro.reLaunch`
- 页面传参与接收：`Taro.getCurrentInstance().router.params`
- 状态管理方案：Pinia（推荐）在 Taro 中的集成
- 网络请求封装：`Taro.request` 及拦截器设计
- 数据缓存：`Taro.setStorage` / `Taro.getStorage`，各平台存储限制差异
- 跨页面通信：事件总线 `Taro.eventCenter` 的使用

### 阶段四：Taro 内部架构原理

**核心理解：**
- **编译时**：Babel AST 转换流程
  - JSX/Vue 模板 → 小程序 WXML 的编译过程
  - `@tarojs/plugin-framework-vue3` 插件如何将 Vue SFC 编译为小程序代码
  - 样式处理：PostCSS 的 `pxtransform` 插件原理
- **运行时**：Taro Runtime 适配层
  - `@tarojs/runtime` 如何模拟 DOM/BOM 环境
  - 事件系统：Taro 事件 → 小程序事件的桥接
  - `BaseComponent` 与 `createComponent` 的作用
- **平台适配**：
  - 条件编译：`process.env.TARO_ENV` 的使用原理
  - 平台文件后缀：`.h5.ts`、`.weapp.ts`、`.alipay.ts`、`.rn.ts` 的自动选择机制
  - 各平台 API 差异表：哪些 API 是通用的，哪些是平台独有的

### 阶段五：多端差异深度处理

**学习内容（常见不兼容场景）：**
- **地图组件**：微信 `map` vs 支付宝 `map` 的 props 差异，H5 使用第三方地图，RN 使用 `react-native-maps`
- **支付能力**：微信支付 `Taro.requestPayment` vs 支付宝 `Taro.requestPayment`，签名方式完全不同
- **登录/授权**：微信 `Taro.login` + `Taro.getUserProfile` vs 支付宝 `Taro.getAuthCode` + `Taro.getOpenUserInfo`
- **分享功能**：微信 `useShareAppMessage` vs 支付宝 `onShareAppMessage`，H5 需要 Web Share API
- **富文本**：小程序 `rich-text` 组件能力有限，H5 可直接使用 `v-html`，RN 需要 WebView
- **推送通知**：各平台的推送机制完全不同，需要后端配合
- **文件系统**：小程序 `Taro.getFileSystemManager()` vs H5 的 File API vs RN 的 `react-native-fs`
- **性能优化**：小程序的包体积限制（2MB/20MB）、分包加载策略、`setData` 性能优化
- **CSS 兼容**：小程序不支持部分 CSS 属性（如 `backdrop-filter`、`position: fixed` 在部分组件中失效）

### 阶段六：工程化与发布

**学习内容：**
- 多环境配置管理（development / staging / production）
- 小程序 CI/CD：微信 CI 工具 `miniprogram-ci`、支付宝 `ide CLI`
- H5 部署：静态资源 CDN 配置
- React Native 打包：metro 配置、原生模块链接
- 自动化构建脚本：一键构建四个平台
- 版本管理与灰度发布策略

---

## 实战项目总览

设计 **3 个递进式实战项目**，从基础到深入，每个项目配有独立的学习文档。

### 项目一：「多端商城 Mini」— Taro 基础全流程

**难度：** ⭐⭐ 入门  
**目标：** 掌握 Taro 项目搭建、基础组件使用、路由、状态管理、条件编译、四端构建

**功能模块：**
1. 商品列表页（分页加载、下拉刷新、骨架屏）
2. 商品详情页（轮播图、规格选择 SKU、加入购物车）
3. 购物车页（数量增减、全选/反选、价格计算，使用 Pinia 管理）
4. 用户中心页（登录/授权，根据 TARO_ENV 走不同登录逻辑）
5. 订单列表页（Taro 路由传参）

**覆盖的知识点：**
- Taro CLI 初始化项目，Vite 编译配置
- `@tarojs/components` 基础组件（View、Text、Image、Swiper、ScrollView、Input）
- Taro 路由跳转与参数传递
- 微信/支付宝小程序的条件编译（登录逻辑、支付按钮文案不同）
- Pinia 状态管理集成
- NutUI 组件库使用（Button、Cell、Popup、Stepper、Skeleton 等）
- `Taro.request` 网络请求封装
- `Taro.showToast`、`Taro.showLoading` 等交互 API
- H5 端适配：路由 history 模式、页面 title 设置
- RN 端适配：SafeAreaView、ScrollView 替换
- 一键构建脚本：`build:weapp`、`build:alipay`、`build:h5`、`build:rn`

**产出文件：**
- 完整项目源码 (`projects/mini-mall/`)
- 学习文档 (`projects/mini-mall/docs/`)
  - `01-项目搭建与配置.md`
  - `02-组件与页面开发.md`
  - `03-路由与状态管理.md`
  - `04-多端条件编译.md`
  - `05-构建与调试.md`

---

### 项目二：「多端旅行笔记」— 平台差异深度实战

**难度：** ⭐⭐⭐⭐ 进阶  
**目标：** 深入处理各平台差异化功能，掌握原生能力调用、自定义组件封装、性能优化

**功能模块：**
1. 笔记发布页：图片选择（`Taro.chooseImage`）、拍照、图片压缩上传
2. 地图选点：根据平台使用不同地图组件（微信 map / 支付宝 map / H5 高德 / RN react-native-maps）
3. 语音笔记：录音（`Taro.getRecorderManager()`）与播放，小程序录音格式差异
4. 富文本编辑：H5 使用 TipTap/vue-quill，小程序使用 `editor` 组件，RN 使用 WebView 嵌套
5. 位置列表：基于用户位置（`Taro.getLocation`）展示附近的笔记
6. 分享功能：生成分享卡片图片（Canvas），适配各平台分享 API
7. 离线存储：笔记本地缓存 + 网络同步策略

**覆盖的知识点：**
- 平台特有 API 的使用与 fallback 设计
- 自定义封装跨端组件（MapPicker、AudioRecorder、RichEditor）
- 平台文件后缀自动选择：`map-picker.weapp.vue` / `map-picker.alipay.vue` / `map-picker.h5.vue` / `map-picker.rn.vue`
- Canvas 跨端绘制差异
- 文件上传：小程序 `Taro.uploadFile` vs H5 FormData vs RN `fetch` + `FormData`
- 录音格式适配：微信返回 `.mp3`/`.aac`，支付宝返回 `.amr`
- 小程序分包配置（主包 2MB 限制）
- 图片懒加载与虚拟列表优化（长列表性能）
- 各端调试技巧：微信开发者工具、支付宝 IDE、Chrome DevTools、React Native Debugger

**产出文件：**
- 完整项目源码 (`projects/travel-notes/`)
- 学习文档 (`projects/travel-notes/docs/`)
  - `01-项目架构设计.md`
  - `02-自定义跨端组件封装.md`
  - `03-地图能力多端适配.md`
  - `04-富文本编辑器多端方案.md`
  - `05-文件与存储策略.md`
  - `06-性能优化实战.md`
  - `07-调试与问题排查.md`

---

### 项目三：「Taro 迷你框架」— 理解 Taro 内部原理

**难度：** ⭐⭐⭐⭐⭐ 深入  
**目标：** 通过实现一个极简版 Taro 运行时和编译器，深入理解 Taro 的架构设计

**内容设计：**

#### Part A: 迷你运行时（mini-runtime）
实现一个简化版的 Taro Runtime，核心包含：
1. **虚拟 DOM 层**：实现简单的 VNode 创建与 diff 算法
2. **适配器模式**：定义 `Adapter` 接口（`createView`、`createText`、`setStyle`、`setAttribute`、`addEventListener`）
3. **平台实现**：基于 Adapter 接口实现 WeApp Adapter（输出 WXML 数据结构）和 H5 Adapter（直接操作 DOM）
4. **事件系统**：实现 `@tap` → `bindtap` 的事件名映射表
5. **生命周期桥接**：Vue 的 `mounted` → 小程序的 `attached`

#### Part B: 迷你编译器（mini-compiler）
实现一个简化版的 Vue SFC → 小程序代码编译器：
1. **模板编译**：使用 `@vue/compiler-sfc` 解析 `.vue` 单文件组件
2. **模板 → WXML**：将 Vue 模板中的 `<view>`、`<text>` 等标签转换为小程序标签，`v-if` → `wx:if`，`v-for` → `wx:for`
3. **样式处理**：PostCSS 插件，`px` → `rpx` 的转换逻辑
4. **脚本转换**：Vue 组件选项 → 小程序 `Component()` 构造器
5. **JSON 生成**：自动生成页面的 `.json` 配置文件

#### Part C: 对比分析
- 将自己的实现与 Taro 源码的关键模块进行对比
- 分析 Taro 为什么选择了某些设计（如为什么不用 template 编译而用 Babel AST）
- 整理 Taro 源码的结构图谱

**产出文件：**
- 完整项目源码 (`projects/mini-taro/`)
- 学习文档 (`projects/mini-taro/docs/`)
  - `01-虚拟DOM与适配器模式.md`
  - `02-事件系统与生命周期桥接.md`
  - `03-Vue模板到WXML的编译.md`
  - `04-样式与配置文件的生成.md`
  - `05-与Taro源码的对比分析.md`

---

## 学习建议

建议按项目顺序推进，每个项目预计投入时间：

| 项目 | 预计时间 | 重点 |
|------|---------|------|
| 多端商城 Mini | 3-5 天 | 快速上手，建立信心 |
| 多端旅行笔记 | 7-10 天 | 深入多端差异，锻炼解决实际问题能力 |
| Taro 迷你框架 | 7-10 天 | 理解框架设计哲学，达到「知其所以然」 |

---

> 以上为学习计划草案，请确认后开始生成实战项目代码和学习文档。
