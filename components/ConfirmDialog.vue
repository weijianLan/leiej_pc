<template>
  <transition name="fade">
    <div v-if="visible" class="confirm-overlay" @click.self="handleCancel">
      <div class="confirm-container">
        <div class="confirm-header">
          <i v-if="type === 'warning'" class="el-icon-warning confirm-icon warning"></i>
          <i v-else-if="type === 'info'" class="el-icon-info confirm-icon info"></i>
          <i v-else-if="type === 'error'" class="el-icon-error confirm-icon error"></i>
          <span class="confirm-title">{{ title }}</span>
        </div>
        <div class="confirm-body">{{ message }}</div>
        <div class="confirm-footer">
          <button @click="handleCancel" class="confirm-btn cancel">{{ cancelButtonText }}</button>
          <button @click="handleConfirm" class="confirm-btn confirm">{{ confirmButtonText }}</button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script>
export default {
  name: 'ConfirmDialog',
  data() {
    return {
      visible: false,
      message: '',
      title: '',
      type: 'warning',
      confirmButtonText: '',
      cancelButtonText: '',
      resolve: null,
      reject: null
    }
  },
  methods: {
    getDefaultText(key, fallback) {
      try {
        return this.$t ? this.$t(key) : fallback
      } catch (e) {
        return fallback
      }
    },
    show(message, title, options = {}) {
      this.message = message
      this.title = title || this.getDefaultText('user.tips', 'Tips')
      this.type = options.type || 'warning'
      this.confirmButtonText = options.confirmButtonText || this.getDefaultText('user.confirm', 'OK')
      this.cancelButtonText = options.cancelButtonText || this.getDefaultText('user.cancel', 'Cancel')
      this.visible = true

      return new Promise((resolve, reject) => {
        this.resolve = resolve
        this.reject = reject
      })
    },
    handleConfirm() {
      this.visible = false
      this.resolve && this.resolve('confirm')
    },
    handleCancel() {
      this.visible = false
      this.reject && this.reject('cancel')
    }
  }
}
</script>

<style lang="scss" scoped>
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter, .fade-leave-to {
  opacity: 0;
}

.confirm-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 3000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.confirm-container {
  background: #fff;
  border-radius: 8px;
  width: 100%;
  max-width: 420px;
  overflow: hidden;
}

.confirm-header {
  padding: 20px 20px 10px;
  display: flex;
  align-items: center;
  gap: 10px;

  .confirm-icon {
    font-size: 24px;
    flex-shrink: 0;

    &.warning {
      color: #e6a23c;
    }
    &.info {
      color: #409eff;
    }
    &.error {
      color: #f56c6c;
    }
  }

  .confirm-title {
    font-size: 18px;
    font-weight: 600;
    color: #303133;
  }
}

.confirm-body {
  padding: 10px 20px 20px;
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
  word-break: break-word;
}

.confirm-footer {
  padding: 12px 20px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: center;
  gap: 12px;
}

.confirm-btn {
  min-width: 80px;
  padding: 8px 20px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid transparent;
  outline: none;

  &.cancel {
    background: #fff;
    color: #606266;
    border-color: #dcdfe6;

    &:hover {
      color: #fc780e;
      border-color: #fc780e;
      background: #fff7ed;
    }
  }

  &.confirm {
    background: #fc780e;
    color: #fff;
    border-color: #fc780e;

    &:hover {
      background: #e36700;
      border-color: #e36700;
    }
  }
}

@media (max-width: 768px) {
  .confirm-container {
    max-width: 90%;
  }

  .confirm-btn {
    flex: 1;
    height: 44px;
  }
}
</style>
