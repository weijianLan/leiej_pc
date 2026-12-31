<template>
  <div
    class="skeleton-element"
    :class="[
      `skeleton-${type}`,
      { 'skeleton-animated': animated }
    ]"
    :style="elementStyle"
  ></div>
</template>

<script>
/**
 * 基础骨架屏元素组件
 * 可复用的骨架屏构建块
 */
export default {
  name: 'SkeletonBase',
  props: {
    // 元素类型: 'text', 'title', 'avatar', 'image', 'button', 'input'
    type: {
      type: String,
      default: 'text'
    },
    // 宽度
    width: {
      type: String,
      default: ''
    },
    // 高度
    height: {
      type: String,
      default: ''
    },
    // 圆角
    radius: {
      type: String,
      default: ''
    },
    // 是否显示动画
    animated: {
      type: Boolean,
      default: true
    }
  },
  computed: {
    elementStyle() {
      const style = {}
      if (this.width) style.width = this.width
      if (this.height) style.height = this.height
      if (this.radius) style.borderRadius = this.radius
      return style
    }
  }
}
</script>

<style scoped>
.skeleton-element {
  background: #f0f0f0;
  border-radius: 4px;
  display: inline-block;
}

/* 动画效果 */
.skeleton-animated {
  background: linear-gradient(
    90deg,
    #f0f0f0 25%,
    #e0e0e0 50%,
    #f0f0f0 75%
  );
  background-size: 400% 100%;
  animation: skeleton-loading 1.8s ease-in-out infinite;
}

@keyframes skeleton-loading {
  0% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

/* 预设类型样式 */
.skeleton-text {
  height: 16px;
  width: 100%;
  margin-bottom: 8px;
}

.skeleton-title {
  height: 24px;
  width: 60%;
  margin-bottom: 12px;
}

.skeleton-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
}

.skeleton-image {
  width: 100%;
  height: 200px;
  border-radius: 8px;
}

.skeleton-button {
  width: 100px;
  height: 36px;
  border-radius: 4px;
}

.skeleton-input {
  width: 100%;
  height: 40px;
  border-radius: 4px;
}
</style>
