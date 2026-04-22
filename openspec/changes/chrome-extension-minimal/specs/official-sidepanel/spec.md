## ADDED Requirements

### Requirement: SidePanel API 接入
扩展必须使用 Chrome SidePanel API 注册并启用官方侧边栏面板。

#### Scenario: 打开官方 SidePanel
- **WHEN** 用户通过扩展图标右键菜单或 Popup 中的按钮打开 SidePanel
- **THEN** Chrome 浏览器右侧出现官方 SidePanel 面板

### Requirement: SidePanel 显示全局状态
SidePanel 必须显示扩展的全局状态（如当前开关状态、已修改的 DOM 数量）。

#### Scenario: SidePanel 打开时加载状态
- **WHEN** 用户打开 SidePanel
- **THEN** SidePanel 从 chrome.storage.local 读取并显示全局状态

### Requirement: SidePanel 独立于页面内容
SidePanel 的功能不依赖当前页面内容，可以在任何标签页中打开。

#### Scenario: 跨标签页使用 SidePanel
- **WHEN** 用户在不同标签页间切换并打开 SidePanel
- **THEN** SidePanel 始终正常显示，不报错

### Requirement: SidePanel 与 Content Script 通信
SidePanel 必须能够向当前标签页的 Content Script 发送消息。

#### Scenario: SidePanel 触发 DOM 操作
- **WHEN** 用户在 SidePanel 中点击操作按钮
- **THEN** 消息通过 chrome.tabs.sendMessage 发送到当前标签页的 Content Script
