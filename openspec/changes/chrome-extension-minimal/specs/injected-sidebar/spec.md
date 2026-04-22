## ADDED Requirements

### Requirement: 注入式 Sidebar DOM 结构
扩展必须在页面中注入一个固定定位的侧边栏 DOM 元素。

#### Scenario: 页面加载后注入 Sidebar
- **WHEN** Content Script 在页面中执行且 Sidebar 功能已启用
- **THEN** 页面中出现一个 `#__ext-sidebar-root` 的 div 元素

### Requirement: Shadow DOM 样式隔离
注入式 Sidebar 必须使用 Shadow DOM 技术隔离样式，不受页面 CSS 影响。

#### Scenario: 页面样式不影响 Sidebar
- **WHEN** 页面中包含全局 CSS 规则（如 `div { color: red }`）
- **THEN** Sidebar 内的元素不受该规则影响，使用扩展自带的样式

### Requirement: Sidebar 固定定位在页面右侧
注入式 Sidebar 必须固定在页面右侧，不随页面滚动而移动。

#### Scenario: Sidebar 位置固定
- **WHEN** 用户滚动页面
- **THEN** Sidebar 保持在视口右侧可见，位置不变

### Requirement: Sidebar 内容包含控制按钮
注入式 Sidebar 必须包含基本的控制按钮（如关闭按钮、功能切换）。

#### Scenario: 用户点击 Sidebar 关闭按钮
- **WHEN** 用户点击 Sidebar 中的关闭按钮
- **THEN** Sidebar 从页面中隐藏
