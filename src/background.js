// src/background.js - Service Worker（后台服务工作进程）
// 这是 Chrome 扩展的后台脚本，负责消息路由、SidePanel 管理、状态持久化
// Manifest V3 中 background page 被替换为 Service Worker，不持久驻留，按需唤醒

// 导入统一的消息类型常量和存储键常量
import { MessageTypes, StorageKeys } from "./shared/messaging.js";

// ============================================================
// 2.1 Service Worker 初始化 - 扩展安装时触发
// ============================================================

// 监听扩展安装或更新事件
chrome.runtime.onInstalled.addListener(function (details) {
  // details.reason 值为 "install" 或 "update"，这里只在首次安装时执行
  if (details.reason === "install") {

    // 设置默认状态：DOM 修改功能默认开启
    chrome.storage.local.set(
      { [StorageKeys.DOM_MODIFY_ENABLED]: true },                // 使用 StorageKeys 常量作为键名，值为 true 表示默认启用
      function () {                                              // 回调函数，在存储写入完成后执行
        console.log("[Background] DOM 修改功能默认已启用");       // 打印日志，方便开发者调试
      }
    );

    // 设置默认状态：注入式 Sidebar 默认隐藏
    chrome.storage.local.set(
      { [StorageKeys.SIDEBAR_VISIBLE]: false },                   // 使用 StorageKeys 常量作为键名，值为 false 表示默认隐藏
      function () {                                              // 回调函数，在存储写入完成后执行
        console.log("[Background] Sidebar 默认已隐藏");           // 打印日志
      }
    );

    // 设置默认配置对象
    chrome.storage.local.set(
      { [StorageKeys.CONFIG]: {                                   // 使用 StorageKeys 常量作为键名
        highlightColor: "#ff0",                                   // 默认高亮颜色：黄色
        highlightBorderColor: "#f00",                             // 默认高亮边框颜色：红色
        sidebarPosition: "right",                                 // Sidebar 默认位置：右侧
      } },
      function () {                                              // 存储完成回调
        console.log("[Background] 默认配置已保存");               // 打印日志
      }
    );

  }                                                              // if 判断结束
});                                                              // onInstalled 监听器注册结束

// ============================================================
// 2.2 消息路由 - 接收来自 Popup 和 SidePanel 的消息，转发给 Content Script
// ============================================================

// 监听所有来源（Popup、SidePanel、DevTools）发来的消息
chrome.runtime.onMessage.addListener(function (message, sender, sendResponse) {
  // message: 收到的消息对象，包含 type 和 payload 字段
  // sender: 消息发送者信息，包含 tab（标签页）、id（扩展ID）等
  // sendResponse: 回调函数，用于向发送者回复响应

  // 打印收到的消息，方便调试
  console.log("[Background] 收到消息:", message.type, "来自:", sender);

  // 如果消息来自 Popup 或 SidePanel，并且有发送者的 tab 信息（说明是从某个标签页触发的）
  if (sender.tab) {

    // 获取发送消息的标签页 ID
    const tabId = sender.tab.id;                                 // 从 sender 对象中取出标签页的唯一 ID

    // 将消息转发给该标签页中的 Content Script
    chrome.tabs.sendMessage(tabId, message, function (response) {
      // tabId: 目标标签页 ID
      // message: 要转发的消息（原样转发，包含 type 和 payload）
      // response: 回调函数，接收 Content Script 的回复

      // 检查是否有错误（Chrome 在没有 Content Script 的页面会报错）
      if (chrome.runtime.lastError) {
        // 如果当前标签页没有注入 Content Script，打印提示
        console.log("[Background] 无法发送消息到标签页", tabId, ":", chrome.runtime.lastError.message);
      } else if (response) {
        // 如果收到了 Content Script 的回复，打印回复内容
        console.log("[Background] Content Script 回复:", response);
      }
    });                                                          // sendMessage 调用结束

  }                                                              // if 判断 sender.tab 结束

  // 回复 true 表示这是一个异步消息，保持消息通道打开
  return true;                                                   // 允许 sendResponse 异步调用
});                                                              // onMessage 监听器结束

// ============================================================
// 2.3 SidePanel API - 注册和管理官方侧边栏面板
// ============================================================

// 当用户点击扩展图标时，为当前标签页打开 SidePanel
chrome.action.onClicked.addListener(function (tab) {
  // tab: 用户点击扩展图标时当前活动的标签页对象

  // 调用 Chrome SidePanel API，为指定标签页打开侧边栏
  chrome.sidePanel.open({ tabId: tab.id });                      // 传入 tabId 参数，指定在哪个标签页打开 SidePanel
});                                                              // onActionClicked 监听器结束

// ============================================================
// 2.4 存储工具函数 - chrome.storage.local 的封装
// ============================================================

/**
 * 从 chrome.storage.local 读取数据的工具函数
 * @param {string} key - 存储键名（使用 StorageKeys 常量）
 * @param {function} callback - 读取完成后的回调函数，参数为读取到的值
 */
function getStorageValue(key, callback) {
  // 调用 Chrome Storage API 读取指定键的数据
  chrome.storage.local.get([key], function (result) {            // 参数是键名数组（可以批量读取多个键）
    // result: 读取结果对象，格式为 { [key]: value }
    // 如果键不存在，result[key] 为 undefined
    if (callback && typeof callback === "function") {            // 检查 callback 参数是否有效
      callback(result[key]);                                     // 将读取到的值传给回调函数
    }
  });                                                            // storage.local.get 调用结束
}                                                                // getStorageValue 函数结束

/**
 * 向 chrome.storage.local 写入数据的工具函数
 * @param {string} key - 存储键名
 * @param {any} value - 要存储的值
 * @param {function} callback - 写入完成后的回调函数（可选）
 */
function setStorageValue(key, value, callback) {
  // 创建一个对象，以 key 作为属性名、value 作为属性值
  const data = {};                                               // 创建一个空对象
  data[key] = value;                                             // 将传入的 key 和 value 赋值给对象

  // 调用 Chrome Storage API 将数据写入本地存储
  chrome.storage.local.set(data, function () {                   // 参数是要存储的数据对象
    // 写入完成后执行回调
    if (callback && typeof callback === "function") {            // 检查 callback 参数是否有效
      callback();                                                // 执行回调函数
    }
  });                                                            // storage.local.set 调用结束
}                                                                // setStorageValue 函数结束

// 将存储工具函数挂载到全局对象，方便其他模块通过 background 调用
// 在 Chrome 扩展中，可以通过 chrome.runtime.getBackgroundPage 获取 background 页面
// 但 Manifest V3 中 Service Worker 不能直接共享函数，所以这里主要用于内部使用
