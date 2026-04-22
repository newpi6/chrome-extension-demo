## ADDED Requirements

### Requirement: 统一消息类型枚举
必须定义一个消息类型常量对象，包含所有扩展内部使用的消息类型。

#### Scenario: 各组件引用消息类型
- **WHEN** 任何组件需要发送或接收消息
- **THEN** 使用消息类型常量而非硬编码字符串

### Requirement: Popup 到 Content Script 的消息路由
Popup 必须能够通过 Service Worker 向当前标签页的 Content Script 发送消息。

#### Scenario: Popup 发送开关指令
- **WHEN** 用户在 Popup 中切换开关
- **THEN** 消息经由 Service Worker 转发到当前标签页的 Content Script

### Requirement: DevTools 到 Content Script 的 Port 长连接
DevTools 面板必须通过 chrome.runtime.connect 与 Content Script 建立长连接。

#### Scenario: 建立 Port 连接
- **WHEN** DevTools 面板加载完成
- **THEN** 通过 chrome.runtime.connect 建立到 Content Script 的持久连接

### Requirement: SidePanel 到 Content Script 的消息路由
SidePanel 必须能够通过 Service Worker 向当前标签页的 Content Script 发送消息。

#### Scenario: SidePanel 发送操作指令
- **WHEN** 用户在 SidePanel 中点击操作按钮
- **THEN** 消息经由 Service Worker 转发到当前标签页的 Content Script

### Requirement: Content Script 到 DevTools 的事件推送
Content Script 必须能够通过 Port 长连接向 DevTools 推送事件（如 DOM 变化、元素信息）。

#### Scenario: 推送 DOM 变化事件
- **WHEN** MutationObserver 检测到 DOM 变化
- **THEN** Content Script 通过 Port 向 DevTools 发送变化信息

### Requirement: 状态持久化
扩展的关键状态（如开关状态、配置）必须持久化到 chrome.storage.local。

#### Scenario: 浏览器重启后恢复状态
- **WHEN** 用户关闭并重新打开浏览器
- **THEN** 扩展从 chrome.storage.local 读取上次保存的状态
