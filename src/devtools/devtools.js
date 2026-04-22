// src/devtools/devtools.js - DevTools 面板注册脚本
// 此脚本在 devtools.html 中运行，负责在 Chrome DevTools 中创建一个自定义面板

// 使用 Chrome DevTools API 创建扩展面板
chrome.devtools.panels.create(
  "极简扩展",                                                            // 面板标题：显示在 DevTools 标签栏上的文字
  "",                                                                   // 面板图标路径（留空表示不显示图标）
  "panel.html",                                                         // 面板内容页面：加载 panel.html 作为面板的实际内容
  function (panel) {                                                    // 面板创建成功后的回调函数
    // panel: 创建的面板对象，可以监听面板的显示/隐藏事件
    console.log("[DevTools] 极简扩展面板已注册");                       // 打印注册成功日志
  }                                                                     // 回调函数结束
);                                                                      // create 方法调用结束
