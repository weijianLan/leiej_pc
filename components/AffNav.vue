<template>
  <div class="aff-nav">
    <!-- 手机端：原生 App 式吸顶导航栏（左返回 + 居中标题） -->
    <div class="lg:hidden sticky top-0 z-30 -mx-2 mb-3 bg-white/95 border-b border-gray-100 flex items-center h-11 backdrop-blur">
      <button type="button"
        class="w-11 h-11 flex items-center justify-center active:bg-gray-100 transition-colors"
        @click="goBack">
        <i class="el-icon-arrow-left text-lg text-gray-800"></i>
      </button>
      <span class="flex-1 text-center text-[15px] font-semibold text-gray-900 truncate">{{ title }}</span>
      <!-- 右侧占位，保证标题绝对居中 -->
      <span class="w-11 h-11 flex-shrink-0"></span>
    </div>

    <!-- PC 端：普通标题（面包屑由 user.vue 提供） -->
    <div class="hidden lg:block user-com-title">{{ title }}</div>
  </div>
</template>

<script>
export default {
  name: 'AffNav',
  props: {
    title: { type: String, required: true },
    back: { type: String, default: '/user/affiliate' }
  },
  methods: {
    goBack() {
      this.$router.push(this.back)
    }
  }
}
</script>

<style scoped>
.user-com-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
}
</style>
