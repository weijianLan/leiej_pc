export default ({ app }) => {
  if (process.client) {
    // ✅ 全局点击拦截：给所有链接添加即时视觉反馈
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a, .nuxt-link-active, [role="link"]')
      if (link && !link.classList.contains('no-loading')) {
        // 立即显示加载条，不等待路由守卫
        if (app.$nuxt && app.$nuxt.$loading) {
          app.$nuxt.$loading.start()
        }
      }
    }, true) // 使用捕获阶段，确保最先执行
  }

  // 在路由跳转前立即取消所有pending请求
  app.router.beforeEach((to, from, next) => {
    // 立即取消所有pending的API请求
    if (process.client && typeof window !== 'undefined' && window.__cancelAllPendingRequests) {
      try {
        window.__cancelAllPendingRequests()
      } catch (e) {
        // 静默处理
      }
    }

    // 确保加载条已启动（防止非链接跳转）
    if (app.$nuxt && app.$nuxt.$loading && !app.$nuxt.$loading.percent) {
      app.$nuxt.$loading.start()
    }
    next()
  })

  app.router.afterEach(() => {
    // 隐藏加载条
    if (app.$nuxt && app.$nuxt.$loading) {
      app.$nuxt.$loading.finish()
    }
  })
}
