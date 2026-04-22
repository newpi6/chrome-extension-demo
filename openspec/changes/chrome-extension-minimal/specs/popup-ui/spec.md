## ADDED Requirements

### Requirement: Popup 页面展示
扩展必须提供一个 Popup 页面，在用户点击浏览器工具栏的扩展图标时弹出显示。

#### Scenario: 点击扩展图标弹出 Popup
- **WHEN** 用户点击浏览器工具栏中的扩展图标
- **THEN** 浏览器显示 Popup 页面（popup.html）

### Requirement: DOM 修改开关控制
Popup 页面必须提供一个开关按钮，用于启用或禁用 DOM 修改功能。

#### Scenario: 用户切换 DOM 修改开关
- **WHEN** 用户在 Popup 中点击开关按钮
- **THEN** 扩展向 Content Script 发送切换消息，DOM 修改功能相应启用或禁用

### Requirement: Popup 显示当前状态
Popup 页面必须显示当前 DOM 修改功能的启用/禁用状态。

#### Scenario: Popup 打开时读取状态
- **WHEN** 用户打开 Popup 页面
- **THEN** Popup 从 chrome.storage.local 读取并显示当前开关状态

### Requirement: 注入式 Sidebar 开关
Popup 页面必须提供控制注入式 Sidebar 显示/隐藏的开关。

#### Scenario: 用户切换 Sidebar 显示
- **WHEN** 用户在 Popup 中点击 Sidebar 开关
- **THEN** 当前页面的注入式 Sidebar 显示或隐藏
