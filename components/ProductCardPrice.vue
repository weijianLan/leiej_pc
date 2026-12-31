<template>
  <div class="product-card-price" :class="$attrs.class">
    <del v-if="presentation.originalText" class="product-card-price__original">
      <span class="product-card-price__currency">{{ currency }}</span>{{ presentation.originalText }}
    </del>
    <span v-if="presentation.pricePrefix" class="product-card-price__prefix">{{ presentation.pricePrefix }}</span>
    <span class="product-card-price__current">
      <span class="product-card-price__currency">{{ currency }}</span>{{ presentation.priceText }}
    </span>
    <span v-if="presentation.priceSuffix" class="product-card-price__suffix">{{ presentation.priceSuffix }}</span>
  </div>
</template>

<script>
import { productPricePresentation } from '@/utils/product-price';

export default {
  name: 'ProductCardPrice',
  inheritAttrs: false,
  props: {
    product: { type: Object, default: () => ({}) },
    currency: { type: String, default: '$' },
  },
  computed: {
    presentation() {
      return productPricePresentation(this.product, this.$i18n && this.$i18n.locale)
    },
  },
}
</script>

<style scoped>
.product-card-price {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 5px;
  min-width: 0;
  color: #333;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.product-card-price__prefix {
  color: #555;
  font-size: 0.78em;
  font-weight: 500;
}
.product-card-price__suffix {
  color: #555;
  font-size: 0.78em;
  font-weight: 500;
}
.product-card-price__current {
  white-space: nowrap;
}
.product-card-price__currency {
  font-size: 0.78em;
}
.product-card-price__original {
  color: #9ca3af;
  font-size: 0.72em;
  font-weight: 400;
  white-space: nowrap;
}
</style>
