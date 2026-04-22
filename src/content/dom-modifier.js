// src/content/dom-modifier.js - DOM 修改引擎模块
// 负责页面内 DOM 的各种修改操作：高亮、插入内容、修改样式、MutationObserver 监听
// 此模块被 Content Script 导入并使用

// 导入统一的消息类型常量
import { MessageTypes, StorageKeys } from "../shared/messaging.js";

// ============================================================
// 3.5 状态管理对象 - 维护启用/禁用的修改类型
// ============================================================

// 创建 DOM 修改引擎的状态对象，记录当前的运行状态
const state = {                                                     // state 对象，存储引擎的所有内部状态
  enabled: true,                                                    // 引擎总开关：true 表示启用所有 DOM 修改功能
  highlightedElements: [],                                          // 数组：记录所有已被高亮的 DOM 元素引用
  observer: null,                                                   // 变量：存储 MutationObserver 实例，初始为 null
  onDomChanged: null,                                               // 变量：存储 DOM 变化时的回调函数引用
};                                                                  // state 对象定义结束

/**
 * 获取引擎的启用状态
 * @returns {boolean} 当前引擎是否启用
 */
function isEnabled() {
  return state.enabled;                                             // 返回 state.enabled 的值
}                                                                   // isEnabled 函数结束

/**
 * 切换引擎的启用/禁用状态
 * @param {boolean} enabled - true 启用，false 禁用
 */
function setEnabled(enabled) {
  state.enabled = enabled;                                          // 更新内部状态的 enabled 字段

  // 如果禁用引擎，清除所有高亮效果
  if (!enabled) {                                                   // 如果 enabled 为 false（禁用）
    clearAllHighlights();                                           // 调用清除所有高亮的方法
  }
}                                                                   // setEnabled 函数结束

// ============================================================
// 3.1 元素高亮功能
// ============================================================

/**
 * 高亮匹配指定 CSS 选择器的元素
 * @param {string} selector - CSS 选择器字符串，如 "#myId" 或 ".myClass"
 */
function highlightElement(selector) {
  // 如果引擎未启用，不执行任何操作
  if (!state.enabled) {                                             // 检查引擎是否处于启用状态
    return;                                                         // 直接返回，不执行高亮操作
  }

  // 从存储中读取高亮颜色配置
  chrome.storage.local.get([StorageKeys.CONFIG], function (result) {
    // result: 读取到的存储结果对象
    const config = result[StorageKeys.CONFIG] || {};               // 如果存储中没有配置，使用空对象作为默认值
    const bgColor = config.highlightColor || "#ff0";               // 取背景色配置，默认黄色
    const borderColor = config.highlightBorderColor || "#f00";     // 取边框颜色配置，默认红色

    // 使用 document.querySelectorAll 查找所有匹配选择器的 DOM 元素
    const elements = document.querySelectorAll(selector);          // 返回一个 NodeList，包含所有匹配的 DOM 元素

    // 遍历所有匹配的元素，逐个添加高亮样式
    elements.forEach(function (element) {                          // 对 NodeList 中的每个元素执行回调
      // 检查该元素是否已经被高亮过，避免重复添加
      if (!state.highlightedElements.includes(element)) {          // 如果元素不在已高亮列表中
        state.highlightedElements.push(element);                   // 将元素添加到已高亮列表中，方便后续清除
      }

      // 给元素设置内联样式（优先级最高，不会被页面 CSS 覆盖）
      element.style.outline = "3px solid " + borderColor;          // 设置元素外边框：3px 宽度、实线、指定颜色
      element.style.backgroundColor = bgColor;                     // 设置元素背景色：半透明黄色
      element.style.outlineOffset = "2px";                         // 设置边框偏移量 2px，避免遮挡元素内容
    });                                                            // forEach 遍历结束
  });                                                              // chrome.storage.local.get 回调结束
}                                                                  // highlightElement 函数结束

/**
 * 清除单个元素的高亮效果
 * @param {HTMLElement} element - 需要清除高亮的 DOM 元素
 */
function removeHighlight(element) {
  // 将元素的高亮相关样式重置为空（恢复默认值）
  element.style.outline = "";                                      // 清除外边框样式
  element.style.backgroundColor = "";                              // 清除背景色样式
  element.style.outlineOffset = "";                                // 清除边框偏移量样式
}                                                                  // removeHighlight 函数结束

/**
 * 清除所有元素的高亮效果
 */
function clearAllHighlights() {
  // 遍历所有已高亮的元素，逐个清除高亮效果
  state.highlightedElements.forEach(function (element) {           // 对每个已高亮的元素执行
    removeHighlight(element);                                      // 调用单元素清除方法
  });                                                              // forEach 遍历结束

  // 清空已高亮元素列表
  state.highlightedElements = [];                                  // 将数组重置为空数组，释放元素引用
}                                                                  // clearAllHighlights 函数结束

// ============================================================
// 3.2 内容插入功能
// ============================================================

/**
 * 在匹配指定 CSS 选择器的元素内插入新内容
 * @param {string} selector - CSS 选择器字符串
 * @param {string} content - 要插入的文本内容
 */
function insertContent(selector, content) {
  // 如果引擎未启用，不执行任何操作
  if (!state.enabled) {                                             // 检查引擎是否处于启用状态
    return;                                                         // 直接返回，不执行插入操作
  }

  // 查找所有匹配选择器的 DOM 元素
  const elements = document.querySelectorAll(selector);          // 返回匹配的 NodeList

  // 遍历每个匹配的元素
  elements.forEach(function (element) {                          // 对每个元素执行回调
    // 创建一个新的 div 元素作为插入内容的容器
    const newDiv = document.createElement("div");                // 创建一个新的 <div> DOM 节点

    // 设置容器的样式，使其在页面中可见且易于识别
    newDiv.style.cssText = "padding:8px;margin:4px 0;background:#f0f0f0;border:1px solid #ccc;border-radius:4px;";
    // padding:8px     → 内边距 8 像素，内容与边框之间有间隔
    // margin:4px 0    → 外边距上下 4 像素，左右 0
    // background:#f0f0f0 → 浅灰色背景
    // border:1px solid #ccc → 1 像素实线浅灰色边框
    // border-radius:4px → 圆角 4 像素

    // 将传入的文本内容赋值给新创建的 div 元素
    newDiv.textContent = content;                                // 使用 textContent 而非 innerHTML，防止 XSS 攻击

    // 将新创建的 div 添加到目标元素的子节点列表末尾
    element.appendChild(newDiv);                                 // 把新 div 挂载到目标元素内部
  });                                                            // forEach 遍历结束
}                                                                // insertContent 函数结束

// ============================================================
// 3.3 样式修改功能
// ============================================================

/**
 * 修改匹配指定 CSS 选择器的元素的样式
 * @param {string} selector - CSS 选择器字符串
 * @param {Object} styles - 样式键值对对象，如 { color: "red", fontSize: "16px" }
 */
function modifyStyle(selector, styles) {
  // 如果引擎未启用，不执行任何操作
  if (!state.enabled) {                                             // 检查引擎是否处于启用状态
    return;                                                         // 直接返回，不执行样式修改操作
  }

  // 查找所有匹配选择器的 DOM 元素
  const elements = document.querySelectorAll(selector);          // 返回匹配的 NodeList

  // 遍历每个匹配的元素
  elements.forEach(function (element) {                          // 对每个元素执行回调

    // 遍历 styles 对象的每个键值对
    for (const key in styles) {                                  // 遍历 styles 对象的所有可枚举属性
      // 检查该属性是否为对象自身属性（非继承属性）
      if (styles.hasOwnProperty(key)) {                          // 确保只处理 styles 自身定义的属性
        // 使用 setProperty 设置 CSS 属性，第二个参数 "important" 提升优先级
        element.style.setProperty(key, styles[key], "important");
        // element.style → 元素的 CSS 样式对象
        // setProperty(key, value, "important") → 设置 CSS 属性，"important" 确保覆盖页面原有样式
      }                                                          // hasOwnProperty 判断结束
    }                                                            // for...in 循环结束
  });                                                            // forEach 遍历结束
}                                                                // modifyStyle 函数结束

// ============================================================
// 3.4 MutationObserver 监听
// ============================================================

/**
 * 初始化 MutationObserver，开始监听页面的 DOM 变化
 * @param {function} callback - DOM 变化时的回调函数，接收变化信息对象 { addedNodes, removedNodes }
 */
function initObserver(callback) {
  // 将回调函数保存到状态对象中
  state.onDomChanged = callback;                                  // 保存外部传入的回调函数引用

  // 创建 MutationObserver 实例，传入回调函数
  state.observer = new MutationObserver(function (mutations) {    // mutations 是一个 MutationRecord 数组，包含所有检测到的 DOM 变化
    // 如果引擎未启用，不处理 DOM 变化
    if (!state.enabled) {                                         // 检查引擎状态
      return;                                                     // 直接返回，不执行回调
    }

    // 遍历所有检测到的变化记录
    mutations.forEach(function (mutation) {                       // 对每个变化记录执行回调
      // mutation.addedNodes: 本次变化中新增的节点列表
      // mutation.removedNodes: 本次变化中删除的节点列表

      // 如果有新增节点或有删除的节点
      if (mutation.addedNodes.length > 0 || mutation.removedNodes.length > 0) {
        // 如果有保存的回调函数
        if (state.onDomChanged) {                                 // 检查回调函数是否存在
          // 调用回调函数，传入新增和删除的节点数量
          state.onDomChanged({                                    // 构造一个信息对象传给回调
            addedNodes: mutation.addedNodes.length,              // 新增节点的数量
            removedNodes: mutation.removedNodes.length,          // 删除节点的数量
          });
        }
      }
    });                                                           // forEach 遍历结束
  });                                                             // MutationObserver 构造函数结束

  // 开始观察 document.body 的 DOM 变化
  state.observer.observe(document.body, {                        // observe 方法启动监听
    childList: true,                                              // 监听子节点的添加和删除
    subtree: true,                                                // 监听所有后代节点（不仅仅是直接子节点）
  });                                                             // observe 配置对象结束
}                                                                 // initObserver 函数结束

/**
 * 停止 MutationObserver 监听
 */
function disconnectObserver() {
  // 如果 observer 实例存在
  if (state.observer) {                                           // 检查是否已创建 observer
    state.observer.disconnect();                                  // 调用 disconnect 方法停止监听
    state.observer = null;                                        // 将引用设为 null，释放内存
  }
}                                                                 // disconnectObserver 函数结束

// ============================================================
// 导出 API - 供 Content Script 入口模块调用
// ============================================================

// 导出一个包含所有公开方法的对象，供外部模块使用
export const domModifier = {                                      // domModifier 对象，暴露给 Content Script 的公开 API
  highlightElement: highlightElement,                              // 导出高亮元素方法
  insertContent: insertContent,                                    // 导出插入内容方法
  modifyStyle: modifyStyle,                                        // 导出修改样式方法
  clearAllHighlights: clearAllHighlights,                          // 导出清除所有高亮方法
  initObserver: initObserver,                                      // 导出初始化监听器方法
  disconnectObserver: disconnectObserver,                          // 导出停止监听器方法
  isEnabled: isEnabled,                                            // 导出获取启用状态方法
  setEnabled: setEnabled,                                          // 导出设置启用状态方法
};                                                                 // domModifier 导出对象结束
