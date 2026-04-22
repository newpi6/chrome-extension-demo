// vite.scripts.js - 构建单个脚本为 IIFE 格式的配置
// 使用 lib 模式的 IIFE 格式，Chrome Content Script 不支持 import/export
import { defineConfig } from "vite";                              // 导入 Vite 配置工具

// 获取要构建的入口名称（从环境变量或默认 background）
const entryName = process.env.SCRIPT_ENTRY || "background";       // 入口名称：content 或 background

// 定义入口名称到文件路径的映射
const entryMap = {                                                // 入口映射对象
  background: "src/background.js",                                // 后台 Service Worker 脚本路径
  content: "src/content/index.js",                                // Content Script 内容脚本路径
};

export default defineConfig({                                     // 导出配置对象
  plugins: [],                                                    // 不使用插件
  build: {                                                        // 构建配置
    minify: false,                                                // 关闭压缩，保持代码可读性
    outDir: "dist",                                               // 输出到 dist 目录
    emptyOutDir: false,                                           // 不清空输出目录（因为要多次构建叠加文件）
    lib: {                                                        // 库模式配置
      entry: entryMap[entryName],                                 // 根据环境变量选择入口文件
      formats: ["iife"],                                          // 仅输出 IIFE 格式（所有依赖内联）
      name: "ext_" + entryName,                                   // 全局变量名（按入口区分）
    },
  },
});                                                               // 配置结束
