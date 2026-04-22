// vite.config.js - Vite 构建配置文件（HTML 页面）
import { defineConfig } from "vite";                              // 导入 Vite 的配置工具函数

// 导出默认 Vite 配置对象
export default defineConfig({
  plugins: [],                                                    // 不使用额外插件
  build: {                                                        // 构建相关配置
    minify: false,                                                // 关闭代码压缩混淆
    outDir: "dist",                                               // 输出目录
    emptyOutDir: false,                                           // 不清空输出目录（保留之前构建的脚本）
    rollupOptions: {                                              // Rollup 打包配置
      input: {                                                    // 手动指定所有入口
        popup: "src/popup/popup.html",                            // Popup
        devtools: "src/devtools/devtools.html",                   // DevTools
        sidepanel: "src/sidepanel/sidepanel.html",                // SidePanel
      },
      output: {                                                   // 输出文件配置
        entryFileNames: "[name].js",                              // 入口 JS 文件名
        chunkFileNames: "[name].js",                              // 块文件名
        assetFileNames: "[name][extname]",                        // 静态资源文件名
      },
    },
  },
});                                                               // defineConfig 结束
