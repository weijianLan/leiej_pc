<template>
  <div v-if="hasSocialProof" class="product-review-badge" :aria-label="ariaLabel">
    <span v-if="ratingText" class="product-review-badge__rating">
      <span aria-hidden="true">★</span>
      {{ ratingText }}
    </span>
    <span v-if="ratingText && reviewCount" aria-hidden="true" class="product-review-badge__separator">·</span>
    <span v-if="reviewCount" class="product-review-badge__count">
      {{ $t('goods.review_count', { count: reviewCount }) }}
    </span>
  </div>
</template>

<script>
export default {
  name: 'ProductReviewBadge',
  props: {
    product: { type: Object, default: () => ({}) }
  },
  computed: {
    reviewCount() {
      const keys = ['reply_count', 'replyCount', 'comment_count', 'commentCount', 'comments_count', 'reply_num', 'comment_num']
      const value = keys.map(key => this.product[key]).find(item => item !== undefined && item !== null && item !== '')
      const count = Number(value)
      return Number.isFinite(count) && count > 0 ? Math.floor(count) : 0
    },
    ratingText() {
      const keys = ['rate', 'reply_rate', 'review_rate']
      const value = keys.map(key => this.product[key]).find(item => item !== undefined && item !== null && item !== '')
      const rating = Number(value)
      return Number.isFinite(rating) && rating > 0 && rating <= 5 ? rating.toFixed(1) : ''
    },
    hasSocialProof() {
      return Boolean(this.reviewCount || this.ratingText)
    },
    ariaLabel() {
      if (this.ratingText && this.reviewCount) {
        return this.$t('goods.review_summary_aria', { rating: this.ratingText, count: this.reviewCount })
      }
      if (this.ratingText) return this.$t('goods.review_rating_aria', { rating: this.ratingText })
      return this.$t('goods.review_count', { count: this.reviewCount })
    }
  }
}
</script>

<style scoped>
.product-review-badge {
  display: flex;
  min-height: 16px;
  align-items: center;
  gap: 4px;
  overflow: hidden;
  color: #6b7280;
  font-size: 11px;
  line-height: 16px;
  white-space: nowrap;
}

.product-review-badge__rating {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  color: #b45309;
  font-weight: 600;
}

.product-review-badge__rating span {
  color: #d97706;
}

.product-review-badge__separator {
  color: #9ca3af;
}

.product-review-badge__count {
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
