<template>
  <div class="grid grid-cols-2 md:grid-cols-6 gap-2 md:gap-4">
    <article
      v-for="(item, index) in products.slice(0, 6)"
      :key="item.product_id || item.id || index"
      class="group cursor-pointer bg-white rounded-lg md:rounded-xl border border-gray-200 hover:border-gray-300 p-2 md:p-3 transition-all duration-300 hover:scale-105 hover:shadow-lg block"
    >
      <div class="relative rounded-md md:rounded-lg aspect-square overflow-hidden bg-gray-50">
        <nuxt-link :to="productLink(item)" class="block">
        <img
          :src="imageUrl(item.image, 240)"
          :alt="item.store_name"
          width="240"
          height="240"
          loading="lazy"
          decoding="async"
          class="w-full h-full object-cover"
        />
        </nuxt-link>
        <ProductDiscountBadge :product="item" />
        <ProductQuickAdd :item="item" />
      </div>
      <nuxt-link :to="productLink(item)" class="block mt-1.5 md:mt-2">
        <div class="text-xs md:text-sm text-[#666] line-clamp-2 leading-relaxed mb-1 md:mb-2 min-h-[2rem] md:min-h-[2.5rem]">{{ item.store_name }}</div>
        <ProductReviewBadge :product="item" />
        <ProductCardPrice :product="item" :currency="$t('other.currency_symbol')" class="text-xs md:text-base lg:text-lg" />
        <div v-if="item.issetCoupon" class="mt-0.5 md:mt-1 text-[9px] md:text-[10px] text-[#00a650]">{{ $t('index.coupons') }}</div>
      </nuxt-link>
    </article>
  </div>
</template>

<script>
import { imageUrl } from '@/utils/image-url';

export default {
  name: 'HomeProductCards',
  components: {
    ProductQuickAdd: () => import('@/components/ProductQuickAdd.vue'),
    ProductCardPrice: () => import('@/components/ProductCardPrice.vue'),
    ProductDiscountBadge: () => import('@/components/ProductDiscountBadge.vue'),
    ProductReviewBadge: () => import('@/components/ProductReviewBadge.vue'),
  },
  props: {
    products: { type: Array, default: () => [] },
  },
  methods: {
    imageUrl,
    productLink(item) {
      if (Number(item.product_type) === 1) {
        return { path: '/goods_seckill_detail/' + item.product_id, query: { time: item.stop_time } };
      }
      return '/goods_detail/' + (item.product_id || item.id) + '/' + String(item.store_name || '').replace(/\s+/g, '-');
    },
  },
};
</script>
