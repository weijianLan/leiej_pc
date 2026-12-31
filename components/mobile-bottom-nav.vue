<template>
  <!-- 商品详情和达人中心不显示商城底部导航 -->
  <div v-if="!isGoodsDetailPage && !isAffiliatePage" class="md:hidden fixed bottom-0 left-0 right-0 z-50 p-2">
    <div class="bg-white rounded-full shadow-lg border border-gray-200 overflow-hidden pb-[env(safe-area-inset-bottom)]">
      <div class="grid grid-cols-4 h-14">
      <nuxt-link to="/" class="flex flex-col items-center justify-center gap-1 transition-colors" :class="$route.path === '/' ? 'text-[#FF6B35]' : 'text-gray-600'">
        <home theme="outline" size="22" :fill="$route.path === '/' ? '#FF6B35' : '#666'" />
        <span class="text-xs">{{$t('home.home')}}</span>
      </nuxt-link>

      <nuxt-link to="/category" class="flex flex-col items-center justify-center gap-1 transition-colors" :class="$route.path === '/category' ? 'text-[#FF6B35]' : 'text-gray-600'">
        <category-management theme="outline" size="22" :fill="$route.path === '/category' ? '#FF6B35' : '#666'" />
        <span class="text-xs">{{$t('home.classify')}}</span>
      </nuxt-link>

      <nuxt-link to="/shopping_cart" class="flex flex-col items-center justify-center gap-1 transition-colors relative" :class="$route.path === '/shopping_cart' ? 'text-[#FF6B35]' : 'text-gray-600'">
        <icon-shopping theme="outline" size="22" :fill="$route.path === '/shopping_cart' ? '#FF6B35' : '#666'" />
        <span v-if="$store.state.cartnumber > 0" class="absolute top-1 right-1/4 bg-red-500 text-white text-[10px] min-w-[16px] h-4 px-1 rounded-full font-bold flex items-center justify-center leading-none">
          {{ $store.state.cartnumber }}
        </span>
        <span class="text-xs">{{$t('home.cart')}}</span>
      </nuxt-link>

      <nuxt-link to="/user" class="flex flex-col items-center justify-center gap-1 transition-colors" :class="$route.path.startsWith('/user') ? 'text-[#FF6B35]' : 'text-gray-600'">
        <user theme="outline" size="22" :fill="$route.path.startsWith('/user') ? '#FF6B35' : '#666'" />
        <span class="text-xs">{{$t('user.mine')}}</span>
      </nuxt-link>
    </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'MobileBottomNav',
  computed: {
    isGoodsDetailPage() {
      // 检测是否为商品详情页 (路径格式: /goods_detail/:id/:name)
      return this.$route.path.startsWith('/goods_detail/')
    },
    isAffiliatePage() {
      return this.$route.path === '/user/affiliate' || this.$route.path.startsWith('/user/affiliate_')
    }
  }
}
</script>

<style scoped>
.safe-area-bottom {
  padding-bottom: env(safe-area-inset-bottom);
}
</style>
