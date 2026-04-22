// src/devtools/panel.js - DevTools 面板的逻辑脚本
// 负责建立与 Content Script 的 Port 长连接，接收并显示 DOM 信息、日志等

// 导入统一的消息类型常量
import { MessageTypes } from "../shared/messaging.js";

// ============================================================
// 7.3 建立 Port 长连接到 Content Script
// ============================================================

// 声明 Port 连接变量
let port = null;                                                        // 存储到 Content Script 的 Port 连接，初始为 null

// 获取面板页面上的 DOM 元素引用
const engineStatus = document.getElementById("engine-status");          // 获取引擎状态指示器元素
const elementInfo = document.getElementById("element-info");            // 获取元素信息展示区域
const logContainer = document.getElementById("log-container");          // 获取日志容器

// 添加日志到面板的方法
function addLog(text) {
  // 创建一个新的 div 元素作为日志条目
  const logEntry = document.createElement("div");                       // 创建 div 元素
  logEntry.textContent = text;                                          // 设置日志文字内容
  logContainer.appendChild(logEntry);                                   // 将日志条目追加到容器中
  // 自动滚动到日志容器底部
  logContainer.scrollTop = logContainer.scrollHeight;                   // 设置滚动位置为最大高度，显示最新日志
}                                                                       // addLog 函数结束

// 建立到 Content Script 的 Port 长连接
port = chrome.runtime.connect({ name: "devtools-panel" });              // 创建一个命名连接，名称为 "devtools-panel"
addLog("已连接到 Content Script");                                       // 添加连接成功日志

// ============================================================
// 监听 Port 上的消息（Content Script 推送过来的信息）
// ============================================================

port.onMessage.addListener(function (message) {
  // message: Content Script 通过 Port 发送的消息对象
  addLog("收到: " + message.type);                                      // 打印收到消息的日志

  // 根据消息类型更新面板 UI
  switch (message.type) {                                               // switch 分发

    // 处理 DOM 修改状态消息
    case MessageTypes.DOM_MODIFY_STATUS:                                 // 消息类型：引擎状态
      // 更新状态指示器的样式
      if (message.payload.enabled) {                                     // 如果引擎状态为启用
        engineStatus.textContent = "已启用";                              // 状态文字设为 "已启用"
        engineStatus.className = "px-2 py-1 text-xs rounded-full bg-green-100 text-green-700";
        // Tailwind 类：绿色背景、绿色文字
      } else {                                                           // 如果引擎状态为禁用
        engineStatus.textContent = "已禁用";                              // 状态文字设为 "已禁用"
        engineStatus.className = "px-2 py-1 text-xs rounded-full bg-red-100 text-red-700";
        // Tailwind 类：红色背景、红色文字
      }
      break;                                                             // 跳出 switch

    // 处理元素信息消息
    case MessageTypes.ELEMENT_INFO:                                      // 消息类型：元素详细信息
      // 更新元素信息展示区域
      elementInfo.textContent = JSON.stringify(message.payload, null, 2);
      // JSON.stringify(obj, null, 2) → 将对象格式化为缩进 2 空格的 JSON 字符串，方便阅读
      break;                                                             // 跳出 switch

    // 处理 DOM 变化消息
    case MessageTypes.DOM_CHANGED:                                       // 消息类型：DOM 内容变化
      // 构造变化描述文字并添加到日志中
      addLog("DOM 变化: +" + message.payload.addedNodes + " /-" + message.payload.removedNodes);
      // 显示新增和删除的节点数量，如 "DOM 变化: +3 /-1"
      break;                                                             // 跳出 switch

  }                                                                     // switch 结束
});                                                                     // onMessage 监听器结束

// ============================================================
// 监听 Port 断开事件
// ============================================================

port.onDisconnect.addListener(function () {
  // Content Script 连接断开时的处理
  addLog("连接已断开");                                                   // 添加断开日志
  // 更新状态指示器为断开状态
  engineStatus.textContent = "已断开";                                   // 状态文字
  engineStatus.className = "px-2 py-1 text-xs rounded-full bg-gray-200 text-gray-500";
  // Tailwind 类：灰色背景和文字
});                                                                     // onDisconnect 监听器结束

// ============================================================
// 7.5 元素信息获取 - 用户输入选择器时
// ============================================================

// 在面板中创建一个简单的输入框，用户可以输入 CSS 选择器来查询元素信息
const queryInput = document.createElement("div");                       // 创建一个额外的 div 容器
queryInput.className = "mb-4 p-3 bg-white rounded-md border border-gray-200";
// 样式类：下外边距、白色背景、内边距、圆角、边框
queryInput.innerHTML =
  '<h3 class="font-medium text-gray-700 mb-2">查询元素</h3>' +          // 标题文字
  '<input id="selector-input" type="text" placeholder="输入 CSS 选择器..." class="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:border-indigo-500">' +
  // 输入框：全宽、内边距、小号文字、边框、圆角、聚焦时靛蓝边框
  '<p class="text-xs text-gray-400 mt-1">按 Enter 查询</p>';            // 提示文字：按回车查询

// 将输入容器插入到元素信息区域的上方
document.body.insertBefore(queryInput, document.body.children[1]);      // 插入到 body 的第二个子元素之前

// 绑定输入框的回车键事件
setTimeout(function () {                                                // 延迟执行，确保 DOM 元素已渲染
  const input = document.getElementById("selector-input");              // 获取输入框元素
  if (input) {                                                          // 如果元素存在
    input.addEventListener("keydown", function (e) {                    // 监听键盘按下事件
      if (e.key === "Enter") {                                          // 如果按下的是 Enter 键
        const selector = input.value.trim();                            // 获取输入框的值并去除首尾空格
        if (selector) {                                                 // 如果输入不为空
          addLog("查询: " + selector);                                  // 添加查询日志
          port.postMessage({                                            // 通过 Port 发送查询请求到 Content Script
            type: "get_element_info",                                   // 消息类型：获取元素信息
            payload: { selector: selector },                            // 数据：用户输入的 CSS 选择器
          });
        }
      }
    });                                                                 // keydown 事件结束
  }
}, 100);                                                                // 延迟 100ms
