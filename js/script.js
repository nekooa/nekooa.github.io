/*!
 * Neneneko —— 站点主脚本
 * Copyright (C) 2026 holo-world (sagiri-world / nekooa)
 *
 * 本文件是自由软件：你可以依据 GNU 通用公共许可证（GPL）第 3 版
 * （或你选择的任何更新版本）的条款重新发布和/或修改它。
 * 本文件按"无任何担保"分发，详见仓库根目录的 LICENSE。
 */


/* =========================
   常量配置
========================= */
const CONFIG = {
  GISCUS_REPO: 'nekooa/nekooa.github.io',
  GISCUS_REPO_ID: 'R_kgDORzOqxQ',
  GISCUS_CATEGORY: 'Announcements',
  GISCUS_CATEGORY_ID: 'DIC_kwDORzOqxc4C-uzR',
  GISCUS_DARK_THEME: '/styles/giscus-dark.css',
  GISCUS_LIGHT_THEME: '/styles/giscus-light.css',
  GISCUS_BLUE_DARK_THEME: '/styles/giscus-blue-dark.css',
  GISCUS_BLUE_LIGHT_THEME: '/styles/giscus-blue-light.css',
  GISCUS_GREEN_DARK_THEME: '/styles/giscus-green-dark.css',
  GISCUS_GREEN_LIGHT_THEME: '/styles/giscus-green-light.css',
  GISCUS_YELLOW_DARK_THEME: '/styles/giscus-yellow-dark.css',
  GISCUS_YELLOW_LIGHT_THEME: '/styles/giscus-yellow-light.css',
  // 加载屏最短停留时间
  MIN_LOAD_TIME: 450,
  // 代码高亮按需加载
  HIGHLIGHT_BASE: '/vendor/highlight.js/11.9.0/',
};

const prefersDarkMQ = window.matchMedia('(prefers-color-scheme: dark)');
const mobileMQ = window.matchMedia('(max-width: 768px)');

// 低性能模式（默认关闭）：开启时去除所有动画与模糊效果
let lowPerfMode = localStorage.getItem('low-performance-mode');
if (lowPerfMode === null && localStorage.getItem('animations-enabled') !== null) {
  lowPerfMode = localStorage.getItem('animations-enabled') === 'false' ? 'true' : 'false';
  localStorage.setItem('low-performance-mode', lowPerfMode);
}
localStorage.removeItem('animations-enabled');

// 设置里的两个自定义下拉（createSettingsDialog 注入）；
// 提前声明：applyPerformanceMode 会回调 syncMascotLock，早于设置弹窗创建
let mascotFieldRef = null;
let themeFieldRef = null;
// 当前展开着的自定义下拉：同一时间只允许一个面板
const openSelectFields = new Set();

applyPerformanceMode(lowPerfMode === 'true');
// 隐藏歌词（默认关闭 = 显示歌词）：html 添加 hide-lyric 类后由 CSS 强制隐藏 #xf-lyric
applyLyricVisibility(localStorage.getItem('hide-lyric') === 'true');
// 筑紫A丸字体（默认关闭）
applyCustomFont(localStorage.getItem('custom-font') === 'true');




/* =========================
   加载屏
========================= */
var pageLoadStart = Date.now();

const LOADER_TIPS = [
  ' 你知道吗？这个网站没有使用任何框架',
  ' 这个网站使用纯 HTML CSS JS 打造！',
  ' 页面加载中，请稍候喵...',
  ' 加载速度取决于neko的心情',
  ' ♪ 世界でいちばんおひめさま ♪',
  ' ♪ 笑える時まで今日もscience! ♪',
  ' ♪ 群青色の空，自由なんてものは ♪',
  ' ♪ i cant wait no mistake ♪',
  ' 试试切换深色模式？',
  ' 试试切换蓝色主题？',
  ' 服务器正在翻滚，请稍候',
  ' 加载这么慢一定是网络的问题',
  ' ｡ﾟ･ (>﹏<) ･ﾟ｡ 快好了',
  ' 右下角有音乐播放器哦',
  ' 若加载时间过长请打开梯子喵~',
];

(function injectLoaderTips() {
  const inner = document.querySelector('.loader-inner');
  if (!inner) return;
  const tip = LOADER_TIPS[Math.floor(Math.random() * LOADER_TIPS.length)];
  let el = inner.querySelector('.loader-tips');
  if (!el) {
    el = document.createElement('p');
    el.className = 'loader-tips';
    inner.appendChild(el);
  }
  el.textContent = tip;
})();




const LOADER_MORPH_DATA = [["26.5,35.9,28.2,35.5,29.3,34,29.2,32.2,29.2,31.8,29.1,31.5,29.1,31.1,29,29.4,28.8,27.7,28.7,26.1,28.5,23.4,31.2,21.5,33.6,22.5,35.2,23.1,36.7,23.8,38.3,24.4,38.6,24.5,39,24.7,39.4,24.8,41,25.5,42.8,24.9,43.7,23.4,43.9,23.1,44.1,22.8,44.3,22.4,45.2,21,46.1,19.6,47,18.2,48.3,15.9,51.6,15.9,53,18.1,53.9,19.6,54.8,21,55.7,22.4,55.9,22.8,56.1,23.1,56.3,23.4,57.2,24.9,59,25.5,60.6,24.8,61,24.7,61.4,24.5,61.7,24.4,63.3,23.8,64.8,23.1,66.3,22.5,68.8,21.5,71.4,23.4,71.2,26,71.1,27.7,71,29.4,70.9,31,70.9,31.4,70.8,31.8,70.8,32.2,70.7,33.9,71.8,35.5,73.5,35.9,73.9,36,74.3,36.1,74.6,36.2,76.3,36.6,77.9,37,79.5,37.4,82.1,38,83.1,41.1,81.4,43.1,80.3,44.4,79.2,45.7,78.1,47,77.9,47.3,77.6,47.6,77.4,47.9,76.3,49.2,76.3,51.1,77.4,52.5,77.6,52.8,77.9,53,78.1,53.3,79.2,54.6,80.3,55.9,81.4,57.2,83.1,59.2,82.1,62.3,79.5,62.9,77.9,63.3,76.3,63.7,74.6,64.1,74.3,64.2,73.9,64.3,73.5,64.4,71.8,64.8,70.7,66.4,70.8,68.1,70.8,68.5,70.9,68.9,70.9,69.3,71,70.9,71.2,72.6,71.3,74.3,71.5,76.9,68.8,78.8,66.4,77.8,64.5,77.1,62.6,76.3,60.6,75.5,59,74.8,57.2,75.4,56.3,76.9,55.2,78.7,54.1,80.4,53,82.2,52.5,83,51.7,83.6,50.8,83.8,49.4,84.1,47.9,83.6,47,82.2,45.9,80.4,44.8,78.7,43.7,76.9,42.8,75.4,41,74.8,39.4,75.5,39,75.7,38.6,75.8,38.3,75.9,36.7,76.6,35.2,77.2,33.7,77.9,31.2,78.9,28.6,76.9,28.8,74.3,28.9,72.6,29,71,29.1,69.3,29.1,68.9,29.2,68.5,29.2,68.1,29.3,66.4,28.2,64.8,26.5,64.4,26.1,64.3,25.7,64.2,25.4,64.1,23.7,63.7,22.1,63.4,20.5,63,17.9,62.3,16.9,59.2,18.6,57.2,19.7,55.9,20.8,54.6,21.9,53.4,22.1,53.1,22.4,52.8,22.6,52.5,23.7,51.1,23.7,49.2,22.6,47.9,22.4,47.6,22.1,47.3,21.9,47,20.8,45.7,19.7,44.5,18.6,43.2,16.9,41.2,17.9,38.1,20.5,37.4,22.1,37,23.7,36.6,25.4,36.2,25.7,36.1,26.1,36,26.5,35.9","21.9,37.8,23.3,36.5,24.3,34.8,24.7,32.9,24.8,32.5,24.9,32.1,24.9,31.8,25.1,30.4,25.6,29,26.3,27.9,27.5,25.9,29.4,24.3,31.6,23.5,32.8,23,34.2,22.7,35.6,22.8,36,22.8,36.4,22.8,36.8,22.8,38.7,22.6,40.6,22,42.2,20.8,42.5,20.6,42.7,20.4,43,20.1,44.1,19.2,45.3,18.5,46.6,18,48.8,17.2,51.2,17.2,53.4,18,54.7,18.4,55.9,19.2,57,20.1,57.3,20.4,57.5,20.6,57.9,20.8,59.4,22,61.3,22.7,63.3,22.8,63.6,22.8,64,22.8,64.4,22.8,65.8,22.7,67.2,23,68.4,23.5,70.6,24.3,72.5,25.9,73.7,27.9,74.4,29,74.9,30.4,75.1,31.8,75.1,32.1,75.2,32.5,75.3,32.9,75.7,34.8,76.7,36.5,78.1,37.9,78.4,38.1,78.7,38.4,79,38.6,80.1,39.5,81,40.5,81.7,41.7,82.8,43.7,83.3,46.1,82.9,48.5,82.7,49.8,82.2,51.1,81.4,52.3,81.2,52.6,81,53,80.9,53.3,80,55.1,79.7,57,79.9,59,79.9,59.3,80,59.7,80,60.1,80.3,61.5,80.4,62.9,80.1,64.2,79.7,66.5,78.5,68.6,76.7,70.1,75.6,71,74.4,71.7,73.1,72.2,72.7,72.3,72.4,72.4,72,72.6,70.2,73.3,68.7,74.6,67.6,76.3,67.4,76.6,67.2,76.9,67,77.2,66.4,78.5,65.5,79.5,64.4,80.4,63.2,81.4,61.8,82.1,60.3,82.5,59.7,82.6,59.2,82.7,58.6,82.7,57.9,82.8,57.2,82.8,56.5,82.7,55.9,82.6,55.4,82.5,54.8,82.3,54.5,82.2,54.2,82.1,53.9,82,53.5,81.8,53,81.6,52.5,81.5,52,81.4,51.5,81.3,50.9,81.3,49.7,81.1,48.4,81.3,47.1,81.6,46.8,81.7,46.4,81.8,46.1,82,44.8,82.5,43.4,82.8,42,82.8,39.7,82.7,37.4,81.9,35.6,80.4,34.5,79.5,33.6,78.5,33,77.2,32.8,76.9,32.6,76.6,32.4,76.2,31.3,74.6,29.8,73.3,28,72.6,27.6,72.4,27.3,72.3,26.9,72.2,25.6,71.7,24.4,71,23.3,70.1,21.6,68.6,20.3,66.5,19.9,64.2,19.6,62.9,19.7,61.5,20,60.1,20,59.7,20.1,59.3,20.1,59,20.3,57,20,55.1,19.1,53.3,19,53,18.8,52.6,18.6,52.3,17.8,51.1,17.3,49.8,17.1,48.5,16.7,46.2,17.2,43.8,18.3,41.7,19,40.5,19.9,39.5,21,38.6,21.3,38.3,21.6,38.1,21.9,37.8"],["43,20.5,47,16.9,53,16.9,57,20.5,57.1,20.5,57.2,20.6,57.2,20.7,59.2,22.4,61.8,23.2,64.4,23.1,69.7,22.9,74.3,26.8,75.1,32.1,75.4,34.8,76.8,37.3,79,38.9,79.1,39,79.2,39.1,79.3,39.2,83.3,42.5,84.2,48.3,81.4,52.7,81.3,52.8,81.3,52.9,81.2,53,79.9,55.2,79.5,57.9,80,60.4,81.2,65.6,78.2,70.9,73.1,72.5,70.5,73.3,68.3,75.1,67.1,77.5,67.1,77.5,67.1,77.5,67,77.5,65.2,81.1,61.5,83.1,57.7,83.1,56.5,83.1,55.2,82.8,53.9,82.3,51.4,81.3,48.6,81.3,46.1,82.3,44.8,82.8,43.5,83.1,42.3,83.1,38.5,83.1,34.8,81.1,33,77.5,32.9,77.5,32.9,77.5,32.9,77.5,31.7,75.1,29.5,73.3,26.9,72.5,21.8,70.9,18.8,65.6,20,60.4,20.5,57.9,20.1,55.2,18.8,53,18.7,52.9,18.7,52.8,18.6,52.7,15.8,48.3,16.7,42.5,20.7,39.2,20.8,39.1,20.9,39,21,38.9,23.2,37.3,24.6,34.8,24.9,32.1,25.7,26.8,30.3,22.9,35.6,23.1,38.2,23.2,40.8,22.4,42.8,20.7,42.8,20.6,42.9,20.5,43,20.5","43.6,20.9,47.5,18.4,52.5,18.4,56.4,20.9,56.4,21,56.5,21,56.6,21.1,58.5,22.4,60.4,23.7,62.2,25.1,65.5,27.4,68.8,29.7,72.1,32,74.2,33.5,76.3,35,78.4,36.4,78.5,36.5,78.6,36.6,78.7,36.7,82.5,39.4,84.2,44.2,82.8,48.7,82.8,48.8,82.8,48.9,82.7,49,82,51.2,81.3,53.3,80.6,55.5,79.3,59.3,78,63.1,76.8,66.9,76,69.2,75.2,71.6,74.4,74,74.4,74,74.4,74,74.4,74,72.9,78.6,68.6,81.6,63.7,81.6,61.5,81.6,59.2,81.6,56.9,81.6,52.3,81.6,47.7,81.6,43.1,81.6,40.8,81.6,38.5,81.6,36.3,81.6,31.4,81.6,27.1,78.6,25.6,74,25.6,74,25.6,74,25.6,74,24.8,71.6,24,69.2,23.2,66.9,22,63.1,20.7,59.3,19.4,55.5,18.7,53.3,18,51.2,17.3,49,17.2,48.9,17.2,48.8,17.2,48.7,15.8,44.2,17.5,39.4,21.3,36.7,21.4,36.6,21.5,36.5,21.6,36.4,23.7,35,25.8,33.5,27.9,32,31.2,29.7,34.5,27.4,37.8,25.1,39.6,23.7,41.5,22.4,43.4,21.1,43.5,21,43.6,21,43.6,20.9"],["43.8,21.1,47.7,18.3,53,18.3,57,21.1,57.6,21.5,58.1,21.9,58.7,22.3,59.3,22.7,59.8,23.1,60.4,23.5,66.6,27.9,72.8,32.3,79.1,36.7,80.4,37.6,81.4,38.8,82.2,40.1,82.6,40.8,82.9,41.5,83.2,42.3,83.9,44.4,83.9,46.8,83.1,49.1,81.9,52.8,80.6,56.5,79.4,60.2,78.2,63.8,77,67.3,75.8,70.9,75.5,71.9,75.2,72.9,74.8,74,73.3,78.6,69,81.7,64.1,81.7,61.4,81.7,58.7,81.7,55.9,81.7,54.8,81.7,53.7,81.7,52.5,81.7,47.2,81.7,41.9,81.7,36.6,81.7,31.8,81.7,27.5,78.6,26,74,24.3,69.1,22.7,64.1,21,59.2,20.7,58.2,20.3,57.1,20,56.1,19.2,53.8,18.4,51.4,17.6,49.1,16.1,44.5,17.8,39.5,21.7,36.7,23.6,35.4,25.5,34,27.3,32.7,31.3,30,35.2,27.2,39.1,24.4,40.6,23.3,42.2,22.2,43.8,21.1","37.7,21.3,42,18.3,46.9,16.4,52.1,15.9,53,15.8,54,15.7,54.9,15.7,55.9,15.8,56.9,15.9,58,16,69.7,17.3,79.4,25.4,82.8,36.4,83.4,38.2,83.8,40.1,84,42,84.1,43.1,84.2,44.1,84.3,45.1,84.2,48,83.8,50.9,83,53.6,81.5,58.3,79,62.7,75.4,66.2,72.4,69.3,69.3,72.4,66.2,75.4,65.4,76.3,64.5,77.1,63.6,77.8,60.1,80.5,56.1,82.5,51.8,83.5,49.6,84,47.3,84.3,45.1,84.3,44.1,84.2,43.1,84.1,42,84,37.2,83.5,32.7,81.8,28.9,79.2,25.7,77.1,22.9,74.3,20.8,71.1,18.2,67.3,16.5,62.8,16,58,15.9,56.9,15.8,55.9,15.7,54.9,15.7,52.8,16,50.6,16.5,48.5,17.3,44.8,18.8,41.3,21,38.2,22,36.6,23.2,35.1,24.6,33.8,27.6,30.7,30.7,27.6,33.8,24.6,35,23.3,36.3,22.2,37.7,21.3"],["58,16,58,16.1,58.1,16.1,58.1,16.1,62.7,16.6,67,18.1,70.7,20.5,73.4,22.2,75.7,24.3,77.7,26.8,79.1,28.5,80.3,30.4,81.3,32.5,81.7,33.5,82.2,34.5,82.5,35.6,83.2,37.6,83.7,39.8,84,42,84,42.1,84,42.1,84,42.1,84.1,43.1,84.2,44.1,84.3,45.1,84.3,45.6,84.2,46.2,84.2,46.7,84.1,47.9,84,49.1,83.8,50.3,83.7,50.9,83.5,51.5,83.4,52,83.1,53.2,82.8,54.3,82.4,55.4,81.6,57.4,80.6,59.4,79.4,61.3,78.3,63.1,76.9,64.7,75.4,66.2,74.5,67.2,73.5,68.1,72.5,69.1,71.4,70.2,70.2,71.4,69.1,72.5,68.1,73.5,67.2,74.5,66.2,75.4,64.7,76.9,63.1,78.3,61.3,79.4,59.4,80.6,57.4,81.6,55.4,82.4,54.3,82.8,53.2,83.1,52,83.4,51.5,83.5,50.9,83.7,50.3,83.8,49.1,84,47.9,84.1,46.7,84.2,46.2,84.2,45.6,84.3,45.1,84.3,44.1,84.2,43.1,84.1,42.1,84,42.1,84,42.1,84,42,84,39.8,83.7,37.6,83.2,35.6,82.5,34.5,82.2,33.5,81.7,32.5,81.3,30.4,80.3,28.5,79.1,26.8,77.7,25.1,76.4,23.6,74.9,22.3,73.2,20.9,71.5,19.7,69.6,18.7,67.5,18.3,66.5,17.8,65.5,17.5,64.4,16.8,62.4,16.3,60.2,16,58,16,57.9,16,57.9,16,57.9,15.9,56.9,15.8,55.9,15.7,54.9,15.7,53.8,15.8,52.7,15.9,51.6,16.2,49.2,16.8,46.9,17.6,44.7,18.4,42.5,19.5,40.4,20.8,38.4,21.9,36.8,23.1,35.2,24.6,33.8,27.6,30.7,30.7,27.6,33.8,24.6,34.1,24.2,34.5,23.9,34.8,23.6,38.1,20.6,42,18.4,46.1,17.1,48.4,16.4,50.7,16,53.1,15.8,53.7,15.8,54.3,15.7,54.9,15.7,55.9,15.8,56.9,15.9,58,16","62.7,23.9,62.7,23.9,62.8,23.9,62.8,23.9,65.5,24.1,68.1,24.3,70.8,24.5,73.4,24.7,75.5,26.8,75.7,29.4,75.9,32.1,76.1,34.7,76.3,37.4,76.4,38.5,76.8,39.6,77.6,40.4,79.3,42.5,81,44.5,82.8,46.5,82.8,46.5,82.8,46.5,82.8,46.5,83.6,47.5,84.1,48.8,84.1,50,84.1,51.2,83.6,52.5,82.8,53.5,81,55.5,79.3,57.5,77.6,59.6,76.8,60.4,76.4,61.5,76.3,62.6,76.1,65.3,75.9,67.9,75.7,70.6,75.5,73.2,73.4,75.3,70.8,75.5,69.1,75.6,67.5,75.7,65.8,75.9,64.8,75.9,63.8,76,62.8,76.1,61.7,76.2,60.6,76.6,59.8,77.4,59,78,58.2,78.7,57.5,79.3,56.2,80.4,54.9,81.5,53.7,82.6,51.7,84.3,48.7,84.3,46.8,82.6,44.7,80.8,42.7,79.1,40.7,77.4,39.8,76.6,38.7,76.2,37.6,76.1,35,75.9,32.3,75.7,29.6,75.5,28.3,75.4,27.2,74.8,26.3,73.9,25.4,73.1,24.8,71.9,24.7,70.6,24.7,70.6,24.7,70.6,24.7,70.5,24.5,67.9,24.3,65.2,24.1,62.6,24,61.5,23.6,60.4,22.8,59.6,21.1,57.5,19.4,55.5,17.6,53.5,15.9,51.5,15.9,48.5,17.6,46.5,19.4,44.5,21.1,42.5,22.8,40.4,23.6,39.6,24,38.5,24.1,37.4,24.3,34.8,24.5,32.1,24.7,29.5,24.7,29.4,24.7,29.4,24.7,29.4,24.8,28.1,25.4,26.9,26.3,26.1,27.2,25.2,28.3,24.6,29.6,24.5,32.3,24.3,35,24.1,37.6,23.9,38.7,23.8,39.8,23.4,40.7,22.6,41.2,22.2,41.7,21.7,42.2,21.3,43.6,20.1,44.9,19,46.3,17.8,46.4,17.7,46.6,17.6,46.8,17.4,48.7,15.7,51.7,15.7,53.7,17.4,55.7,19.2,57.7,20.9,59.8,22.6,60.2,23,60.7,23.3,61.2,23.5,61.7,23.7,62.2,23.8,62.7,23.9"],["82.6,46.5,82.7,46.7,82.8,46.8,82.9,46.9,83.7,48.1,84,49.6,83.7,51,83.6,51.9,83.2,52.7,82.6,53.5,80.8,55.5,79.1,57.5,77.4,59.6,76.6,60.4,76.2,61.5,76.1,62.6,75.9,65.3,75.7,67.9,75.5,70.6,75.3,73.2,73.2,75.3,70.6,75.5,67.9,75.7,65.3,75.9,62.6,76.1,61.5,76.2,60.4,76.6,59.6,77.4,57.5,79.1,55.5,80.8,53.5,82.6,52.7,83.2,51.9,83.6,51.1,83.7,49.6,84,48.1,83.7,46.9,82.8,46.8,82.8,46.7,82.7,46.5,82.6,44.5,80.8,42.5,79.1,40.4,77.4,39.6,76.6,38.5,76.2,37.4,76.1,37,76.1,36.5,76,36.1,76,35.6,76,35.1,75.9,34.7,75.9,32.9,75.7,31.2,75.6,29.4,75.5,26.8,75.3,24.7,73.2,24.5,70.6,24.4,68.8,24.2,67.1,24.1,65.3,24.1,64.9,24,64.4,24,63.9,24,63.5,23.9,63,23.9,62.6,23.8,61.5,23.4,60.4,22.6,59.6,20.9,57.5,19.2,55.5,17.4,53.5,17.3,53.3,17.2,53.2,17.1,53.1,16.3,51.9,16,50.4,16.3,49,16.4,48.1,16.8,47.3,17.4,46.5,19.2,44.5,20.9,42.5,22.6,40.4,23.4,39.6,23.8,38.5,23.9,37.4,24.1,34.7,24.3,32.1,24.5,29.4,24.7,26.8,26.8,24.7,29.4,24.5,31.2,24.4,32.9,24.2,34.7,24.1,35.1,24.1,35.6,24,36.1,24,36.5,24,37,23.9,37.4,23.9,38.5,23.8,39.6,23.4,40.4,22.6,42.5,20.9,44.5,19.2,46.5,17.4,46.7,17.3,46.8,17.2,46.9,17.1,48.1,16.3,49.6,16,51,16.3,51.9,16.4,52.7,16.8,53.5,17.4,55.5,19.2,57.5,20.9,59.6,22.6,60.4,23.4,61.5,23.8,62.6,23.9,65.3,24.1,67.9,24.3,70.6,24.5,73.2,24.7,75.3,26.8,75.5,29.4,75.6,31.2,75.8,32.9,75.9,34.7,75.9,35.1,76,35.6,76,36.1,76,36.5,76.1,37,76.1,37.4,76.2,38.5,76.6,39.6,77.4,40.4,79.1,42.5,80.8,44.5,82.6,46.5","77.4,55.3,77.4,55.4,77.5,55.5,77.5,55.5,77.9,56.5,78.3,57.4,78.7,58.3,78.9,58.9,79.2,59.5,79.3,60.1,79.9,62,80.1,64,80,65.8,79.9,66.7,79.7,67.6,79.5,68.5,79,70.3,78.2,72,77.1,73.5,76.1,74.8,74.9,76.1,73.5,77,72,78.1,70.3,79,68.5,79.5,67.7,79.7,66.8,79.9,65.8,79.9,64,80.1,62.1,79.9,60.1,79.3,59.5,79.2,58.9,78.9,58.3,78.7,57.4,78.3,56.5,77.9,55.6,77.5,55.5,77.4,55.4,77.4,55.3,77.4,53.9,76.8,52.5,76.5,51,76.4,49.7,76.3,48.3,76.4,47,76.7,46.1,76.9,45.3,77.1,44.5,77.5,43.5,77.9,42.6,78.3,41.7,78.7,38,80.3,34.3,80.3,31,79.3,26.1,77.8,22.2,73.9,20.7,69,19.7,65.7,19.7,62,21.3,58.3,21.7,57.4,22.1,56.5,22.5,55.5,22.9,54.7,23.1,53.9,23.3,53,23.6,51.7,23.7,50.3,23.6,49,23.5,47.5,23.2,46.1,22.6,44.7,22.6,44.6,22.5,44.5,22.5,44.4,22.1,43.5,21.7,42.6,21.3,41.7,21.1,41.1,20.8,40.5,20.7,39.9,20.1,37.9,19.9,36,20,34.2,20.1,33.3,20.3,32.4,20.5,31.5,21,29.7,21.8,28,22.9,26.5,24.9,23.8,27.7,21.7,31,20.7,34.3,19.7,38,19.7,41.7,21.3,42.6,21.7,43.5,22.1,44.4,22.5,45.3,22.9,46.1,23.1,47,23.3,48.3,23.6,49.6,23.7,51,23.6,52.5,23.5,53.9,23.2,55.3,22.6,55.4,22.6,55.5,22.5,55.5,22.5,56.5,22.1,57.4,21.7,58.3,21.3,58.9,21,59.5,20.8,60.1,20.6,62,20.1,64,19.9,65.8,20,66.7,20.1,67.6,20.3,68.5,20.5,70.3,21,72,21.8,73.5,22.9,76.2,24.9,78.3,27.7,79.3,31,80.3,34.3,80.3,38,78.7,41.6,78.3,42.6,77.9,43.5,77.5,44.4,77.1,45.3,76.9,46.1,76.7,47,76.4,48.3,76.3,49.6,76.4,51,76.5,52.5,76.8,53.9,77.4,55.3"],["78.7,58.3,78.8,58.6,78.9,58.9,79,59.2,83.6,71.5,71.5,83.5,59.2,79,58.9,78.9,58.6,78.8,58.3,78.7,57.4,78.3,56.5,77.9,55.6,77.5,52,75.9,48,76,44.5,77.5,43.5,77.9,42.6,78.3,41.7,78.7,39.5,79.6,37.2,80.1,35.1,80,27,79.8,20.2,73,20,64.9,20,62.8,20.4,60.6,21.3,58.3,21.7,57.4,22.1,56.5,22.5,55.6,24.1,52,24,48,22.5,44.5,22.1,43.5,21.7,42.6,21.3,41.7,21.2,41.4,21.1,41.1,21,40.8,16.4,28.5,28.5,16.5,40.8,21,41.1,21.1,41.4,21.2,41.7,21.3,42.6,21.7,43.5,22.1,44.4,22.5,48,24.1,52,24,55.5,22.5,56.5,22.1,57.4,21.7,58.3,21.3,60.5,20.4,62.8,19.9,64.9,20,73,20.2,79.8,27,80,35.1,80,37.2,79.6,39.4,78.7,41.7,78.3,42.6,77.9,43.5,77.5,44.4,75.9,48,76,52,77.5,55.5,77.9,56.5,78.3,57.4,78.7,58.3","77.7,55.1,77.6,55.3,77.4,55.6,77.3,55.8,72.2,64.5,64.5,72.2,55.8,77.3,55.6,77.4,55.3,77.5,55.1,77.7,54.2,78.2,53.3,78.7,52.4,79.1,47.9,81.3,43.4,82.6,39.2,83.1,38.3,83.2,37.4,83.2,36.6,83.2,34.6,83.3,32.8,83.1,31,82.7,23.8,81.2,18.8,76.2,17.3,69,16.9,67.2,16.7,65.4,16.8,63.4,16.8,62.6,16.8,61.7,16.9,60.8,17.4,56.6,18.7,52.1,20.9,47.6,21.3,46.7,21.8,45.8,22.3,44.9,22.4,44.7,22.6,44.4,22.7,44.2,27.8,35.5,35.5,27.8,44.2,22.7,44.4,22.6,44.7,22.5,44.9,22.3,45.8,21.8,46.7,21.3,47.6,20.9,52.1,18.7,56.6,17.4,60.8,16.9,61.7,16.8,62.6,16.8,63.4,16.8,65.4,16.7,67.2,16.9,69,17.3,76.2,18.8,81.2,23.8,82.7,31,83.1,32.8,83.3,34.6,83.2,36.6,83.2,37.4,83.2,38.3,83.1,39.2,82.6,43.4,81.3,47.9,79.1,52.4,78.7,53.3,78.2,54.2,77.7,55.1"],["69,17.3,69.4,17.4,69.8,17.5,70.1,17.6,72,18.1,73.6,18.8,75.1,19.7,77.2,21,79,22.8,80.3,24.9,81.2,26.4,82,28.1,82.4,29.9,82.5,30.3,82.6,30.6,82.7,31,83.1,32.7,83.3,34.5,83.2,36.4,83.2,38.1,83,39.8,82.7,41.6,82.4,43.5,81.9,45.4,81.2,47.3,80.8,48.3,80.4,49.4,80,50.5,79.5,51.7,78.9,52.8,78.3,54,77.9,54.6,77.6,55.2,77.3,55.8,77.1,56.1,76.9,56.4,76.8,56.6,76.1,57.8,75.4,58.9,74.6,60,74.1,60.7,73.5,61.4,73,62.2,72.3,63,71.6,63.9,70.9,64.7,70.3,65.4,69.8,66,69.2,66.6,67.9,67.9,66.6,69.2,65.3,70.4,64,71.6,62.6,72.7,61.1,73.8,59.4,75,57.7,76.2,55.8,77.3,55.6,77.4,55.4,77.5,55.2,77.6,53.3,78.7,51.4,79.6,49.5,80.4,46.8,81.5,44.2,82.2,41.6,82.7,39.8,83,38.1,83.2,36.4,83.2,34.5,83.3,32.7,83.1,31,82.7,30.6,82.6,30.2,82.5,29.9,82.4,28,81.9,26.4,81.2,24.9,80.3,22.8,79,21,77.2,19.7,75.1,18.8,73.6,18,71.9,17.6,70.1,17.5,69.7,17.4,69.4,17.3,69,16.9,67.3,16.7,65.5,16.8,63.6,16.8,61.9,17,60.2,17.3,58.4,17.6,56.5,18.1,54.6,18.8,52.7,19.2,51.7,19.6,50.6,20,49.5,20.5,48.3,21.1,47.2,21.7,46,22.1,45.4,22.4,44.8,22.7,44.2,22.9,43.9,23.1,43.6,23.2,43.4,23.9,42.2,24.6,41.1,25.4,40,25.9,39.3,26.5,38.6,27,37.8,27.7,37,28.4,36.1,29.1,35.3,29.7,34.6,30.2,34,30.8,33.4,32.1,32.1,33.4,30.8,34.7,29.6,36,28.4,37.4,27.3,38.9,26.2,40.6,25,42.3,23.8,44.2,22.7,44.4,22.6,44.6,22.5,44.8,22.4,46.7,21.3,48.6,20.4,50.5,19.6,53.2,18.5,55.8,17.8,58.4,17.3,60.2,17,61.9,16.8,63.6,16.8,65.5,16.7,67.3,16.9,69,17.3","59.7,24.9,60,24.9,60.3,24.8,60.6,24.7,62.5,23.9,64.4,23.1,66.3,22.3,68.8,21.3,71.4,23.2,71.2,25.9,71.1,27.9,70.9,30,70.8,32,70.8,32.4,70.8,32.7,70.9,33,71.1,34.3,72.1,35.4,73.5,35.8,75.5,36.2,77.5,36.7,79.5,37.2,82.1,37.8,83.1,40.9,81.4,43,80,44.5,78.7,46.1,77.4,47.7,76.3,49,76.3,51,77.4,52.3,78.2,53.3,79.1,54.3,80,55.3,80.4,55.9,80.9,56.4,81.4,57,83.1,59,82.1,62.1,79.5,62.7,77.5,63.2,75.5,63.7,73.5,64.2,71.8,64.6,70.7,66.2,70.8,67.9,71,70,71.1,72.1,71.3,74.1,71.5,76.7,68.8,78.7,66.4,77.7,64.5,76.9,62.6,76.1,60.6,75.3,59.2,74.7,57.6,75.2,56.6,76.3,56.5,76.4,56.4,76.6,56.3,76.8,55.2,78.5,54.1,80.3,53,82,51.7,84.3,48.4,84.3,47,82,45.9,80.3,44.8,78.5,43.7,76.7,43,75.6,41.7,74.9,40.3,75.1,40,75.1,39.7,75.2,39.4,75.3,37.5,76.1,35.6,76.9,33.7,77.7,31.2,78.7,28.6,76.8,28.8,74.1,28.9,72.1,29.1,70,29.2,68,29.2,67.6,29.2,67.3,29.1,67,28.9,65.7,27.9,64.6,26.5,64.2,24.5,63.8,22.5,63.3,20.5,62.8,17.9,62.2,16.9,59.1,18.6,57,20,55.5,21.3,53.9,22.6,52.3,23.7,51,23.7,49,22.6,47.7,21.8,46.7,20.9,45.7,20,44.7,19.6,44.1,19.1,43.6,18.6,43,16.9,41,17.9,37.9,20.5,37.3,22.5,36.8,24.5,36.3,26.5,35.8,28.2,35.4,29.3,33.8,29.2,32.1,29,30,28.9,27.9,28.7,25.9,28.5,23.3,31.2,21.3,33.6,22.3,35.5,23.1,37.4,23.9,39.4,24.7,40.8,25.3,42.4,24.8,43.4,23.7,43.5,23.6,43.6,23.4,43.7,23.2,44.8,21.5,45.9,19.7,47,18,48.3,15.7,51.6,15.7,53,18,54.1,19.7,55.2,21.5,56.3,23.3,57,24.4,58.3,25.1,59.7,24.9"]];

/* =========================
   加载页形变指示器（Material 3 Expressive 风格）
   -------------------------
   七种形状（SoftBurst → Cookie9Sided → Pentagon → Pill → Sunny →
   Cookie4Sided → Oval）循环形变，同时叠加旋转。
   形状数据派生自 AndroidX graphics-shapes / kyralabs/m3exp-web
   （Apache-2.0），按 38 / 48 激活比例预生成。
========================= */
const LoaderMorph = (() => {
  const MORPH_INTERVAL = 650;
  const MORPH_SETTLE = 480;
  const GLOBAL_ROTATION = 4666;
  const MORPHS = LOADER_MORPH_DATA.map(pair => pair.map(str => str.split(',').map(Number)));

  const fmt = value => Math.round(value * 100) / 100;

  function easeOutBack(t) {
    const c1 = 1.35;
    const c3 = c1 + 1;
    const u = t - 1;
    return 1 + c3 * u * u * u + c1 * u * u;
  }

  function buildPath(morphIndex, progress) {
    const [from, to] = MORPHS[morphIndex];
    const mix = i => fmt(from[i] + (to[i] - from[i]) * progress);
    let d = `M${mix(0)} ${mix(1)}`;
    for (let i = 2; i < from.length; i += 6) {
      d += `C${mix(i)} ${mix(i + 1)} ${mix(i + 2)} ${mix(i + 3)} ${mix(i + 4)} ${mix(i + 5)}`;
    }
    return `${d}Z`;
  }

  function init() {
    const preloader = document.getElementById('preloader');
    const ring = preloader && preloader.querySelector('.loader-ring');
    if (!ring) return;

    let svg = ring.querySelector('.loader-shape');
    if (!svg) {
      ring.innerHTML = '<svg class="loader-shape" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path></path></svg>';
      svg = ring.querySelector('.loader-shape');
    }
    let path = svg.querySelector('path');
    if (!path) {
      path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      svg.appendChild(path);
    }
    ring.classList.add('is-morphing');

    const drawFrame = (morphIndex, progress, rotation) => {
      path.setAttribute('d', buildPath(morphIndex, progress));
      svg.style.transform = `rotate(${rotation}deg)`;
    };

    const still = document.documentElement.classList.contains('animations-off') ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (still) {
      drawFrame(0, 0, 90);
      return;
    }

    let startTime = 0;
    const tick = now => {
      if (!preloader.isConnected || preloader.classList.contains('hidden')) return;
      if (!startTime) startTime = now;
      const elapsed = now - startTime;
      const cycle = Math.floor(elapsed / MORPH_INTERVAL);
      const local = elapsed - cycle * MORPH_INTERVAL;
      const morphIndex = cycle % MORPHS.length;
      const progress = easeOutBack(Math.min(local / MORPH_SETTLE, 1));
      const rotation = 90 * (cycle + 1) + 90 * progress +
        360 * ((elapsed % GLOBAL_ROTATION) / GLOBAL_ROTATION);
      drawFrame(morphIndex, progress, rotation);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  return { init };
})();




/* =========================
   主题切换 ripple（View Transitions API）
   从 originEl 中心圆形扩散揭示新主题界面。
   浏览器自动处理新旧快照叠层，无需 DOM 克隆。
========================= */
const THEME_RIPPLE_DURATION = 700;  // 与 CSS animation-duration 一致
let themeRippleToken = 0;

function themeSwitchRipple(originEl, applyFn) {
  const token = ++themeRippleToken;

  // 减少动态 / 低性能模式 / 不支持 API：直接切换
  const reduceMotion =
    document.documentElement.classList.contains('animations-off') ||
    (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  if (reduceMotion || !document.startViewTransition) {
    applyFn();
    return;
  }

  // 起点：originEl 中心；元素不可见时退化为视口中心
  let cx = window.innerWidth / 2;
  let cy = window.innerHeight / 2;
  if (originEl && originEl.isConnected) {
    const rect = originEl.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      cx = rect.left + rect.width / 2;
      cy = rect.top + rect.height / 2;
    }
  }

  // 扩散终点：覆盖到视口最远角 115%
  const maxR = Math.hypot(
    Math.max(cx, window.innerWidth - cx),
    Math.max(cy, window.innerHeight - cy)
  ) * 1.15;

  // 写入 CSS 变量供 ::view-transition-new(root) 的 keyframes 使用
  const html = document.documentElement;
  html.style.setProperty('--rx', cx + 'px');
  html.style.setProperty('--ry', cy + 'px');
  html.style.setProperty('--r', maxR + 'px');

  /* 静场：切换期间会把几十处 background/color 过渡和一直在跑的 CSS 动画
     一起冻住，头图轮播的定时器也停下，别和快照上的圆揭示抢帧。
     用属性而不是 class：mascot.js 用 MutationObserver 监听 <html> 的 class，
     挂/摘 class 会平白触发一次它重算样式。 */
  html.setAttribute('data-theme-switching', '1');
  pauseHeroRotation();

  const settle = () => {
    // 已开了新的一轮切换：由它自己的收尾来解冻，这里不能动全局状态
    if (token !== themeRippleToken) {
      window.clearTimeout(safetyTimer);
      return;
    }
    window.clearTimeout(safetyTimer);
    html.removeAttribute('data-theme-switching');
    resumeHeroRotation();
    html.style.removeProperty('--rx');
    html.style.removeProperty('--ry');
    html.style.removeProperty('--r');
  };

  // 兜底：finished 正常会在动画结束（1.1s + 快照延时）时落，这里只防它不落；
  // 取得比动画本身长一些，避免慢机器上提前解冻
  const safetyTimer = window.setTimeout(settle, 3200);

  // 开始 View Transition：浏览器截取旧快照 → 执行 applyFn → 截取新快照 → 播放动画
  const transition = document.startViewTransition(() => {
    if (token !== themeRippleToken) return;
    applyFn();
  });

  // 动画结束后解冻并清理变量
  transition.finished.then(settle).catch(settle);
  // 被新一次切换打断时这两个 promise 会 reject，挂个空 catch 免得控制台报错
  transition.ready.catch(() => {});
  transition.updateCallbackDone.catch(() => {});
}




/* =========================
   全局变量与初始化
========================= */
const ThemeManager = {
  STORAGE_KEY: 'site-theme',
  getTheme() {
    return document.documentElement.getAttribute('data-theme') || 'auto';
  },

  // 解析目标主题在当前颜色主题下的背景色
  resolveBg(theme) {
    const isDark = theme === 'dark' || (theme === 'auto' && prefersDarkMQ.matches);
    if (typeof ColorThemeManager !== 'undefined') {
      const vars = ColorThemeManager.themes[ColorThemeManager.getColor()]?.[isDark ? 'dark' : 'light'];
      if (vars && vars['--color-bg']) return vars['--color-bg'];
    }
    return isDark ? '#1F1A1C' : '#FFFBFF';
  },

  // 应用主题（无动画）
  applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(this.STORAGE_KEY, theme);
    this.updateMetaThemeColor();
    if (document.querySelector('.giscus')) {
      updateGiscusContext();
    }
    if (typeof ColorThemeManager !== 'undefined') {
      ColorThemeManager.applyColor(ColorThemeManager.getColor());
    }
  },

  /** 切换主题（带动画）：ripple 从 originEl 扩散；主题未变化时不播动画 */
  setTheme(theme, originEl) {
    // 值没变（点「完成」时主题未改动）或无起点元素：直接应用，不播 ripple
    if (!originEl || theme === this.getTheme()) {
      this.applyTheme(theme);
      return;
    }

    // 解析当前的实际明暗模式
    const currentTheme = this.getTheme();
    const wasDark = currentTheme === 'dark' ||
      (currentTheme === 'auto' && prefersDarkMQ.matches);
    const willBeDark = theme === 'dark' ||
      (theme === 'auto' && prefersDarkMQ.matches);

    // 视觉效果没变（如：深色系统下 auto → dark）直接应用
    if (wasDark === willBeDark) {
      this.applyTheme(theme);
      return;
    }

    themeSwitchRipple(originEl, () => this.applyTheme(theme));
  },

  updateMetaThemeColor() {
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    const isDark = prefersDarkMQ.matches;
    const theme = this.getTheme();
    const dark = theme === 'dark' || (theme === 'auto' && isDark);
    let color = dark ? '#201418' : '#FFFBFF';
    if (typeof ColorThemeManager !== 'undefined') {
      const vars = ColorThemeManager.themes[ColorThemeManager.getColor()]?.[dark ? 'dark' : 'light'];
      if (vars && vars['--color-bg']) color = vars['--color-bg'];
    }
    meta.content = color;
  },

  init() {
    const saved = localStorage.getItem(this.STORAGE_KEY) || 'auto';
    this.applyTheme(saved);  // 初始化不带动画
    prefersDarkMQ.addEventListener('change', () => {
      if (this.getTheme() === 'auto') {
        this.updateMetaThemeColor();
      }
    });
  }
};

// 颜色主题切换（从 .theme-color-btn 扩散）
function switchColorThemeAnimated(colorName, originBtn) {
  themeSwitchRipple(originBtn, () => {
    // 1. 清理残留的头图淡入层
    const heroImg = document.querySelector('.home-header');
    if (heroImg) settleHeroLayers(heroImg);

    // 2. 应用颜色主题（头图瞬间切换，此时已被覆盖层遮住）
    if (typeof ColorThemeManager !== 'undefined') {
      ColorThemeManager.applyColor(colorName);
    }

    // 3. 刷新 Giscus
    if (document.querySelector('.giscus')) {
      updateGiscusContext();
    }
  });
}

//深浅色切换（从 themeSelect 扩散）
function switchThemeMode(theme, themeSelectEl) {
  ThemeManager.setTheme(theme, themeSelectEl);
}




/* =========================
   头图：同主题随机轮播
========================= */
const HERO_ROTATE_INTERVAL = 8000;  //每 8 秒随机换一张
const HERO_FADE_DURATION = 700;
const heroIndexByColor = Object.create(null);
const heroPreloaded = new Set();
let heroRotation = null;

/**
 * 解析头图源列表：
 * 桌面端（≥769px）优先读 data-desktop-<color>-src（新裁切图），
 * 移动端仍读原来的 data-<color>-src，保持旧图不变。
 */
function getHeroSources(heroImg, color) {
  if (!heroImg) return [];
  const desktopRaw = mobileMQ.matches ? '' : heroImg.getAttribute(`data-desktop-${color}-src`);
  const raw = desktopRaw || heroImg.getAttribute(`data-${color}-src`) || '';
  return raw.split(',').map(src => src.trim()).filter(Boolean);
}

/** 空闲时预加载整套同主题图片，避免第一次轮播时才下载 */
function preloadHeroSources(sources) {
  const queue = sources.filter(src => !heroPreloaded.has(src));
  if (!queue.length) return;
  queue.forEach(src => heroPreloaded.add(src));

  const run = () => {
    queue.forEach(src => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      if (typeof img.decode === 'function') img.decode().catch(() => {});
    });
  };

  const idle = () => {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(run, { timeout: 2500 });
    } else {
      window.setTimeout(run, 1200);
    }
  };

  if (document.readyState === 'complete') {
    idle();
  } else {
    window.addEventListener('load', idle, { once: true });
  }
}

function stopHeroRotation() {
  if (heroRotation) window.clearTimeout(heroRotation.timer);
  heroRotation = null;
}

function scheduleHeroRotation() {
  if (!heroRotation) return;
  window.clearTimeout(heroRotation.timer);
  heroRotation.timer = window.setTimeout(rotateHeroImage, HERO_ROTATE_INTERVAL);
}

/* 主题切换期间暂停轮播计时：圆形揭示播放时不要插进来一次换图与淡入，
   那会在圆的边缘额外抹一帧。切换结束后重新从 8 秒开始计时。 */
function pauseHeroRotation() {
  if (heroRotation) window.clearTimeout(heroRotation.timer);
}

function resumeHeroRotation() {
  scheduleHeroRotation();
}

function rotateHeroImage() {
  const state = heroRotation;
  if (!state) return;

  // 标签页在后台时不换图，回来后再重新计时
  if (document.hidden || !state.heroImg.isConnected) {
    scheduleHeroRotation();
    return;
  }

  const total = state.sources.length;
  if (total > 1) {
    // 在「除当前这张以外」的图片里均匀随机
    let next = Math.floor(Math.random() * (total - 1));
    if (next >= state.index) next += 1;
    state.index = next;
    heroIndexByColor[state.color] = next;
    crossfadeHeroImage(state.heroImg, state.sources[next]);
  }

  scheduleHeroRotation();
}

function startHeroRotation(heroImg, color, sources, index) {
  stopHeroRotation();
  if (!heroImg || !sources || sources.length < 2) return;
  heroRotation = {
    heroImg,
    color,
    sources,
    index: Math.min(Math.max(index | 0, 0), sources.length - 1),
    timer: 0,
  };
  preloadHeroSources(sources);
  scheduleHeroRotation();
}

document.addEventListener('visibilitychange', () => {
  if (!heroRotation) return;
  if (document.hidden) {
    window.clearTimeout(heroRotation.timer);
  } else {
    scheduleHeroRotation();
  }
});

/** 收掉未完成的过渡层，并把主图落到过渡层当前的目标图 */
function settleHeroLayers(heroImg) {
  const container = heroImg.closest('.header-container');
  if (!container) return null;
  container.querySelectorAll('.header-fade').forEach(layer => {
    const src = layer.getAttribute('data-src');
    if (src) heroImg.src = src;
    layer.remove();
  });
  return container;
}

/** 自动轮播用：新图淡入盖住旧图，过渡结束后写回主图 */
function crossfadeHeroImage(heroImg, targetSrc) {
  const container = settleHeroLayers(heroImg);
  const still =
    document.documentElement.classList.contains('animations-off') ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (still || !container) {
    heroImg.src = targetSrc;
    return;
  }

  const layer = document.createElement('img');
  layer.className = 'header-fade';
  layer.alt = '';
  layer.setAttribute('aria-hidden', 'true');
  layer.setAttribute('data-src', targetSrc);
  layer.decoding = 'async';
  layer.src = targetSrc;
  container.appendChild(layer);

  let finished = false;
  let fallbackTimer = 0;

  const finish = () => {
    if (finished) return;
    finished = true;
    layer.removeEventListener('transitionend', onEnd);
    window.clearTimeout(fallbackTimer);
    heroImg.src = targetSrc;
    layer.remove();
  };

  const onEnd = (event) => {
    if (event.propertyName === 'opacity') finish();
  };

  const startFade = () => {
    if (finished) return;
    void layer.offsetWidth; // 先让浏览器吃到 opacity:0 起始态
    window.requestAnimationFrame(() => {
      if (!finished) layer.style.opacity = '1';
    });
  };

  layer.addEventListener('transitionend', onEnd);
  fallbackTimer = window.setTimeout(finish, HERO_FADE_DURATION + 2000);

  if (layer.complete) {
    startFade();
  } else {
    layer.addEventListener('load', startFade, { once: true });
    layer.addEventListener('error', finish, { once: true });
  }
}




/* =========================
   主题颜色管理器
========================= */
const ColorThemeManager = {
  STORAGE_KEY: 'site-color-theme',

  themes: {
    pink: {
      light: {
        '--color-bg': '#FFFBFF',
        '--accent': '#ff95bc',
        '--accent-text': '#b3245c',
        '--on-accent': '#4a0026',
        '--accent-soft': 'rgba(255,216,231,0.7)',
        '--color-svg': '#352f31',
        '--sidebar-bg': 'rgba(240,240,240)',
        '--sidebar-a': 'rgba(106,106,106,0.14)',
        '--sidebar-bg-mobile': 'rgba(247,236,244,0.8)',
        '--card-bg': '#FAF2F8',
        '--surface-container-high': '#F2E6EF',
        '--surface-container-highest': '#EADCE7',
        '--profile-list-bg': 'rgba(255,216,231,0.3)',
        '--time-badge-bg': 'rgba(255,216,231,0.8)',
        '--li-a-bg': 'rgba(255,216,231,0.8)',
        '--li-a-hover-bg': 'rgba(253,176,210,0.626)',
        '--slogan-color': '#e91e63',
        '--slogan-text-shadow': '0 2px 8px rgba(233,30,99,0.25)',
        '--thoughts-color': '#b06a8c',
        '--thoughts-bg': 'rgba(255,235,245,0.5)',
        '--thoughts-border': '#f8bbd0',
        '--nav-time-bg': 'rgba(255,216,231,0.8)',
        lyPop: {
          '--lyric-bg': 'rgba(253, 217, 231, 0.7)',
          '--lyric-shadow': '0 -2px 10px rgba(0, 0, 0, 0.1)',
          '--pop-bg': 'rgba(253, 217, 231, 0.9)',
          '--pop-color': '#504348'
        },
        player: {
          '--playerColor-1': '#fffbff',
          '--playerColor-2': '#1f1a1c',
          '--playerColor-3': '#fdd9e7',
          '--playerColor-4': '#504348',
          '--playerColor-5': '#1C1B1F',
          '--playerColor-6': '#ae1d79',
          '--playerColor-7': '#fdd9e7',
          '--playerColor-8': '#3d0027',
          '--playerColor-9': '#f1dee4',
          '--playerColor-10': '#7f553a',
          '--playerColor-11': '#C27E94',
          '--playerColor-12': '#301401',
          '--playerColor-rgba-1': 'rgba(176,0,92,0.08)',
          '--playerColor-rgba-2': 'rgba(255,255,255,0.8)',
          '--playerShadow-1': '0px 4px 8px 3px rgba(176,0,92,0.05),0px 1px 3px 0px rgba(0,0,0,0.08)',
          '--playerShadow-2': '-4px 4px 8px 0px rgba(176,0,92,0.08),inset -4px 4px 10px 0px rgba(0,0,0,0.03)',
          '--playerTextShadow-1': '0 0 1px rgba(176,0,92,0.15)',
          '--playerTextShadow-2': '0 0 1px rgba(255,255,255,0.5)'
        }
      },
      dark: {
        '--color-bg': '#1F1A1C',
        '--accent': '#ffb3cf',
        '--accent-text': '#ffb3cf',
        '--on-accent': '#3a0018',
        '--accent-soft': 'rgba(255,179,207,0.25)',
        '--color-svg': '#fed9e6',
        '--sidebar-bg': 'rgba(30,30,30)',
        '--sidebar-a': 'rgba(106,106,106,0.18)',
        '--sidebar-bg-mobile': 'rgba(49,38,42,0.8)',
        '--card-bg': '#2A2125',
        '--surface-container-high': '#33272F',
        '--surface-container-highest': '#3D3038',
        '--profile-list-bg': 'rgba(90,63,72,0.5)',
        '--time-badge-bg': 'rgba(255,179,207,0.2)',
        '--li-a-bg': 'rgba(255,179,207,0.25)',
        '--li-a-hover-bg': 'rgba(255,179,207,0.35)',
        '--slogan-color': '#f48fb1',
        '--slogan-text-shadow': '0 2px 12px rgba(244,143,177,0.35)',
        '--thoughts-color': '#f8bbd0',
        '--thoughts-bg': 'rgba(255,210,225,0.08)',
        '--thoughts-border': '#f06292',
        '--nav-time-bg': 'rgba(255,179,207,0.2)',
        lyPop: {
          '--lyric-bg': 'rgba(65, 42, 52, 0.9)',
          '--lyric-shadow': '0 -2px 10px rgba(0, 0, 0, 0.4)',
          '--pop-bg': 'rgba(89, 64, 75, 0.9)',
          '--pop-color': '#d4c2c8'
        },
        player: {
          '--playerColor-1': '#1f1a1c',
          '--playerColor-2': '#ebe0e2',
          '--playerColor-3': '#59404b',
          '--playerColor-4': '#d4c2c8',
          '--playerColor-5': '#FFB3C6',
          '--playerColor-6': '#ffafd5',
          '--playerColor-7': '#5C3A47',
          '--playerColor-8': '#ffd8e8',
          '--playerColor-9': '#504348',
          '--playerColor-10': '#D27B94',
          '--playerColor-11': '#F5C2D2',
          '--playerColor-12': '#FFDFED',
          '--playerColor-rgba-1': 'rgba(255,223,237,0.12)',
          '--playerColor-rgba-2': 'rgba(65,42,52,0.7)',
          '--playerShadow-1': '0px 4px 8px 3px rgba(0,0,0,0.3),0px 1px 3px 0px rgba(0,0,0,0.4)',
          '--playerShadow-2': '-4px 4px 8px 0px rgba(0,0,0,0.4),inset -4px 4px 10px 0px rgba(255,223,237,0.05)',
          '--playerTextShadow-1': '0 0 1px rgba(255,179,198,0.4)',
          '--playerTextShadow-2': '0 0 1px rgba(0,0,0,0.5)'
        }
      }
    },

    blue: {
      light: {
        '--color-bg': '#FBFCFE',
        '--accent': '#006689',
        '--accent-text': '#006689',
        '--on-accent': '#ffffff',
        '--accent-soft': '#C3E8FF',
        '--color-svg': '#2f4554',
        '--sidebar-bg': '#EFF5F8',
        '--sidebar-a': 'rgba(106,106,106,0.14)',
        '--sidebar-bg-mobile': 'rgba(231,240,245,0.8)',
        '--card-bg': '#EFF5F8',
        '--surface-container-high': '#E7EFF6',
        '--surface-container-highest': '#DCE8F2',
        '--profile-list-bg': '#D1E5F4',
        '--time-badge-bg': 'rgba(195,232,255,0.6)',
        '--li-a-bg': 'rgba(195,232,255,0.8)',
        '--li-a-hover-bg': 'rgba(127,180,224,1)',
        '--slogan-color': '#006689',
        '--slogan-text-shadow': '0 2px 8px rgba(59,122,191,0.2)',
        '--thoughts-color': '#006689',
        '--thoughts-bg': 'rgba(209,229,244,0.3)',
        '--thoughts-border': '#C3E8FF',
        '--nav-time-bg': 'rgba(195,232,255,0.6)',
        lyPop: {
          '--lyric-bg': 'rgba(195, 232, 255, 0.7)',
          '--lyric-shadow': '0 -2px 10px rgba(91, 155, 213, 0.15)',
          '--pop-bg': 'rgba(195, 232, 255, 0.9)',
          '--pop-color': '#1a2a38'
        },
        player: {
          '--playerColor-1': '#f4f9fd',
          '--playerColor-2': '#1a2a38',
          '--playerColor-3': '#d9eaf8',
          '--playerColor-4': '#3e5a70',
          '--playerColor-5': '#1C1B1F',
          '--playerColor-6': '#5b9bd5',
          '--playerColor-7': '#d9eaf8',
          '--playerColor-8': '#0f2a3f',
          '--playerColor-9': '#e4f0f8',
          '--playerColor-10': '#7f553a',
          '--playerColor-11': '#6c8ebf',
          '--playerColor-12': '#301401',
          '--playerColor-rgba-1': 'rgba(91,155,213,0.08)',
          '--playerColor-rgba-2': 'rgba(255,255,255,0.8)',
          '--playerShadow-1': '0px 4px 8px 3px rgba(91,155,213,0.05),0px 1px 3px 0px rgba(0,0,0,0.08)',
          '--playerShadow-2': '-4px 4px 8px 0px rgba(91,155,213,0.08),inset -4px 4px 10px 0px rgba(0,0,0,0.03)',
          '--playerTextShadow-1': '0 0 1px rgba(91,155,213,0.15)',
          '--playerTextShadow-2': '0 0 1px rgba(255,255,255,0.5)'
        }
      },
      dark: {
        '--color-bg': '#191C1E',
        '--accent': '#91c0f0',
        '--accent-text': '#91c0f0',
        '--on-accent': '#0b2334',
        '--accent-soft': 'rgba(145,192,240,0.25)',
        '--color-svg': '#c8ddf0',
        '--sidebar-bg': 'rgba(20,28,36)',
        '--sidebar-a': 'rgba(100,130,160,0.18)',
        '--sidebar-bg-mobile': 'rgba(25,35,45,0.85)',
        '--card-bg': '#1E2529',
        '--surface-container-high': '#242E36',
        '--surface-container-highest': '#2B3742',
        '--profile-list-bg': 'rgba(30,60,90,0.5)',
        '--time-badge-bg': 'rgba(145,192,240,0.2)',
        '--li-a-bg': 'rgba(145,192,240,0.25)',
        '--li-a-hover-bg': 'rgba(145,192,240,0.35)',
        '--slogan-color': '#91c0f0',
        '--slogan-text-shadow': '0 2px 12px rgba(145,192,240,0.35)',
        '--thoughts-color': '#b8d8f8',
        '--thoughts-bg': 'rgba(30,60,90,0.15)',
        '--thoughts-border': '#4a7ca5',
        '--nav-time-bg': 'rgba(145,192,240,0.2)',
        lyPop: {
          '--lyric-bg': 'rgba(46, 67, 88, 0.9)',
          '--lyric-shadow': '0 -2px 10px rgba(0, 0, 0, 0.4)',
          '--pop-bg': 'rgba(46, 67, 88, 0.9)',
          '--pop-color': '#b8d4f0'
        },
        player: {
          '--playerColor-1': '#17212b',
          '--playerColor-2': '#d4e4f5',
          '--playerColor-3': '#2e4358',
          '--playerColor-4': '#b8d4f0',
          '--playerColor-5': '#91c0f0',
          '--playerColor-6': '#91c0f0',
          '--playerColor-7': '#2e4358',
          '--playerColor-8': '#d4e4f5',
          '--playerColor-9': '#3a4a5a',
          '--playerColor-10': '#a4c2d8',
          '--playerColor-11': '#8ab8e0',
          '--playerColor-12': '#e4f0f8',
          '--playerColor-rgba-1': 'rgba(145,192,240,0.12)',
          '--playerColor-rgba-2': 'rgba(23,33,43,0.7)',
          '--playerShadow-1': '0px 4px 8px 3px rgba(0,0,0,0.3),0px 1px 3px 0px rgba(0,0,0,0.4)',
          '--playerShadow-2': '-4px 4px 8px 0px rgba(0,0,0,0.4),inset -4px 4px 10px 0px rgba(145,192,240,0.05)',
          '--playerTextShadow-1': '0 0 1px rgba(145,192,240,0.4)',
          '--playerTextShadow-2': '0 0 1px rgba(0,0,0,0.5)'
        }
      }
    }
,
    green: {
      light: {
        '--color-bg': '#FBFAED',
        '--accent': '#526126',
        '--accent-text': '#556423',
        '--on-accent': '#FFFFFF',
        '--accent-soft': '#D8EB9A',
        '--color-svg': '#2F3229',
        '--sidebar-bg': '#F5F4E8',
        '--sidebar-a': 'rgba(70,72,60,0.14)',
        '--sidebar-bg-mobile': 'rgba(245,244,232,0.85)',
        '--card-bg': '#F5F4E8',
        '--surface-container-high': '#E9E9DC',
        '--surface-container-highest': '#E4E3D7',
        '--profile-list-bg': 'rgba(216,235,154,0.45)',
        '--time-badge-bg': 'rgba(216,235,154,0.6)',
        '--li-a-bg': 'rgba(216,235,154,0.8)',
        '--li-a-hover-bg': '#BCCE81',
        '--slogan-color': '#556423',
        '--slogan-text-shadow': '0 2px 8px rgba(85,100,35,0.2)',
        '--thoughts-color': '#3A665E',
        '--thoughts-bg': 'rgba(188,236,225,0.3)',
        '--thoughts-border': '#BCECE1',
        '--nav-time-bg': 'rgba(216,235,154,0.6)',
        lyPop: {
          '--lyric-bg': 'rgba(216, 235, 154, 0.7)',
          '--lyric-shadow': '0 -2px 10px rgba(85, 100, 35, 0.15)',
          '--pop-bg': 'rgba(216, 235, 154, 0.9)',
          '--pop-color': '#3E4C0C'
        },
        player: {
          '--playerColor-1': '#fbfaed',
          '--playerColor-2': '#1b1c15',
          '--playerColor-3': '#d8eb9a',
          '--playerColor-4': '#46483c',
          '--playerColor-5': '#1b1c15',
          '--playerColor-6': '#556423',
          '--playerColor-7': '#d8eb9a',
          '--playerColor-8': '#3e4c0c',
          '--playerColor-9': '#e3e4d3',
          '--playerColor-10': '#5b6146',
          '--playerColor-11': '#879850',
          '--playerColor-12': '#3e4c0c',
          '--playerColor-rgba-1': 'rgba(85,100,35,0.08)',
          '--playerColor-rgba-2': 'rgba(255,255,255,0.8)',
          '--playerShadow-1': '0px 4px 8px 3px rgba(85,100,35,0.05),0px 1px 3px 0px rgba(0,0,0,0.08)',
          '--playerShadow-2': '-4px 4px 8px 0px rgba(85,100,35,0.08),inset -4px 4px 10px 0px rgba(0,0,0,0.03)',
          '--playerTextShadow-1': '0 0 1px rgba(85,100,35,0.15)',
          '--playerTextShadow-2': '0 0 1px rgba(255,255,255,0.5)'
        }
      },
      dark: {
        '--color-bg': '#13140D',
        '--accent': '#BCCE81',
        '--accent-text': '#BCCE81',
        '--on-accent': '#293500',
        '--accent-soft': 'rgba(188,206,129,0.25)',
        '--color-svg': '#E4E3D7',
        '--sidebar-bg': '#1C1F16',
        '--sidebar-a': 'rgba(188,206,129,0.18)',
        '--sidebar-bg-mobile': 'rgba(27,28,21,0.85)',
        '--card-bg': '#1B1C15',
        '--surface-container-high': '#292B23',
        '--surface-container-highest': '#34352D',
        '--profile-list-bg': 'rgba(62,76,12,0.5)',
        '--time-badge-bg': 'rgba(188,206,129,0.2)',
        '--li-a-bg': 'rgba(188,206,129,0.25)',
        '--li-a-hover-bg': 'rgba(188,206,129,0.35)',
        '--slogan-color': '#BCCE81',
        '--slogan-text-shadow': '0 2px 12px rgba(188,206,129,0.35)',
        '--thoughts-color': '#A1D0C5',
        '--thoughts-bg': 'rgba(33,78,70,0.15)',
        '--thoughts-border': '#214E46',
        '--nav-time-bg': 'rgba(188,206,129,0.2)',
        lyPop: {
          '--lyric-bg': 'rgba(62, 76, 12, 0.9)',
          '--lyric-shadow': '0 -2px 10px rgba(0, 0, 0, 0.4)',
          '--pop-bg': 'rgba(62, 76, 12, 0.9)',
          '--pop-color': '#D8EB9A'
        },
        player: {
          '--playerColor-1': '#13140d',
          '--playerColor-2': '#e4e3d7',
          '--playerColor-3': '#292b23',
          '--playerColor-4': '#c7c8b8',
          '--playerColor-5': '#bcce81',
          '--playerColor-6': '#bcce81',
          '--playerColor-7': '#292b23',
          '--playerColor-8': '#d8eb9a',
          '--playerColor-9': '#46483c',
          '--playerColor-10': '#c4caa9',
          '--playerColor-11': '#bcce81',
          '--playerColor-12': '#d8eb9a',
          '--playerColor-rgba-1': 'rgba(188,206,129,0.12)',
          '--playerColor-rgba-2': 'rgba(19,20,13,0.7)',
          '--playerShadow-1': '0px 4px 8px 3px rgba(0,0,0,0.3),0px 1px 3px 0px rgba(0,0,0,0.4)',
          '--playerShadow-2': '-4px 4px 8px 0px rgba(0,0,0,0.4),inset -4px 4px 10px 0px rgba(188,206,129,0.05)',
          '--playerTextShadow-1': '0 0 1px rgba(188,206,129,0.4)',
          '--playerTextShadow-2': '0 0 1px rgba(0,0,0,0.5)'
        }
      }
    }
,
    yellow: {
      light: {
        '--color-bg': '#FFFDF5',
        '--accent': '#8A5A00',
        '--accent-text': '#7A4F00',
        '--on-accent': '#FFFFFF',
        '--accent-soft': '#F7E3A6',
        '--color-svg': '#3A3226',
        '--sidebar-bg': '#FBF4E2',
        '--sidebar-a': 'rgba(100,78,45,0.14)',
        '--sidebar-bg-mobile': 'rgba(251,244,226,0.88)',
        '--card-bg': '#FBF4E2',
        '--surface-container-high': '#F4EAD2',
        '--surface-container-highest': '#EEE1C3',
        '--profile-list-bg': 'rgba(247,227,166,0.55)',
        '--time-badge-bg': 'rgba(247,227,166,0.65)',
        '--li-a-bg': 'rgba(247,227,166,0.8)',
        '--li-a-hover-bg': '#E2C27C',
        '--slogan-color': '#8A5A00',
        '--slogan-text-shadow': '0 2px 8px rgba(138,90,0,0.2)',
        '--thoughts-color': '#2F6A60',
        '--thoughts-bg': 'rgba(188,225,212,0.3)',
        '--thoughts-border': '#B7DDD2',
        '--nav-time-bg': 'rgba(247,227,166,0.65)',
        lyPop: {
          '--lyric-bg': 'rgba(247, 227, 166, 0.72)',
          '--lyric-shadow': '0 -2px 10px rgba(138, 90, 0, 0.15)',
          '--pop-bg': 'rgba(247, 227, 166, 0.92)',
          '--pop-color': '#3E2E12'
        },
        player: {
          '--playerColor-1': '#fffdf5',
          '--playerColor-2': '#241c10',
          '--playerColor-3': '#f7e3a6',
          '--playerColor-4': '#5a4a33',
          '--playerColor-5': '#1c1b1f',
          '--playerColor-6': '#8a5a00',
          '--playerColor-7': '#f7e3a6',
          '--playerColor-8': '#4a2f00',
          '--playerColor-9': '#efe2c6',
          '--playerColor-10': '#6b5a3a',
          '--playerColor-11': '#c79a4c',
          '--playerColor-12': '#4a2f00',
          '--playerColor-rgba-1': 'rgba(138,90,0,0.08)',
          '--playerColor-rgba-2': 'rgba(255,255,255,0.8)',
          '--playerShadow-1': '0px 4px 8px 3px rgba(138,90,0,0.05),0px 1px 3px 0px rgba(0,0,0,0.08)',
          '--playerShadow-2': '-4px 4px 8px 0px rgba(138,90,0,0.08),inset -4px 4px 10px 0px rgba(0,0,0,0.03)',
          '--playerTextShadow-1': '0 0 1px rgba(138,90,0,0.15)',
          '--playerTextShadow-2': '0 0 1px rgba(255,255,255,0.5)'
        }
      },
      dark: {
        '--color-bg': '#18150D',
        '--accent': '#E9C46A',
        '--accent-text': '#E9C46A',
        '--on-accent': '#302400',
        '--accent-soft': 'rgba(233,196,106,0.24)',
        '--color-svg': '#EFE3C8',
        '--sidebar-bg': '#201B13',
        '--sidebar-a': 'rgba(233,196,106,0.18)',
        '--sidebar-bg-mobile': 'rgba(28,25,18,0.88)',
        '--card-bg': '#221D14',
        '--surface-container-high': '#2C261A',
        '--surface-container-highest': '#383021',
        '--profile-list-bg': 'rgba(94,73,28,0.5)',
        '--time-badge-bg': 'rgba(233,196,106,0.2)',
        '--li-a-bg': 'rgba(233,196,106,0.24)',
        '--li-a-hover-bg': 'rgba(233,196,106,0.34)',
        '--slogan-color': '#E9C46A',
        '--slogan-text-shadow': '0 2px 12px rgba(233,196,106,0.35)',
        '--thoughts-color': '#A7D2C7',
        '--thoughts-bg': 'rgba(33,78,70,0.15)',
        '--thoughts-border': '#2C5A52',
        '--nav-time-bg': 'rgba(233,196,106,0.2)',
        lyPop: {
          '--lyric-bg': 'rgba(74, 58, 24, 0.9)',
          '--lyric-shadow': '0 -2px 10px rgba(0, 0, 0, 0.4)',
          '--pop-bg': 'rgba(74, 58, 24, 0.92)',
          '--pop-color': '#F7E3A6'
        },
        player: {
          '--playerColor-1': '#18150d',
          '--playerColor-2': '#efe3c8',
          '--playerColor-3': '#2c261a',
          '--playerColor-4': '#d2c5a8',
          '--playerColor-5': '#e9c46a',
          '--playerColor-6': '#e9c46a',
          '--playerColor-7': '#2c261a',
          '--playerColor-8': '#f7e3a6',
          '--playerColor-9': '#4a4030',
          '--playerColor-10': '#c6b48c',
          '--playerColor-11': '#e0b86a',
          '--playerColor-12': '#f7e3a6',
          '--playerColor-rgba-1': 'rgba(233,196,106,0.12)',
          '--playerColor-rgba-2': 'rgba(24,21,13,0.7)',
          '--playerShadow-1': '0px 4px 8px 3px rgba(0,0,0,0.3),0px 1px 3px 0px rgba(0,0,0,0.4)',
          '--playerShadow-2': '-4px 4px 8px 0px rgba(0,0,0,0.4),inset -4px 4px 10px 0px rgba(233,196,106,0.05)',
          '--playerTextShadow-1': '0 0 1px rgba(233,196,106,0.4)',
          '--playerTextShadow-2': '0 0 1px rgba(0,0,0,0.5)'
        }
      }
    }
  },

  getColor() {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    return this.themes[saved] ? saved : 'blue';
  },

  isDarkMode() {
    const theme = ThemeManager.getTheme();
    if (theme === 'dark') return true;
    if (theme === 'light') return false;
    return prefersDarkMQ.matches;
  },

  applyColor(name) {
    const mode = this.isDarkMode() ? 'dark' : 'light';
    const vars = this.themes[name]?.[mode] || this.themes.blue[mode];

    // 应用全局页面变量
    const cssText = Object.entries(vars)
      .filter(([prop]) => prop !== 'player' && prop !== 'lyPop')
      .map(([prop, value]) => `${prop}:${value}`)
      .join(';');
    if (cssText) {
      document.documentElement.style.cssText += cssText;
    }

    // 应用播放器变量
    const playerEl = document.querySelector('#xf-MusicPlayer .xf-girlPink');
    if (playerEl && vars.player) {
      Object.entries(vars.player).forEach(([prop, value]) => {
        playerEl.style.setProperty(prop, value);
      });
    }

    // 应用歌词条颜色
    const lp = vars.lyPop;
    const xfLyric = document.getElementById('xf-lyric');
    const xfPop = document.querySelector('.xf-music-pop');

    if (lp) {
      if (xfLyric) {
        xfLyric.style.backgroundColor = lp['--lyric-bg'];
        xfLyric.style.boxShadow = lp['--lyric-shadow'];
      }
      if (xfPop) {
        xfPop.style.background = lp['--pop-bg'];
        xfPop.style.color = lp['--pop-color'];
      }
    } else {
      // fallback：清除内联样式，回退到 CSS 默认值
      if (xfLyric) { xfLyric.style.backgroundColor = ''; xfLyric.style.boxShadow = ''; }
      if (xfPop) { xfPop.style.background = ''; xfPop.style.color = ''; }
    }

    // 切换主页头图，并启动同主题随机轮播
    // 主题 ripple 已覆盖全屏时瞬间切换即可；初始化 / 跟随系统时本来就是瞬时的
    const heroImg = document.querySelector('.home-header');
    if (heroImg) {
      const sources = getHeroSources(heroImg, name);
      const index = Math.min(heroIndexByColor[name] || 0, Math.max(sources.length - 1, 0));
      const targetSrc = sources[index];
      if (targetSrc && heroImg.src !== new URL(targetSrc, location.href).href) {
        settleHeroLayers(heroImg);   // 收掉未完成的轮播淡入层，避免叠图
        heroImg.src = targetSrc;
      }
      startHeroRotation(heroImg, name, sources, index);
    } else {
      stopHeroRotation();
    }

    this.updateActiveButton(name);
    if (typeof ThemeManager !== 'undefined') ThemeManager.updateMetaThemeColor();
  },

  /** 用户主动换色：ripple 从被点的 .theme-color-btn 扩散；颜色未变化时不播动画 */
  setColor(name, originBtn) {
    const changed = this.getColor() !== name;
    localStorage.setItem(this.STORAGE_KEY, name);

    if (!originBtn || !changed) {
      // 无起点元素（程序调用）或颜色未变：直接切换，不播 ripple
      this.applyColor(name);
      if (document.querySelector('.giscus')) {
        updateGiscusContext();
      }
      return;
    }
    switchColorThemeAnimated(name, originBtn);
  },

  updateActiveButton(name) {
    document.querySelectorAll('.theme-color-btn').forEach(btn => {
      btn.classList.remove('active');
      if (btn.dataset.color === name) btn.classList.add('active');
    });
  },

  init() {
    const saved = this.getColor();
    this.applyColor(saved);

    prefersDarkMQ.addEventListener('change', () => {
      if (ThemeManager.getTheme() === 'auto') {
        this.applyColor(this.getColor());
      }
    });

    // 跨越移动/桌面断点时重算头图源（桌面用新裁切图，移动端用旧图）
    mobileMQ.addEventListener('change', () => this.applyColor(this.getColor()));
  }
};




/* =========================
   动画执行
========================= */
function playEnterAnimation(selectors) {
  const elements = document.querySelectorAll(selectors);
  if (!elements.length) return;

  // 动画关闭时：直接呈现最终状态
  if (document.documentElement.classList.contains('animations-off')) {
    elements.forEach(el => {
      el.classList.remove('fade-out');
      el.classList.add('fade-in');
    });
    return;
  }

  const isMobile = mobileMQ.matches;

  // 1.清除旧类，设置内联初始状态
  elements.forEach(el => {
    el.classList.remove('fade-out', 'fade-in');
    if (el.matches('.header-container')) return;
    el.style.opacity = '0';
    if (el.matches('.logo')) {
      el.style.transform = 'translateX(-20px)';
    } else if (el.matches('.settings-button')) {
      el.style.transform = 'translateX(20px)';
    } else if (el.matches('.article-card, .comment-content')) {
      el.style.transform = isMobile
        ? 'translateY(15px)'
        : 'translateX(-50%) translateY(15px)';
    } else {
      el.style.transform = 'translateY(15px)';
    }
  });

  // 1.强制重排
  void document.body.offsetWidth;

  // 3.移除内联样式并添加 .fade-in
  elements.forEach(el => {
    if (el.matches('.header-container')) {
      el.classList.add('fade-in');
      return;
    }
    el.style.opacity = '';
    el.style.transform = '';
    el.classList.add('fade-in');
  });
}




/* =========================
   页面元信息同步
========================= */
const PAGE_META_FIELDS = [
  ['meta[name="description"]', 'content'],
  ['link[rel="canonical"]', 'href'],
  ['meta[property="og:title"]', 'content'],
  ['meta[property="og:description"]', 'content'],
  ['meta[property="og:url"]', 'content'],
  ['meta[property="og:type"]', 'content'],
  ['meta[name="twitter:title"]', 'content'],
  ['meta[name="twitter:description"]', 'content'],
];

function syncPageMeta(doc) {
  if (doc.title && doc.title !== document.title) {
    document.title = doc.title;
  }
  PAGE_META_FIELDS.forEach(([selector, attr]) => {
    const incoming = doc.querySelector(selector);
    const local = document.querySelector(selector);
    if (!incoming || !local) return;
    const value = incoming.getAttribute(attr);
    if (value !== null) local.setAttribute(attr, value);
  });
}




/* =========================
   页面加载
========================= */
let giscusInitialized = false;

/* 切页用的短时缓存：来回翻同一篇文章不再等一次往返 */
const PAGE_CACHE_TTL = 60 * 1000;
/* 单次导航的硬超时：卡住就报错并解锁，绝不"点了没反应" */
const PAGE_FETCH_TIMEOUT = 12000;
const pageCache = new Map();        // pathname -> { text, time }
const inflightFetches = new Map();  // pathname -> Promise（同一个页面只发一次请求）
let navSeq = 0;                     // 导航序号：后一次点击顶掉前一次
let navProgressTimer = null;

/**
 * 把各种写法归一成同一个"页面键"，用来判断是不是同一页。
 * '/', '/index', '/index.html', 'index.html'   -> 'index'
 * '/article10', '/article10.html', 'article10' -> 'article10'
 */
function pageKey(path) {
  if (!path) return 'index';
  let p = String(path);
  if (/^[a-z][a-z0-9+.-]*:/i.test(p)) {
    try { p = new URL(p, location.href).pathname; } catch (err) { return p; }
  }
  p = p.split('#')[0].split('?')[0];
  p = p.replace(/\.html$/i, '').replace(/^\/+|\/+$/g, '');
  return (p === '' || p === 'index') ? 'index' : p;
}

/* 顶部进度条 */
function showNavProgress() {
  let bar = document.getElementById('nav-progress');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'nav-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
  }
  bar.style.transition = 'none';
  bar.style.width = '0%';
  bar.style.background = '';
  void bar.offsetWidth;
  bar.style.transition = '';
  bar.classList.add('visible');
  requestAnimationFrame(() => { bar.style.width = '72%'; });

  clearTimeout(navProgressTimer);
  navProgressTimer = setTimeout(() => {
    showNavToast('网络有点慢，还在加载喵…', 3500);
  }, 6000);
}

function finishNavProgress(success) {
  clearTimeout(navProgressTimer);
  const bar = document.getElementById('nav-progress');
  if (!bar) return;
  bar.style.width = '100%';
  setTimeout(() => {
    bar.classList.remove('visible');
    setTimeout(() => {
      bar.style.transition = 'none';
      bar.style.width = '0%';
      bar.style.transition = '';
    }, 260);
  }, 180);
  if (!success) bar.style.background = 'var(--error)';
}

/* 轻量提示条 */
let navToastTimer = null;
function showNavToast(message, timeout = 4000) {
  let toast = document.getElementById('nav-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'nav-toast';
    toast.setAttribute('role', 'status');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  void toast.offsetWidth;
  toast.classList.add('visible');
  clearTimeout(navToastTimer);
  navToastTimer = setTimeout(() => toast.classList.remove('visible'), timeout);
}

/* 取页面 HTML */
function requestPage(url) {
  const existing = inflightFetches.get(url);
  if (existing) return existing;

  const ctrl = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    ctrl.abort();
  }, PAGE_FETCH_TIMEOUT);

  const promise = fetch(url, { signal: ctrl.signal, credentials: 'same-origin' })
    .then((res) => {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.text();
    })
    .then((text) => {
      pageCache.set(url, { text, time: Date.now() });
      return text;
    })
    .catch((err) => {
      if (err && err.name === 'AbortError') {
        throw new Error(timedOut ? 'TIMEOUT' : 'SUPERSEDED');
      }
      throw err;
    })
    .finally(() => {
      clearTimeout(timer);
      inflightFetches.delete(url);
    });

  inflightFetches.set(url, promise);
  return promise;
}

function fetchPageHTML(url) {
  const cached = pageCache.get(url);
  if (cached && Date.now() - cached.time < PAGE_CACHE_TTL) {
    return Promise.resolve(cached.text);
  }
  return requestPage(url);
}

async function loadPage(url, addToHistory = true) {
  const seq = ++navSeq;

  // url 可能带查询串（如 /PAGEarticle?tag=niri）：
  // 静态站点 HTML 与查询无关，拉取时只看 pathname，
  // 地址栏与筛选初始化则保留完整查询串。
  let targetUrl;
  try {
    targetUrl = new URL(url, location.href);
  } catch (err) {
    targetUrl = new URL(location.href);
  }
  const fetchPath = targetUrl.pathname;
  const navTarget = fetchPath + targetUrl.search;

  const settingsDialog = document.getElementById('settingsDialog');
  if (settingsDialog && settingsDialog.classList.contains('open')) {
    settingsDialog.classList.remove('open');
    settingsDialog.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('settings-open');
  }

  showNavProgress();

  let navOk = true;

  try {
    const text = await fetchPageHTML(fetchPath);
    if (seq !== navSeq) return;

    const parser = new DOMParser();
    const doc = parser.parseFromString(text, 'text/html');

    let newContent = doc.querySelector('.home-content') || doc.querySelector('.content');
    const newLogo = doc.querySelector('.logo');
    const newHeaderContainer = doc.querySelector('.header-container');
    const newHeader = doc.querySelector('.article-header');
    const newArticleCard = doc.querySelector('.article-card');
    const newFooter = doc.querySelector('.footer');
    let newCommentContent = doc.querySelector('.comment-content');
    if (newCommentContent && newContent && newContent.contains(newCommentContent)) {
      newCommentContent.remove();
    }

    const currentLogo = document.querySelector('.logo');
    let currentContent = document.querySelector('.home-content') || document.querySelector('.content');
    const currentSettingsBtn = document.querySelector('.settings-button');
    let currentHeaderContainer = document.querySelector('.header-container');
    let currentHeader = document.querySelector('.article-header');
    let currentArticleCard = document.querySelector('.article-card');
    let currentFooter = document.querySelector('.footer');
    let currentCommentContent = document.querySelector('.comment-content');

    // 1.其他元素通用退场
    const outElements = [
      currentContent,
      currentLogo,
      currentSettingsBtn,
      currentHeader,
      currentArticleCard,
      currentFooter,
      currentCommentContent,
    ].filter(Boolean);

    outElements.forEach(el => {
      el.classList.remove('fade-in');
      el.classList.add('fade-out');
    });

    // 2.头图专属退场动画
    const heroOutPromise = new Promise(resolve => {
      if (currentHeaderContainer) {
        currentHeaderContainer.classList.remove('fade-in', 'fade-out');
        currentHeaderContainer.classList.add('hero-out');

        const onAnimationEnd = () => {
          currentHeaderContainer.removeEventListener('animationend', onAnimationEnd);
          currentHeaderContainer.classList.remove('hero-out');
          resolve();
        };
        currentHeaderContainer.addEventListener('animationend', onAnimationEnd, { once: true });

        setTimeout(resolve, 500);
      } else {
        resolve();
      }
    });

    await heroOutPromise;
    if (seq !== navSeq) return;
    if (!currentHeaderContainer) {
      await new Promise(resolve => setTimeout(resolve, 250));
      if (seq !== navSeq) return;
    }

    // 3.DOM 替换
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (newContent && currentContent) {
      currentContent.innerHTML = newContent.innerHTML;
      currentContent.className = newContent.className;
    } else if (newContent && !currentContent) {
      const ref = currentHeaderContainer || currentHeader || currentArticleCard || currentFooter;
      if (ref && ref.parentNode) {
        ref.parentNode.insertBefore(newContent, ref.nextSibling);
      } else {
        document.body.appendChild(newContent);
      }
      currentContent = newContent;
    } else if (!newContent && currentContent) {
      currentContent.remove();
      currentContent = null;
    }

    if (currentHeaderContainer && !newHeaderContainer) {
      currentHeaderContainer.remove();
      currentHeaderContainer = null;
    } else if (newHeaderContainer) {
      const oldHeader = document.querySelector('.header-container');
      if (oldHeader && oldHeader !== currentHeaderContainer) {
        oldHeader.remove();
      }
      if (currentHeaderContainer) {
        currentHeaderContainer.replaceWith(newHeaderContainer);
      } else {
        document.body.insertBefore(newHeaderContainer, document.body.firstChild);
      }
      currentHeaderContainer = newHeaderContainer;
    }

    if (newHeader) {
      if (currentHeader) {
        currentHeader.replaceWith(newHeader);
      } else {
        document.body.insertBefore(newHeader, currentContent || currentFooter);
      }
      currentHeader = newHeader;
    } else if (currentHeader) {
      currentHeader.remove();
      currentHeader = null;
    }

    if (newLogo && currentLogo) {
      currentLogo.innerHTML = newLogo.innerHTML;
    }

    if (newArticleCard) {
      if (currentArticleCard) {
        currentArticleCard.replaceWith(newArticleCard);
      } else {
        document.body.insertBefore(newArticleCard, currentContent || currentFooter);
      }
      currentArticleCard = newArticleCard;
    } else if (currentArticleCard) {
      currentArticleCard.remove();
      currentArticleCard = null;
    }

    if (currentCommentContent) {
      currentCommentContent.remove();
      currentCommentContent = null;
    }
    if (newCommentContent) {
      if (currentFooter && currentFooter.parentNode) {
        currentFooter.parentNode.insertBefore(newCommentContent, currentFooter);
      } else {
        document.body.appendChild(newCommentContent);
      }
      currentCommentContent = newCommentContent;
    }

    if (newFooter) {
      if (currentFooter) {
        currentFooter.replaceWith(newFooter);
      } else {
        document.body.appendChild(newFooter);
      }
      currentFooter = newFooter;
    } else if (currentFooter) {
      currentFooter.remove();
      currentFooter = null;
    }

    // 4.初始化新页面内容
    syncPageMeta(doc);
    initCodeBoxes();
    initArticleFilters(navTarget);
    renderSiteUptime();
    playEnterAnimation(
      '.content, .home-content, .card, .home-link-card, .about-card, ' +
      '.profile-card, .article-card, .header-container, .article-header, ' +
      '.logo, .settings-button, .footer, .comment-content'
    );
    initImageViewer();
    bindSettingsTrigger();
    Calendar.init();
    if (document.querySelector('.giscus')) {
      if (giscusInitialized) {
        updateGiscusContext(fetchPath);
      } else {
        initGiscus(fetchPath);
      }
    }
    ColorThemeManager.applyColor(ColorThemeManager.getColor());

    if (addToHistory) {
      history.pushState(null, '', navTarget);
    }

    window.__lastLoadedPath = navTarget;

    markActiveSidebarLink(navTarget);
    NavbarScroll.refresh();
    HomeScrollSnap.refresh();
    HomeSectionReveal.refresh();
  } catch (err) {
    // 被后一次点击顶掉：什么都不用做，新的导航接管了
    if (seq !== navSeq || (err && err.message === 'SUPERSEDED')) return;

    console.error('页面加载失败:', err);
    document.querySelectorAll('.fade-out').forEach(el => {
      el.classList.remove('fade-out');
      el.classList.add('fade-in');
    });
    navOk = false;
    showNavToast(
      err && err.message === 'TIMEOUT'
        ? '加载超时了，点一下重试喵（试试开梯子？）'
        : '加载失败，点一下重试喵'
    );
  } finally {
    if (seq === navSeq) finishNavProgress(navOk);
  }
}

/** 同步侧边栏高亮：统一用 pageKey 比较，扩展名 / 有无 index 都不影响 */
function markActiveSidebarLink(targetPath) {
  const key = pageKey(targetPath);
  clearTimeout(linkActiveTimer);
  linkActiveTimer = setTimeout(() => {
    document.querySelectorAll('.sidebar a').forEach(a => {
      a.classList.toggle('active', pageKey(a.getAttribute('href') || '') === key);
    });
  }, 120);
}




/* =========================
   链接绑定 + 预取
========================= */
let linkActiveTimer = null;

/* 已预取过的路径，避免鼠标在链接上来回划拉时反复请求 */
const prefetched = new Set();

/** 空闲时把目标页 HTML 提前抓进缓存，点击时直接命中 */
function prefetchPage(href) {
  if (!href) return;

  let url;
  try {
    url = new URL(href, location.href);
  } catch (err) {
    return;
  }
  if (url.origin !== location.origin) return;

  const path = url.pathname;
  if (!isTopLevelPagePath(path)) return;
  if (pageKey(path) === pageKey(location.pathname)) return;

  const cached = pageCache.get(path);
  if (cached && Date.now() - cached.time < PAGE_CACHE_TTL) return;
  if (prefetched.has(path)) return;

  prefetched.add(path);

  // 走同一个 fetchPageHTML：命中在途请求会直接搭车，不会重复下载
  fetchPageHTML(path)
    .catch(() => {})
    .finally(() => {
      // 过一会儿允许重新预取，避免缓存过期后永远不再更新
      setTimeout(() => prefetched.delete(path), PAGE_CACHE_TTL);
    });
}

/** 省流量模式 / 弱网下不预取 */
function prefetchAllowed() {
  const conn = navigator.connection;
  if (!conn) return true;
  if (conn.saveData) return false;
  if (conn.effectiveType && /(^|-)2g$/.test(conn.effectiveType)) return false;
  return true;
}

function isTopLevelPagePath(pathname) {
  return pathname === '/' ||
    /^\/[^/]+$/.test(pathname) ||
    /^\/(?:articles|videos)\/[^/]+$/.test(pathname);
}

/* 首屏稳定后，空闲时预取侧边栏几页 */
function warmUpNavigation() {
  if (!prefetchAllowed()) return;

  const run = () => {
    const links = Array.from(
      document.querySelectorAll('.sidebar a[href], .home-link-card[href], .spa-link-home[href]')
    ).slice(0, 6);
    links.forEach((a, i) => {
      setTimeout(() => prefetchPage(a.getAttribute('href')), 400 + i * 500);
    });
  };

  if ('requestIdleCallback' in window) {
    requestIdleCallback(run, { timeout: 5000 });
  } else {
    setTimeout(run, 2500);
  }
}

function bindLinks() {
  if (document.body.dataset.spaLinksBound === 'true') return;
  document.body.dataset.spaLinksBound = 'true';

  /** 判断这次点击该不该由 SPA 接管；该接管则返回目标 URL */
  const resolveSpaTarget = (link, event) => {
    if (event.defaultPrevented) return null;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return null;                       // 交给浏览器开新标签
    }
    if (link.target && link.target !== '' && link.target !== '_self') return null;
    if (link.hasAttribute('download')) return null;
    if (link.hasAttribute('data-no-spa')) return null;   // 刻意整页加载的链接（404 → 首页）

    const href = link.getAttribute('href');
    if (!href || href.charAt(0) === '#') return null;
    if (/^(mailto:|tel:|javascript:|blob:|data:)/i.test(href)) return null;

    let url;
    try {
      url = new URL(href, location.href);
    } catch (err) {
      return null;
    }

    if (url.origin !== location.origin) return null;   // 站外链接
    // 只接管站点根目录下的单段页面；/mikutap/ 这类子应用交给浏览器整页加载
    if (!isTopLevelPagePath(url.pathname)) return null;
    // 点的就是当前页：拦下来只滚回顶部，不重新加载；
    // 但同页不同查询串（如筛选标签变化）仍要走 SPA 重新渲染
    if (pageKey(url.pathname) === pageKey(location.pathname)) {
      if (url.search !== location.search) return url;
      return { samePage: true };
    }

    return url;
  };

  document.body.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;

    const url = resolveSpaTarget(link, e);
    if (!url) return;

    e.preventDefault();
    if (url.samePage) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    markActiveSidebarLink(url.pathname);
    loadPage(url.pathname + url.search);
  });

  // 鼠标移上/键盘聚焦就开始预取：等到真的点下去，内容往往已经在缓存里了
  document.addEventListener('pointerover', (e) => {
    const link = e.target.closest && e.target.closest('a[href]');
    if (!link || !prefetchAllowed()) return;
    prefetchPage(link.getAttribute('href'));
  }, { passive: true });

  document.addEventListener('focusin', (e) => {
    const link = e.target.closest && e.target.closest('a[href]');
    if (!link || !prefetchAllowed()) return;
    prefetchPage(link.getAttribute('href'));
  });

  warmUpNavigation();
}




/* =========================
   空格键：只交给播放器，不滚动页面
========================= */
function isSpaceConsumer(target) {
  return target instanceof HTMLElement && (
    target.isContentEditable ||
    /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(target.tagName)
  );
}

function bindSpaceKey() {
  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' && e.key !== ' ' && e.keyCode !== 32) return;
    // 输入框、下拉框、按钮等需要自己消费空格的控件不拦
    if (isSpaceConsumer(e.target)) return;
    e.preventDefault();
  });
}




/* =========================
   文章分类 / 标签筛选（PAGEarticle）
========================= */
function initArticleFilters(targetUrl) {
  const root = document.querySelector('.article-filters');
  if (!root || root.dataset.bound === 'true') return;
  root.dataset.bound = 'true';

  const content = root.closest('.content');
  if (!content) return;

  const cards = Array.from(content.querySelectorAll(':scope > a[data-category]'));
  const tabs = Array.from(root.querySelectorAll('.category-tab'));
  const field = root.querySelector('.tag-filter-field');
  const panel = root.querySelector('.tag-filter-panel');
  const chipsWrap = root.querySelector('.tag-filter-chips');
  const placeholder = root.querySelector('.tag-filter-placeholder');
  const options = Array.from(root.querySelectorAll('.tag-option'));
  const clearBtn = root.querySelector('.tag-filter-clear');
  const hint = root.querySelector('.tag-filter-hint');
  const emptyEl = content.querySelector('.articles-empty');
  if (!cards.length || !tabs.length || !field || !panel || !chipsWrap) return;

  const MAX_TAGS = 3;
  const validTags = new Set(options.map((opt) => opt.dataset.tag));
  const state = { category: '全部', tags: new Set() };
  let closeTimer = 0;
  let switchTimer = 0;
  let cardFadeTimer = 0;
  let cardFadeToken = 0;
  let enterTimer = 0;     // 入场错峰动画的收尾定时器
  let resizeTimer = 0;    // 高度 FLIP 的收尾定时器
  let initialized = false;       // 首帧不播 empty 动画
  let fieldWidthToken = 0;      // field 高度动画去抖
  let emptyAnimToken = 0;        // empty 出入场去抖

  // 从 URL 读取初始状态（文章页的 #标签 链接会带 ?tag=）
  // SPA 切页时 location 还是旧地址，因此优先用调用方传入的目标地址
  const params = new URLSearchParams(
    (targetUrl ? new URL(targetUrl, location.href) : location).search
  );
  const urlCat = params.get('cat');
  if (urlCat && tabs.some((tab) => tab.dataset.category === urlCat)) {
    state.category = urlCat;
  }
  const urlTags = params.getAll('tag').filter((tag) => validTags.has(tag));
  urlTags.slice(0, MAX_TAGS).forEach((tag) => state.tags.add(tag));
  const urlTagsClamped = urlTags.length > MAX_TAGS;

  function syncUrl() {
    const query = new URLSearchParams();
    if (state.category !== '全部') query.set('cat', state.category);
    state.tags.forEach((tag) => query.append('tag', tag));
    const qs = query.toString();
    history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
  }

//动画
  const reduceMotion = () => (
    document.documentElement.classList.contains('animations-off') ||
    (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  );

  /** FLIP：记录位置 → 执行增删 → 反向回放位移动画 */
  function flipReflow(container, mutate) {
    if (!container || reduceMotion()) { mutate(); return; }

    const firstRects = new Map();
    Array.from(container.children).forEach((el) => {
      if (el.hidden || el.classList.contains('is-disappearing')) return;
      firstRects.set(el, el.getBoundingClientRect());
    });

    mutate();

    const moved = [];
    Array.from(container.children).forEach((el) => {
      if (el.hidden || el.classList.contains('is-appearing') || el.classList.contains('is-disappearing')) return;
      const f = firstRects.get(el);
      if (!f) return;
      const l = el.getBoundingClientRect();
      const dx = f.left - l.left;
      const dy = f.top - l.top;
      if (!dx && !dy) return;
      el.style.transition = 'none';
      el.style.transform = `translate(${dx}px, ${dy}px)`;
      moved.push(el);
    });

    if (!moved.length) return;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        moved.forEach((el) => {
          el.style.transition = 'transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1)';
          el.style.transform = '';
        });
        setTimeout(() => {
          moved.forEach((el) => { el.style.transition = ''; el.style.transform = ''; });
        }, 320);
      });
    });
  }

  /** field 宽度过渡动画（高度由 CSS 锁死 40px，不动画） */
  function animateFieldWidth(startW) {
    const endW = field.offsetWidth;
    if (Math.abs(startW - endW) < 1 || reduceMotion()) return;

    const token = ++fieldWidthToken;
    field.style.transition = 'none';
    field.style.width = startW + 'px';
    void field.offsetHeight;
    field.style.transition = 'width 0.28s cubic-bezier(0.2, 0.8, 0.2, 1)';
    field.style.width = endW + 'px';

    const cleanup = () => {
      if (token !== fieldWidthToken) return;
      field.style.transition = '';
      field.style.width = '';
    };
    const onEnd = (e) => {
      if (e.propertyName !== 'width') return;
      field.removeEventListener('transitionend', onEnd);
      cleanup();
    };
    field.addEventListener('transitionend', onEnd);
    setTimeout(() => {
      field.removeEventListener('transitionend', onEnd);
      cleanup();
    }, 400);
  }

  /** 构建 field 内 tag-chip 元素 */
  function buildChip(tag) {
    const chip = document.createElement('span');
    chip.className = 'tag-chip';
    chip.dataset.tag = tag;

    const label = document.createElement('span');
    label.className = 'tag-chip-label';
    label.textContent = '# ' + tag;

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'tag-chip-remove';
    remove.dataset.tag = tag;
    remove.setAttribute('aria-label', '移除标签 ' + tag);
    remove.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

    chip.appendChild(label);
    chip.appendChild(remove);
    return chip;
  }

  // 渲染：field 内 chip
  // animate=true 时增量 diff + FLIP 补位 + field 宽度动画
  function renderChips(animate) {
    const useAnim = animate && !reduceMotion();

    if (!useAnim) {
      chipsWrap.innerHTML = '';
      state.tags.forEach((tag) => chipsWrap.appendChild(buildChip(tag)));
      if (placeholder) placeholder.hidden = state.tags.size > 0;
      return;
    }

    // 收集现有 chip；正在消失但标签回到选中态的则取消消失
    const existing = new Map();
    chipsWrap.querySelectorAll('.tag-chip').forEach((chip) => {
      if (chip.classList.contains('is-disappearing')) {
        if (state.tags.has(chip.dataset.tag)) {
          chip.classList.remove('is-disappearing');
          existing.set(chip.dataset.tag, chip);
        }
        return;
      }
      existing.set(chip.dataset.tag, chip);
    });

    let hasRemovals = false;

    // 移除不在 state 中的 chip：渐隐下沉 → 摘除（带 field 宽度动画）
    existing.forEach((chip, tag) => {
      if (state.tags.has(tag)) return;
      hasRemovals = true;
      chip.classList.add('is-disappearing');
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        chip.removeEventListener('animationend', onEnd);
        if (state.tags.has(tag)) { chip.classList.remove('is-disappearing'); return; }
        setTimeout(() => {
          const startW = field.offsetWidth;
          chip.remove();
          if (placeholder) placeholder.hidden = state.tags.size > 0;
          animateFieldWidth(startW);              // 宽度平滑收缩
        }, 100);
      };
      const onEnd = (e) => { if (e.animationName === 'tag-chip-out') finish(); };
      chip.addEventListener('animationend', onEnd);
      setTimeout(finish, 400);
    });

    // 添加新 chip：渐显上浮（带 field 宽度动画）
    const toAdd = [];
    state.tags.forEach((tag) => {
      if (!existing.has(tag)) toAdd.push(tag);
    });
    if (toAdd.length) {
      const startW = field.offsetWidth;
      toAdd.forEach((tag) => {
        const chip = buildChip(tag);
        chip.classList.add('is-appearing');
        chipsWrap.appendChild(chip);
        chip.addEventListener('animationend', function onEnd(e) {
          if (e.animationName !== 'tag-chip-in') return;
          chip.classList.remove('is-appearing');
          chip.removeEventListener('animationend', onEnd);
        });
      });
      animateFieldWidth(startW);                  // 宽度平滑扩展
    }

    // 只在没有 chip 正在移除时才同步更新 placeholder
    if (!hasRemovals) {
      if (placeholder) placeholder.hidden = state.tags.size > 0;
    }
  }

  // 渲染：panel 内选项（FLIP + 出入场）
  function renderOptions(animate) {
    const full = state.tags.size >= MAX_TAGS;
    const container = options[0] ? options[0].parentElement : null;

    if (!animate || reduceMotion() || !container) {
      options.forEach((opt) => {
        const selected = state.tags.has(opt.dataset.tag);
        opt.hidden = selected;
        opt.disabled = !selected && full;
      });
      if (hint) hint.hidden = !full;
      return;
    }

    options.forEach((opt) => opt.classList.remove('is-removing', 'is-appearing'));

    const toShow = [];
    const toHide = [];
    options.forEach((opt) => {
      const selected = state.tags.has(opt.dataset.tag);
      const willHide = selected;
      opt.disabled = !selected && full;
      if (opt.hidden === willHide) return;
      if (willHide) toHide.push(opt);
      else toShow.push(opt);
    });

    if (hint) hint.hidden = !full;
    if (!toHide.length && !toShow.length) return;

    const applyVisibility = () => {
      flipReflow(container, () => {
        toHide.forEach((opt) => {
          opt.classList.remove('is-removing');
          opt.hidden = true;
        });
        toShow.forEach((opt) => { opt.hidden = false; });
      });

      toShow.forEach((opt) => {
        opt.classList.add('is-appearing');
        opt.addEventListener('animationend', function onEnd(e) {
          if (e.animationName !== 'tag-option-in') return;
          opt.classList.remove('is-appearing');
          opt.removeEventListener('animationend', onEnd);
        });
      });
    };

    if (toHide.length) {
      toHide.forEach((opt) => opt.classList.add('is-removing'));
      setTimeout(applyVisibility, 180);
    } else {
      applyVisibility();
    }
  }

  // articles-empty 出入场动画
  function showEmptyAnimated() {
    if (!emptyEl) return;
    const token = ++emptyAnimToken;
    if (emptyEl.hidden) {
      emptyEl.hidden = false;
      emptyEl.classList.remove('is-empty-fade-out', 'is-empty-fade-back');
      emptyEl.classList.add('is-empty-fade-in');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (token !== emptyAnimToken) return;
          emptyEl.classList.remove('is-empty-fade-in');
          emptyEl.classList.add('is-empty-fade-back');
        });
      });
    } else if (emptyEl.classList.contains('is-empty-fade-out')) {
      // 正在淡出时反向拉回
      emptyEl.classList.remove('is-empty-fade-out');
      emptyEl.classList.add('is-empty-fade-back');
    }
  }

  function hideEmptyAnimated() {
    if (!emptyEl || emptyEl.hidden) return;
    const token = ++emptyAnimToken;
    emptyEl.classList.remove('is-empty-fade-in', 'is-empty-fade-back');
    emptyEl.classList.add('is-empty-fade-out');
    setTimeout(() => {
      if (token !== emptyAnimToken) return;
      emptyEl.hidden = true;
      emptyEl.classList.remove('is-empty-fade-out');
    }, 190);
  }

  // 文章卡片筛选
  function applyCardFilter() {
    cards.forEach((card) => {
      const cardTags = (card.dataset.tags || '').split(/\s+/).filter(Boolean);
      const okCategory = state.category === '全部' || card.dataset.category === state.category;
      const okTags = Array.from(state.tags).every((tag) => cardTags.includes(tag));
      card.hidden = !(okCategory && okTags);
    });

    const hasVisible = cards.some((card) => !card.hidden);
    if (!initialized || reduceMotion()) {
      if (emptyEl) emptyEl.hidden = hasVisible;       // 首帧 / 降级：直接显隐
    } else if (hasVisible) {
      hideEmptyAnimated();                             // 有卡片 → empty 渐隐
    } else {
      showEmptyAnimated();                             // 无卡片 → empty 渐显
    }
  }

  /** 文章列表渐隐 → 应用筛选 → 渐显（带错峰） */
  function filterCardsAnimated(callback) {
    if (reduceMotion()) { callback(); return; }

    const token = ++cardFadeToken;
    clearTimeout(cardFadeTimer);

    // 应用筛选后让新出现的卡片播入场动画（错峰）
    const reveal = () => {
      if (token !== cardFadeToken) return;

      callback();

      cards.forEach((c) => {
        c.classList.remove('is-leaving', 'is-entering', 'is-fade-out', 'is-fade-back');
      });
      const nowVisible = cards.filter((c) => !c.hidden);
      let i = 0;
      nowVisible.forEach((c) => {
        c.classList.add('is-fade-in');
        c.style.setProperty('--i', String(Math.min(i++, 8)));
      });

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (token !== cardFadeToken) return;
          nowVisible.forEach((c) => {
            c.classList.remove('is-fade-in');
            c.classList.add('is-fade-back');
          });
        });
      });
    };

    const visible = cards.filter((c) => !c.hidden);

    // 当前没有可见卡片（空状态）时没有内容可渐隐，
    // 仍要走 reveal，让清除标签后出现的卡片播入场动画。
    if (!visible.length) {
      reveal();
      return;
    }

    cards.forEach((c) => {
      c.classList.remove('is-leaving', 'is-entering', 'is-fade-in', 'is-fade-back');
    });
    visible.forEach((c) => c.classList.add('is-fade-out'));

    cardFadeTimer = setTimeout(reveal, 190);
  }

  // 统一更新
  function update(sync, animate) {
    tabs.forEach((tab) => {
      tab.setAttribute('aria-pressed', String(tab.dataset.category === state.category));
    });

    renderChips(animate);
    renderOptions(animate);

    if (animate) {
      filterCardsAnimated(() => applyCardFilter());
    } else {
      applyCardFilter();
    }

    if (sync) syncUrl();
  }

  // 分类切换（滑动动画）
  function clearSwitchClasses() {
    cards.forEach((card) => {
      card.classList.remove(
        'is-leaving', 'is-entering', 'is-fade-out', 'is-fade-in', 'is-fade-back'
      );
      card.style.removeProperty('--enter-delay');
    });
  }

  /* 入场：按序号错峰 22ms 上浮淡入（与标签筛选同一套语言），
     动画结束后摘类并清掉延迟，免得后续 hover / 筛选过渡被残留延迟拖慢 */
  function animateIn(direction) {
    const visible = cards.filter((card) => !card.hidden);
    if (!visible.length) return;
    content.style.setProperty('--switch-dir', String(direction));
    visible.forEach((card, i) => {
      card.style.setProperty('--enter-delay', `${Math.min(i, 8) * 22}ms`);
      card.classList.add('is-entering');
    });
    window.clearTimeout(enterTimer);
    enterTimer = window.setTimeout(() => {
      visible.forEach((card) => {
        card.classList.remove('is-entering');
        card.style.removeProperty('--enter-delay');
      });
    }, 340 + Math.min(visible.length - 1, 8) * 22 + 120);
  }

  function applyCategory(category) {
    if (category === state.category) return;

    const prevIndex = tabs.findIndex((tab) => tab.dataset.category === state.category);
    const nextIndex = tabs.findIndex((tab) => tab.dataset.category === category);
    const direction = nextIndex >= prevIndex ? 1 : -1;

    if (reduceMotion()) {
      state.category = category;
      update(true, false);
      return;
    }

    clearTimeout(switchTimer);
    clearTimeout(cardFadeTimer);
    clearTimeout(resizeTimer);
    cardFadeToken++;
    clearSwitchClasses();
    content.style.setProperty('--switch-dir', String(direction));

    /* 高度 FLIP：先把容器钉在当前高度，新内容排好后再放开到新高度。
       否则 13 张变 2 张时页面会“啪”地少掉 1000px，
       比淡入淡出本身更像卡了一下。 */
    const fromHeight = content.getBoundingClientRect().height;
    content.classList.add('is-resizing');
    content.style.height = fromHeight + 'px';

    cards
      .filter((card) => !card.hidden)
      .forEach((card) => card.classList.add('is-leaving'));

    switchTimer = setTimeout(() => {
      state.category = category;
      update(true, false);
      clearSwitchClasses();

      // 先释放高度量出真实值，再钉回旧高、下一帧过渡到新高
      content.style.height = '';
      const toHeight = content.getBoundingClientRect().height;
      content.style.height = fromHeight + 'px';
      void content.offsetHeight;
      content.style.height = toHeight + 'px';

      animateIn(direction);

      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        content.classList.remove('is-resizing');
        content.style.height = '';
      }, 380);
    }, 150);
  }

  // 面板开关
  function openPanel() {
    clearTimeout(closeTimer);
    panel.hidden = false;
    void panel.offsetWidth;
    panel.classList.add('is-open');
    field.setAttribute('aria-expanded', 'true');
  }

  function closePanel() {
    if (panel.hidden) return;
    panel.classList.remove('is-open');
    field.setAttribute('aria-expanded', 'false');
    closeTimer = setTimeout(() => {
      panel.hidden = true;
    }, 200);
  }

  function togglePanel() {
    if (panel.classList.contains('is-open')) closePanel();
    else openPanel();
  }

  // 事件绑定
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      applyCategory(tab.dataset.category);
    });
  });

  options.forEach((opt) => {
    opt.addEventListener('click', () => {
      if (state.tags.size >= MAX_TAGS) return;
      if (!state.tags.has(opt.dataset.tag)) {
        state.tags.add(opt.dataset.tag);
        update(true, true);
      }
    });
  });

  chipsWrap.addEventListener('click', (event) => {
    const chip = event.target.closest('.tag-chip');
    if (!chip) return;
    event.stopPropagation();
    const removeBtn = event.target.closest('.tag-chip-remove');
    if (!removeBtn) return;
    state.tags.delete(removeBtn.dataset.tag);
    update(true, true);
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (!state.tags.size) return;
      state.tags.clear();
      update(true, true);
    });
  }

  field.addEventListener('click', (event) => {
    if (event.target.closest('.tag-chip')) return;
    togglePanel();
  });

  field.addEventListener('keydown', (event) => {
    if (event.target !== field) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      togglePanel();
    }
  });

  document.addEventListener('click', (event) => {
    if (!root.isConnected || panel.hidden || root.contains(event.target)) return;
    closePanel();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) closePanel();
  });

  // 初始化
  update(false);
  initialized = true;          // 后续更新才播 empty 动画
  if (urlTagsClamped) syncUrl();
}




/* =========================
   代码框组件
========================= */
function smartEscapeHTML(str, lang) {
  if (lang === 'html') {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
  let processed = str.replace(/<\/([a-zA-Z0-9]+)>/gi, '');
  processed = processed.replace(/<([a-zA-Z][a-zA-Z0-9_:.+/ -]*)([^>]*)>/gi, (match, tagName, attrs) => {
    return `&lt;${tagName}${attrs}&gt;`;
  });
  return processed;
}

function initCodeBoxes() {
  const codeBoxes = document.querySelectorAll('code-box');
  if (codeBoxes.length === 0) return;

  const pendingHighlight = [];

  codeBoxes.forEach((box) => {
    if (box.getAttribute('data-initialized') === 'true') return;

    const originalCode = box.innerHTML.trim();
    const lang = box.getAttribute('data-lang') || 'plaintext';
    const escapedCode = smartEscapeHTML(originalCode, lang);

    box.innerHTML = `
      <div class="code-box-header">
        <span class="code-lang">${lang}</span>
        <button class="copy-btn" title="复制代码">复制</button>
      </div>
      <div class="code-box-content">
        <pre><code class="language-${lang}">${escapedCode}</code></pre>
      </div>
    `;

    const codeElement = box.querySelector('code');
    if (codeElement) pendingHighlight.push(codeElement);

    const copyBtn = box.querySelector('.copy-btn');
    copyBtn.addEventListener('click', () => {
      const textToCopy = codeElement.textContent;
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(textToCopy).then(() => {
          copyBtn.textContent = '已复制';
          setTimeout(() => { copyBtn.textContent = '复制'; }, 2000);
        });
      } else {
        fallbackCopyText(textToCopy, copyBtn);
      }
    });

    box.setAttribute('data-initialized', 'true');
  });

  // 代码高亮放在最后按需加载：没有 <code-box> 的页面永远不下载 highlight.js
  if (pendingHighlight.length === 0) return;
  ensureHighlight().then((hljs) => {
    if (!hljs) return;
    pendingHighlight.forEach((codeEl) => {
      if (!codeEl.isConnected || codeEl.dataset.highlighted === 'true') return;
      try {
        hljs.highlightElement(codeEl);
      } catch (err) {
        // 单个块失败不影响其它块
      }
    });
    pendingHighlight.length = 0;
  });
}

/* 按需加载脚本：同源、只加载一次、带超时 */
function loadScriptOnce(src, timeout = 15000) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-lazy-src="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === 'true') return resolve();
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('加载失败: ' + src)), { once: true });
      return;
    }

    const el = document.createElement('script');
    el.src = src;
    el.async = true;
    el.dataset.lazySrc = src;

    const timer = setTimeout(() => reject(new Error('超时: ' + src)), timeout);

    el.addEventListener('load', () => {
      clearTimeout(timer);
      el.dataset.loaded = 'true';
      resolve();
    }, { once: true });
    el.addEventListener('error', () => {
      clearTimeout(timer);
      reject(new Error('加载失败: ' + src));
    }, { once: true });

    document.head.appendChild(el);
  });
}

/* 仓库里只自托管了 javascript 语言包，其它语言让 hljs 自行降级 */
const HIGHLIGHT_PACKS = { javascript: 'javascript', js: 'javascript' };
let highlightPromise = null;

function ensureHighlight() {
  if (window.hljs) return Promise.resolve(window.hljs);
  if (highlightPromise) return highlightPromise;

  highlightPromise = loadScriptOnce(CONFIG.HIGHLIGHT_BASE + 'highlight.min.js')
    .then(() => {
      const langs = new Set();
      document.querySelectorAll('code-box[data-lang]').forEach((box) => {
        const lang = (box.getAttribute('data-lang') || '').toLowerCase();
        const pack = HIGHLIGHT_PACKS[lang];
        if (pack) langs.add(pack);
      });
      return Promise.all(
        Array.from(langs).map((pack) =>
          loadScriptOnce(CONFIG.HIGHLIGHT_BASE + pack + '.min.js').catch(() => {})
        )
      );
    })
    .then(() => window.hljs || null)
    .catch((err) => {
      console.warn('代码高亮加载失败，已降级为纯文本:', err);
      return null;
    });

  return highlightPromise;
}

function fallbackCopyText(text, copyBtn) {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.opacity = '0';
  document.body.appendChild(textArea);
  textArea.select();
  try {
    const successful = document.execCommand('copy');
    if (successful) {
      copyBtn.textContent = '已复制';
      setTimeout(() => { copyBtn.textContent = '复制'; }, 2000);
    }
  } catch (err) {
    copyBtn.textContent = '复制失败';
    setTimeout(() => { copyBtn.textContent = '复制'; }, 2000);
  }
  document.body.removeChild(textArea);
}




/* =========================
   Giscus
========================= */
/** 筑紫A丸字体是否开启（以 <html> 上的 class 为准，单一真相源） */
function isCustomFontEnabled() {
  return document.documentElement.classList.contains('custom-font');
}

/**
 * 评论区主题路径。
 * giscus 跑在 giscus.app 的 iframe 里，读不到页面的 class 和 localStorage，
 * 所以"是否用筑紫A丸"只能通过主题文件区分：
 * 基础主题默认系统字体，`*-myfont.css` 变体才带 @font-face。
 */
function getGiscusThemePath() {
  const color = (typeof ColorThemeManager !== 'undefined')
    ? ColorThemeManager.getColor()
    : 'blue';

  const isDark = (() => {
    const theme = ThemeManager.getTheme();
    if (theme === 'dark') return true;
    if (theme === 'light') return false;
    return prefersDarkMQ.matches;
  })();

  let themePath;
  if (color === 'blue') {
    themePath = isDark ? CONFIG.GISCUS_BLUE_DARK_THEME : CONFIG.GISCUS_BLUE_LIGHT_THEME;
  } else if (color === 'green') {
    themePath = isDark ? CONFIG.GISCUS_GREEN_DARK_THEME : CONFIG.GISCUS_GREEN_LIGHT_THEME;
  } else if (color === 'yellow') {
    themePath = isDark ? CONFIG.GISCUS_YELLOW_DARK_THEME : CONFIG.GISCUS_YELLOW_LIGHT_THEME;
  } else {
    themePath = isDark ? CONFIG.GISCUS_DARK_THEME : CONFIG.GISCUS_LIGHT_THEME;
  }
  return isCustomFontEnabled() ? themePath.replace(/\.css$/, '-myfont.css') : themePath;
}

/** 本地预览主机（localhost / 回环 / 私有网段） */
function isLocalGiscusPreview() {
  const host = location.hostname;
  return host === 'localhost' ||
    host === '::1' ||
    host === '[::1]' ||
    host === '0.0.0.0' ||
    host.endsWith('.localhost') ||
    /^127\./.test(host) ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host);
}

const giscusThemeDataCache = new Map();

/**
 * 本地预览时，giscus.app 的 iframe 无法读取 http://127.0.0.1 上的 CSS
 * （Chrome 的 Local Network Access 会拦截），所以先读取本地 CSS 内容，
 * 再以 data: URL 交给 giscus；线上仍直接引用当前域名的 /styles/*.css。
 */
function getLocalGiscusDataUrl(themePath) {
  // 本地预览不加载 -myfont 变体：字体文件同样在本地，giscus.app 无法跨域读取
  const localPath = themePath.replace(/-myfont\.css$/, '.css');
  if (giscusThemeDataCache.has(localPath)) return giscusThemeDataCache.get(localPath);

  const promise = fetch(localPath, { cache: 'no-store' })
    .then((res) => {
      if (!res.ok) throw new Error('giscus theme load failed: ' + res.status);
      return res.text();
    })
    .then((css) => {
      const bytes = new TextEncoder().encode(css);
      let binary = '';
      for (const byte of bytes) binary += String.fromCharCode(byte);
      return 'data:text/css;base64,' + btoa(binary);
    });

  promise.catch(() => giscusThemeDataCache.delete(localPath));
  giscusThemeDataCache.set(localPath, promise);
  return promise;
}

async function getGiscusThemeUrl() {
  const path = getGiscusThemePath();
  if (!isLocalGiscusPreview()) {
    return new URL(path, location.origin).href;
  }
  try {
    return await getLocalGiscusDataUrl(path);
  } catch (err) {
    console.warn('本地 Giscus 主题加载失败，退回当前站点地址:', err);
    return new URL(path, location.origin).href;
  }
}

async function updateGiscusTheme() {
  const iframe = document.querySelector('iframe.giscus-frame');
  if (!iframe) return;
  const theme = await getGiscusThemeUrl();
  if (!iframe.isConnected) return;
  iframe.contentWindow.postMessage({
    giscus: { setConfig: { theme } }
  }, 'https://giscus.app');
}

/**
 * giscus 讨论串标识。
 * 文章 / 视频迁入 /articles、/videos 后页面路径变了，
 * 但旧评论是按迁移前的 pathname 建的；这里还原旧规则：
 * 去掉 /articles 或 /videos 前缀，再去掉开头的 / 和扩展名，
 * 根路径固定为 index。这样旧讨论串不会丢。
 */
function giscusTerm(pathname) {
  const p = pathname || location.pathname;
  const legacyPath = p.replace(/^\/(?:articles|videos)(?=\/)/, '');
  if (legacyPath.length < 2) return 'index';
  return legacyPath.replace(/^\//, '').replace(/\.\w+$/, '');
}

let giscusContextSeq = 0;

async function updateGiscusContext(newPath) {
  const iframe = document.querySelector('iframe.giscus-frame');
  if (!iframe) return;
  const seq = ++giscusContextSeq;
  const term = giscusTerm(newPath || location.pathname);
  const theme = await getGiscusThemeUrl();
  if (seq !== giscusContextSeq) return;
  const currentIframe = document.querySelector('iframe.giscus-frame');
  if (!currentIframe) return;
  currentIframe.contentWindow.postMessage({
    giscus: {
      setConfig: {
        theme: theme,
        term: term
      }
    }
  }, 'https://giscus.app');
}

let giscusInitSeq = 0;

async function initGiscus(targetPath) {
  const container = document.querySelector('.giscus');
  if (!container) return;
  const initSeq = ++giscusInitSeq;

  const oldScript = document.querySelector('script[data-giscus]');
  if (oldScript) oldScript.remove();
  container.querySelectorAll('iframe').forEach(f => f.remove());
  container.querySelectorAll('.giscus-error').forEach(e => e.remove());

  // 清除上一轮的定时器
  if (window.__giscusTimeoutTimer) { clearTimeout(window.__giscusTimeoutTimer); }

  const themeUrl = await getGiscusThemeUrl();
  if (initSeq !== giscusInitSeq || !container.isConnected) return;

  const script = document.createElement('script');
  script.src = '/js/giscus-client.js';
  script.setAttribute('data-repo', CONFIG.GISCUS_REPO);
  script.setAttribute('data-repo-id', CONFIG.GISCUS_REPO_ID);
  script.setAttribute('data-category', CONFIG.GISCUS_CATEGORY);
  script.setAttribute('data-category-id', CONFIG.GISCUS_CATEGORY_ID);
  script.setAttribute('data-mapping', 'specific');
  script.setAttribute('data-term', giscusTerm(targetPath));
  script.setAttribute('data-strict', '0');
  script.setAttribute('data-reactions-enabled', '1');
  script.setAttribute('data-emit-metadata', '0');
  script.setAttribute('data-input-position', 'bottom');
  script.setAttribute('data-theme', themeUrl);
  script.setAttribute('data-lang', 'zh-CN');
  script.setAttribute('crossorigin', 'anonymous');
  script.async = true;
  script.dataset.giscus = 'true';

  container.innerHTML = '';
  container.appendChild(script);

  // 等待 iframe 创建并监听加载状态
  let handled = false;

  function showError() {
    if (handled) return;
    handled = true;
    if (giscusObserver) giscusObserver.disconnect();
    clearTimeout(window.__giscusTimeoutTimer);

    // 移除已有的 iframe 和加载中状态
    container.querySelectorAll('iframe').forEach(f => f.remove());
    container.classList.remove('giscus-loading');

    if (container.querySelector('.giscus-error')) return;

    const errDiv = document.createElement('div');
    errDiv.className = 'giscus-error';
    errDiv.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<circle cx="12" cy="12" r="10"/>' +
        '<line x1="12" y1="8" x2="12" y2="12"/>' +
        '<line x1="12" y1="16" x2="12.01" y2="16"/>' +
      '</svg>' +
      '<p class="giscus-error-title">评论区加载失败</p>' +
      '<p class="giscus-error-desc">网络连接异常，请稍后再试</p>' +
      '<button class="giscus-error-btn">重新加载</button>';
    container.appendChild(errDiv);
    // 用事件监听代替内联 onclick，以便 CSP 无需放开 script-src 'unsafe-inline'
    const retryBtn = errDiv.querySelector('.giscus-error-btn');
    if (retryBtn) retryBtn.addEventListener('click', () => initGiscus());
  }

  function onSuccess() {
    if (handled) return;
    handled = true;
    if (giscusObserver) giscusObserver.disconnect();
    clearTimeout(window.__giscusTimeoutTimer);
    container.classList.remove('giscus-loading');
  }

  container.classList.add('giscus-loading');

  // 用 MutationObserver 监听 iframe 插入
  let giscusObserver = null;

  const bindIframe = () => {
    const iframe = container.querySelector('iframe.giscus-frame');
    if (!iframe) return false;

    if (giscusObserver) {
      giscusObserver.disconnect();
      giscusObserver = null;
    }

    // 检查 iframe 是否已加载完成
    try {
      if (iframe.contentWindow && iframe.contentDocument && iframe.contentDocument.readyState === 'complete') {
        onSuccess();
        return true;
      }
    } catch (e) { /* 跨域正常 */ }

    iframe.addEventListener('load', () => {
      onSuccess();
    });

    iframe.addEventListener('error', () => {
      showError();
    });
    return true;
  };

  if (!bindIframe()) {
    giscusObserver = new MutationObserver(() => {
      bindIframe();
    });
    giscusObserver.observe(container, { childList: true, subtree: true });
  }

  // 10 秒超时
  window.__giscusTimeoutTimer = setTimeout(() => {
    if (handled) return;
    // iframe 存在但仍未 load
    const iframe = container.querySelector('iframe.giscus-frame');
    if (!iframe) {
      showError();
    }
    // iframe 存在但没 load 再等 5 秒
    window.__giscusTimeoutTimer = setTimeout(() => {
      if (!handled) showError();
    }, 5000);
  }, 10000);
}




/* =========================
   涟漪效果
========================= */
function addRippleEffect() {
  if (document.body.dataset.rippleGlobalBound === 'true') return;
  document.body.dataset.rippleGlobalBound = 'true';

  const RIPPLE_FADE_MS = 360;
  const activeRipples = new Map();

  const rippleSelector = `
    .sidebar a,
    .footer a,
    .li-a,
    .card,
    .home-link-card,
    .home-section-more,
    .settings-button,
    .close-button,
    .button,
    .list-item,
    .spa-link-home,
    .project,
    .article-nav a,
    .article-tag,
    .category-tab,
    .tag-filter-field,
    .tag-option,
    .select-field,
    .select-option,
    .tag-chip-remove,
    .tag-filter-clear,
    #xf-MusicPlayer .xf-switchPlayer,
    #xf-MusicPlayer .xf-previousSong,
    #xf-MusicPlayer .xf-playbackControl,
    #xf-MusicPlayer .xf-nextSong,
    #xf-MusicPlayer .xf-playlistBtn,
    #xf-MusicPlayer .xf-songsItem
  `;

  // 为所有匹配元素补定位；不在这里写 overflow，
  // 否则命中区会被永久裁剪
  document.querySelectorAll(rippleSelector).forEach(el => {
    if (el.dataset.rippleStyled === 'true') return;
    el.dataset.rippleStyled = 'true';
    if (window.getComputedStyle(el).position === 'static') el.style.position = 'relative';
  });

  function restoreClip(state) {
    if (state.clip && !state.target.querySelector('.ripple')) {
      state.target.style.overflow = '';
    }
  }

  function removeRipple(state) {
    if (!state || state.done) return;
    state.done = true;
    clearTimeout(state.fadeTimer);
    state.circle.remove();
    restoreClip(state);
  }

  function fadeRipple(state) {
    if (!state || state.done || state.fading) return;
    state.fading = true;
    state.circle.classList.add('is-releasing');
    state.fadeTimer = setTimeout(() => removeRipple(state), RIPPLE_FADE_MS);
  }

  function releaseRipple(state) {
    if (!state || state.released) return;
    state.released = true;
    // 快速点击也立即开始渐隐，不等待扩散结束
    fadeRipple(state);
  }

  function releaseAll() {
    activeRipples.forEach((state) => releaseRipple(state));
    activeRipples.clear();
  }

  document.body.addEventListener('pointerdown', (e) => {
    // 动画关闭时禁用水波纹
    if (document.documentElement.classList.contains('animations-off')) return;
    const target = e.target.closest(rippleSelector);
    if (!target) return;

    if (target.dataset.rippleStyled !== 'true') {
      target.dataset.rippleStyled = 'true';
      if (window.getComputedStyle(target).position === 'static') target.style.position = 'relative';
    }

    // 同一根手指/鼠标再次按下，或同一目标上有旧波纹时，先收掉旧的
    activeRipples.forEach((state, id) => {
      if (id === e.pointerId || state.target === target) {
        removeRipple(state);
        activeRipples.delete(id);
      }
    });
    target.querySelectorAll('.ripple').forEach((el) => el.remove());

    // 仅在波纹存续期间裁剪，避免常驻 overflow:hidden 吃掉命中区；
    // 元素若已用 clip-path 定了形状（如播放器圆形按钮），就不要再叠加矩形边框裁剪
    const targetStyle = window.getComputedStyle(target);
    const clip = targetStyle.overflow !== 'hidden' && targetStyle.clipPath === 'none';
    if (clip) target.style.overflow = 'hidden';

    const rect = target.getBoundingClientRect();
    const diameter = Math.max(rect.width, rect.height);
    const radius = diameter / 2;

    const circle = document.createElement('span');
    circle.className = 'ripple';
    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${e.clientX - rect.left - radius}px`;
    circle.style.top = `${e.clientY - rect.top - radius}px`;
    target.appendChild(circle);

    const state = {
      target,
      circle,
      clip,
      released: false,
      fading: false,
      done: false,
      fadeTimer: 0,
    };

    // 先让初始态（scale .25）落地，再加 class 触发扩散
    void circle.offsetWidth;
    circle.classList.add('is-active');

    activeRipples.set(e.pointerId, state);
  });

  document.addEventListener('pointerup', (e) => {
    const state = activeRipples.get(e.pointerId);
    if (!state) return;
    activeRipples.delete(e.pointerId);
    releaseRipple(state);
  });

  document.addEventListener('pointercancel', (e) => {
    const state = activeRipples.get(e.pointerId);
    if (!state) return;
    activeRipples.delete(e.pointerId);
    releaseRipple(state);
  });

  window.addEventListener('blur', releaseAll);
}




/* =========================
   设置弹窗
========================= */
/* =========================
   自定义下拉（与 .tag-filter 同一套 JS 逻辑）
========================= */
/**
 * 把 .select-wrap 变成可弹出的下拉。
 * 面板挂在 body 上：设置弹窗的 .settings-content 会滚动裁切，
 * 面板若留在里面会被截断。
 */
function createSelectField(wrap, { onChange } = {}) {
  const field = wrap && wrap.querySelector('.select-field');
  const panel = wrap && wrap.querySelector('.select-panel');
  const valueEl = wrap && wrap.querySelector('.select-field-value');
  const options = wrap ? Array.from(wrap.querySelectorAll('.select-option')) : [];
  if (!field || !panel || !valueEl || !options.length) return null;

  document.body.appendChild(panel);

  let closeTimer = 0;
  let opened = false;
  let disabled = false;
  let current = options[0].dataset.value;
  const self = { close: closePanel };   // 给“互斥关闭”用，closePanel 是函数声明会提升

  const optionOf = (value) => options.find((opt) => opt.dataset.value === value) || null;

  /** 按触发框位置摆放面板（下方不够高时向上翻） */
  function place() {
    const rect = field.getBoundingClientRect();
    // 96 而不是 120：移动端触发框只有 96px，面板再宽就会横出触发框、被夹到右边
    panel.style.minWidth = Math.max(Math.round(rect.width), 96) + 'px';
    const panelH = panel.offsetHeight;
    const flip = rect.bottom + panelH + 12 > window.innerHeight && rect.top > panelH + 12;
    panel.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - panel.offsetWidth - 8)) + 'px';
    panel.classList.toggle('is-reverse', flip);
    if (flip) {
      panel.style.top = 'auto';
      panel.style.bottom = window.innerHeight - rect.top + 6 + 'px';
    } else {
      panel.style.bottom = 'auto';
      panel.style.top = rect.bottom + 6 + 'px';
    }
  }

  function openPanel() {
    if (disabled || opened) return;
    // 设置弹窗里有两个下拉：开一个先收起另一个
    openSelectFields.forEach((item) => { if (item !== self) item.close(); });
    openSelectFields.add(self);
    clearTimeout(closeTimer);
    opened = true;
    panel.hidden = false;
    place();
    requestAnimationFrame(() => {
      if (opened) panel.classList.add('is-open');
    });
    field.setAttribute('aria-expanded', 'true');
  }

  function closePanel() {
    if (!opened) return;
    opened = false;
    openSelectFields.delete(self);
    panel.classList.remove('is-open');
    field.setAttribute('aria-expanded', 'false');
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => {
      if (!opened) panel.hidden = true;
    }, 180);
  }

  function toggle() {
    if (opened) closePanel();
    else openPanel();
  }

  function setValue(value, silent) {
    const opt = optionOf(value);
    if (!opt) return;
    current = value;
    valueEl.textContent = opt.textContent.trim();
    options.forEach((item) => {
      const on = item === opt;
      item.setAttribute('aria-selected', on ? 'true' : 'false');
      item.classList.toggle('is-selected', on);
    });
    if (!silent) onChange && onChange(value);
  }

  function setDisabled(state) {
    disabled = !!state;
    field.classList.toggle('is-disabled', disabled);
    field.setAttribute('aria-disabled', disabled ? 'true' : 'false');
    if (disabled) closePanel();
  }

  field.addEventListener('click', toggle);

  field.addEventListener('keydown', (event) => {
    if (event.target !== field) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggle();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      openPanel();
      const opt = optionOf(current);
      if (opt) opt.focus();
    }
  });

  panel.addEventListener('click', (event) => {
    const opt = event.target.closest('.select-option');
    if (!opt) return;
    setValue(opt.dataset.value);
    closePanel();
    field.focus();
  });

  panel.addEventListener('keydown', (event) => {
    const index = options.indexOf(document.activeElement);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const next = event.key === 'ArrowDown'
        ? (index + 1) % options.length
        : (index - 1 + options.length) % options.length;
      options[next].focus();
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      options[event.key === 'Home' ? 0 : options.length - 1].focus();
    } else if (event.key === 'Tab') {
      closePanel();
    }
  });

  document.addEventListener('click', (event) => {
    if (!opened) return;
    if (field.contains(event.target) || panel.contains(event.target)) return;
    closePanel();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !opened) return;
    closePanel();
    field.focus();
    // 别把 Esc 继续传下去，否则会把整个设置弹窗也关掉
    event.stopImmediatePropagation();
  });

  window.addEventListener('resize', () => { if (opened) place(); });
  document.addEventListener('scroll', () => { if (opened) place(); }, true);

  setValue(current, true);
  setDisabled(false);

  return Object.assign(self, {
    el: field,
    open: openPanel,
    close: closePanel,
    isOpen: () => opened,
    getValue: () => current,
    setValue: (value) => setValue(value, true),
    setDisabled,
    isDisabled: () => disabled
  });
}

function createSettingsDialog() {
  if (document.querySelector('.settings-dialog')) return;

  const dialogHTML = `
    <div class="settings-dialog" id="settingsDialog" aria-hidden="true">
      <div class="dialog-overlay"></div>
      <div class="settings-panel" role="dialog" aria-modal="true" aria-labelledby="settings-title">
        <div class="settings-header">
          <h2 id="settings-title">设置</h2>
          <button class="close-button" aria-label="关闭设置" id="closeSettingsBtn">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        </div>
        <div class="settings-content">
          <h3 class="settings-group-title">外观</h3>
          <div class="list-item">
            <svg class="settings-item-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8.1,21.21q-1.82-0.79-3.17-2.14Q3.58,17.73 2.79,15.9T2,12Q2,9.92 2.79,8.1Q3.58,6.27 4.93,4.93Q6.28,3.57 8.1,2.79Q9.93,2 12,2t3.9,0.79t3.17,2.14q1.35,1.35 2.14,3.17Q22,9.92 22,12t-0.79,3.9t-2.14,3.17q-1.35,1.35-3.17,2.14T12,22q-2.07,0-3.9-0.79ZM13,19.93q2.98-0.38 4.99-2.61T20,12q0-3.08-2.01-5.31T13,4.07V19.93Z"/>
            </svg>
            <span>
              <div class="item-label">主题模式</div>
              <div class="item-supporting">浅色 / 深色外观</div>
            </span>
            <div class="select-wrap" id="themeWrap">
              <div class="select-field" id="themeField" role="button" tabindex="0" aria-haspopup="listbox"
                aria-expanded="false" aria-controls="themePanel" aria-label="主题模式">
                <span class="select-field-value">跟随系统</span>
                <svg class="select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="m6 9 6 6 6-6"></path>
                </svg>
              </div>
              <div class="select-panel" id="themePanel" role="listbox" aria-label="主题模式" hidden>
                <button type="button" class="select-option" role="option" data-value="auto" aria-selected="false">跟随系统</button>
                <button type="button" class="select-option" role="option" data-value="light" aria-selected="false">浅色模式</button>
                <button type="button" class="select-option" role="option" data-value="dark" aria-selected="false">深色模式</button>
              </div>
            </div>
          </div>
          <div class="list-item theme-picker-item">
            <svg class="settings-item-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12,22q-2.05,0-3.88-0.79Q6.3,20.43 4.94,19.06Q3.58,17.7 2.79,15.88T2,12Q2,9.92 2.81,8.1q0.81-1.83 2.2-3.17Q6.4,3.57 8.25,2.79T12.2,2q2,0 3.78,0.69t3.11,1.9t2.13,2.88Q22,9.13 22,11.05q0,2.88-1.75,4.41T16,17H14.15q-0.22,0-0.31,0.13T13.75,17.4q0,0.3 0.38,0.86t0.38,1.29q0,1.25-0.69,1.85T12,22Zm0-10ZM7.58,12.58Q8,12.15 8,11.5T7.58,10.43T6.5,10T5.43,10.43T5,11.5t0.43,1.07T6.5,13t1.08-0.43Zm3-4Q11,8.15 11,7.5T10.58,6.43T9.5,6T8.43,6.43T8,7.5T8.43,8.57T9.5,9t1.08-0.43Zm5,0Q16,8.15 16,7.5T15.58,6.43T14.5,6T13.43,6.43T13,7.5t0.43,1.07T14.5,9t1.08-0.43Zm3,4Q19,12.15 19,11.5t-0.43-1.08T17.5,10t-1.07,0.42T16,11.5t0.43,1.07T17.5,13t1.07-0.43ZM12,20q0.23,0 0.36-0.13t0.14-0.32q0-0.35-0.38-0.82T11.75,17.3q0-1.05 0.73-1.68T14.25,15H16q1.65,0 2.82-0.96T20,11.05q0-3.03-2.31-5.04T12.2,4Q8.8,4 6.4,6.32T4,12q0,3.32 2.34,5.66T12,20Z"/>
            </svg>
            <span>
              <div class="item-label">主题颜色</div>
              <div class="item-supporting">MD3 全局主题色</div>
            </span>
            <span class="theme-color-options">
              <span class="theme-color-btn pink" data-color="pink"></span>
              <span class="theme-color-btn blue" data-color="blue"></span>
              <span class="theme-color-btn green" data-color="green"></span>
              <span class="theme-color-btn yellow" data-color="yellow"></span>
            </span>
          </div>
          <h3 class="settings-group-title">功能</h3>
          <div class="list-item">
            <svg class="settings-item-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12,21l-1.45-1.3q-2.53-2.27-4.18-3.92q-1.65-1.65-2.63-2.96Q2.78,11.5 2.39,10.4T2,8.15Q2,5.8 3.58,4.22T7.5,2.65q1.3,0 2.48,0.55T12,4.75q0.85-1 2.03-1.55T16.5,2.65q2.35,0 3.93,1.57T22,8.15q0,1.15-0.39,2.25t-1.36,2.41q-0.97,1.31-2.63,2.96q-1.65,1.65-4.17,3.92L12,21Zm0-2.7q2.4-2.15 3.95-3.69t2.45-2.67t1.25-2.03Q20,9.02 20,8.15q0-1.5-1-2.5t-2.5-1q-1.17,0-2.17,0.66q-1,0.66-1.38,1.69h-1.9Q10.68,5.97 9.68,5.31T7.5,4.65q-1.5,0-2.5,1T4,8.15Q4,9.02 4.35,9.91T5.6,11.94t2.45,2.67T12,18.3Zm0-6.83Z"/>
            </svg>
            <span>
              <div class="item-label">桌宠</div>
              <div class="item-supporting" id="mascotSupporting">Neuro 与 Evil</div>
            </span>
            <div class="select-wrap" id="mascotWrap">
              <div class="select-field" id="mascotField" role="button" tabindex="0" aria-haspopup="listbox"
                aria-expanded="false" aria-controls="mascotPanel" aria-label="桌宠">
                <span class="select-field-value">关闭</span>
                <svg class="select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="m6 9 6 6 6-6"></path>
                </svg>
              </div>
              <div class="select-panel" id="mascotPanel" role="listbox" aria-label="桌宠" hidden>
                <button type="button" class="select-option" role="option" data-value="off" aria-selected="false">关闭</button>
                <button type="button" class="select-option" role="option" data-value="neuron" aria-selected="false">仅 Neuro</button>
                <button type="button" class="select-option" role="option" data-value="eviling" aria-selected="false">仅 Evil</button>
                <button type="button" class="select-option" role="option" data-value="both" aria-selected="false">两只都有</button>
              </div>
            </div>
          </div>
          <label class="list-item">
            <svg class="settings-item-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M2,22V4Q2,3.17 2.59,2.59T4,2H15q0.83,0 1.41,0.59T17,4V4.42Q16.4,4.7 15.9,5.1T15,6V4H4V17.18L5.18,16H15V12q0.4,0.5 0.9,0.9T17,13.58V16q0,0.82-0.59,1.41T15,18H6L2,22Zm4-8h4V12H6v2Zm13-2q-1.25,0-2.13-0.88T16,9t0.88-2.13T19,6q0.28,0 0.53,0.05T20,6.18V1h4V3H22V9q0,1.25-0.88,2.13T19,12ZM6,11h7V9H6v2ZM6,8h7V6H6V8ZM4,16V4V6Q4,6.63 4,7.39T4,9t0,1.61Q4,11.38 4,12v4Z"/>
            </svg>
            <span>
              <div class="item-label">隐藏歌词</div>
              <div class="item-supporting">隐藏歌词条</div>
            </span>
            <span class="switch">
              <input type="checkbox" id="hideLyricToggle">
              <span class="slider"></span>
            </span>
          </label>
          <label class="list-item">
            <svg class="settings-item-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M6.4,18H8.5l1.1-3.05h4.8L15.5,18h2.1L13.05,6h-2.1L6.4,18Zm3.8-4.8l1.75-4.95h0.1L13.8,13.2H10.2ZM4,22q-0.82,0-1.41-0.59T2,20V4Q2,3.17 2.59,2.59T4,2H20q0.83,0 1.41,0.59T22,4V20q0,0.82-0.59,1.41T20,22H4Zm0-2H20V4H4V20ZM4,4V20V4Z"/>
            </svg>
            <span>
              <div class="item-label">筑紫A丸字体</div>
              <div class="item-supporting">首次开启需下载 1 MB</div>
            </span>
            <span class="switch">
              <input type="checkbox" id="customFontToggle">
              <span class="slider"></span>
            </span>
          </label>
          <label class="list-item">
            <svg class="settings-item-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12,16.09q0.95-0.01 1.4-0.69L19,7l-8.4,5.6q-0.68,0.45-0.71,1.38t0.56,1.53T12,16.09ZM12,4q1.48,0 2.84,0.41T17.4,5.65l-1.9,1.2q-0.82-0.42-1.71-0.64T12,6Q8.68,6 6.34,8.34Q4,10.68 4,14q0,1.05 0.29,2.07T5.1,18H18.9q0.57-0.95 0.84-1.98T20,13.9q0-0.9-0.21-1.75T19.15,10.5l1.2-1.9q0.75,1.17 1.19,2.5T22,13.85t-0.32,2.72t-1.02,2.48q-0.28,0.45-0.75,0.7T18.9,20H5.1q-0.53,0-1-0.25t-0.75-0.7q-0.65-1.13-1-2.39T2,14q0-2.08 0.79-3.89T4.94,6.94Q6.3,5.57 8.13,4.79T12,4Zm0.18,7.82Z"/>
            </svg>
            <span>
              <div class="item-label">低性能模式</div>
              <div class="item-supporting">关闭动画、模糊与桌宠</div>
            </span>
            <span class="switch">
              <input type="checkbox" id="animationToggle">
              <span class="slider"></span>
            </span>
          </label>
          <h3 class="settings-group-title">其他</h3>
          <div class="list-item" id="clearCacheBtn">
            <svg class="settings-item-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12.05,20q-3.35,0-5.7-2.32T4,12V11.83l-1.6,1.6L1,12.02l4-4l4,4l-1.4,1.4L6,11.83V12q0,2.5 1.76,4.25T12.05,18q0.65,0 1.28-0.15t1.22-0.45l1.5,1.5q-0.95,0.55-1.95,0.83T12.05,20ZM19,15.98l-4-4l1.4-1.4l1.6,1.6V12q0-2.5-1.76-4.25T11.95,6Q11.3,6 10.68,6.15T9.45,6.6L7.95,5.1Q8.9,4.55 9.9,4.27T11.95,4q3.35,0 5.7,2.32T20,12v0.17l1.6-1.6l1.4,1.4l-4,4Z"/>
            </svg>
            <span class="item-label">清除缓存</span>
          </div>
        </div>
        <div class="settings-footer-actions">
          <button class="button settings-action-btn" id="resetSettingsBtn" aria-label="重置">
            <svg class="settings-action-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" height="24" width="24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M13,15.75v-1.5h4v1.5H13ZM14.5,21V19.75H13v-1.5h1.5V17H16v4H14.5ZM17,19.75v-1.5h4v1.5H17ZM18,17V13h1.5v1.25H21v1.5H19.5V17H18Zm2.78-7H18.7q-0.65-2.2-2.47-3.6T12,5Q9.08,5 7.04,7.04T5,12q0,1.8 0.81,3.3T8,17.75V15h2v6H4V19H6.35Q4.8,17.75 3.9,15.94T3,12q0-1.88 0.71-3.51T5.64,5.64Q6.85,4.42 8.49,3.71T12,3q3.23,0 5.66,1.99Q20.1,6.97 20.78,10Z"/></svg>
            <span class="settings-action-label">重置</span>
          </button>
          <button class="button filled settings-action-btn" id="saveSettingsBtn" aria-label="完成">
            <svg class="settings-action-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" height="24" width="24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M6.7,18L1.05,12.35l1.43-1.4L6.73,15.2l1.4,1.4L6.7,18Zm5.65,0L6.7,12.35l1.4-1.43l4.25,4.25l9.2-9.2l1.4,1.43L12.35,18Zm0-5.65l-1.43-1.4L15.88,6L17.3,7.4l-4.95,4.95Z"/></svg>
            <span class="settings-action-label">完成</span>
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', dialogHTML);

  const dialog = document.getElementById('settingsDialog');
  const overlay = dialog.querySelector('.dialog-overlay');
  const closeBtn = document.getElementById('closeSettingsBtn');
  const saveBtn = document.getElementById('saveSettingsBtn');
  // 主题/桌宠：自定义下拉（面板由 createSelectField 管理）
  const themeField = createSelectField(document.getElementById('themeWrap'), {
    onChange: (value) => ThemeManager.setTheme(value, themeField.el)
  });
  const animationToggle = document.getElementById('animationToggle');
  const hideLyricToggle = document.getElementById('hideLyricToggle');
  const customFontToggle = document.getElementById('customFontToggle');
  const resetBtn = document.getElementById('resetSettingsBtn');
  const mascotField = createSelectField(document.getElementById('mascotWrap'), {
    onChange: (value) => {
      // 低性能模式下下拉是禁用的，这里再挡一道，避免程序化改动绕过锁定
      if (mascotField.isDisabled()) return;
      if (window.__mascot) window.__mascot.setPreference(value);
    }
  });
  mascotFieldRef = mascotField;

  themeFieldRef = themeField;
  themeField.setValue(ThemeManager.getTheme());

  // 整行可点：点行内文字或空白也能开合下拉；点触发框本身仍交给它自己的开关，
  // 避免两边都 toggle 一次又抵消
  [['mascotWrap', mascotField], ['themeWrap', themeField]].forEach(([wrapId, field]) => {
    const row = document.getElementById(wrapId)?.closest('.list-item');
    if (!row) return;
    row.addEventListener('click', (event) => {
      if (event.target.closest('.select-field') || event.target.closest('.select-panel')) return;
      if (field.isDisabled()) return;
      // 拦住冒泡：否则文档级“点外面就关”和 settings-panel 的收起逻辑会立即把它关掉
      event.stopPropagation();
      if (field.isOpen()) field.close();
      else field.open();
    });
  });
  // 低性能模式开关：默认关闭
  animationToggle.checked = localStorage.getItem('low-performance-mode') === 'true';

  animationToggle.addEventListener('change', () => {
    const enabled = animationToggle.checked;
    applyPerformanceMode(enabled);
    localStorage.setItem('low-performance-mode', enabled);
  });

  // 隐藏歌词开关：默认关闭
  hideLyricToggle.checked = localStorage.getItem('hide-lyric') === 'true';
  hideLyricToggle.addEventListener('change', () => {
    const hidden = hideLyricToggle.checked;
    applyLyricVisibility(hidden);
    localStorage.setItem('hide-lyric', hidden);
  });

  // 筑紫A丸字体开关：默认关闭；关闭状态下不会请求 font.woff2
  customFontToggle.checked = localStorage.getItem('custom-font') === 'true';
  customFontToggle.addEventListener('change', () => {
    const enabled = customFontToggle.checked;
    applyCustomFont(enabled);
    localStorage.setItem('custom-font', enabled);
    // 评论区的字体由主题文件决定，已加载时需要重建 iframe 才能换主题
    if (document.querySelector('.giscus iframe')) initGiscus();
  });

  // 桌宠：选项由 js/mascot.js（ESM 模块）负责实际挂载/卸载
  syncMascotLock();

  const closeDialog = () => {
    dialog.classList.remove('open');
    dialog.setAttribute('aria-hidden', 'true');
    // 解锁背景滚动
    document.documentElement.classList.remove('settings-open');
    // 面板挂在 body 上，关弹窗时要一并收起
    if (themeField) themeField.close();
    if (mascotField) mascotField.close();
  };

  overlay.addEventListener('click', closeDialog);
  closeBtn.addEventListener('click', closeDialog);

  saveBtn.addEventListener('click', () => {
    // 深浅色切换：ripple 从 themeSelect 扩散
    ThemeManager.setTheme(themeField.getValue(), themeField.el);
    localStorage.setItem('low-performance-mode', animationToggle.checked);
    // 锁定状态下下拉框显示的是被强制写入的 off，不能把它当成用户选择存起来，
    // 否则关闭低性能模式后就再也恢复不了原来的桌宠了
    if (!mascotField.isDisabled() && window.__mascot) {
      window.__mascot.setPreference(mascotField.getValue());
    }
    closeDialog();
  });

  resetBtn.addEventListener('click', () => {
    themeField.setValue('auto');
    animationToggle.checked = false;
    applyPerformanceMode(false);
    hideLyricToggle.checked = false;
    applyLyricVisibility(false);
    customFontToggle.checked = false;
    applyCustomFont(false);
    if (window.__mascot) window.__mascot.reset();
    syncMascotLock();
  });

  dialog.querySelector('.settings-panel').addEventListener('click', (e) => e.stopPropagation());

  // .settings-panel 会拦掉 click 冒泡，文档级“点外部关闭”收不到，
  // 所以点弹窗内其它地方时在这里手动收起展开着的下拉。
  // 注意要绑在 .settings-panel 自身：绑在 dialog 上会被 stopPropagation 挡住
  const settingsPanel = dialog.querySelector('.settings-panel');
  settingsPanel.addEventListener('click', (event) => {
    if (event.target.closest('.select-field') || event.target.closest('.select-panel')) return;
    if (themeField) themeField.close();
    if (mascotField) mascotField.close();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && dialog.classList.contains('open')) {
      closeDialog();
    }
  });

  document.getElementById('clearCacheBtn').addEventListener('click', () => {
    if (confirm('确定清除所有缓存数据吗？？')) {
      localStorage.clear();
      ThemeManager.setTheme('auto', themeField.el);
      themeField.setValue('auto');
      animationToggle.checked = false;
      applyPerformanceMode(false);
      hideLyricToggle.checked = false;
      applyLyricVisibility(false);
      customFontToggle.checked = false;
      applyCustomFont(false);
      if (window.__mascot) window.__mascot.reset();
      syncMascotLock();
      alert('缓存已清除');
    }
  });

  // 颜色切换：ripple 从被点的 .theme-color-btn 扩散
  document.querySelectorAll('.theme-color-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const color = btn.dataset.color;
      ColorThemeManager.setColor(color, btn);
    });
  });

  window.addEventListener('popstate', closeDialog);

  addRippleEffect();
}

//低性能模式
function applyPerformanceMode(enabled) {
  // 去除动画与模糊
  document.documentElement.classList.toggle('animations-off', enabled);
  document.documentElement.classList.toggle('no-blur', enabled);
  // 同步更新图片查看器：Viewer 依赖 transitionend 回调，
  // 低性能模式下必须将 transition 设为 false，否则图片无法渲染/无法关闭
  if (window.__viewerInstances) {
    window.__viewerInstances.forEach(v => {
      v.options.transition = !enabled;
    });
  }
  if (enabled) {
    // 清理页面上残留的水波纹元素
    document.querySelectorAll('.ripple').forEach(el => el.remove());
  }
  // 低性能模式强制关闭桌宠，并锁住设置里的下拉框
  syncMascotLock();
}

// 隐藏歌词
function applyLyricVisibility(hidden) {
  document.documentElement.classList.toggle('hide-lyric', hidden);
}




// 筑紫A丸字体
function applyCustomFont(enabled) {
  document.documentElement.classList.toggle('custom-font', enabled);
}

/**
 * 桌宠偏好值（移动端/桌面端默认值已由 js/mascot.js 解析）。
 * 该模块是 ESM，传统脚本拿不到它的导出，因此通过 window.__mascot 这个
 * 约定接口通信；模块尚未就绪时退化为 off。
 */
function mascotPreference() {
  if (window.__mascot) return window.__mascot.getPreference();
  // 桌宠模块是延迟加载的：还没就绪时按同一规则推出默认值，
  // 避免设置面板短暂显示成"关闭"。
  try {
    const stored = localStorage.getItem('mascot-mode');
    if (stored) return stored;
  } catch (e) { /* 隐私模式下可能读不到，忽略 */ }
  return mobileMQ.matches ? 'off' : 'neuron';
}

/**
 * 同步桌宠下拉框的锁定状态。
 *
 * 低性能模式下桌宠必须关闭，且不允许在这个状态下改动选项：
 * 下拉框被置为「关闭」并禁用。用户原本的选择仍保存在 localStorage 里，
 * 关闭低性能模式后会自动恢复显示（不会因为被锁而丢失偏好）。
 */
function syncMascotLock() {
  const field = mascotFieldRef;
  if (!field) return;

  const lowPerf = document.documentElement.classList.contains('animations-off');
  field.setDisabled(lowPerf);
  field.setValue(lowPerf ? 'off' : mascotPreference());

  const supporting = document.getElementById('mascotSupporting');
  if (supporting) {
    supporting.textContent = lowPerf
      ? '低性能模式下已关闭'
      : 'Neuro 与 Evil';
  }
}

function openSettingsDialog() {
  createSettingsDialog();
  const dialog = document.getElementById('settingsDialog');
  // 强制浏览器先渲染弹窗的初始状态（scale(0.9)/opacity(0)/hidden），
  // 否则首次点击时 add('open') 与 DOM 注入发生在同一帧，
  // transition 没有初始帧可过渡，打开动画会丢失
  void dialog.offsetWidth;
  dialog.classList.add('open');
  dialog.setAttribute('aria-hidden', 'false');
  // 锁住背景滚动：面板内容不足一屏时，滚动手势会整段传给 body
  document.documentElement.classList.add('settings-open');
  if (themeFieldRef) themeFieldRef.setValue(ThemeManager.getTheme());
  syncMascotLock();
  ColorThemeManager.updateActiveButton(ColorThemeManager.getColor());
}

function bindSettingsTrigger() {
  const trigger = document.getElementById('settings-trigger');
  const nav = document.getElementById('settings-nav');
  if (trigger) {
    trigger.removeEventListener('click', openSettingsDialog);
    trigger.addEventListener('click', openSettingsDialog);
  }
  if (nav) {
    nav.removeEventListener('click', openSettingsDialog);
    nav.addEventListener('click', openSettingsDialog);
  }
}




/* =========================
   Viewer.js 图片查看器初始化
========================= */
function initImageViewer() {
  // 只有带正文配图的页面才引入 viewer.js；没引入时直接跳过。
  // 否则 new Viewer 会抛错，SPA 切页会在换完 DOM 后中断，
  // 导致地址栏和筛选状态停在上一页。
  if (typeof Viewer === 'undefined') return;

  const containers = document.querySelectorAll('.article-card');
  containers.forEach(container => {
    if (container.dataset.viewer === 'true') return;
    container.dataset.viewer = 'true';
    const viewer = new Viewer(container, {
      toolbar: {
        zoomIn: false,
        zoomOut: false,
        oneToOne: false,
        reset: true,
        prev: true,
        play: false,
        next: true,
        rotateLeft: false,
        rotateRight: false,
        flipHorizontal: false,
        flipVertical: false,
      },
      navbar: false,
      title: false,
      keyboard: true,
      tooltip: true,
      movable: true,
      zoomable: true,
      rotatable: true,
      scalable: true,
      // 动画关闭时禁用过渡：Viewer 依赖 transitionend 事件回调，
      // 若 CSS 强制 transition:none 则事件永不触发，会导致图片无法显示/无法关闭
      transition: !document.documentElement.classList.contains('animations-off'),
      fullscreen: true,
    });
    // 保存实例引用，供动画开关切换时动态更新
    (window.__viewerInstances = window.__viewerInstances || []).push(viewer);
  });
}




/* =========================
   日历组件（事件委托）
========================= */
const Calendar = {
  current: new Date(),

  init() {
    this.render();
    this.bindEvents();
  },

  render() {
    const container = document.getElementById('calendar');
    if (!container) return;

    const year = this.current.getFullYear();
    const month = this.current.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();

    const today = new Date();

    let html = `
      <div class="calendar-header">
        <button class="cal-prev">‹</button>
        <span>${year} 年 ${month + 1} 月</span>
        <button class="cal-next">›</button>
      </div>
      <div class="calendar-grid">
        ${['日','一','二','三','四','五','六'].map(d => `<div class="cal-day-name">${d}</div>`).join('')}
    `;

    for (let i = 0; i < firstDay; i++) {
      html += `<div class="cal-day empty"></div>`;
    }

    for (let d = 1; d <= lastDate; d++) {
      const isToday =
        d === today.getDate() &&
        month === today.getMonth() &&
        year === today.getFullYear();

      html += `
        <div class="cal-day ${isToday ? 'today' : ''}">
          ${d}
        </div>
      `;
    }

    html += `</div>`;
    container.innerHTML = html;
  },

  bindEvents() {
    const container = document.getElementById('calendar');
    if (!container || container.dataset.bound === 'true') return;
    container.dataset.bound = 'true';

    container.addEventListener('click', (e) => {
      if (e.target.closest('.cal-prev')) {
        this.current.setMonth(this.current.getMonth() - 1);
        this.render();
      } else if (e.target.closest('.cal-next')) {
        this.current.setMonth(this.current.getMonth() + 1);
        this.render();
      }
    });
  }
};




/* =========================
   桌宠模块（延迟加载）
========================= */
// js/mascot.js 会连带加载 web-mascot 引擎（index.js + 约 131 KB 的 chunk）。
// 模块脚本会阻塞 DOMContentLoaded，而加载屏正是挂在 DOMContentLoaded 上收起；
// 且这三段 import 是串行发现的（mascot.js → index.js → chunk），
// 弱网下每段都是一次独立往返，能把首屏拖到十几秒。
// 改为页面 load 之后再空闲加载，完全不占关键路径。
function loadMascotModule() {
  import(new URL('/js/mascot.js', location.origin).href).catch(() => {});
}

function scheduleMascotModule() {
  // 轻量页面（如 404）用 body[data-mascot="off"] 显式跳过桌宠，省掉 1MB+ 素材
  if (document.body && document.body.dataset.mascot === 'off') return;

  const run = () => {
    if ('requestIdleCallback' in window) {
      requestIdleCallback(loadMascotModule, { timeout: 4000 });
    } else {
      setTimeout(loadMascotModule, 1500);
    }
  };
  // 不能等 window.load：站内文章图多是外链（a1.boltp.com），
  // 那张图慢一点 load 就迟迟不来，桌宠会一直不出现。
  // 动态 import 不会阻塞 DOMContentLoaded，所以挂在 DCL 上是安全的。
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run, { once: true });
  } else {
    run();
  }
}




/* =========================
   横向滚动区：垂直滚轮驱动
========================= */
// .scroll-container 是 overflow-x:auto 的横向卡片列表，并且启用了
// scroll-snap-type: x mandatory。浏览器原生只认横向手势（Shift+滚轮 /
// 触控板横扫），垂直滚轮不会驱动它，所以这里把容器内的垂直滚轮转成横向滚动。
//
// 三个要点：
// 1) 吸附：滚动过程中先关掉 scroll-snap，否则每个 wheel 事件都会被立刻吸回
//    最近的卡片，连续滚动会变成一格一格的跳；到位后再恢复吸附。
// 2) 平滑：每格滚轮不是瞬间跳过去，而是像页面纵向滚动那样用 rAF 缓动跟随，
//    滚轮只负责推进"目标位置"，实际位置以指数缓动逼近目标。
// 3) 末尾：卡片吸附点可能超出可滚范围（例如吸附点在 1040，而 max 只有 680），
//    浏览器的做法是把越界吸附点夹到滚动末端，所以落点取
//    min(栅格位置, 末卡偏移, max)，否则会停在倒数第二张。

const WHEEL_FOLLOW = 0.28;      // 每帧向目标靠拢的比例（以 60fps 为基准）
const MIN_WHEEL_STEP_PX = 100;  // 超过这个距离至少前进一张卡片（约一格滚轮）
const FOLLOW_EPSILON = 0.6;     // 与目标距离小于此值即视为到位

const wheelStates = new WeakMap();  // container -> { start, accum, desired, pos, raf }
let horizontalWheelBound = false;

function normalizedWheelDelta(event, container) {
  const d = event.deltaY;
  if (event.deltaMode === 1) return d * 16;                     // 以行为单位
  if (event.deltaMode === 2) return d * container.clientWidth;  // 以页为单位
  return d;                                                     // 以像素为单位
}

/** 相邻卡片的间距（含 gap）；取不到时返回 0 */
function cardPitch(container) {
  const items = container.querySelectorAll('.scroll-item');
  if (items.length > 1) {
    const pitch = items[1].offsetLeft - items[0].offsetLeft;
    if (pitch > 0) return pitch;
  }
  if (items.length === 1) {
    const w = items[0].getBoundingClientRect().width;
    if (w > 0) return w;
  }
  return 0;
}

/**
 * 可滚动范围，以及"最后一张卡片"的吸附位置。
 * 越界的吸附点按浏览器的方式夹到滚动末端，所以 last = min(max, 末卡偏移)。
 */
function snapRange(container) {
  const max = Math.max(0, container.scrollWidth - container.clientWidth);
  const items = container.querySelectorAll('.scroll-item');
  if (!items.length) return { max, last: max };
  const first = items[0].offsetLeft;
  const tail = items[items.length - 1].offsetLeft - first;
  return { max, last: Math.min(max, Math.max(0, tail)) };
}

/**
 * 这一次滚轮该不该由 .scroll-container 接管。
 * 指针落在容器内、且这个方向还能继续滚（或者本来就是横向手势）时返回容器；
 * 容器已经滚到头 / 滚不动时返回 null，把滚轮交还给页面。
 *
 * 横向列表和整页分段滚动（HomeScrollSnap）共用这一个判断，
 * 免得两边各算一套、结果打架。
 */
function horizontalWheelOwner(event) {
  const target = event.target;
  const container = target instanceof Element ? target.closest('.scroll-container') : null;
  if (!container) return null;

  // 横向手势（触控板横扫）本来就归容器，交给浏览器原生处理
  if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return container;

  const delta = normalizedWheelDelta(event, container);
  if (!delta || !cardPitch(container)) return null;

  const range = snapRange(container);
  if (range.max <= 1) return null;   // 没有溢出（窄容器/内容不足）不接管

  // 缓动进行中按目标位置判断，否则按当前实际位置
  const state = wheelStates.get(container);
  const anchor = state && state.raf ? state.desired : container.scrollLeft;
  if (delta > 0) return anchor < range.last - 0.5 ? container : null;
  return anchor > 0.5 ? container : null;
}

function wheelStateFor(container) {
  let state = wheelStates.get(container);
  if (!state) {
    state = {
      start: container.scrollLeft,    // 本轮滚动的起点（栅格对齐）
      accum: 0,                       // 本轮累计的原始滚轮位移
      desired: container.scrollLeft,  // 目标位置（栅格对齐）
      pos: container.scrollLeft,      // 当前渲染位置（浮点，避免累积误差）
      raf: 0,
    };
    wheelStates.set(container, state);
  }
  return state;
}

/** 用 rAF 缓动把 scrollLeft 推向 state.desired；到位后恢复吸附 */
function followWheelTarget(container, state) {
  const reduceMotion = document.documentElement.classList.contains('animations-off');

  const finish = () => {
    state.raf = 0;
    state.pos = state.desired;
    state.start = state.desired;
    state.accum = 0;
    container.scrollLeft = state.desired;
    // 落点本身就是吸附点，恢复吸附不会产生二次跳动
    container.style.scrollSnapType = '';
  };

  if (reduceMotion) {
    finish();
    return;
  }
  if (state.raf) return;  // 已在跟随，新目标由同一个循环接管

  let lastTime = performance.now();
  const step = (now) => {
    const dt = Math.min(64, Math.max(1, now - lastTime));
    lastTime = now;

    const remaining = state.desired - state.pos;
    if (Math.abs(remaining) < FOLLOW_EPSILON) {
      finish();
      return;
    }
    // 指数缓动，帧率无关：每帧固定比例靠拢，快进慢出
    state.pos += remaining * (1 - Math.pow(1 - WHEEL_FOLLOW, dt / 16.667));
    container.scrollLeft = state.pos;
    state.raf = requestAnimationFrame(step);
  };
  state.raf = requestAnimationFrame(step);
}

function onHorizontalWheel(event) {
  // Ctrl+滚轮是页面缩放；Shift+滚轮浏览器已原生横向滚动，
  // 这里跳过以免和原生行为叠加成双倍速度
  if (event.defaultPrevented || event.ctrlKey || event.shiftKey) return;

  // 横向手势（触控板横扫）保持浏览器原生处理
  if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;

  // 指针在容器内且这个方向还能滚：这一次滚轮归容器
  const container = horizontalWheelOwner(event);
  if (!container) return;

  const range = snapRange(container);
  const pitch = cardPitch(container);
  const delta = normalizedWheelDelta(event, container);

  const state = wheelStateFor(container);

  // 容器被其它方式滚动过（原生 Shift+滚轮 / 触摸）：以当前实际位置重新开一轮
  if (!state.raf && Math.abs(container.scrollLeft - state.desired) > 1) {
    state.start = container.scrollLeft;
    state.accum = 0;
    state.desired = container.scrollLeft;
    state.pos = container.scrollLeft;
  }

  state.accum += delta;

  const dir = state.accum > 0 ? 1 : -1;
  // 用 round 而不是 trunc：一格滚轮（约 100~120px）不足一张卡片（约 260px），
  // trunc 会让连续快滚时的中间几格完全不动；round 让累计位移更公平地兑现成卡片数。
  let steps = Math.round(Math.abs(state.accum) / pitch);
  // 一格滚轮通常不到半张卡片，但用户确实动了滚轮，就至少给一张
  if (steps === 0 && Math.abs(state.accum) >= MIN_WHEEL_STEP_PX) steps = 1;

  let desired = Math.round((state.start + dir * steps * pitch) / pitch) * pitch;
  // 末尾夹到"最后一张卡片"：这样一直往右滚会真正停在最后一张
  desired = Math.max(0, Math.min(desired, range.last));

  // 已经到头：不拦截，让页面继续纵向滚动，避免"滚到底就卡住"
  if ((dir > 0 && state.desired >= range.last - 0.5) ||
      (dir < 0 && state.desired <= 0.5)) {
    return;
  }

  event.preventDefault();

  state.desired = desired;
  container.style.scrollSnapType = 'none';
  followWheelTarget(container, state);
}

function bindHorizontalWheel() {
  if (horizontalWheelBound) return;
  horizontalWheelBound = true;
  // 挂在 document 上用事件委托：SPA 切页会整体替换 .home-content，
  // 监听器若绑在容器节点上会随节点一起失效。
  document.addEventListener('wheel', onHorizontalWheel, { passive: false });
}




/* =========================
   本站已运行时间
========================= */
/* 统计卡片里的「本站已运行」从建站时间（created_at）算起。
   HTML 上只写一个静态天数兜底（禁用 JS 时也能看），
   有 JS 时按真实时间重算，数字自己会走，不用每次手动改。
   要改起点只改 HTML 上的 data-since，不用碰这里。 */
const SITE_SINCE_ATTR = 'data-since';
const MS_PER_DAY = 86400000;

function renderSiteUptime() {
  const nodes = document.querySelectorAll(`.about-stat-value[${SITE_SINCE_ATTR}]`);
  if (nodes.length === 0) return;

  nodes.forEach(node => {
    const since = Date.parse(node.getAttribute(SITE_SINCE_ATTR));
    if (Number.isNaN(since)) return;

    const days = Math.max(Math.floor((Date.now() - since) / MS_PER_DAY), 0);
    node.textContent = `${days} 天`;
  });
}

// 页面挂着不关时里程也该跟着走：切回前台重算一次就够
function bindSiteUptimeRefresh() {
  if (bindSiteUptimeRefresh.bound) return;
  bindSiteUptimeRefresh.bound = true;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') renderSiteUptime();
  });
}


/* =========================
   初始化执行
========================= */
/* =========================
   navbar 滚动渐显背景
   -------------------------
   五个入口页（首页 / 关于 / 文章 / 项目 / 影音）在下方只有背景图时保持
   透明，一旦有内容元素压到 navbar 底下就渐显背景色，滚回再渐隐。
   - 首页（桌面端）：不做阈值开关，改成与分段滚动同步，
     把「当前位置 / 吸附点」写成 0~1 的 --navbar-scroll 交给 CSS
   - 关于 / 文章 / 项目 / 影音（含首页移动端）：边界是首屏第一个内容块的顶端；
     首页移动端用头图下沿
   ========================= */
const NavbarScroll = (() => {
  const ENTRY_PAGES = ['/', '/PAGEabout', '/PAGEarticle', '/PAGEproject', '/PAGEvideo'];
  const SYNC_MQ = window.matchMedia('(min-width: 769px)');
  let boundary = 0;
  let scrolled = false;
  let ticking = false;
  let sync = false;   // 首页桌面端：与分段滚动同步

  function normalize(path) {
    let p = path.replace(/\.html$/i, '');
    if (p.length > 1) p = p.replace(/\/+$/, '');
    return p || '/';
  }

  function isEntryPage() {
    return ENTRY_PAGES.indexOf(normalize(location.pathname)) !== -1;
  }

  /* 第一个内容块（首屏卡片）顶端到 navbar 下沿的距离 */
  function firstBlockBoundary(navH) {
    const first = document.querySelector('.content > *, .home-content > *');
    if (!first) return 0;
    return Math.max(first.getBoundingClientRect().top + window.scrollY - navH, 0);
  }

  function computeBoundary(navH) {
    const header = document.querySelector('.header-container');
    if (header) {
      const pos = getComputedStyle(header).position;
      const rect = header.getBoundingClientRect();
      if (pos === 'fixed' || pos === 'sticky') {
        /* 整屏头图：滚过一屏才算滚出头图；
           页面短到根本滚不出这一屏时（如桌面首页只能滚半屏），
           退回首屏卡片顶端为界，不然永远不会渐显 */
        const byHeader = Math.max(rect.height - navH, 0);
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (byHeader > maxScroll + 1) return firstBlockBoundary(navH);
        return byHeader;
      }
      return Math.max(rect.bottom + window.scrollY - navH, 0);
    }

    return firstBlockBoundary(navH);
  }

  function currentY() {
    return window.scrollY || document.documentElement.scrollTop || 0;
  }

  /* 吸附点：「最近更新」顶端对齐到 navbar 下沿时的 scrollY，
     与 HomeScrollSnap 用的是同一个基准 */
  function snapPoint() {
    const section = document.querySelector('#home-latest-section');
    if (!section) return 0;
    const navbar = document.querySelector('.navbar');
    const navH = navbar ? navbar.offsetHeight : 0;
    return Math.max(Math.round(section.getBoundingClientRect().top + currentY() - navH), 0);
  }

  /* 0 = 全透；1 = 完全渐显。每帧按位置直写，避免阈值切换 */
  function setProgress(navbar, p) {
    const v = Math.round(Math.min(Math.max(p, 0), 1) * 1000) / 1000;
    navbar.style.setProperty('--navbar-scroll', String(v));
    navbar.classList.toggle('is-scrolled', v > 0.5);  // 仅供 no-blur 兜底
  }

  function apply() {
    ticking = false;
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;
    const y = currentY();

    if (sync) {
      const top = snapPoint();
      setProgress(navbar, top > 0 ? y / top : 0);
      return;
    }

    /* 回滞区间：临界点上小幅滚动不闪烁 */
    if (!scrolled && y > boundary + 2) scrolled = true;
    else if (scrolled && y < boundary - 6) scrolled = false;
    navbar.classList.toggle('is-scrolled', scrolled);
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(apply);
  }

  function refresh() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;
    const root = document.documentElement;
    const entry = isEntryPage();
    const home = normalize(location.pathname) === '/';
    sync = entry && home && SYNC_MQ.matches;
    root.classList.toggle('nav-entry', entry);
    root.classList.toggle('nav-sync', sync);
    if (!entry) {
      navbar.classList.remove('is-scrolled');
      navbar.style.removeProperty('--navbar-scroll');
      scrolled = false;
      boundary = 0;
      return;
    }
    if (sync) {
      const top = snapPoint();
      setProgress(navbar, top > 0 ? currentY() / top : 0);
      return;
    }
    navbar.style.removeProperty('--navbar-scroll');
    boundary = computeBoundary(navbar.offsetHeight);
    scrolled = currentY() > boundary + 2;
    navbar.classList.toggle('is-scrolled', scrolled);
  }

  function init() {
    refresh();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', refresh);
    window.addEventListener('orientationchange', refresh);
    window.addEventListener('load', refresh);
    if (SYNC_MQ.addEventListener) SYNC_MQ.addEventListener('change', refresh);
  }

  return { init, refresh };
})();

/* =========================
   首页分段滚动（仅桌面端）
   -------------------------
   首屏固定为「欢迎卡 + 站点数据 + 滚动提示箭头」，占满一屏；
   滚轮向下滚一格就把「最近更新」顶端对齐到 navbar 下沿，
   在最近更新上面向上滚一格则回到首屏。
   页面其余部分（影音收藏及以下）保持普通滚动，不接管。
   ========================= */
const HomeScrollSnap = (() => {
  const DESKTOP_MQ = window.matchMedia('(min-width: 769px)');
  const REDUCED_MQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  /* 平滑滚动期间忽略后续 wheel，避免一次手势接连触发两段 */
  const LOCK_MS = 650;
  let locked = false;
  let lockTimer = 0;

  /* ---------- 头图淡出 ----------
     首屏顶（scrollY 0）头图全显；滚到「最近更新」顶端吸附到 navbar 下沿时，
     整层头图淡到完全透明，露出了 body 的 --color-bg；往上滚回时再渐显。
     淡出不能直接写 .header-container 的 opacity：它身上带着 .fade-in，
     那条 opacity:1 !important 会一直压住内联样式，所以改用 filter:opacity()，
     它作用在同一层上（含轮播时的 .header-fade 叠层），视觉上等价于整层 opacity。 */
  const HERO_FADE_TAU = 110;   // 指数跟随的时间常数（ms），约 0.45s 到位
  const HERO_FADE_MIN = 0.4;   // 吸附点保留下来的可见度
  let snapBoundary = 0;        // 最近一次量到的吸附点 scrollY
  let heroLayerEl = null;      // .header-container
  let heroLatestEl = null;     // #home-latest-section
  let heroFadeRaf = 0;
  let heroFadePrev = 0;
  let heroFadeValue = 1;       // 当前不透明度：1 全显 / 0 只剩背景色
  let heroFadeTarget = 1;

  function currentY() {
    return window.scrollY || document.documentElement.scrollTop || 0;
  }

  /* 「最近更新」顶端对齐到 navbar 下沿时的 scrollY。
     只读不写：滚动过程中绝不改样式，否则每格滚轮都写一次 padding，
     scrollHeight 跟着缩回去、滚动位置被浏览器夹回来，就是那个“闪一下”。 */
  function snapTop() {
    const section = document.querySelector('#home-latest-section');
    if (!section) {
      heroLatestEl = null;
      snapBoundary = 0;
      return null;
    }
    const navbar = document.querySelector('.navbar');
    const navH = navbar ? navbar.offsetHeight : 0;
    const top = Math.max(Math.round(section.getBoundingClientRect().top + currentY() - navH), 0);
    heroLatestEl = section;
    snapBoundary = top;
    return top;
  }

  /* 视口很高时整页滚不到「最近更新顶端」，在 body 上补足滚动余量
     （比如 1920x1080 差 137px）。只在切页 / 尺寸变化时重算，
     并且先量再写、写完把被夹掉的滚动位置补回去，避免跳一下。 */
  function syncScrollRoom() {
    const before = currentY();
    document.body.style.paddingBottom = '';
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const need = snapBoundary - maxScroll;
    if (need > 0) document.body.style.paddingBottom = Math.ceil(need) + 'px';
    if (before <= 0) return;
    const room = document.documentElement.scrollHeight - window.innerHeight;
    if (before > room) window.scrollTo(0, room);
  }

  /* 目标不透明度：首屏顶为 1，吸附点为 HERO_FADE_MIN（留一点图），
     中间按位置线性过渡；再往下保持这个下限 */
  function heroFadeTargetFor(y) {
    if (!DESKTOP_MQ.matches || snapBoundary <= 0) return 1;
    if (!heroLatestEl || !heroLatestEl.isConnected) return 1;
    const p = Math.min(Math.max(y / snapBoundary, 0), 1);
    return HERO_FADE_MIN + (1 - HERO_FADE_MIN) * (1 - p);
  }

  function paintHeroFade(value) {
    if (!heroLayerEl || !heroLayerEl.isConnected) {
      heroLayerEl = document.querySelector('.header-container');
    }
    if (!heroLayerEl) return;
    if (value >= 0.999) {
      if (heroLayerEl.style.filter) heroLayerEl.style.filter = '';
      return;
    }
    const v = value <= 0.002 ? 0 : Math.round(value * 1000) / 1000;
    heroLayerEl.style.filter = 'opacity(' + v + ')';
  }

  /* 每帧朝目标靠一笔，时间常数 HERO_FADE_TAU；吸附是 650ms 的平滑滚动，
     中间会连着给出位置，所以这里是跟着位置连续变，不是一次性开关 */
  function stepHeroFade(now) {
    heroFadeRaf = 0;
    const dt = heroFadePrev ? Math.min(Math.max(now - heroFadePrev, 0), 64) : 16;
    heroFadePrev = now;
    const target = heroFadeTargetFor(currentY());
    heroFadeTarget = target;
    const k = REDUCED_MQ.matches ? 1 : 1 - Math.exp(-dt / HERO_FADE_TAU);
    heroFadeValue += (target - heroFadeValue) * k;
    if (Math.abs(target - heroFadeValue) < 0.002) heroFadeValue = target;
    paintHeroFade(heroFadeValue);
    if (heroFadeValue !== target) heroFadeRaf = window.requestAnimationFrame(stepHeroFade);
  }

  function scheduleHeroFade() {
    if (heroFadeRaf) return;
    heroFadeRaf = window.requestAnimationFrame(stepHeroFade);
  }

  /* 重新量过边界后直接落到当前滚动位置，不补动画（切页 / 缩放时不该闪） */
  function syncHeroFade() {
    heroFadePrev = 0;
    heroFadeTarget = heroFadeTargetFor(currentY());
    heroFadeValue = heroFadeTarget;
    paintHeroFade(heroFadeValue);
  }

  function resetHeroFade() {
    if (heroFadeRaf) {
      window.cancelAnimationFrame(heroFadeRaf);
      heroFadeRaf = 0;
    }
    heroFadePrev = 0;
    heroFadeValue = 1;
    heroFadeTarget = 1;
    paintHeroFade(1);
  }

  /* 吸附：直接用浏览器原生的行为 smooth（和最开始滚轮分段的手感一致），
     滚轮、触控、箭头点击都走这一个入口。 */
  function scrollToY(y) {
    locked = true;
    clearTimeout(lockTimer);
    window.scrollTo({ top: y, behavior: REDUCED_MQ.matches ? 'auto' : 'smooth' });
    lockTimer = setTimeout(() => { locked = false; }, REDUCED_MQ.matches ? 60 : LOCK_MS);
  }

  /* 设置弹窗打开时整页被锁住：滚轮 / 触控只该滚弹窗自己的内容，
     不能再被这里当成“翻一段”的手势，否则弹窗里滚动会带着首页跳段 */
  function settingsDialogOpen() {
    const dialog = document.getElementById('settingsDialog');
    return !!(dialog && dialog.classList.contains('open'));
  }

  /* 指针所在的最近一层内部纵向滚动容器（不把 html/body 算进来）。
     播放列表、代码块、下拉面板等都靠它把滚轮 / 触控留给内部滚动，
     而不是被首页的分段吸附吃掉。 */
  function nestedVerticalScroller(target) {
    let el = target instanceof Element ? target : null;
    while (el && el !== document.body && el !== document.documentElement) {
      const overflowY = getComputedStyle(el).overflowY;
      if ((overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') &&
          el.scrollHeight > el.clientHeight + 1) {
        return el;
      }
      el = el.parentElement;
    }
    return null;
  }

  /* 内部滚动容器在这个方向上还能继续滚，就说明滚轮该归它 */
  function nestedScrollConsumes(target, deltaY) {
    const el = nestedVerticalScroller(target);
    if (!el) return false;
    if (deltaY > 0) return el.scrollTop + el.clientHeight < el.scrollHeight - 1;
    if (deltaY < 0) return el.scrollTop > 0;
    return false;
  }

  function onWheel(e) {
    /* Ctrl+滚轮是缩放，不拦 */
    if (e.ctrlKey || !DESKTOP_MQ.matches) return;
    if (settingsDialogOpen()) return;
    /* 指针停在横向卡片列表上、这个方向还能推动它：这一次滚轮归容器，
       既不做整页分段滚动，也不拦默认行为（容器自己的监听器会 preventDefault）。
       容器滚到头时 horizontalWheelOwner 返回 null，滚轮自动交还给页面。 */
    if (e.defaultPrevented || horizontalWheelOwner(e)) return;
    /* 指针停在播放列表等内部可滚动容器上：滚轮先给容器自己，
       否则在首页首屏/吸附点附近播放列表永远滚不动，只会翻页 */
    if (nestedScrollConsumes(e.target, e.deltaY)) return;
    /* 吸附动画进行中：吞掉同一手势的后续 delta，避免把动画打断在半路 */
    if (locked) {
      e.preventDefault();
      return;
    }
    const top = snapTop();
    if (top === null || top <= 0) return;
    const y = currentY();
    if (e.deltaY > 0) {
      /* 首屏内向下：直接吸到最近更新 */
      if (y < top - 2) {
        e.preventDefault();
        scrollToY(top);
      }
    } else if (e.deltaY < 0 && y > 0 && y <= top + 2) {
      /* 停在最近更新上向上：回到首屏 */
      e.preventDefault();
      scrollToY(0);
    }
  }

  /* ---------- 触控 ----------
     触屏没有滚轮可拦，所以手指一离开就结算这一次手势：
     只要停在「首屏顶」和「最近更新顶」之间，就按手指方向
     直接推到下一段或退回首屏，并打断惯性滚动（window.scrollTo
     本身会取消 momentum），一次手势只跳一段，不做“先滑再纠”。 */
  const TOUCH_SLOP_PX = 6;      // 超过这个位移才算一次滚动，轻点不接管
  let touchStartY = 0;
  let touchLastY = 0;
  let touchMoved = false;
  let touchInScroller = false;

  function onTouchStart(e) {
    if (!DESKTOP_MQ.matches || e.touches.length !== 1) return;
    if (settingsDialogOpen()) return;
    /* 上一次吸附还没走完就再摸：交给手势 */
    locked = false;
    clearTimeout(lockTimer);
    touchStartY = touchLastY = e.touches[0].clientY;
    touchMoved = false;
    /* 从播放列表等内部滚动区开始的手势交给容器，松手不吸附整页 */
    touchInScroller = !!nestedVerticalScroller(e.target);
  }

  function onTouchMove(e) {
    if (!DESKTOP_MQ.matches || !e.touches.length) return;
    if (settingsDialogOpen()) return;
    if (touchInScroller) return;
    touchLastY = e.touches[0].clientY;
    if (Math.abs(touchLastY - touchStartY) > TOUCH_SLOP_PX) touchMoved = true;
  }

  function onTouchEnd() {
    if (!touchMoved || !DESKTOP_MQ.matches) return;
    if (settingsDialogOpen()) return;
    if (touchInScroller) {
      touchInScroller = false;
      touchMoved = false;
      return;
    }
    touchMoved = false;
    const top = snapTop();
    if (top === null || top <= 0) return;
    const y = currentY();
    /* 已经在两端，或者已经滚到最近更新以下：交给普通滚动 */
    if (y <= 8 || y >= top - 8) return;
    /* 手指上滑 = 内容向下走 = 去下一段 */
    scrollToY(touchLastY < touchStartY ? top : 0);
  }

  /* 提示箭头点击等同向下滚一格；用事件委派兼容 SPA 切页 */
  function onClick(e) {
    const cue = e.target && e.target.closest ? e.target.closest('.home-scroll-cue') : null;
    if (!cue || !DESKTOP_MQ.matches) return;
    if (settingsDialogOpen()) return;
    const top = snapTop();
    if (top === null || top <= 0) return;
    e.preventDefault();
    scrollToY(currentY() < top - 2 ? top : 0);
  }

  /* SPA 切页 / 窗口尺寸变化后重新量边界；离开首页时清掉补的滚动余量 */
  function refresh() {
    if (!DESKTOP_MQ.matches || !document.querySelector('#home-latest-section')) {
      document.body.style.paddingBottom = '';
      locked = false;
      clearTimeout(lockTimer);
      touchMoved = false;
      heroLatestEl = null;
      snapBoundary = 0;
      resetHeroFade();
      return;
    }
    heroLayerEl = document.querySelector('.header-container');
    snapTop();
    syncScrollRoom();
    syncHeroFade();
  }

  function init() {
    refresh();
    /* passive:false：需要 preventDefault 接管桌面端滚轮 */
    window.addEventListener('wheel', onWheel, { passive: false });
    /* 滚轮吸附、拖滚动条、键盘翻页都走这里，头图淡出跟随实际位置 */
    window.addEventListener('scroll', scheduleHeroFade, { passive: true });
    /* 触控：拖动交给浏览器，手指离开立刻接管吸附 */
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    document.addEventListener('click', onClick);
    window.addEventListener('resize', refresh);
    window.addEventListener('orientationchange', refresh);
    window.addEventListener('load', refresh);
  }

  return { init, refresh };
})();

/* =========================
   首页分区滚动入场（仅桌面端）
   -------------------------
   CSS 负责初始隐藏与上浮渐入（见 styles/style.css 的 .home-reveal），
   这里只负责：进入视口时给 .home-section 加 .is-revealed。
   SPA 切页会替换 .home-content，所以 loadPage 完成后需要再 refresh 一次。
========================= */
const HomeSectionReveal = (() => {
  const REVEAL_RATIO = 0.08;
  const FIRST_DELAY_MS = 120;
  const SECTION_STAGGER_MS = 120;
  let observer = null;
  const tracked = new Set();

  function setRevealed(section, on) {
    section.classList.toggle('is-revealed', on);
  }

  /* 把分区内容包进一层，动画只作用在这层上：
     整块分区作为单一层次上浮，同时不影响 .home-section 本体的布局矩形 */
  function ensureInner(section) {
    let inner = section.querySelector(':scope > .home-section-inner');
    if (!inner) {
      inner = document.createElement('div');
      inner.className = 'home-section-inner';
      while (section.firstChild) inner.appendChild(section.firstChild);
      section.appendChild(inner);
    }
    return inner;
  }

  function ensureObserver() {
    if (observer || !('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const section = entry.target;
        if (!entry.isIntersecting) {
          // 完全离开视口后复位，下次重新进入时再播一遍上浮渐入
          setRevealed(section, false);
          return;
        }
        if (entry.intersectionRatio >= REVEAL_RATIO) {
          setRevealed(section, true);
        }
      });
    }, { threshold: [0, REVEAL_RATIO] });
  }

  function refresh() {
    const sections = Array.from(document.querySelectorAll('.home-section'));
    if (!sections.length) return;

    document.documentElement.classList.add('home-reveal');

    if (!('IntersectionObserver' in window)) {
      sections.forEach((section) => {
        ensureInner(section);
        setRevealed(section, true);
      });
      return;
    }

    ensureObserver();

    // 清理 SPA 切页后已经移除的旧分区
    tracked.forEach((el) => {
      if (!el.isConnected) {
        observer.unobserve(el);
        tracked.delete(el);
      }
    });

    sections.forEach((section, index) => {
      ensureInner(section);
      // 最近更新延迟一点起步，影音收藏再稍晚一些，两者都保持轻快
      const delay = FIRST_DELAY_MS + index * SECTION_STAGGER_MS;
      section.style.setProperty('--home-reveal-delay', `${delay}ms`);
      if (tracked.has(section)) return;
      tracked.add(section);
      observer.observe(section);
    });
  }

  function init() {
    refresh();
  }

  return { init, refresh };
})();

function initAll() {
  ThemeManager.init();
  ColorThemeManager.init();

  bindLinks();
  bindSpaceKey();
  markActiveSidebarLink(location.pathname);   // 直达某页时侧边栏也能正确高亮
  addRippleEffect();
  bindSettingsTrigger();
  bindHorizontalWheel();
  initArticleFilters();
  Calendar.init();
  initGiscus();
  renderSiteUptime();
  bindSiteUptimeRefresh();
  NavbarScroll.init();
  HomeScrollSnap.init();
  HomeSectionReveal.init();
  LoaderMorph.init();

  const hidePreloader = () => {
    const preloader = document.getElementById('preloader');
    if (!preloader) return;

    const elapsed = Date.now() - pageLoadStart;
    const remaining = Math.max(CONFIG.MIN_LOAD_TIME - elapsed, 0);

    const doHide = () => {
      preloader.classList.add('hidden');

      setTimeout(() => {
        initCodeBoxes();
        playEnterAnimation(
          '.content, .home-content, .card, .home-link-card, .about-card, ' +
          '.profile-card, .article-card, .header-container, .article-header, ' +
          '.logo, .settings-button, .footer, .comment-content'
        );
        initImageViewer();
      }, 400);
    };

    if (remaining > 0) {
      setTimeout(doHide, remaining);
    } else {
      doHide();
    }
  };

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    setTimeout(hidePreloader, 0);
  } else {
    document.addEventListener('DOMContentLoaded', hidePreloader);
  }
}


// 桌宠模块体积大，放到页面 load 之后空闲时再加载
scheduleMascotModule();

// 记录当前地址（含筛选参数），供 popstate 判断是否需要 SPA 重载
window.__lastLoadedPath = window.__lastLoadedPath || (location.pathname + location.search);

window.addEventListener('popstate', () => {
  const target = location.pathname + location.search;
  if (target !== window.__lastLoadedPath) {
    loadPage(target, false);
  }
});

// 旧地址兜底：GitHub Pages 不支持 _redirects，
// 旧的 /article10、/video1 会落到 404.html，这里直接换到新目录。
// （Cloudflare Pages 由根目录 _redirects 处理，脚本不会跑到这一步）
(function redirectLegacyPath() {
  const path = location.pathname.replace(/\.html$/i, '');
  const m = path.match(/^\/(article[^/]*|video[^/]*)$/);
  if (!m) return;
  const folder = m[1].startsWith('video') ? 'videos' : 'articles';
  location.replace(`/${folder}/${m[1]}${location.search}${location.hash}`);
})();

initAll();




/* =========================
  锚点平滑滚动
========================= */
(function () {
  var prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.addEventListener('click', function (e) {
    // 只处理站内锚点链接 a[href^="#"]
    var link = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!link) return;

    var href = link.getAttribute('href');
    // 占位空锚点（href="#"）不拦截
    if (!href || href === '#') return;

    var target = document.getElementById(href.slice(1));
    // 目标不在当前页交给默认行为
    if (!target) return;

    e.preventDefault();
    target.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start'
    });
    // 更新地址栏 hash
    if (history.replaceState) {
      history.replaceState(null, '', href);
    }
  });
})();