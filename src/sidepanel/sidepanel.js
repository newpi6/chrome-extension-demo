// src/sidepanel/sidepanel.js - 官方 SidePanel 的逻辑脚本
// 负责加载全局状态、向 Content Script 发送操作指令

// 导入统一的消息类型常量
import { MessageTypes, StorageKeys } from "../shared/messaging.js";

// ============================================================
// 8.2 获取 DOM 元素引用
// ============================================================

// 获取状态显示元素
const domStatus = document.getElementById("dom-status");                // 获取 DOM 修改状态标签元素
const sidebarStatus = document.getElementById("sidebar-status");        // 获取侧边栏状态标签元素
const msgEl = document.getElementById("sp-msg");                        // 获取底部状态提示元素

// 获取操作按钮元素
const highlightBtn = document.getElementById("sp-highlight");            // 获取高亮按钮
const insertBtn = document.getElementById("sp-insert");                  // 获取插入按钮
const styleBtn = document.getElementById("sp-style");                    // 获取样式修改按钮
const toggleSidebarBtn = document.getElementById("sp-toggle-sidebar");   // 获取侧边栏切换按钮

// 显示临时提示的方法
function showMsg(text) {
  msgEl.textContent = text;                                             // 设置提示文字
}                                                                       // showMsg 函数结束

// 更新状态标签样式的方法
function setStatus(el, enabled) {
  // el: 要更新的状态标签元素
  // enabled: true 表示启用（绿色），false 表示禁用（红色）
  if (enabled) {                                                        // 如果状态为启用
    el.textContent = "已启用";                                           // 文字设为 "已启用"
    el.className = "px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-700";
    // Tailwind 类：绿色背景、深绿色文字
  } else {                                                              // 如果状态为禁用
    el.textContent = "已禁用";                                           // 文字设为 "已禁用"
    el.className = "px-2 py-0.5 text-xs rounded-full bg-red-100 text-red-700";
    // Tailwind 类：红色背景、深红色文字
  }
}                                                                       // setStatus 函数结束

// ============================================================
// 8.3 页面加载时从 chrome.storage.local 加载全局状态
// ============================================================

chrome.storage.local.get(
  [StorageKeys.DOM_MODIFY_ENABLED, StorageKeys.SIDEBAR_VISIBLE],        // 批量读取两个键
  function (result) {                                                   // 读取完成回调
    // 更新 DOM 修改状态标签
    const domEnabled = result[StorageKeys.DOM_MODIFY_ENABLED];          // 取出 DOM 修改的启用状态
    if (domEnabled !== undefined) {                                     // 如果存储中有这个值
      setStatus(domStatus, domEnabled);                                 // 更新状态标签的样式
    } else {                                                            // 如果存储中没有值（首次打开）
      domStatus.textContent = "未知";                                    // 显示 "未知"
    }

    // 更新侧边栏状态标签
    const sidebarVisible = result[StorageKeys.SIDEBAR_VISIBLE];         // 取出侧边栏的显示状态
    if (sidebarVisible !== undefined) {                                 // 如果存储中有这个值
      setStatus(sidebarStatus, sidebarVisible);                         // 更新状态标签的样式
    } else {
      sidebarStatus.textContent = "未知";                               // 显示 "未知"
    }
  }                                                                     // 回调结束
);                                                                      // chrome.storage.local.get 结束

// ============================================================
// 8.4 操作按钮 - 向 Content Script 发送指令
// ============================================================

/**
 * 向当前活动标签页的 Content Script 发送消息的通用方法
 * @param {Object} message - 要发送的消息对象
 */
function sendToContent(message) {
  // 查询当前活动标签页
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    // tabs: 符合条件的标签页数组
    if (tabs.length > 0) {                                              // 如果找到了标签页
      const tabId = tabs[0].id;                                         // 获取第一个标签页的 ID
      chrome.tabs.sendMessage(tabId, message, function (response) {     // 向该标签页发送消息
        if (chrome.runtime.lastError) {                                 // 如果发送出错
          showMsg("发送失败");                                          // 显示错误提示
        } else if (response && response.success) {                      // 如果收到成功回复
          showMsg("操作成功");                                          // 显示成功提示
        }
      });                                                               // sendMessage 结束
    } else {                                                            // 如果没有找到标签页
      showMsg("无活动标签页");                                          // 显示提示
    }
  });                                                                   // tabs.query 结束
}                                                                       // sendToContent 函数结束

// 高亮按钮点击事件
highlightBtn.addEventListener("click", function () {                     // 监听点击
  showMsg("正在高亮...");                                               // 显示操作中
  sendToContent({                                                       // 发送消息到 Content Script
    type: MessageTypes.HIGHLIGHT_ELEMENT,                               // 消息类型：高亮元素
    payload: { selector: "h1" },                                        // 数据：选择所有 h1 标题
  });
});                                                                     // click 结束

// 插入按钮点击事件
insertBtn.addEventListener("click", function () {                       // 监听点击
  showMsg("正在插入...");                                               // 显示操作中
  sendToContent({                                                       // 发送消息
    type: MessageTypes.INSERT_CONTENT,                                  // 消息类型：插入内容
    payload: {
      selector: "body",                                                 // 目标：body 元素
      content: "👋 欢迎使用极简扩展！这是从 SidePanel 插入的内容。",      // 插入文字
    },
  });
});                                                                     // click 结束

// 样式修改按钮点击事件
styleBtn.addEventListener("click", function () {                        // 监听点击
  showMsg("正在修改...");                                               // 显示操作中
  sendToContent({                                                       // 发送消息
    type: MessageTypes.MODIFY_STYLE,                                    // 消息类型：修改样式
    payload: {
      selector: "body",                                                 // 目标：body 元素
      styles: { backgroundColor: "#fef3c7" },                           // 样式：浅黄色背景
    },
  });
});                                                                     // click 结束

// 切换侧边栏按钮点击事件
toggleSidebarBtn.addEventListener("click", function () {                // 监听点击
  showMsg("正在切换侧边栏...");                                          // 显示操作中
  // 先读取当前侧边栏状态，然后取反
  chrome.storage.local.get([StorageKeys.SIDEBAR_VISIBLE], function (result) {
    // 获取当前状态，如果为 undefined 则默认为 false（隐藏）
    const currentVisible = result[StorageKeys.SIDEBAR_VISIBLE] || false;
    const newVisible = !currentVisible;                                 // 取反得到新状态
    // 发送切换消息
    sendToContent({                                                     // 发送消息
      type: MessageTypes.SIDEBAR_TOGGLE,                                // 消息类型：切换侧边栏
      payload: { visible: newVisible },                                 // 数据：新的显示状态
    });
    // 更新本地状态标签
    setStatus(sidebarStatus, newVisible);                               // 更新 UI 显示
    // 保存新状态到存储
    chrome.storage.local.set({ [StorageKeys.SIDEBAR_VISIBLE]: newVisible });
  });                                                                   // storage.get 结束
});                                                                     // click 结束
