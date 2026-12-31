<template>
  <transition name="dialog-fade">
    <div v-if="visible" class="custom-dialog-overlay" @click.self="handleOverlayClick">
      <div :class="['custom-dialog-container', isMobile ? 'mobile' : 'desktop', customClass]">
        <!-- 标题栏 -->
        <div class="custom-dialog-header" v-if="showHeader">
          <slot name="title">
            <span class="custom-dialog-title">{{ title }}</span>
          </slot>
          <i class="el-icon-close" @click="handleClose" v-if="showClose"></i>
        </div>

        <!-- 内容区 -->
        <div class="custom-dialog-body">
          <slot></slot>
        </div>

        <!-- 底部按钮区 -->
        <div class="custom-dialog-footer" v-if="$slots.footer">
          <slot name="footer"></slot>
        </div>
      </div>
    </div>
  </transition>
</template>

<script>
export default {
  name: 'CustomDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: ''
    },
    width: {
      type: String,
      default: '90%'
    },
    maxWidth: {
      type: String,
      default: '700px'
    },
    showClose: {
      type: Boolean,
      default: true
    },
    showHeader: {
      type: Boolean,
      default: true
    },
    closeOnClickModal: {
      type: Boolean,
      default: true
    },
    customClass: {
      type: String,
      default: ''
    },
    fullscreen: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      isMobile: false
    }
  },
  watch: {
    visible(val) {
      if (val) {
        this.checkIsMobile()
        if (this.isMobile || this.fullscreen) {
          this.$nextTick(() => {
            document.body.style.overflow = 'hidden'
          })
        }
      } else {
        document.body.style.overflow = ''
      }
    }
  },
  mounted() {
    this.checkIsMobile()
    window.addEventListener('resize', this.checkIsMobile)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.checkIsMobile)
    document.body.style.overflow = ''
  },
  methods: {
    checkIsMobile() {
      this.isMobile = window.innerWidth <= 768
    },
    handleClose() {
      this.$emit('update:visible', false)
      this.$emit('close')
    },
    handleOverlayClick() {
      if (this.closeOnClickModal) {
        this.handleClose()
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.dialog-fade-enter-active, .dialog-fade-leave-active {
  transition: opacity 0.3s;
}
.dialog-fade-enter, .dialog-fade-leave-to {
  opacity: 0;
}

.custom-dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.custom-dialog-container {
  background: #fff;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  &.desktop {
    width: v-bind(width);
    max-width: v-bind(maxWidth);
    max-height: 90vh;
    border-radius: 8px;
  }

  &.mobile {
    width: 100%;
    height: 100%;
    border-radius: 0;
  }
}

.custom-dialog-header {
  flex-shrink: 0;
  padding: 16px 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  align-items: center;
  justify-content: space-between;

  .custom-dialog-title {
    font-size: 18px;
    font-weight: 600;
    color: #303133;
  }

  .el-icon-close {
    font-size: 20px;
    color: #909399;
    cursor: pointer;
    transition: color 0.3s;

    &:hover {
      color: #fc780e;
    }
  }
}

.custom-dialog-body {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
}

.custom-dialog-footer {
  flex-shrink: 0;
  padding: 16px 20px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: center;
  gap: 12px;
}

@media (max-width: 768px) {
  .custom-dialog-overlay {
    padding: 0;
  }

  .custom-dialog-body {
    padding: 16px;
  }

  .custom-dialog-footer {
    padding-bottom: calc(16px + env(safe-area-inset-bottom));
  }

  .custom-dialog-body ::v-deep .el-input__inner,
  .custom-dialog-body ::v-deep .el-textarea__inner,
  .custom-dialog-body ::v-deep .el-select .el-input__inner {
    font-size: 16px !important;
  }
}
</style>
