// src/content/index.js - Content Script 入口文件
// 此文件会被注入到每个页面中运行（由 manifest.json 中 content_scripts 声明）
// 负责初始化 DOM 修改引擎、注入侧边栏、处理消息通信

// 导入统一的消息类型常量
import { MessageTypes, StorageKeys } from "../shared/messaging.js";
// 导入 DOM 修改引擎模块
import { domModifier } from "./dom-modifier.js";
// 导入注入式侧边栏模块
import { sidebar } from "./sidebar.js";

// ============================================================
// 5.1 初始化：页面加载时自动启动
// ============================================================

// 打印日志，方便开发者确认 Content Script 已注入
console.log("[Content Script] 极简扩展已加载");                       // 在浏览器控制台打印初始化消息

// 注入侧边栏到页面中
sidebar.inject();                                                      // 调用 sidebar 模块的 inject 方法，创建 Shadow DOM 侧边栏

// 初始化 MutationObserver，监听页面 DOM 变化
domModifier.initObserver(function (changeInfo) {                       // 传入一个回调函数，当 DOM 变化时会被调用
  // changeInfo: 对象，包含 addedNodes（新增节点数）和 removedNodes（删除节点数）
  console.log("[Content Script] DOM 变化:", changeInfo);              // 打印 DOM 变化信息

  // 向 DevTools 面板推送 DOM 变化信息（通过 Port 长连接）
  if (devtoolsPort) {                                                  // 检查 Port 长连接是否已建立
    devtoolsPort.postMessage({                                         // 通过 Port 发送消息到 DevTools
      type: MessageTypes.DOM_CHANGED,                                  // 消息类型：DOM 变化事件
      payload: changeInfo,                                             // 消息数据：DOM 变化信息对象
    });                                                                // postMessage 调用结束
  }                                                                    // if 判断结束
});                                                                    // initObserver 回调结束

// ============================================================
// 5.2 消息监听 - 处理来自 Popup 和 SidePanel 的消息
// ============================================================

// 监听来自扩展其他组件（Popup、SidePanel）的消息
chrome.runtime.onMessage.addListener(function (message, sender, sendResponse) {
  // message: 收到的消息对象，格式为 { type: "消息类型", payload: { 数据 } }
  // sender: 消息发送者信息（如 tab 对象）
  // sendResponse: 回调函数，用于回复消息发送者

  console.log("[Content Script] 收到消息:", message.type);            // 打印收到的消息类型，方便调试

  // 根据消息类型执行不同的操作
  switch (message.type) {                                              // switch 语句，根据消息类型分发到不同处理逻辑

    // 处理切换 DOM 修改开关的消息
    case MessageTypes.TOGGLE_DOM_MODIFY:                               // 当消息类型为 TOGGLE_DOM_MODIFY 时
      // 从 payload 中取出 enabled 值
      const enabled = message.payload.enabled;                         // 获取消息携带的启用/禁用状态值
      // 调用 DOM 修改引擎的设置方法
      domModifier.setEnabled(enabled);                                 // 更新引擎的启用状态
      // 将新状态保存到持久化存储
      chrome.storage.local.set({ [StorageKeys.DOM_MODIFY_ENABLED]: enabled });
      // 回复发送者操作成功
      sendResponse({ success: true, enabled: enabled });               // 回复一个对象，包含成功状态和当前启用状态
      break;                                                           // 跳出 switch

    // 处理切换 Sidebar 显示的消息
    case MessageTypes.SIDEBAR_TOGGLE:                                  // 当消息类型为 SIDEBAR_TOGGLE 时
      // 从 payload 中取出 visible 值
      const visible = message.payload.visible;                         // 获取消息携带的显示/隐藏状态值
      if (visible) {                                                   // 如果 visible 为 true
        sidebar.show();                                                // 调用侧边栏显示方法
      } else {                                                         // 如果 visible 为 false
        sidebar.hide();                                                // 调用侧边栏隐藏方法
      }
      // 将新状态保存到持久化存储
      chrome.storage.local.set({ [StorageKeys.SIDEBAR_VISIBLE]: visible });
      // 回复发送者操作成功
      sendResponse({ success: true, visible: visible });               // 回复操作成功
      break;                                                           // 跳出 switch

    // 处理高亮元素的消息
    case MessageTypes.HIGHLIGHT_ELEMENT:                                // 当消息类型为 HIGHLIGHT_ELEMENT 时
      // 从 payload 中取出 CSS 选择器
      const selector = message.payload.selector;                       // 获取要查找元素的 CSS 选择器
      // 调用 DOM 修改引擎的高亮方法
      domModifier.highlightElement(selector);                          // 高亮匹配的元素
      // 回复发送者操作成功
      sendResponse({ success: true });                                 // 回复操作成功
      break;                                                           // 跳出 switch

    // 处理插入内容的消息
    case MessageTypes.INSERT_CONTENT:                                  // 当消息类型为 INSERT_CONTENT 时
      // 调用 DOM 修改引擎的插入方法
      domModifier.insertContent(message.payload.selector, message.payload.content);
      // selector: 目标元素的 CSS 选择器
      // content: 要插入的文本内容
      sendResponse({ success: true });                                 // 回复操作成功
      break;                                                           // 跳出 switch

    // 处理修改样式的消息
    case MessageTypes.MODIFY_STYLE:                                    // 当消息类型为 MODIFY_STYLE 时
      // 调用 DOM 修改引擎的样式修改方法
      domModifier.modifyStyle(message.payload.selector, message.payload.styles);
      // selector: 目标元素的 CSS 选择器
      // styles: 要修改的样式键值对对象
      sendResponse({ success: true });                                 // 回复操作成功
      break;                                                           // 跳出 switch

    // 默认情况：未识别的消息类型
    default:                                                           // 当消息类型不在上述列表中时
      console.log("[Content Script] 未识别的消息类型:", message.type);  // 打印提示信息
      break;                                                           // 跳出 switch

  }                                                                    // switch 语句结束
});                                                                    // onMessage 监听器结束

// ============================================================
// 5.3 Port 长连接 - 与 DevTools 面板的持久通信通道
// ============================================================

// 声明变量，用于存储到 DevTools 的 Port 连接对象
let devtoolsPort = null;                                               // 初始为 null，连接建立后会被赋值

// 监听来自 DevTools 面板的连接请求
chrome.runtime.onConnect.addListener(function (port) {
  // port: 新建立的 Port 连接对象
  // 检查连接名称是否为 "devtools-panel"，确认来自 DevTools
  if (port.name === "devtools-panel") {                                // 验证连接名称（由 DevTools 端定义）
    devtoolsPort = port;                                               // 将 Port 对象保存到变量中
    console.log("[Content Script] DevTools Port 已建立");              // 打印连接成功日志

    // 监听 Port 上的消息（DevTools 发送过来的指令）
    port.onMessage.addListener(function (message) {
      // message: DevTools 发送的消息对象
      console.log("[Content Script] DevTools 消息:", message);        // 打印收到的消息

      // 根据消息类型分发到对应的处理方法
      switch (message.type) {                                          // switch 分发

        // 处理高亮元素请求
        case MessageTypes.HIGHLIGHT_ELEMENT:                            // 收到高亮消息
          domModifier.highlightElement(message.payload.selector);       // 调用高亮方法
          break;                                                        // 跳出 switch

        // 处理获取元素信息请求
        case "get_element_info":                                        // 收到获取元素信息消息（非统一类型，本地定义）
          // 获取元素信息并回复
          const info = message.payload;                                 // 取出消息中的数据
          const el = document.querySelector(info.selector);             // 根据选择器查找 DOM 元素
          if (el) {                                                     // 如果找到了元素
            // 构造元素信息对象回复给 DevTools
            port.postMessage({                                          // 通过 Port 发送回复
              type: MessageTypes.ELEMENT_INFO,                          // 消息类型：元素信息
              payload: {                                                // 数据：元素详细信息
                tagName: el.tagName,                                    // 元素标签名（如 DIV, P, SPAN）
                className: el.className,                                // 元素 class 属性值
                id: el.id,                                              // 元素 id 属性值
                width: el.offsetWidth,                                  // 元素宽度（像素）
                height: el.offsetHeight,                                // 元素高度（像素）
                textContent: (el.textContent || "").substring(0, 100),  // 元素文本内容的前 100 个字符
              },
            });                                                         // postMessage 调用结束
          } else {                                                      // 如果没有找到元素
            port.postMessage({                                          // 发送一个空回复
              type: "element_not_found",                                // 消息类型：元素未找到
              payload: { selector: info.selector },                     // 返回用户查询的选择器
            });
          }
          break;                                                        // 跳出 switch

      }                                                                 // switch 结束
    });                                                                 // port.onMessage 监听器结束

    // 监听 Port 断开事件（DevTools 面板被关闭时触发）
    port.onDisconnect.addListener(function () {
      devtoolsPort = null;                                              // 将 Port 引用清空，表示连接已断开
      console.log("[Content Script] DevTools Port 已断开");             // 打印断开日志
    });                                                                 // onDisconnect 监听器结束

  }                                                                     // if 名称验证结束
});                                                                     // onConnect 监听器结束

// ============================================================
// 5.4 页面加载后向 DevTools 发送初始状态
// ============================================================

// 页面加载完成 500ms 后，向 DevTools 发送当前引擎的初始状态
setTimeout(function () {                                                // 延迟 500ms 执行，确保 DevTools 已连接
  if (devtoolsPort) {                                                   // 检查 Port 是否已建立
    devtoolsPort.postMessage({                                          // 发送状态消息
      type: MessageTypes.DOM_MODIFY_STATUS,                             // 消息类型：DOM 修改状态
      payload: {                                                        // 状态数据
        enabled: domModifier.isEnabled(),                               // 当前引擎的启用状态
      },
    });                                                                 // postMessage 调用结束
  }                                                                     // if 判断结束
}, 500);                                                                // 延迟 500 毫秒

// 文件执行完毕，Content Script 初始化完成
console.log("[Content Script] 所有模块初始化完成");                     // 打印完成日志
