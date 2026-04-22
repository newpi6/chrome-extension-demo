## Context

当前项目为空，需要从零构建一个 Chrome 扩展项目。目标用户是 Chrome 扩展初学者，因此代码需要每行都有中文注释。技术栈确定为 Manifest V3 + Vite + vite-plugin-web-extension + Tailwind CDN。

## Goals / Non-Goals

**Goals:**
- 构建最小可用的 Chrome 扩展，包含 Popup、DevTools Panel、两种 Sidebar、DOM 修改四大核心组件
- 四组件之间实现完整的消息通信
- 代码每行都有中文注释，小白可读
- 使用 Shadow DOM 隔离注入式 Sidebar 的样式
- 构建产物可直接通过 Chrome "加载已解压的扩展程序" 运行

**Non-Goals:**
- 不实现复杂的用户认证或云端同步
- 不引入 Vue/React 等前端框架
- 不做单元测试或 E2E 测试
- 不发布到 Chrome Web Store

## Decisions

### 1. 构建工具选择 Vite + vite-plugin-web-extension

Vite 提供热开发和模块化支持，vite-plugin-web-extension 自动处理 manifest.json 的入口解析和构建产物输出。相比纯手写，这个组合在"极简"和"可维护"之间取得平衡。

替代方案：纯手写无构建。缺点是缺乏模块化和 TS 支持，长期维护成本高。

### 2. Tailwind CDN 而非构建时处理

在 HTML 中通过 `<script src="https://cdn.tailwindcss.com">` 引入，避免配置 Tailwind 构建管线。保持 vite.config.js 极简。

替代方案：vite-plugin-tailwind。缺点是增加构建复杂度和配置文件，违背"极简"原则。

### 3. 注入式 Sidebar 使用 Shadow DOM

通过 `Element.attachShadow()` 创建 Shadow Root，将 Sidebar 的 DOM 挂载进去，彻底隔离页面 CSS 和扩展 CSS，避免样式冲突。

替代方案：iframe。缺点是通信更复杂，且 iframe 在某些页面可能被 CSP 阻止。

### 4. 官方 SidePanel 与注入 Sidebar 职责分离

- 注入 Sidebar：与页面内容交互，实时预览 DOM 修改效果
- 官方 SidePanel：全局状态查看、日志、不依赖页面内容

两者通过 Service Worker 同步状态。

### 5. 通信模型：Service Worker 为中心路由器

- Popup → Content / DevTools → Content / SidePanel → Content 都通过 Service Worker 中转
- DevTools 额外建立 Port 长连接到 Content Script，用于实时 DOM 信息传输
- 状态持久化使用 `chrome.storage.local`

### 6. 消息协议使用统一类型枚举

在 `shared/messaging.js` 中定义所有消息类型常量，各组件统一引用，避免硬编码字符串不一致。

## Risks / Trade-offs

| 风险 | 影响 | 缓解措施 |
|------|------|----------|
| Tailwind CDN 离线 | UI 失去样式 | HTML 中保留最小基础样式作为 fallback |
| Service Worker 休眠 | 消息丢失 | 关键状态存 chrome.storage，消息发送前检查 Service Worker 活跃状态 |
| 部分页面 CSP 阻止 Content Script | 扩展无法在那些页面工作 | manifest 中声明 `<all_urls>`，但用户需知晓此限制 |
| Shadow DOM v1 兼容性 | 极老 Chrome 不支持 | Chrome 73+ 已支持 v1，当前目标最新版本，风险可忽略 |
| 每行注释导致代码膨胀 | 文件变大、维护成本增加 | 注释是面向初学者的核心需求，接受此 trade-off |
