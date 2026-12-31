/**
 * 图片懒加载工具函数
 * 使用 Intersection Observer API 实现 SSR 兼容的图片懒加载
 */

/**
 * 初始化图片懒加载
 * @param {String} selector - 图片选择器，默认 'img[data-src]'
 * @param {Object} options - IntersectionObserver 配置选项
 * @returns {IntersectionObserver|null} 返回 observer 实例或 null
 */
export function initLazyLoad(selector = 'img[data-src]', options = {}) {
  // 仅在客户端执行
  if (process.server) {
    return null
  }

  // 检查浏览器是否支持 IntersectionObserver
  if (!('IntersectionObserver' in window)) {
    console.warn('IntersectionObserver is not supported, loading all images immediately')
    // 降级方案：直接加载所有图片
    loadAllImages(selector)
    return null
  }

  // 默认配置
  const defaultOptions = {
    root: null, // 视口作为根元素
    rootMargin: '50px', // 提前 50px 开始加载
    threshold: 0.01 // 图片 1% 可见时触发
  }

  const observerOptions = { ...defaultOptions, ...options }

  // 创建 IntersectionObserver 实例
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      // 当图片进入视口
      if (entry.isIntersecting) {
        const img = entry.target

        // 加载图片
        loadImage(img)

        // 停止观察已加载的图片
        observer.unobserve(img)
      }
    })
  }, observerOptions)

  // 观察所有符合条件的图片
  const images = document.querySelectorAll(selector)
  images.forEach(img => {
    imageObserver.observe(img)
  })

  return imageObserver
}

/**
 * 加载单张图片
 * @param {HTMLImageElement} img - 图片元素
 */
function loadImage(img) {
  const src = img.dataset.src
  const srcset = img.dataset.srcset

  if (!src) {
    return
  }

  // 添加加载动画类（可选）
  img.classList.add('lazy-loading')

  // 创建新的 Image 对象预加载
  const tempImage = new Image()

  tempImage.onload = () => {
    // 设置实际的 src
    img.src = src

    if (srcset) {
      img.srcset = srcset
    }

    // 移除加载类，添加已加载类
    img.classList.remove('lazy-loading')
    img.classList.add('lazy-loaded')

    // 移除 data 属性（可选，减少 DOM 大小）
    delete img.dataset.src
    if (srcset) {
      delete img.dataset.srcset
    }
  }

  tempImage.onerror = () => {
    console.error('Failed to load image:', src)
    img.classList.remove('lazy-loading')
    img.classList.add('lazy-error')
  }

  tempImage.src = src
}

/**
 * 降级方案：直接加载所有图片
 * @param {String} selector - 图片选择器
 */
function loadAllImages(selector) {
  const images = document.querySelectorAll(selector)
  images.forEach(img => {
    loadImage(img)
  })
}

/**
 * Vue Mixin：在组件中使用懒加载
 * 使用方法：
 *
 * export default {
 *   mixins: [lazyLoadMixin],
 *   mounted() {
 *     this.initLazyLoad() // 会自动在 beforeDestroy 时清理
 *   }
 * }
 */
export const lazyLoadMixin = {
  data() {
    return {
      lazyLoadObserver: null
    }
  },

  methods: {
    /**
     * 初始化懒加载
     * @param {String} selector - 图片选择器
     * @param {Object} options - 配置选项
     */
    initLazyLoad(selector = 'img[data-src]', options = {}) {
      if (process.client) {
        this.$nextTick(() => {
          this.lazyLoadObserver = initLazyLoad(selector, options)
        })
      }
    },

    /**
     * 销毁懒加载观察器
     */
    destroyLazyLoad() {
      if (this.lazyLoadObserver) {
        this.lazyLoadObserver.disconnect()
        this.lazyLoadObserver = null
      }
    }
  },

  beforeDestroy() {
    this.destroyLazyLoad()
  }
}

/**
 * Nuxt 插件：全局懒加载
 * 在页面切换时自动初始化
 */
export function createLazyLoadPlugin() {
  return (context) => {
    if (process.client) {
      // 路由变化时重新初始化懒加载
      context.app.router.afterEach(() => {
        setTimeout(() => {
          initLazyLoad()
        }, 100)
      })

      // 首次加载
      window.addEventListener('load', () => {
        initLazyLoad()
      })
    }
  }
}

export default {
  initLazyLoad,
  lazyLoadMixin,
  createLazyLoadPlugin
}
