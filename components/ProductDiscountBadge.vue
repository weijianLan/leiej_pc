<template>
  <span
    v-if="visible"
    class="product-discount-badge"
    :aria-label="`-${roundedDiscount}%`"
  >
    -{{ roundedDiscount }}%
  </span>
</template>

<script>
import { productPricePresentation } from '@/utils/product-price';

export default {
  name: 'ProductDiscountBadge',
  props: {
    product: { type: Object, default: () => ({}) },
  },
  computed: {
    presentation() {
      return productPricePresentation(this.product)
    },
    roundedDiscount() {
      return this.presentation.discount || 0
    },
    visible() {
      return this.roundedDiscount > 0
    },
  },
}
</script>

<style scoped>
.product-discount-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  min-height: 22px;
  padding: 0 7px;
  border-radius: 6px;
  background: #ef3340;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  line-height: 22px;
  white-space: nowrap;
  pointer-events: none;
}

@media (max-width: 640px) {
  .product-discount-badge {
    top: 6px;
    left: 6px;
    min-height: 20px;
    padding: 0 6px;
    border-radius: 6px;
    font-size: 11px;
    line-height: 20px;
  }
}
</style>
