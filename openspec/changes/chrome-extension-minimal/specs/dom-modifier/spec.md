## ADDED Requirements

### Requirement: 元素高亮功能
DOM 修改引擎必须支持对指定元素添加高亮边框和背景色。

#### Scenario: 高亮指定元素
- **WHEN** 收到高亮元素的消息（携带 CSS 选择器）
- **THEN** 匹配的元素被添加高亮边框和半透明背景色

### Requirement: 内容插入功能
DOM 修改引擎必须支持在指定元素内插入新内容。

#### Scenario: 在元素内插入文本
- **WHEN** 收到插入内容的消息（携带目标选择器和文本内容）
- **THEN** 目标元素内新增包含指定文本的子元素

### Requirement: 样式修改功能
DOM 修改引擎必须支持修改指定元素的 CSS 样式。

#### Scenario: 修改元素样式
- **WHEN** 收到修改样式的消息（携带目标选择器和样式键值对）
- **THEN** 目标元素的对应 CSS 属性被更新

### Requirement: MutationObserver 监听
DOM 修改引擎必须使用 MutationObserver 监听页面的 DOM 变化。

#### Scenario: 检测到 DOM 变化
- **WHEN** 页面中新增或删除 DOM 节点
- **THEN** MutationObserver 回调被触发，并记录变化信息

### Requirement: DOM 修改状态管理
DOM 修改引擎必须维护一个内部状态，记录当前启用/禁用了哪些修改。

#### Scenario: 切换 DOM 修改开关
- **WHEN** 收到启用或禁用 DOM 修改的消息
- **THEN** 引擎内部状态更新，后续操作根据新状态执行或跳过
