/*!
 * ねねねこ —— 站点主脚本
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
  GISCUS_DARK_THEME: 'https://neneneko.pages.dev/styles/giscus-dark.css',
  GISCUS_LIGHT_THEME: 'https://neneneko.pages.dev/styles/giscus-light.css',
  GISCUS_BLUE_DARK_THEME: 'https://neneneko.pages.dev/styles/giscus-blue-dark.css',
  GISCUS_BLUE_LIGHT_THEME: 'https://neneneko.pages.dev/styles/giscus-blue-light.css',
  GISCUS_GREEN_DARK_THEME: 'https://neneneko.pages.dev/styles/giscus-green-dark.css',
  GISCUS_GREEN_LIGHT_THEME: 'https://neneneko.pages.dev/styles/giscus-green-light.css',
  HITOKOTO_CACHE_DURATION: 5 * 1000,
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
  const el = document.createElement('p');
  el.className = 'loader-tips';
  el.textContent = tip;
  inner.appendChild(el);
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

  // 开始 View Transition：浏览器截取旧快照 → 执行 applyFn → 截取新快照 → 播放动画
  const transition = document.startViewTransition(() => {
    if (token !== themeRippleToken) return;
    applyFn();
  });

  // 动画结束后清理变量
  transition.finished.then(() => {
    if (token !== themeRippleToken) return;
    html.style.removeProperty('--rx');
    html.style.removeProperty('--ry');
    html.style.removeProperty('--r');
  }).catch(() => {});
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

/** 解析 data-pink-src / data-blue-src / data-green-src 里的逗号分隔图片列表 */
function getHeroSources(heroImg, color) {
  const raw = heroImg?.getAttribute(`data-${color}-src`) || '';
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
    playEnterAnimation(
      '.content, .home-content, .card, .home-link-card, .about-card, ' +
      '.profile-card, .article-card, .header-container, .article-header, ' +
      '.logo, .settings-button, .footer, .comment-content'
    );
    initHitokoto(true);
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
    cards.forEach((card) => card.classList.remove(
      'is-leaving', 'is-entering', 'is-fade-out', 'is-fade-in', 'is-fade-back'
    ));
  }

  function animateIn(direction) {
    const visible = cards.filter((card) => !card.hidden);
    if (!visible.length) return;
    content.style.setProperty('--switch-dir', String(direction));
    visible.forEach((card) => card.classList.add('is-entering'));
    void content.offsetWidth;
    requestAnimationFrame(() => {
      visible.forEach((card) => card.classList.remove('is-entering'));
    });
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
    cardFadeToken++;
    clearSwitchClasses();
    content.style.setProperty('--switch-dir', String(direction));
    cards
      .filter((card) => !card.hidden)
      .forEach((card) => card.classList.add('is-leaving'));

    switchTimer = setTimeout(() => {
      state.category = category;
      update(true, false);
      clearSwitchClasses();
      animateIn(direction);
    }, 160);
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
 * 评论区主题 URL。
 * giscus 跑在 giscus.app 的 iframe 里，读不到页面的 class 和 localStorage，
 * 所以"是否用筑紫A丸"只能通过主题文件区分：
 * 基础主题默认系统字体，`*-myfont.css` 变体才带 @font-face。
 */
function giscusThemeFor(baseUrl) {
  return isCustomFontEnabled() ? baseUrl.replace(/\.css$/, '-myfont.css') : baseUrl;
}

function getGiscusThemeUrl() {
  const color = (typeof ColorThemeManager !== 'undefined')
    ? ColorThemeManager.getColor()
    : 'blue';

  const isDark = (() => {
    const theme = ThemeManager.getTheme();
    if (theme === 'dark') return true;
    if (theme === 'light') return false;
    return prefersDarkMQ.matches;
  })();

  if (color === 'blue') {
    return giscusThemeFor(
      isDark ? CONFIG.GISCUS_BLUE_DARK_THEME : CONFIG.GISCUS_BLUE_LIGHT_THEME
    );
  }
  if (color === 'green') {
    return giscusThemeFor(
      isDark ? CONFIG.GISCUS_GREEN_DARK_THEME : CONFIG.GISCUS_GREEN_LIGHT_THEME
    );
  }
  return giscusThemeFor(isDark ? CONFIG.GISCUS_DARK_THEME : CONFIG.GISCUS_LIGHT_THEME);
}

function updateGiscusTheme() {
  const iframe = document.querySelector('iframe.giscus-frame');
  if (!iframe) return;
  iframe.contentWindow.postMessage({
    giscus: { setConfig: { theme: getGiscusThemeUrl() } }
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

function updateGiscusContext(newPath) {
  const iframe = document.querySelector('iframe.giscus-frame');
  if (!iframe) return;
  const term = giscusTerm(newPath || location.pathname);
  iframe.contentWindow.postMessage({
    giscus: {
      setConfig: {
        theme: getGiscusThemeUrl(),
        term: term
      }
    }
  }, 'https://giscus.app');
}

function initGiscus(targetPath) {
  const container = document.querySelector('.giscus');
  if (!container) return;

  const oldScript = document.querySelector('script[data-giscus]');
  if (oldScript) oldScript.remove();
  container.querySelectorAll('iframe').forEach(f => f.remove());
  container.querySelectorAll('.giscus-error').forEach(e => e.remove());

  // 清除上一轮的定时器
  if (window.__giscusTimeoutTimer) { clearTimeout(window.__giscusTimeoutTimer); }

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
  script.setAttribute('data-theme', getGiscusThemeUrl());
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
   一言 API
========================= */
let hitokotoCache = null;
let hitokotoCacheTime = 0;

function applyHitokoto(data) {
  const mainText = document.getElementById('hitokoto_text');
  const mainFrom = document.getElementById('hitokoto_from');

  if (!mainText) return;

  const sentence = data.hitokoto;
  const source = data.from ? `—— ${data.from}` : '';

  if (mainText.dataset.current === sentence) return;
  mainText.dataset.current = sentence;

  mainText.textContent = sentence;
  mainText.href = `https://hitokoto.cn/?uuid=${data.uuid}`;

  if (mainFrom) {
    mainFrom.textContent = source;
  }

  mainText.classList.remove('loading');
  if (mainFrom) mainFrom.classList.remove('loading');
}

function applyFallback() {
  const mainText = document.getElementById('hitokoto_text');
  if (!mainText) return;

  const fallbacks = [
    '愿你的每一天都独特而美好',
    '生活明朗，万物可爱',
    '保持热爱，奔赴山海',
    '心有所期，全力以赴',
  ];
  const fallback = fallbacks[Math.floor(Math.random() * fallbacks.length)];

  if (mainText.dataset.current === fallback) return;
  mainText.dataset.current = fallback;
  mainText.textContent = fallback;

  mainText.classList.remove('loading');
  const mainFrom = document.getElementById('hitokoto_from');
  if (mainFrom) {
    mainFrom.textContent = '';
    mainFrom.classList.remove('loading');
  }
}

async function initHitokoto(delay = false) {
  const mainText = document.getElementById('hitokoto_text');
  if (!mainText) return;

  if (delay) {
    setTimeout(() => initHitokoto(false), 350);
    return;
  }

  if (hitokotoCache && (Date.now() - hitokotoCacheTime) < CONFIG.HITOKOTO_CACHE_DURATION) {
    applyHitokoto(hitokotoCache);
    return;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const res = await fetch('https://v1.hitokoto.cn/', {
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    const data = await res.json();
    hitokotoCache = data;
    hitokotoCacheTime = Date.now();

    applyHitokoto(data);
  } catch (e) {
    console.warn('一言获取失败', e);
    if (hitokotoCache) {
      applyHitokoto(hitokotoCache);
    } else {
      applyFallback();
    }
  }
}




/* =========================
   设置弹窗
========================= */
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
          <div class="list-item" style="cursor: default;">
            <span>
              <div class="item-label">桌宠</div>
              <div class="item-supporting" id="mascotSupporting">可爱的 Neuro 和 Evil</div>
            </span>
            <select id="mascotSelect" class="ui-select">
              <option value="off">关闭</option>
              <option value="neuron">仅 Neuro</option>
              <option value="eviling">仅 Evil</option>
              <option value="both">两只都有</option>
            </select>
          </div>
          <div class="list-item" style="cursor: default;">
            <span>
              <div class="item-label">主题模式</div>
              <div class="item-supporting">切换浅色/深色外观</div>
            </span>
            <select id="themeSelect" class="ui-select">
              <option value="auto">跟随系统</option>
              <option value="light">浅色模式</option>
              <option value="dark">深色模式</option>
            </select>
          </div>
          <div class="list-item theme-picker-item">
            <span>
              <div class="item-label">主题颜色（beta）</div>
            </span>
            <span class="theme-color-options">
              <span class="theme-color-btn pink" data-color="pink"></span>
              <span class="theme-color-btn blue" data-color="blue"></span>
              <span class="theme-color-btn green" data-color="green"></span>
            </span>
          </div>
          <label class="list-item">
            <span>
              <div class="item-label">隐藏歌词</div>
              <div class="item-supporting">隐藏播放器歌词条</div>
            </span>
            <span class="switch">
              <input type="checkbox" id="hideLyricToggle">
              <span class="slider"></span>
            </span>
          </label>
          <label class="list-item">
            <span>
              <div class="item-label">筑紫A丸字体</div>
              <div class="item-supporting">使用个性化字体（首次开启需下载约 1 MB）</div>
            </span>
            <span class="switch">
              <input type="checkbox" id="customFontToggle">
              <span class="slider"></span>
            </span>
          </label>
          <label class="list-item">
            <span>
              <div class="item-label">低性能模式</div>
              <div class="item-supporting">关闭所有动画与模糊效果，以及桌宠</div>
            </span>
            <span class="switch">
              <input type="checkbox" id="animationToggle">
              <span class="slider"></span>
            </span>
          </label>
          <div class="list-item" id="clearCacheBtn">
            <span class="item-label">清除缓存</span>
          </div>
        </div>
        <div class="settings-footer-actions">
          <button class="button" id="resetSettingsBtn">重置</button>
          <button class="button" id="saveSettingsBtn">完成</button>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', dialogHTML);

  const dialog = document.getElementById('settingsDialog');
  const overlay = dialog.querySelector('.dialog-overlay');
  const closeBtn = document.getElementById('closeSettingsBtn');
  const saveBtn = document.getElementById('saveSettingsBtn');
  const themeSelect = document.getElementById('themeSelect');
  const animationToggle = document.getElementById('animationToggle');
  const hideLyricToggle = document.getElementById('hideLyricToggle');
  const customFontToggle = document.getElementById('customFontToggle');
  const resetBtn = document.getElementById('resetSettingsBtn');
  const mascotSelect = document.getElementById('mascotSelect');

  themeSelect.addEventListener('click', (e) => e.stopPropagation());

  themeSelect.value = ThemeManager.getTheme();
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
  mascotSelect.addEventListener('click', (e) => e.stopPropagation());
  syncMascotLock();
  mascotSelect.addEventListener('change', () => {
    // 低性能模式下下拉框是禁用的，这里再挡一道，避免程序化改动绕过锁定
    if (mascotSelect.disabled) return;
    if (window.__mascot) window.__mascot.setPreference(mascotSelect.value);
  });

  const closeDialog = () => {
    dialog.classList.remove('open');
    dialog.setAttribute('aria-hidden', 'true');
  };

  overlay.addEventListener('click', closeDialog);
  closeBtn.addEventListener('click', closeDialog);

  saveBtn.addEventListener('click', () => {
    // 深浅色切换：ripple 从 themeSelect 扩散
    ThemeManager.setTheme(themeSelect.value, themeSelect);
    localStorage.setItem('low-performance-mode', animationToggle.checked);
    // 锁定状态下下拉框显示的是被强制写入的 off，不能把它当成用户选择存起来，
    // 否则关闭低性能模式后就再也恢复不了原来的桌宠了
    if (!mascotSelect.disabled && window.__mascot) {
      window.__mascot.setPreference(mascotSelect.value);
    }
    closeDialog();
  });

  resetBtn.addEventListener('click', () => {
    themeSelect.value = 'auto';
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

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && dialog.classList.contains('open')) {
      closeDialog();
    }
  });

  document.getElementById('clearCacheBtn').addEventListener('click', () => {
    if (confirm('确定清除所有缓存数据吗？？')) {
      localStorage.clear();
      ThemeManager.setTheme('auto', themeSelect);
      themeSelect.value = 'auto';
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

  // 深浅色切换：ripple 从 themeSelect 扩散
  themeSelect.addEventListener('change', () => {
    ThemeManager.setTheme(themeSelect.value, themeSelect);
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
  const select = document.getElementById('mascotSelect');
  if (!select) return;

  const lowPerf = document.documentElement.classList.contains('animations-off');
  select.disabled = lowPerf;
  select.value = lowPerf ? 'off' : mascotPreference();

  const supporting = document.getElementById('mascotSupporting');
  if (supporting) {
    supporting.textContent = lowPerf
      ? '低性能模式已开启，桌宠已关闭'
      : '可爱的 Neuro 和 Evil';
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
  const themeSelect = document.getElementById('themeSelect');
  if (themeSelect) themeSelect.value = ThemeManager.getTheme();
  const mascotSelect = document.getElementById('mascotSelect');
  if (mascotSelect) syncMascotLock();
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

  const target = event.target;
  const container =
    target instanceof Element ? target.closest('.scroll-container') : null;
  if (!container) return;

  // 横向手势（触控板横扫）保持浏览器原生处理
  if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;

  const range = snapRange(container);
  if (range.max <= 1) return;   // 没有溢出（窄容器/内容不足）不接管

  const pitch = cardPitch(container);
  if (!pitch) return;

  const delta = normalizedWheelDelta(event, container);
  if (!delta) return;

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
   初始化执行
========================= */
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

  const hidePreloader = () => {
    const preloader = document.getElementById('preloader');
    if (!preloader) return;

    const elapsed = Date.now() - pageLoadStart;
    const remaining = Math.max(CONFIG.MIN_LOAD_TIME - elapsed, 0);

    const doHide = () => {
      preloader.classList.add('hidden');

      setTimeout(() => {
        initCodeBoxes();
        initHitokoto();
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