## ADDED Requirements

### Requirement: DevTools 面板注册
扩展必须在 Chrome DevTools 中注册一个自定义面板。

#### Scenario: DevTools 中显示自定义面板
- **WHEN** 用户打开 Chrome DevTools（F12）
- **THEN** DevTools 标签栏中出现扩展的自定义面板（如 "MyExtension"）

### Requirement: DOM 修改状态实时显示
DevTools 面板必须实时显示当前页面的 DOM 修改状态。

#### Scenario: DOM 修改状态更新
- **WHEN** Content Script 检测到 DOM 修改状态变化
- **THEN** DevTools 面板中的状态指示器同步更新

### Requirement: 元素信息展示
DevTools 面板必须能够显示用户选中元素的详细信息。

#### Scenario: 显示选中元素信息
- **WHEN** 用户在页面中 hover 或点击一个 DOM 元素
- **THEN** DevTools 面板显示该元素的标签名、类名、尺寸等信息

### Requirement: 实时日志输出
DevTools 面板必须提供一个日志区域，输出 DOM 修改的实时日志。

#### Scenario: DOM 变化时输出日志
- **WHEN** MutationObserver 检测到 DOM 变化
- **THEN** DevTools 面板的日志区域追加一条日志记录
