## Why

创建一个极简的 Chrome 扩展项目作为学习和开发模板，让用户能快速理解 Chrome 扩展的核心组件（Popup、DevTools Panel、Sidebar、Content Script）及其通信机制。当前项目目录为空，需要从零构建。

## What Changes

- 新增 Chrome 扩展项目骨架，基于 Manifest V3
- 新增 Popup 页面（扩展图标点击弹出，用于开关控制和配置）
- 新增 DevTools 扩展面板（F12 开发者工具中的自定义标签页）
- 新增两种 Sidebar：页面内注入式侧边栏 + Chrome 官方 SidePanel
- 新增 DOM 修改引擎（高亮元素、插入内容、修改样式、监听 DOM 变化）
- 新增四组件之间的消息通信机制
- 使用 Vite + vite-plugin-web-extension 作为构建工具
- UI 使用 Tailwind CDN 实现轻量样式

## Capabilities

### New Capabilities

- `popup-ui`: Popup 页面 UI 和交互逻辑，提供扩展的开关控制和配置入口
- `devtools-panel`: DevTools 中的自定义面板，实时显示 DOM 修改状态和元素信息
- `injected-sidebar`: 页面内右侧注入式侧边栏，使用 Shadow DOM 隔离样式
- `official-sidepanel`: Chrome 官方 SidePanel API 接入，提供全局状态查看
- `dom-modifier`: DOM 修改引擎，支持高亮、插入、样式修改和 MutationObserver 监听
- `messaging-system`: 统一消息协议和路由，实现 Popup、DevTools、SidePanel、Content Script 四组件通信
- `build-config`: Vite 构建配置和 Manifest V3 清单文件

### Modified Capabilities

<!-- 无现有 spec 需要修改 -->

## Impact

- 全新项目，不影响任何现有代码
- 构建产物输出到 `dist/` 目录，可直接通过 Chrome "加载已解压的扩展程序" 使用
- 依赖：vite、vite-plugin-web-extension、Tailwind CDN
