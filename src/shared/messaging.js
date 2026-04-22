// src/shared/messaging.js - 统一消息类型常量文件
// 所有扩展组件之间的通信都使用这里定义的消息类型
// 这样可以避免硬编码字符串导致的不一致问题

// 导出一个消息类型常量对象，包含所有扩展内部使用的消息类型
export const MessageTypes = {

  // ========== 控制类消息 ==========
  // 用于开启或关闭某个功能

  /**
   * 切换 DOM 修改功能的开关
   * 当 Popup 或 SidePanel 中用户点击开关时发送此消息
   * payload: { enabled: boolean }
   */
  TOGGLE_DOM_MODIFY: "toggle_dom_modify",                        // 字符串常量，用于切换 DOM 修改功能的启用/禁用状态

  /**
   * 更新扩展的配置项
   * 当用户修改任意配置（如高亮颜色、Sidebar 位置）时发送此消息
   * payload: { key: string, value: any }
   */
  UPDATE_CONFIG: "update_config",                                 // 字符串常量，用于更新扩展的某个配置项

  /**
   * 切换注入式 Sidebar 的显示/隐藏
   * 当 Popup 中用户点击 Sidebar 开关时发送此消息
   * payload: { visible: boolean }
   */
  SIDEBAR_TOGGLE: "sidebar_toggle",                               // 字符串常量，用于切换注入式侧边栏的显示或隐藏

  // ========== 状态类消息 ==========
  // 用于汇报当前的运行状态

  /**
   * DOM 修改引擎的状态汇报
   * Content Script 向其他组件发送当前引擎的启用/禁用状态
   * payload: { enabled: boolean }
   */
  DOM_MODIFY_STATUS: "dom_modify_status",                         // 字符串常量，用于汇报 DOM 修改引擎的当前状态

  /**
   * 元素详细信息
   * Content Script 向 DevTools 面板发送用户在页面中选中或 hover 的元素数据
   * payload: { tagName, className, width, height, ... }
   */
  ELEMENT_INFO: "element_info",                                   // 字符串常量，用于传递选中 DOM 元素的详细信息

  // ========== DOM 操作类消息 ==========
  // 用于请求 Content Script 对页面 DOM 进行修改

  /**
   * 高亮指定元素
   * 请求 Content Script 给匹配的元素添加高亮边框和背景色
   * payload: { selector: string }
   */
  HIGHLIGHT_ELEMENT: "highlight_element",                         // 字符串常量，用于高亮页面中的指定 DOM 元素

  /**
   * 在指定元素内插入新内容
   * 请求 Content Script 在匹配的 DOM 元素内部插入一段文本
   * payload: { selector: string, content: string }
   */
  INSERT_CONTENT: "insert_content",                               // 字符串常量，用于在 DOM 元素内插入新内容

  /**
   * 修改指定元素的 CSS 样式
   * 请求 Content Script 更新匹配元素的样式属性
   * payload: { selector: string, styles: { [key: string]: string } }
   */
  MODIFY_STYLE: "modify_style",                                   // 字符串常量，用于修改 DOM 元素的 CSS 样式

  // ========== 事件类消息 ==========
  // 由 Content Script 主动发出，通知其他组件页面发生了变化

  /**
   * DOM 内容发生了变化
   * MutationObserver 检测到页面新增/删除节点时触发此消息
   * payload: { addedNodes: number, removedNodes: number }
   */
  DOM_CHANGED: "dom_changed",                                     // 字符串常量，用于通知其他组件页面 DOM 有变化

};                                                                // MessageTypes 对象定义结束

// 存储键常量，用于 chrome.storage.local 的读写操作
// 统一管理键名，避免拼写错误
export const StorageKeys = {

  /**
   * DOM 修改功能的开关状态
   * 存储值: boolean（true = 启用，false = 禁用）
   */
  DOM_MODIFY_ENABLED: "dom_modify_enabled",                       // 字符串常量，存储 DOM 修改功能的启用状态

  /**
   * 注入式 Sidebar 的显示状态
   * 存储值: boolean（true = 显示，false = 隐藏）
   */
  SIDEBAR_VISIBLE: "sidebar_visible",                             // 字符串常量，存储注入式侧边栏的可见状态

  /**
   * 扩展的配置项（高亮颜色、Sidebar 位置等）
   * 存储值: object { highlightColor, sidebarPosition, ... }
   */
  CONFIG: "ext_config",                                           // 字符串常量，存储扩展的各项配置

};                                                                // StorageKeys 对象定义结束
