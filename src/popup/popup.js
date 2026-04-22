// src/popup/popup.js - Popup 页面的逻辑脚本
// 负责处理开关事件、读取和保存状态、发送消息到 Content Script

// 导入统一的消息类型常量
import { MessageTypes, StorageKeys } from "../shared/messaging.js";

// ============================================================
// 6.2 获取 DOM 元素引用并绑定事件
// ============================================================

// 获取页面上的各个 DOM 元素，方便后续操作
const toggleDomModify = document.getElementById("toggle-dom-modify");   // 获取 DOM 修改开关的 checkbox 元素
const toggleSidebar = document.getElementById("toggle-sidebar");         // 获取侧边栏开关的 checkbox 元素
const highlightH1Btn = document.getElementById("highlight-h1");          // 获取高亮 h1 按钮的引用
const insertWelcomeBtn = document.getElementById("insert-welcome");      // 获取插入欢迎信息按钮的引用
const modifyBgBtn = document.getElementById("modify-bg");                // 获取修改背景色按钮的引用
const statusMsg = document.getElementById("status-msg");                 // 获取状态提示文字区域的引用

// 显示临时状态提示的方法
function showStatus(text) {
  statusMsg.textContent = text;                                         // 设置提示区域的文字内容
}                                                                       // showStatus 函数结束

// ============================================================
// 6.3 Popup 打开时读取存储中的状态
// ============================================================

// 页面加载后，从 chrome.storage.local 中读取上次保存的状态
chrome.storage.local.get(
  [StorageKeys.DOM_MODIFY_ENABLED, StorageKeys.SIDEBAR_VISIBLE],        // 批量读取两个键的值
  function (result) {                                                   // 读取完成后的回调函数
    // 如果存储中有 DOM 修改的启用状态，设置到开关上
    if (result[StorageKeys.DOM_MODIFY_ENABLED] !== undefined) {         // 检查键是否存在（不为 undefined）
      toggleDomModify.checked = result[StorageKeys.DOM_MODIFY_ENABLED];  // 将 checkbox 的选中状态设置为存储的值
    }
    // 如果存储中有侧边栏的显示状态，设置到开关上
    if (result[StorageKeys.SIDEBAR_VISIBLE] !== undefined) {            // 检查键是否存在
      toggleSidebar.checked = result[StorageKeys.SIDEBAR_VISIBLE];      // 将 checkbox 的选中状态设置为存储的值
    }
  }                                                                     // 回调函数结束
);                                                                      // chrome.storage.local.get 调用结束

// ============================================================
// 6.2 DOM 修改开关事件
// ============================================================

// 监听 DOM 修改开关的状态变化
toggleDomModify.addEventListener("change", function () {                 // 监听 checkbox 的 change 事件（状态改变时触发）
  // 获取当前开关的选中状态（true = 启用，false = 禁用）
  const enabled = toggleDomModify.checked;                              // 读取 checkbox 的 checked 属性

  // 构造要发送的消息对象
  const message = {                                                     // 消息对象，包含类型和数据
    type: MessageTypes.TOGGLE_DOM_MODIFY,                               // 消息类型：切换 DOM 修改
    payload: { enabled: enabled },                                      // 消息数据：新的启用状态
  };

  // 发送消息到当前活动标签页的 Content Script
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    // chrome.tabs.query: 查询符合条件的标签页
    // { active: true, currentWindow: true } → 当前窗口的活动标签页
    if (tabs.length > 0) {                                              // 如果找到了标签页
      const tabId = tabs[0].id;                                         // 获取第一个（也是唯一一个）标签页的 ID
      chrome.tabs.sendMessage(tabId, message, function (response) {     // 向该标签页发送消息
        // tabId: 目标标签页 ID
        // message: 要发送的消息对象
        // response: 回调函数，接收 Content Script 的回复
        if (chrome.runtime.lastError) {                                 // 检查是否有运行时错误
          showStatus("发送失败：" + chrome.runtime.lastError.message);  // 显示错误信息
        } else if (response && response.success) {                      // 如果收到成功回复
          // 将状态保存到持久化存储
          chrome.storage.local.set({ [StorageKeys.DOM_MODIFY_ENABLED]: enabled });
          // 显示成功提示
          showStatus("DOM 修改已" + (enabled ? "启用" : "禁用"));       // 根据状态显示对应文字
        }
      });                                                               // sendMessage 调用结束
    }                                                                   // if 判断结束
  });                                                                   // tabs.query 回调结束
});                                                                     // change 事件监听器结束

// ============================================================
// 6.4 侧边栏开关事件
// ============================================================

// 监听侧边栏开关的状态变化
toggleSidebar.addEventListener("change", function () {                   // 监听 checkbox 的 change 事件
  // 获取当前开关的选中状态
  const visible = toggleSidebar.checked;                                // 读取 checkbox 的 checked 属性

  // 构造要发送的消息对象
  const message = {                                                     // 消息对象
    type: MessageTypes.SIDEBAR_TOGGLE,                                  // 消息类型：切换侧边栏
    payload: { visible: visible },                                      // 消息数据：新的显示状态
  };

  // 发送消息到当前活动标签页
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    // 查询当前活动标签页
    if (tabs.length > 0) {                                              // 如果找到了标签页
      const tabId = tabs[0].id;                                         // 获取标签页 ID
      chrome.tabs.sendMessage(tabId, message, function (response) {     // 发送消息
        if (chrome.runtime.lastError) {                                 // 检查错误
          showStatus("发送失败：" + chrome.runtime.lastError.message);  // 显示错误
        } else if (response && response.success) {                      // 如果成功
          // 保存状态
          chrome.storage.local.set({ [StorageKeys.SIDEBAR_VISIBLE]: visible });
          // 显示提示
          showStatus("侧边栏已" + (visible ? "显示" : "隐藏"));         // 根据状态显示文字
        }
      });                                                               // sendMessage 结束
    }
  });                                                                   // tabs.query 结束
});                                                                     // change 事件监听器结束

// ============================================================
// 快捷操作按钮事件
// ============================================================

// 高亮 h1 按钮点击事件
highlightH1Btn.addEventListener("click", function () {                   // 监听按钮的 click 事件
  showStatus("正在高亮页面标题...");                                     // 显示操作进行中提示
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    // 查询当前活动标签页
    if (tabs.length > 0) {                                              // 如果有标签页
      // 发送高亮 h1 的消息
      chrome.tabs.sendMessage(tabs[0].id, {                            // 向标签页发送消息
        type: MessageTypes.HIGHLIGHT_ELEMENT,                           // 消息类型：高亮元素
        payload: { selector: "h1" },                                    // 数据：选择所有 h1 标题元素
      }, function () {                                                  // 发送回调
        showStatus("标题已高亮");                                       // 显示成功提示
      });                                                               // sendMessage 结束
    }
  });                                                                   // tabs.query 结束
});                                                                     // click 事件监听器结束

// 插入欢迎信息按钮点击事件
insertWelcomeBtn.addEventListener("click", function () {                // 监听按钮的 click 事件
  showStatus("正在插入欢迎信息...");                                     // 显示操作中提示
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    // 查询当前活动标签页
    if (tabs.length > 0) {                                              // 如果有标签页
      chrome.tabs.sendMessage(tabs[0].id, {                            // 发送消息
        type: MessageTypes.INSERT_CONTENT,                              // 消息类型：插入内容
        payload: {
          selector: "body",                                             // 目标选择器：body（页面根元素）
          content: "👋 欢迎使用极简扩展！这是从 Popup 插入的内容。",      // 要插入的欢迎文字
        },
      }, function () {                                                  // 回调
        showStatus("欢迎信息已插入");                                   // 成功提示
      });
    }
  });
});                                                                     // click 事件监听器结束

// 修改页面背景色按钮点击事件
modifyBgBtn.addEventListener("click", function () {                     // 监听按钮的 click 事件
  showStatus("正在修改页面背景色...");                                   // 显示操作中提示
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    // 查询当前活动标签页
    if (tabs.length > 0) {                                              // 如果有标签页
      chrome.tabs.sendMessage(tabs[0].id, {                            // 发送消息
        type: MessageTypes.MODIFY_STYLE,                                // 消息类型：修改样式
        payload: {
          selector: "body",                                             // 目标选择器：body
          styles: { backgroundColor: "#fef3c7" },                       // 样式：背景色设为浅黄色
        },
      }, function () {                                                  // 回调
        showStatus("页面背景色已修改");                                 // 成功提示
      });
    }
  });
});                                                                     // click 事件监听器结束
