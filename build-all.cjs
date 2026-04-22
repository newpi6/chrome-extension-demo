// build-all.cjs - 统一构建脚本：按顺序构建所有文件
var fs = require("fs");                                             // 文件系统模块
var path = require("path");                                         // 路径模块
var { execSync } = require("child_process");                        // 子进程执行模块

var rootDir = __dirname;                                            // 项目根目录
var distDir = path.join(rootDir, "dist");                           // dist 输出目录
var tmpDir = path.join(rootDir, ".vite-tmp");                       // 临时构建目录

// 清理 dist 目录
if (fs.existsSync(distDir)) {                                       // 如果 dist 存在
  fs.rmSync(distDir, { recursive: true });                          // 递归删除
}

// 第一步：用 Vite lib 模式构建单个脚本为 IIFE 格式
var scripts = ["background", "content"];                            // 需要构建为 IIFE 的脚本列表
scripts.forEach(function (name) {                                   // 遍历每个脚本
  console.log("[build] 构建 " + name + ".js (IIFE)...");            // 打印进度
  // 执行 vite build，指定入口为当前脚本名
  execSync(
    "npx vite build --config vite.scripts.js",
    {                                                               // 执行配置
      env: Object.assign({}, process.env, {                         // 环境变量：继承当前环境
        SCRIPT_ENTRY: name,                                         // 设置入口脚本名称
      }),
      stdio: "inherit",                                             // 继承标准输出（显示 Vite 的构建日志）
    }
  );
  // Vite lib 模式输出为 dist/chrome-extension-minimal.iife.js
  // 需要重命名为正确的文件名
  var srcFile = path.join(distDir, "chrome-extension-minimal.iife.js");
  // 检查源文件是否存在
  if (fs.existsSync(srcFile)) {                                     // 如果存在
    var dstFile = path.join(distDir, name + ".js");                 // 目标文件名（如 background.js）
    fs.renameSync(srcFile, dstFile);                                // 重命名文件
  }
});                                                                 // forEach 结束

// 第二步：用普通 Vite 构建 HTML 页面（ES Module 格式）
console.log("[build] 构建 HTML 页面 (ES Module)...");               // 打印进度
execSync("npx vite build --config vite.config.js", {               // 执行 HTML 构建
  stdio: "inherit",                                                 // 继承标准输出
});                                                                 // 构建结束

// 第三步：复制 manifest.json 并修正路径
console.log("[build] 处理 manifest.json...");                       // 打印进度
var srcManifest = path.join(rootDir, "manifest.json");              // 源 manifest 路径
var manifest = JSON.parse(fs.readFileSync(srcManifest, "utf-8"));   // 解析 JSON
manifest.background.service_worker = "background.js";               // 修正后台脚本路径
manifest.content_scripts[0].js = ["content.js"];                    // 修正内容脚本路径
var distManifest = path.join(distDir, "manifest.json");             // 目标 manifest 路径
fs.writeFileSync(distManifest, JSON.stringify(manifest, null, 2));  // 写入 dist 目录

// 第四步：复制图标文件
var srcIcons = path.join(rootDir, "src", "icons");                  // 源图标目录
var distIcons = path.join(distDir, "src", "icons");                 // 目标图标目录
if (!fs.existsSync(distIcons)) {                                    // 如果目标目录不存在
  fs.mkdirSync(distIcons, { recursive: true });                     // 递归创建
}
fs.readdirSync(srcIcons).forEach(function (file) {                  // 遍历所有图标文件
  fs.copyFileSync(
    path.join(srcIcons, file),                                      // 源文件路径
    path.join(distIcons, file)                                      // 目标文件路径
  );
});                                                                 // forEach 结束

// 完成日志
console.log("[build] 构建完成！");                                   // 总完成提示
console.log("[build] 输出目录: " + distDir);                        // 显示输出目录路径
