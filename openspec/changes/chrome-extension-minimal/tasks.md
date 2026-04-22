## 1. 项目骨架

- [x] 1.1 创建 package.json，包含 vite 依赖
- [x] 1.2 创建 vite.config.js，配置多入口构建和 manifest.json 处理
- [x] 1.3 创建 manifest.json（Manifest V3），声明 background、content_scripts、popup、devtools、sidepanel 入口
- [x] 1.4 创建 src/ 目录结构和 shared/messaging.js 消息类型常量文件

## 2. Service Worker（消息路由中心）

- [x] 2.1 创建 src/background.js，实现 Service Worker 空壳
- [x] 2.2 实现 chrome.runtime.onMessage 监听，转发 Popup 和 SidePanel 的消息到 Content Script
- [x] 2.3 实现 SidePanel API 注册和打开逻辑
- [x] 2.4 实现 chrome.storage.local 状态读写工具函数

## 3. DOM 修改引擎

- [x] 3.1 创建 src/content/dom-modifier.js，实现元素高亮功能（添加边框和背景色）
- [x] 3.2 实现内容插入功能（在指定元素内新增子元素）
- [x] 3.3 实现样式修改功能（更新指定元素的 CSS 属性）
- [x] 3.4 实现 MutationObserver 监听，检测 DOM 新增/删除节点
- [x] 3.5 实现状态管理对象，维护启用/禁用的修改类型

## 4. 注入式 Sidebar

- [x] 4.1 创建 src/content/sidebar.js，实现 Shadow DOM 创建和挂载
- [x] 4.2 实现 Sidebar HTML 结构（header + body + 关闭按钮）
- [x] 4.3 实现 Sidebar 固定定位在页面右侧的 CSS 样式
- [x] 4.4 实现关闭按钮事件，点击后隐藏 Sidebar

## 5. Content Script 入口

- [x] 5.1 创建 src/content/index.js，导入并初始化 DOM 修改引擎和 Sidebar
- [x] 5.2 实现 chrome.runtime.onMessage 监听，处理来自 Popup/SidePanel 的消息
- [x] 5.3 实现 chrome.runtime.onConnect 监听，建立与 DevTools 的 Port 长连接
- [x] 5.4 实现 DOM 变化通过 Port 推送到 DevTools

## 6. Popup

- [x] 6.1 创建 src/popup/popup.html，使用 Tailwind CDN 引入
- [x] 6.2 创建 src/popup/popup.js，实现 DOM 修改开关按钮及事件绑定
- [x] 6.3 实现 Popup 打开时从 chrome.storage.local 读取并显示当前状态
- [x] 6.4 实现注入式 Sidebar 的显示/隐藏开关

## 7. DevTools Panel

- [x] 7.1 创建 src/devtools/devtools.html，注册 DevTools 面板
- [x] 7.2 创建 src/devtools/panel.html，使用 Tailwind CDN 引入
- [x] 7.3 实现面板初始化，建立到 Content Script 的 Port 长连接
- [x] 7.4 实现 DOM 修改状态实时显示区域
- [x] 7.5 实现元素信息展示区域（接收 Content Script 推送的元素数据）
- [x] 7.6 实现实时日志输出区域（接收 MutationObserver 变化记录）

## 8. 官方 SidePanel

- [x] 8.1 创建 src/sidepanel/sidepanel.html，使用 Tailwind CDN 引入
- [x] 8.2 创建 src/sidepanel/sidepanel.js
- [x] 8.3 实现 SidePanel 打开时从 chrome.storage.local 加载全局状态
- [x] 8.4 实现操作按钮，点击后通过 chrome.tabs.sendMessage 向 Content Script 发送指令

## 9. 联调与验证

- [x] 9.1 运行 `npm run build`，验证 dist/ 目录包含所有正确文件
- [ ] 9.2 在 Chrome 中加载扩展，验证所有组件正常加载
- [ ] 9.3 验证 Popup 开关控制 → Content Script 响应 → DOM 修改生效的完整链路
- [ ] 9.4 验证 DevTools 面板 → Port 长连接 → 实时 DOM 信息推送的完整链路
- [ ] 9.5 验证 SidePanel → 消息路由 → Content Script 响应的完整链路
- [ ] 9.6 验证注入式 Sidebar 的 Shadow DOM 样式隔离效果
