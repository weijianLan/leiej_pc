/**
 * 加载状态管理插件
 * 管理初始加载和路由切换的加载状态
 */

export default ({ app }, inject) => {
  // 只在客户端执行
  if (process.client) {
    let initialLoadingHidden = false

    // 隐藏初始加载动画
    const hideInitialLoading = () => {
      if (initialLoadingHidden) return

      const initialLoading = document.getElementById('initial-loading')
      if (initialLoading) {
        initialLoading.classList.add('hidden')
        initialLoadingHidden = true

        // 动画完成后移除元素
        setTimeout(() => {
          if (initialLoading.parentNode) {
            initialLoading.parentNode.removeChild(initialLoading)
          }
        }, 400)
      }
    }

    // Vue 应用挂载后隐藏初始 Loading
    app.mounted = () => {
      // 延迟一小段时间，确保页面已经渲染
      setTimeout(() => {
        hideInitialLoading()
      }, 300)
    }

    // 监听路由变化
    app.router.afterEach((to, from) => {
      // 确保初始 Loading 被隐藏
      hideInitialLoading()
    })

    // 页面完全加载后确保隐藏
    window.addEventListener('load', () => {
      setTimeout(() => {
        hideInitialLoading()
      }, 300)
    })

    // 暴露方法供全局使用
    inject('hideInitialLoading', hideInitialLoading)
  }
}
