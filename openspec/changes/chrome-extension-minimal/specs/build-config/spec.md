## ADDED Requirements

### Requirement: Vite 构建配置
项目必须配置 Vite + vite-plugin-web-extension 作为构建工具。

#### Scenario: 执行构建命令
- **WHEN** 用户运行 `npm run build`
- **THEN** Vite 将所有源文件构建到 `dist/` 目录，包含 manifest.json

### Requirement: Manifest V3 清单
项目必须包含符合 Manifest V3 规范的 manifest.json 文件。

#### Scenario: manifest.json 包含所有入口
- **WHEN** 检查 manifest.json 内容
- **THEN** 包含 background service worker、content scripts、popup、devtools、sidepanel 的正确声明

### Requirement: package.json 脚本
项目必须提供标准的 npm scripts（build、dev）。

#### Scenario: 运行开发模式
- **WHEN** 用户运行 `npm run dev`
- **THEN** Vite 以 watch 模式运行，文件变更后自动重新构建

### Requirement: 代码注释规范
所有源代码文件中的每一行都必须包含中文注释。

#### Scenario: 检查代码注释覆盖率
- **WHEN** 审查任意源文件
- **THEN** 每一行代码都有对应的中文注释，说明该行代码的作用
