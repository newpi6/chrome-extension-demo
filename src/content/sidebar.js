// src/content/sidebar.js - 注入式侧边栏模块
// 在页面中注入一个固定定位的侧边栏，使用 Shadow DOM 隔离样式
// 此模块被 Content Script 导入并使用

// 导入统一的消息类型常量
import { MessageTypes, StorageKeys } from "../shared/messaging.js";

// ============================================================
// 4.1 Shadow DOM 创建和挂载
// ============================================================

// 存储侧边栏相关的变量
const sidebarState = {                                                // sidebarState 对象，存储侧边栏的运行状态
  visible: false,                                                     // 当前侧边栏是否可见，默认 false（隐藏）
  root: null,                                                         // 存储 Shadow DOM 的根元素（shadow root）
  container: null,                                                    // 存储挂载到页面的容器 div 元素
};                                                                    // sidebarState 对象定义结束

/**
 * 创建并注入侧边栏到页面中
 * 该方法会被 Content Script 调用，负责创建 Shadow DOM 和内部结构
 */
function injectSidebar() {
  // 检查容器中是否已经存在侧边栏，避免重复注入
  if (document.getElementById("__ext-sidebar-root")) {                // 如果页面中已存在 id 为 "__ext-sidebar-root" 的元素
    return;                                                           // 直接返回，不再重复创建
  }

  // 第一步：创建一个容器 div，作为 Shadow DOM 的挂载点
  const container = document.createElement("div");                    // 创建一个新的 <div> 元素
  container.id = "__ext-sidebar-root";                                // 设置该 div 的唯一 ID，方便后续查找
  container.style.position = "fixed";                                 // 固定定位：相对于浏览器窗口定位，不随页面滚动
  container.style.top = "0";                                          // 定位到窗口顶部
  container.style.right = "0";                                        // 定位到窗口右侧
  container.style.width = "300px";                                    // 设置侧边栏宽度为 300 像素
  container.style.height = "100vh";                                   // 设置高度为视口高度的 100%（占满整个屏幕高度）
  container.style.zIndex = "2147483647";                              // 设置层级为最大值，确保侧边栏在所有页面元素之上
  container.style.transform = "translateX(100%)";                     // 默认向右平移自身宽度的 100%，实现隐藏效果

  // 第二步：在容器上创建 Shadow DOM
  // Shadow DOM 将侧边栏的内部 DOM 与页面主 DOM 隔离，防止页面 CSS 影响侧边栏样式
  const shadowRoot = container.attachShadow({ mode: "open" });        // attachShadow 创建 Shadow Root，"open" 表示可通过 JS 访问
  sidebarState.root = shadowRoot;                                     // 将创建的 shadow root 保存到状态对象中
  sidebarState.container = container;                                 // 将容器元素保存到状态对象中

  // 第三步：构建侧边栏的内部 HTML 结构
  // 使用模板字符串创建完整的 HTML，包含 header 和 body 两个部分
  shadowRoot.innerHTML = buildSidebarHTML();                          // 将 HTML 字符串设置到 shadow root 中

  // 第四步：将容器添加到页面的 body 中
  document.body.appendChild(container);                               // 把容器挂载到 <body> 元素下

  // 第五步：绑定侧边栏内的事件（关闭按钮等）
  bindEvents();                                                       // 调用事件绑定方法

  // 第六步：从存储中读取并恢复侧边栏的可见状态
  chrome.storage.local.get([StorageKeys.SIDEBAR_VISIBLE], function (result) {
    // 从存储中读取 sidebar_visible 的值
    const isVisible = result[StorageKeys.SIDEBAR_VISIBLE];            // 取出的值为 true 或 false
    if (isVisible) {                                                  // 如果存储中记录为可见
      showSidebar();                                                  // 调用显示方法，让侧边栏滑入
    }
  });                                                                 // chrome.storage.local.get 回调结束
}                                                                     // injectSidebar 函数结束

// ============================================================
// 4.2 Sidebar HTML 结构
// ============================================================

/**
 * 构建侧边栏的 HTML 内容字符串
 * @returns {string} 完整的 HTML 字符串
 */
function buildSidebarHTML() {
  // 返回一个包含 style（样式）和 div（结构）的 HTML 字符串
  return `
    <style>                                                           /* 侧边栏内部样式，在 Shadow DOM 中生效，不受页面 CSS 影响 */
      /* 全局重置 */
      * {                                                             /* 通配符选择器，匹配侧边栏内所有元素 */
        margin: 0;                                                    /* 清除所有元素的外边距 */
        padding: 0;                                                   /* 清除所有元素的内边距 */
        box-sizing: border-box;                                       /* 盒模型使用 border-box（宽高包含 padding 和 border） */
      }
      /* 侧边栏主体 */
      .ext-sidebar {                                                  /* 侧边栏主容器类名 */
        width: 100%;                                                  /* 宽度占满 Shadow DOM 容器（300px） */
        height: 100%;                                                 /* 高度占满 Shadow DOM 容器（视口高度） */
        display: flex;                                                /* 使用 Flexbox 布局 */
        flex-direction: column;                                       /* 垂直排列子元素（header 在上，body 在下） */
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        /* 使用系统默认字体，优先 Apple 系统字体、Segoe UI、Roboto */
        font-size: 14px;                                              /* 基础字号 14 像素 */
        color: #333;                                                  /* 基础文字颜色为深灰色 */
        background: #ffffff;                                          /* 背景色为纯白色 */
        box-shadow: -4px 0 12px rgba(0,0,0,0.15);                     /* 左侧阴影：x偏移-4px，模糊12px，透明度15%的黑色 */
      }
      /* 顶部栏 */
      .ext-sidebar-header {                                           /* 顶部标题栏类名 */
        display: flex;                                                /* 使用 Flexbox 布局 */
        align-items: center;                                          /* 子元素垂直居中对齐 */
        justify-content: space-between;                               /* 两端对齐：标题靠左，关闭按钮靠右 */
        padding: 12px 16px;                                           /* 内边距：上下 12px，左右 16px */
        background: #4f46e5;                                          /* 背景色：靛蓝色 */
        color: #fff;                                                  /* 文字颜色：白色 */
        font-weight: 600;                                             /* 文字粗细：半粗体 */
        font-size: 15px;                                              /* 字号：15 像素 */
      }
      /* 关闭按钮 */
      .ext-close-btn {                                                /* 关闭按钮类名 */
        width: 24px;                                                  /* 按钮宽度 24 像素 */
        height: 24px;                                                 /* 按钮高度 24 像素 */
        display: flex;                                                /* 使用 Flexbox 居中内容 */
        align-items: center;                                          /* 垂直居中 */
        justify-content: center;                                      /* 水平居中 */
        cursor: pointer;                                              /* 鼠标悬停时显示手型光标 */
        border-radius: 4px;                                           /* 圆角 4 像素 */
        font-size: 18px;                                              /* 关闭符号 × 的字号 */
        color: #fff;                                                  /* 关闭按钮文字颜色：白色 */
        transition: background 0.15s;                                 /* 背景色变化过渡动画，持续 0.15 秒 */
        border: none;                                                 /* 无边框 */
        background: transparent;                                      /* 背景透明 */
      }
      .ext-close-btn:hover {                                          /* 关闭按钮悬停状态 */
        background: rgba(255,255,255,0.2);                            /* 悬停时背景变为 20% 透明度的白色 */
      }
      /* 内容区域 */
      .ext-sidebar-body {                                             /* 内容区域类名 */
        flex: 1;                                                      /* 占据 Flexbox 中所有剩余空间 */
        padding: 16px;                                                /* 内边距 16 像素 */
        overflow-y: auto;                                             /* 垂直方向超出时显示滚动条 */
      }
      /* 功能按钮 */
      .ext-btn {                                                      /* 通用按钮类名 */
        display: block;                                               /* 块级元素，每个按钮独占一行 */
        width: 100%;                                                  /* 宽度占满侧边栏 */
        padding: 8px 12px;                                            /* 内边距：上下 8px，左右 12px */
        margin-bottom: 8px;                                           /* 下方外边距 8 像素 */
        border: 1px solid #e5e7eb;                                    /* 边框：1px 实线浅灰色 */
        border-radius: 6px;                                           /* 圆角 6 像素 */
        background: #f9fafb;                                          /* 背景色：极浅灰色 */
        cursor: pointer;                                              /* 鼠标悬停显示手型光标 */
        font-size: 13px;                                              /* 字号 13 像素 */
        color: #333;                                                  /* 文字颜色深灰色 */
        transition: background 0.15s;                                 /* 背景色过渡动画 */
      }
      .ext-btn:hover {                                                /* 按钮悬停状态 */
        background: #e5e7eb;                                          /* 悬停时背景变为浅灰色 */
      }
    </style>
    <div class="ext-sidebar">                                         <!-- 侧边栏主体 div -->
      <div class="ext-sidebar-header">                                <!-- 顶部标题栏 -->
        <span>极简扩展</span>                                          <!-- 标题文字 -->
        <button class="ext-close-btn" title="关闭">&times;</button>   <!-- 关闭按钮，使用 &times; 显示 × 符号 -->
      </div>
      <div class="ext-sidebar-body">                                  <!-- 内容区域 -->
        <p style="margin-bottom:12px;color:#666;font-size:12px;">DOM 修改工具</p>
        <!-- 提示文字：灰色、12px 字号 -->
        <button class="ext-btn" id="ext-highlight-btn">高亮页面标题</button>
        <!-- 高亮按钮：点击后高亮页面中的标题元素 -->
        <button class="ext-btn" id="ext-insert-btn">插入欢迎信息</button>
        <!-- 插入按钮：点击后在页面中插入一段欢迎文字 -->
        <button class="ext-btn" id="ext-style-btn">修改背景色</button>
        <!-- 样式按钮：点击后修改页面 body 的背景色 -->
      </div>
    </div>
  `;                                                                 // HTML 模板字符串结束
}                                                                    // buildSidebarHTML 函数结束

// ============================================================
// 4.3 和 4.4 显示/隐藏和事件绑定
// ============================================================

/**
 * 显示侧边栏：通过 CSS transform 实现从右侧滑入的动画
 */
function showSidebar() {
  // 检查容器是否存在
  if (sidebarState.container) {                                       // 如果容器元素已创建
    sidebarState.container.style.transform = "translateX(0)";         // 将 transform 设为 translateX(0)，即回到正常位置（可见）
    sidebarState.visible = true;                                      // 更新状态为可见
  }
}                                                                     // showSidebar 函数结束

/**
 * 隐藏侧边栏：向右滑出屏幕
 */
function hideSidebar() {
  // 检查容器是否存在
  if (sidebarState.container) {                                       // 如果容器元素已创建
    sidebarState.container.style.transform = "translateX(100%)";      // 向右平移自身宽度的 100%，滑出屏幕
    sidebarState.visible = false;                                     // 更新状态为隐藏
  }
}                                                                     // hideSidebar 函数结束

/**
 * 绑定侧边栏内部按钮的事件
 */
function bindEvents() {
  // 获取 Shadow DOM 中的关闭按钮元素
  const closeBtn = sidebarState.root.querySelector(".ext-close-btn"); // 使用 querySelector 在 Shadow DOM 内查找关闭按钮
  // 为关闭按钮绑定点击事件
  closeBtn.addEventListener("click", function () {                    // 监听关闭按钮的 click 事件
    hideSidebar();                                                    // 调用隐藏方法，关闭侧边栏
    // 同时将隐藏状态持久化到存储中
    chrome.storage.local.set({ [StorageKeys.SIDEBAR_VISIBLE]: false });
    // 保存状态，下次打开页面时侧边栏默认隐藏
  });                                                                 // 关闭按钮事件监听结束

  // 获取高亮按钮元素
  const highlightBtn = sidebarState.root.querySelector("#ext-highlight-btn");
  // 为高亮按钮绑定点击事件
  highlightBtn.addEventListener("click", function () {                // 监听高亮按钮的 click 事件
    // 查找页面中的所有 h1 标题元素
    const h1s = document.querySelectorAll("h1");                      // 选择所有 <h1> 标签
    if (h1s.length > 0) {                                             // 如果页面中存在 h1 元素
      // 通过事件消息通知 Content Script 高亮这些元素
      h1s.forEach(function (h1) {                                     // 遍历每个 h1 元素
        h1.style.outline = "3px solid #f00";                          // 添加红色外边框
        h1.style.outlineOffset = "2px";                               // 设置边框偏移量
      });                                                             // forEach 遍历结束
    }
  });                                                                 // 高亮按钮事件监听结束

  // 获取插入按钮元素
  const insertBtn = sidebarState.root.querySelector("#ext-insert-btn");
  // 为插入按钮绑定点击事件
  insertBtn.addEventListener("click", function () {                   // 监听插入按钮的 click 事件
    // 创建一个新的段落元素
    const welcomeP = document.createElement("p");                     // 创建一个 <p> 元素
    welcomeP.textContent = "👋 欢迎使用极简扩展！";                     // 设置欢迎文字
    welcomeP.style.cssText = "padding:8px;margin:8px 0;background:#e0f2fe;border:1px solid #7dd3fc;border-radius:4px;color:#0c4a6e;";
    // padding:8px     → 内边距 8 像素
    // margin:8px 0    → 外边距上下 8 像素，左右 0
    // background:#e0f2fe → 浅蓝色背景
    // border:1px solid #7dd3fc → 浅蓝色边框
    // border-radius:4px → 圆角 4 像素
    // color:#0c4a6e   → 深蓝色文字
    // 将段落插入到页面 body 的末尾
    document.body.appendChild(welcomeP);                              // 将欢迎文字添加到页面中
  });                                                                 // 插入按钮事件监听结束

  // 获取样式修改按钮元素
  const styleBtn = sidebarState.root.querySelector("#ext-style-btn");
  // 为样式修改按钮绑定点击事件
  styleBtn.addEventListener("click", function () {                    // 监听样式按钮的 click 事件
    // 修改页面 body 的背景色
    document.body.style.backgroundColor = "#fef3c7";                  // 将页面背景设置为浅黄色
  });                                                                 // 样式按钮事件监听结束
}                                                                     // bindEvents 函数结束

// ============================================================
// 导出 API - 供 Content Script 入口模块调用
// ============================================================

// 导出侧边栏的公开方法
export const sidebar = {                                              // sidebar 对象，暴露给 Content Script 的公开 API
  inject: injectSidebar,                                              // 导出注入侧边栏方法
  show: showSidebar,                                                  // 导出显示侧边栏方法
  hide: hideSidebar,                                                  // 导出隐藏侧边栏方法
  getVisible: function () { return sidebarState.visible; },           // 获取当前可见状态
};                                                                    // sidebar 导出对象结束
