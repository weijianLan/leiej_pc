<template>
  <div class="global-loading" v-show="loading">
    <div class="loading-content">
      <!-- Logo 在进度条上方 -->
      <div class="logo-container">
        <img
          src="https://r2.leiej.com/ade47202209191642435406.webp"
          alt="LEIEJ Logo"
          class="logo"
        />
      </div>

      <!-- 进度条 -->
      <div class="progress-loader">
        <div class="progress" :style="{ width: percent + '%' }"></div>
      </div>

      <!-- 加载文字（可选） -->
      <p class="loading-text">{{ loadingText }}</p>
    </div>
  </div>
</template>

<script>
export default {
  name: 'GlobalLoading',
  data() {
    return {
      loading: false,
      percent: 0,
      timer: null,
      startTime: 0,
      minDisplayTime: 300  // 最小显示时间 300ms，确保用户能看到
    }
  },
  computed: {
    loadingText() {
      // 支持多语言
      const texts = {
        'en-US': 'Loading...',
        'zh-CN': '加载中...',
        'es-ES': 'Cargando...'
      }
      return texts[this.$i18n?.locale] || 'Cargando...'
    }
  },
  methods: {
    start() {
      this.loading = true
      this.percent = 0
      this.startTime = Date.now()  // 记录开始时间

      // 模拟真实加载进度，速度更快
      this.timer = setInterval(() => {
        this.increase(Math.random() * 15)
      }, 100)
    },

    finish() {
      this.percent = 100

      // 清除定时器
      if (this.timer) {
        clearInterval(this.timer)
        this.timer = null
      }

      // 计算已显示的时间
      const elapsed = Date.now() - this.startTime
      const remaining = Math.max(0, this.minDisplayTime - elapsed)

      // 确保至少显示 minDisplayTime 毫秒
      setTimeout(() => {
        this.loading = false
        // 延迟重置进度，避免下次加载时看到旧的进度
        setTimeout(() => {
          this.percent = 0
        }, 300)
      }, remaining)
    },

    fail() {
      this.finish()
    },

    increase(num) {
      this.percent = Math.min(99, this.percent + num)
    }
  },

  beforeDestroy() {
    if (this.timer) {
      clearInterval(this.timer)
    }
  }
}
</script>

<style scoped>
/* 全屏背景 - 透明白色，添加淡入淡出动画 */
.global-loading {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0.98);  /* 更不透明的背景 */
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 1;
  transition: opacity 0.3s ease;
  backdrop-filter: blur(2px);  /* 轻微模糊背景 */
}

/* 隐藏时的样式 */
.global-loading[style*="display: none"] {
  opacity: 0;
}

.loading-content {
  text-align: center;
  animation: slideInUp 0.4s ease;
}

@keyframes slideInUp {
  0% {
    opacity: 0;
    transform: translateY(20px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Logo 样式 */
.logo-container {
  margin-bottom: 40px;
  animation: fadeInDown 0.6s ease;
}

.logo {
  width: 120px;
  height: auto;
  display: block;
  margin: 0 auto;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.05);
    opacity: 0.9;
  }
}

@keyframes fadeInDown {
  0% {
    opacity: 0;
    transform: translateY(-20px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 进度条容器 */
.progress-loader {
  width: 343px;
  max-width: 90vw;
  background: rgba(240, 240, 240, 0.5);
  height: 5px;
  border-radius: 7px;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  margin: 0 auto;
}

/* 进度条 */
.progress {
  height: 5px;
  border-radius: 7px;
  background: linear-gradient(90deg, #FFA500 0%, #FF8C00 50%, #FFB84D 100%);  /* 黄橙色渐变 */
  transition: width 0.2s ease;  /* 更快的过渡 */
  box-shadow: 0 0 10px rgba(255, 165, 0, 0.5);  /* 橙色光晕 */
  animation: shimmer 1.5s ease-in-out infinite;
}

/* 光泽动画 */
@keyframes shimmer {
  0% {
    opacity: 0.8;
  }
  50% {
    opacity: 1;
  }
  100% {
    opacity: 0.8;
  }
}

/* 加载文字 */
.loading-text {
  font-size: 14px;
  color: #666;
  margin-top: 20px;
  font-weight: 400;
  letter-spacing: 0.5px;
  animation: fadeInOut 1.5s ease-in-out infinite;
}

@keyframes fadeInOut {
  0%, 100% {
    opacity: 0.5;
  }
  50% {
    opacity: 1;
  }
}

/* 响应式 */
@media (max-width: 768px) {
  .logo {
    width: 100px;
  }

  .progress-loader {
    width: 280px;
  }

  .loading-text {
    font-size: 13px;
  }
}

@media (max-width: 480px) {
  .logo {
    width: 80px;
  }

  .logo-container {
    margin-bottom: 30px;
  }

  .progress-loader {
    width: 240px;
  }

  .loading-text {
    font-size: 12px;
    margin-top: 15px;
  }
}
</style>
