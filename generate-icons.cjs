// This file creates a 1x1 pixel PNG as a placeholder icon.
var fs = require("fs");                                                 // 导入 Node.js 文件系统模块
var path = require("path");                                             // 导入 Node.js 路径模块

// 创建一个最小的 1x1 透明 PNG 图片的 base64 数据
var pngBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVQImWNgAAAAAgAB4hfGmAAAAABJRU5ErkJggg==";
// 这是一个 1x1 像素的透明 PNG 的 base64 编码字符串

// 将 base64 字符串解码为二进制 Buffer
var pngBuffer = Buffer.from(pngBase64, "base64");                       // 使用 Buffer.from 将 base64 转为二进制数据

// 获取图标输出目录路径
var iconDir = path.join(process.cwd(), "src", "icons");                 // process.cwd() 返回当前工作目录，拼接得到 src/icons/ 的绝对路径

// 如果 icons 目录不存在，创建它
if (!fs.existsSync(iconDir)) {                                          // 检查目录是否已存在
  fs.mkdirSync(iconDir, { recursive: true });                           // 递归创建目录
}

// 将占位图片写入三个不同尺寸的文件（Chrome 需要多种尺寸）
fs.writeFileSync(path.join(iconDir, "icon16.png"), pngBuffer);          // 写入 16x16 像素图标
fs.writeFileSync(path.join(iconDir, "icon48.png"), pngBuffer);          // 写入 48x48 像素图标
fs.writeFileSync(path.join(iconDir, "icon128.png"), pngBuffer);         // 写入 128x128 像素图标

// 打印完成日志
console.log("占位图标已生成到 src/icons/ 目录");                           // 提示用户图标已创建
