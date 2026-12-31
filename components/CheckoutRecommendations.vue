<template>
  <section v-if="visibleProducts.length" class="checkout-recommendations" :aria-label="$t('checkout.recommendations_title')">
    <div class="checkout-recommendations__heading">
      <h2>{{ $t('checkout.recommendations_title') }}</h2>
      <p>{{ $t('checkout.recommendations_hint') }}</p>
    </div>
    <div class="checkout-recommendations__grid">
      <nuxt-link v-for="item in visibleProducts" :key="item.product_id" :to="productLink(item)" class="checkout-recommendations__card">
        <div class="checkout-recommendations__image-wrap">
          <img :src="imageUrl(item.image, 240, 240)" :alt="item.store_name" loading="lazy" decoding="async" class="checkout-recommendations__image">
          <ProductDiscountBadge :product="item" />
        </div>
        <div class="checkout-recommendations__info">
          <h3>{{ item.store_name }}</h3>
          <ProductReviewBadge :product="item" />
          <ProductCardPrice :product="item" :currency="$t('other.currency_symbol')" class="checkout-recommendations__prices" />
          <span class="checkout-recommendations__action">{{ $t('checkout.recommendations_action') }} <span aria-hidden="true">→</span></span>
        </div>
      </nuxt-link>
    </div>
  </section>
</template>

<script>
import { formatCheckoutMoney, toCents } from '@/utils/checkout-pricing'
import { priceValues, productPricePresentation } from '@/utils/product-price'
import { imageUrl } from '@/utils/image-url'

export default {
  name: 'CheckoutRecommendations',
  components: {
    ProductCardPrice: () => import('@/components/ProductCardPrice.vue'),
    ProductDiscountBadge: () => import('@/components/ProductDiscountBadge.vue'),
    ProductReviewBadge: () => import('@/components/ProductReviewBadge.vue'),
  },
  props: {
    products: { type: Array, default: () => [] },
    orderClass: { type: Number, default: 1 }
  },
  data() {
    return { recommendations: [], resolvedScope: null, requestToken: 0, ready: false }
  },
  computed: {
    productIds() {
      return this.products.map(line => this.positiveId(line.product_id || (line.product || {}).product_id)).filter(Boolean)
    },
    categoryIds() {
      return this.products.map(line => this.positiveId((line.product || {}).cate_id || line.cate_id)).filter(Boolean)
    },
    merchantIds() {
      return this.products.map(line => this.positiveId((line.product || {}).mer_id || line.mer_id)).filter(Boolean)
    },
    requestKey() {
      return JSON.stringify([this.orderClass, this.$i18n.locale, this.productIds, this.categoryIds, this.merchantIds])
    },
    visibleProducts() {
      return this.selectProducts(this.recommendations)
    }
  },
  watch: {
    requestKey() {
      if (this.ready) this.loadRecommendations()
    }
  },
  mounted() {
    this.ready = true
    this.loadRecommendations()
  },
  beforeDestroy() {
    this.ready = false
    this.requestToken += 1
  },
  methods: {
    imageUrl,
    money: formatCheckoutMoney,
    cents: toCents,
    positiveId(value) {
      const id = Number(value)
      return Number.isInteger(id) && id > 0 ? id : 0
    },
    priceValues(item) {
      return priceValues(item && item.price)
    },
    productPrice(item) {
      const presentation = productPricePresentation(item, this.$i18n && this.$i18n.locale)
      if (!presentation.priceText) return ''
      const currency = this.$t ? this.$t('other.currency_symbol') : '$'
      const amount = currency + presentation.priceText
      return [presentation.pricePrefix, amount, presentation.priceSuffix].filter(Boolean).join(' ')
    },
    hasOriginalPrice(item) {
      return productPricePresentation(item).original !== null
    },
    productLink(item) {
      const slug = String(item.store_name || '').trim().replace(/[\\/#?%]+/g, ' ').replace(/\s+/g, '-')
      return '/goods_detail/' + this.positiveId(item.product_id) + '/' + encodeURIComponent(slug)
    },
    selectProducts(items) {
      if (Number(this.orderClass) !== 1 || !this.productIds.length) return []
      const cartIds = new Set(this.productIds)
      const seen = new Set()
      const resolved = this.resolvedScope && this.productIds.includes(this.resolvedScope.productId) ? this.resolvedScope : {}
      const categoryIds = new Set(this.categoryIds.concat(resolved.categoryId || []))
      const merchantIds = new Set(this.merchantIds.concat(resolved.merchantId || []))
      const score = item => (categoryIds.has(Number(item.cate_id)) ? 2 : 0) + (merchantIds.has(Number(item.mer_id)) ? 1 : 0)
      return items.filter(item => {
        const id = this.positiveId(item && item.product_id)
        if (!id || seen.has(id) || cartIds.has(id) || Number(item.product_type || 0) !== 0) return false
        if (item.order_class != null && Number(item.order_class) !== 1) return false
        if (item.is_show != null && Number(item.is_show) !== 1) return false
        if (item.status != null && Number(item.status) !== 1) return false
        if (item.is_del != null && Number(item.is_del) !== 0) return false
        if (item.stock != null && Number(item.stock) <= 0) return false
        if (!item.image || !item.store_name || !this.priceValues(item).length) return false
        seen.add(id)
        return true
      }).sort((left, right) => score(right) - score(left)).slice(0, 4)
    },
    extractProducts(response) {
      return response && response.data && Array.isArray(response.data.list) ? response.data.list : []
    },
    async loadRecommendations() {
      const token = ++this.requestToken
      this.recommendations = []
      this.resolvedScope = null
      if (Number(this.orderClass) !== 1 || !this.productIds.length) return
      const productId = this.productIds[0]
      const categoryIds = this.categoryIds.slice()
      const merchantIds = this.merchantIds.slice()
      // Cart snapshots omit catalog metadata. Recover it from the public
      // product detail before choosing or ranking related products.
      if (!categoryIds.length || !merchantIds.length) {
        const response = await this.$axios.get('/api/store/product/detail/' + productId).catch(() => null)
        if (token !== this.requestToken || !this.ready) return
        const detail = response && response.data
        if (detail && this.positiveId(detail.product_id) === productId) {
          const categoryId = this.positiveId(detail.cate_id)
          const merchantId = this.positiveId(detail.mer_id)
          this.resolvedScope = { productId, categoryId, merchantId }
          if (!categoryIds.length && categoryId) categoryIds.push(categoryId)
          if (!merchantIds.length && merchantId) merchantIds.push(merchantId)
        }
      }
      const params = { page: 1, limit: 12, common: 1 }
      const requests = []
      if (categoryIds.length) {
        requests.push(this.$axios.get('/api/product/spu/lst', { params: { ...params, cate_id: categoryIds[0] } }))
      }
      if (merchantIds.length) {
        requests.push(this.$axios.get('/api/product/spu/merchant/' + merchantIds[0], { params }))
      }
      const results = await Promise.all(requests.map(request => request.catch(() => null)))
      if (token !== this.requestToken || !this.ready) return
      let items = results.reduce((list, result) => list.concat(this.extractProducts(result)), [])
      if (this.selectProducts(items).length < 4) {
        const fallback = await this.$axios.get('/api/product/spu/recommend', { params }).catch(() => null)
        if (token !== this.requestToken || !this.ready) return
        items = items.concat(this.extractProducts(fallback))
      }
      this.recommendations = items
    }
  }
}
</script>

<style scoped>
.checkout-recommendations { padding: 20px; border: 1px solid #e5e7eb; border-radius: 12px; background: #fff; }
.checkout-recommendations__heading h2 { margin: 0; color: #111827; font-size: 16px; font-weight: 600; }
.checkout-recommendations__heading p { margin: 6px 0 16px; color: #6b7280; font-size: 12px; }
.checkout-recommendations__grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.checkout-recommendations__card { display: flex; min-width: 0; flex-direction: column; overflow: hidden; border: 1px solid #e5e7eb; border-radius: 9px; color: #111827; text-decoration: none; transition: border-color .15s, box-shadow .15s; }
.checkout-recommendations__card:hover, .checkout-recommendations__card:focus-visible { border-color: #ff6b35; box-shadow: 0 2px 8px #1118270d; }
.checkout-recommendations__image-wrap { position: relative; }
.checkout-recommendations__image { display: block; width: 100%; height: 140px; object-fit: contain; padding: 8px; background: #f9fafb; }
.checkout-recommendations__info { display: flex; flex: 1; flex-direction: column; padding: 10px; }
.checkout-recommendations__info h3 { display: -webkit-box; min-height: 36px; margin: 0 0 8px; overflow: hidden; color: #374151; font-size: 12px; line-height: 18px; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.checkout-recommendations__prices { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 6px; margin-top: auto; color: #111827; font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; }
.checkout-recommendations__prices del { color: #9ca3af; font-size: 11px; font-weight: 400; }
.checkout-recommendations__action { display: flex; align-items: center; justify-content: space-between; margin-top: 10px; padding-top: 8px; border-top: 1px solid #f3f4f6; color: #2563eb; font-size: 12px; font-weight: 500; }
@media (max-width: 767px) {
  .checkout-recommendations { padding: 16px; }
  .checkout-recommendations__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .checkout-recommendations__image { height: 112px; }
  .checkout-recommendations__prices { font-size: 12px; }
}
</style>
