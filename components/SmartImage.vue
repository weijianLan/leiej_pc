<template>
  <div
    class="smart-image-wrapper"
    :class="{ 'has-ratio': aspectRatio }"
    :style="wrapperStyle"
  >
    <!-- 占位背景 -->
    <div
      v-if="!imageLoaded && !error"
      class="image-placeholder"
      :style="placeholderStyle"
    >
      <!-- 加载动画 -->
      <div v-if="loading" class="loading-spinner">
        <div class="spinner"></div>
      </div>
    </div>

    <!-- 错误提示 -->
    <div v-if="error" class="image-error" :style="placeholderStyle">
      <div class="error-content">
        <i class="el-icon-picture-outline"></i>
        <p v-if="showErrorText">{{ errorText }}</p>
        <button v-if="retryCount < maxRetries" class="retry-btn" @click="retry">
          重试
        </button>
      </div>
    </div>

    <!-- 实际图片 -->
    <picture
      v-show="imageLoaded && !error"
      class="smart-image"
      :class="{ 'fade-in': imageLoaded }"
    >
      <!-- WebP 格式（现代浏览器） -->
      <source v-if="webpSrc" :srcset="webpSrc" type="image/webp" />

      <!-- 原始格式（降级支持） -->
      <img
        :src="currentSrc"
        :alt="alt"
        :class="imgClass"
        :loading="lazy ? 'lazy' : 'eager'"
        @load="onLoad"
        @error="onError"
      />
    </picture>
  </div>
</template>

<script>
/**
 * 智能图片组件 - 增强版
 *
 * 特性：
 * - 自动 WebP 支持（体积减少 60-70%）
 * - 渐进式加载动画
 * - 加载失败自动重试
 * - 占位符和加载状态
 * - 响应式图片比例
 */
export default {
  name: 'SmartImage',

  props: {
    // 图片路径
    src: {
      type: String,
      required: true
    },

    // 图片描述（SEO）
    alt: {
      type: String,
      default: ''
    },

    // 是否懒加载
    lazy: {
      type: Boolean,
      default: true
    },

    // 自定义类名
    imgClass: {
      type: String,
      default: ''
    },

    // 图片宽高比（保持布局稳定，避免CLS）
    // 例如: '16/9', '4/3', '1/1'
    aspectRatio: {
      type: String,
      default: ''
    },

    // 占位符背景色
    placeholderColor: {
      type: String,
      default: '#f5f5f5'
    },

    // 是否显示错误文字
    showErrorText: {
      type: Boolean,
      default: false
    },

    // 错误提示文字
    errorText: {
      type: String,
      default: '图片加载失败'
    },

    // 最大重试次数
    maxRetries: {
      type: Number,
      default: 2
    }
  },

  data() {
    return {
      imageLoaded: false,
      loading: true,
      error: false,
      retryCount: 0,
      currentSrc: this.src
    }
  },

  computed: {
    // 自动生成 WebP 路径
    webpSrc() {
      if (!this.currentSrc) return null
      return this.currentSrc.replace(/\.(jpg|jpeg|png)$/i, '.webp')
    },

    // 容器样式
    wrapperStyle() {
      const style = {}

      // 如果设置了宽高比，使用 aspect-ratio
      if (this.aspectRatio) {
        style.aspectRatio = this.aspectRatio
      }

      // 占位背景色
      if (!this.imageLoaded) {
        style.backgroundColor = this.placeholderColor
      }

      return style
    },

    // 占位符样式
    placeholderStyle() {
      return {
        backgroundColor: this.placeholderColor
      }
    }
  },

  watch: {
    src(newVal) {
      // 当 src 变化时，重置状态
      this.resetState()
      this.currentSrc = newVal
    }
  },

  methods: {
    onLoad() {
      this.imageLoaded = true
      this.loading = false
      this.error = false
      this.$emit('load')
    },

    onError() {
      this.loading = false

      // 如果还有重试次数，自动重试
      if (this.retryCount < this.maxRetries) {
        this.retryCount++
        setTimeout(() => {
          // 在 URL 后添加时间戳避免缓存
          this.currentSrc = this.addTimestamp(this.src)
        }, 1000 * this.retryCount) // 递增延迟
      } else {
        // 重试失败，显示错误
        this.error = true
        this.$emit('error')
        console.warn('图片加载失败:', this.src)
      }
    },

    // 手动重试
    retry() {
      this.error = false
      this.loading = true
      this.retryCount = 0
      this.currentSrc = this.addTimestamp(this.src)
    },

    // 添加时间戳避免缓存
    addTimestamp(url) {
      const separator = url.includes('?') ? '&' : '?'
      return `${url}${separator}t=${Date.now()}`
    },

    // 重置状态
    resetState() {
      this.imageLoaded = false
      this.loading = true
      this.error = false
      this.retryCount = 0
    }
  }
}
</script>

<style scoped>
/* 容器 */
.smart-image-wrapper {
  position: relative;
  overflow: hidden;
  border-radius: 4px;
  background-color: #f5f5f5;
  display: block;
  width: 100%;
}

/* 有宽高比时的样式 */
.smart-image-wrapper.has-ratio {
  height: 0;
}

/* 占位符 */
.image-placeholder,
.image-error {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f5f5;
}

/* 加载动画 */
.loading-spinner {
  display: flex;
  align-items: center;
  justify-content: center;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid rgba(0, 0, 0, 0.1);
  border-top-color: #409eff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* 错误状态 */
.image-error {
  background-color: #fafafa;
}

.error-content {
  text-align: center;
  color: #999;
}

.error-content i {
  font-size: 48px;
  color: #ddd;
  display: block;
  margin-bottom: 10px;
}

.error-content p {
  font-size: 14px;
  margin: 10px 0;
  color: #999;
}

.retry-btn {
  padding: 6px 16px;
  background-color: #409eff;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s ease;
}

.retry-btn:hover {
  background-color: #66b1ff;
}

/* 图片容器 */
.smart-image {
  display: block;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity 0.4s ease-in-out;
}

/* 图片 */
.smart-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* 渐入动画 */
.smart-image.fade-in {
  opacity: 1;
}

/* 响应式 */
@media (max-width: 768px) {
  .spinner {
    width: 28px;
    height: 28px;
  }

  .error-content i {
    font-size: 40px;
  }

  .error-content p {
    font-size: 13px;
  }
}
</style>
