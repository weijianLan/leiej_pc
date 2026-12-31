<template>
  <section class="checkout-amount-summary" :class="{ 'checkout-amount-summary--expanded': summaryExpanded }" :aria-label="$t('checkout.summary_title')">
    <header class="checkout-amount-summary__header">
      <h3 class="checkout-amount-summary__title">{{ $t('checkout.summary_title') }}</h3>
      <div class="checkout-amount-summary__header-actions">
        <span v-if="hasAddress" class="checkout-amount-summary__header-total">{{ money(displayTotal) }}</span>
        <span v-else class="checkout-amount-summary__header-prompt">{{ $t('checkout.total_after_address') }}</span>
        <button
          type="button"
          class="checkout-amount-summary__toggle"
          :aria-label="$t('checkout.summary_details')"
          :aria-expanded="summaryExpanded"
          @click="summaryExpanded = !summaryExpanded"
        >
          <i :class="summaryExpanded ? 'el-icon-arrow-up' : 'el-icon-arrow-down'" aria-hidden="true"></i>
        </button>
      </div>
    </header>

    <form class="checkout-amount-summary__code" @submit.prevent="$emit('apply-code')">
      <input
        :value="refCode"
        type="text"
        autocomplete="off"
        :disabled="codeDisabled"
        :placeholder="$t('checkout.ref_code_placeholder')"
        :aria-label="$t('checkout.ref_code_placeholder')"
        @input="$emit('update:ref-code', $event.target.value)"
      >
      <button type="submit" :disabled="codeDisabled || !String(refCode || '').trim()">
        {{ $t('checkout.apply_code') }}
      </button>
    </form>
    <p v-if="refCodeApplied" class="checkout-amount-summary__code-note">{{ $t('checkout.ref_code_pending') }}</p>

    <div class="checkout-amount-summary__details">
      <div class="checkout-amount-summary__stage">
        <div class="checkout-amount-summary__row checkout-amount-summary__subtotal-row">
          <span>{{ $t('checkout.discounted_subtotal') }}</span>
          <span class="checkout-amount-summary__money">{{ money(pricing.subtotal) }}</span>
        </div>
      </div>

      <details open class="checkout-amount-summary__stage">
        <summary>
          <span>{{ $t('checkout.shipping') }}</span>
          <span v-if="hasAddress" class="checkout-amount-summary__money">{{ money(pricing.shipping) }}</span>
          <span v-else class="checkout-amount-summary__shipping-prompt">{{ $t('checkout.shipping_address_required') }}</span>
        </summary>
      </details>

      <details open class="checkout-amount-summary__stage">
        <summary>
          <span>{{ $t('checkout.coupon_discount') }}</span>
          <span class="checkout-amount-summary__money checkout-amount-summary__saving">−{{ money(pricing.coupons) }}</span>
          <i class="el-icon-arrow-down checkout-amount-summary__arrow" aria-hidden="true"></i>
        </summary>
        <div class="checkout-amount-summary__stage-body">
          <p v-if="!pricing.couponGroups.length && !pricing.coupons" class="checkout-amount-summary__muted">{{ $t('checkout.no_discounts') }}</p>
          <div v-if="!pricing.couponGroups.length && pricing.coupons" class="checkout-amount-summary__row checkout-amount-summary__muted">
            <span>{{ $t('checkout.coupon_savings') }}</span>
            <span class="checkout-amount-summary__money checkout-amount-summary__saving">−{{ money(pricing.coupons) }}</span>
          </div>
          <div v-for="group in pricing.couponGroups" :key="group.key" class="checkout-amount-summary__coupon">
            <div class="checkout-amount-summary__row">
              <span class="checkout-amount-summary__muted">{{ couponGroupTitle(group) }}</span>
              <span class="checkout-amount-summary__money checkout-amount-summary__saving">−{{ money(group.amount) }}</span>
            </div>
          </div>
        </div>
      </details>

      <div class="checkout-amount-summary__stage checkout-amount-summary__stage--payable">
        <div class="checkout-amount-summary__stage-body">
          <div v-if="pricing.points > 0" class="checkout-amount-summary__row">
            <span>{{ $t('checkout.points_discount') }}</span>
            <span class="checkout-amount-summary__money checkout-amount-summary__saving">−{{ money(pricing.points) }}</span>
          </div>
          <template v-if="isDeposit && hasAddress">
            <div class="checkout-amount-summary__row checkout-amount-summary__muted">
              <span>{{ $t('checkout.deposit_rate', { rate: depositRate }) }}</span>
            </div>
            <div class="checkout-amount-summary__row">
              <span>{{ $t('checkout.deposit_due') }}</span>
              <span class="checkout-amount-summary__money checkout-amount-summary__total">{{ money(depositDue) }}</span>
            </div>
            <div class="checkout-amount-summary__row">
              <span>{{ $t('checkout.remaining_balance') }}</span>
              <span class="checkout-amount-summary__money">{{ money(pricing.payable - depositDue) }}</span>
            </div>
          </template>
          <div class="checkout-amount-summary__row checkout-amount-summary__total-row">
            <span>{{ $t('checkout.amount_due') }}</span>
            <span v-if="hasAddress" class="checkout-amount-summary__money checkout-amount-summary__total">{{ money(isDeposit ? depositDue : pricing.payable) }}</span>
            <span v-else class="checkout-amount-summary__shipping-prompt">{{ $t('checkout.total_after_address') }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import { formatCheckoutMoney, checkoutDepositCents } from '@/utils/checkout-pricing'

export default {
  name: 'CheckoutAmountSummary',
  props: {
    pricing: { type: Object, required: true },
    refCode: { type: String, default: '' },
    refCodeApplied: { type: Boolean, default: false },
    codeDisabled: { type: Boolean, default: false },
    hasAddress: { type: Boolean, default: false },
    depositRate: { type: Number, default: 100 },
    isDeposit: { type: Boolean, default: false }
  },
  data() {
    return { summaryExpanded: false }
  },
  computed: {
    displayTotal() {
      return this.isDeposit ? this.depositDue : this.pricing.payable
    },
    depositDue() {
      return checkoutDepositCents(this.pricing.payable, this.depositRate)
    }
  },
  methods: {
    money: formatCheckoutMoney,
    couponGroupTitle(group) {
      const titles = (group.coupons || []).map(coupon => coupon.title).filter(Boolean)
      return titles.join(', ') || this.$t('checkout.coupon_savings')
    }
  }
}
</script>

<style scoped>
.checkout-amount-summary {
  padding: 6px 0 0;
  color: #111827;
}
.checkout-amount-summary__title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}
.checkout-amount-summary__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 10px;
}
.checkout-amount-summary__header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.checkout-amount-summary__header-total {
  display: none;
  color: #ff6b35;
  font-size: 16px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.checkout-amount-summary__header-prompt {
  max-width: 150px;
  color: #6b7280;
  font-size: 11px;
  line-height: 1.3;
  text-align: right;
}
.checkout-amount-summary__toggle {
  display: none;
  width: 30px;
  height: 30px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background: #fff;
  color: #4b5563;
}
.checkout-amount-summary__stage { border-top: 1px solid #e5e7eb; }
.checkout-amount-summary__stage > summary {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto 12px;
  align-items: center;
  gap: 8px;
  padding: 12px 0;
  cursor: pointer;
  list-style: none;
  font-size: 13px;
  line-height: 1.45;
}
.checkout-amount-summary__stage > summary::-webkit-details-marker { display: none; }
.checkout-amount-summary__stage > summary:focus-visible {
  outline: 2px solid #ff6b35;
  outline-offset: 2px;
  border-radius: 3px;
}
.checkout-amount-summary__arrow { color: #9ca3af; transition: transform .15s ease; }
.checkout-amount-summary__stage[open] > summary .checkout-amount-summary__arrow { transform: rotate(180deg); }
.checkout-amount-summary__stage-body { padding: 0 0 12px 12px; font-size: 12px; line-height: 1.6; }
.checkout-amount-summary__total-row {
  margin-top: 12px;
  padding: 12px 0 4px;
  border-top: 1px solid #d1d5db;
  color: #111827;
  font-size: 14px;
  font-weight: 700;
}
.checkout-amount-summary__code {
  display: flex;
  gap: 8px;
  margin: 4px 0 12px;
}
.checkout-amount-summary__code input {
  flex: 1;
  min-width: 0;
  height: 40px;
  padding: 0 11px;
  border: 1px solid #d1d5db;
  border-radius: 7px;
  color: #111827;
  font-size: 12px;
}
.checkout-amount-summary__code input:focus {
  border-color: #ff6b35;
  outline: 2px solid rgba(255, 107, 53, .14);
}
.checkout-amount-summary__code button {
  min-width: 76px;
  padding: 0 12px;
  border: 1px solid #e5e7eb;
  border-radius: 7px;
  background: #f9fafb;
  color: #374151;
  font-size: 12px;
  font-weight: 600;
}
.checkout-amount-summary__code button:disabled { opacity: .55; cursor: not-allowed; }
.checkout-amount-summary__code-note {
  margin: -5px 0 10px;
  color: #6b7280;
  font-size: 11px;
  line-height: 1.4;
}
.checkout-amount-summary__product {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  padding: 11px 0;
}
.checkout-amount-summary__product-info { min-width: 0; }
.checkout-amount-summary__money {
  flex-shrink: 0;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.checkout-amount-summary__product-price {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
}
.checkout-amount-summary__original-money {
  color: #9ca3af;
  font-size: 11px;
  text-decoration: line-through;
}
.checkout-amount-summary__product-title {
  margin-bottom: 3px;
  overflow-wrap: anywhere;
}
.checkout-amount-summary__row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-top: 6px;
}
.checkout-amount-summary__subtotal-row {
  margin-top: 0;
  padding: 12px 0;
  font-size: 13px;
}
.checkout-amount-summary__row > :first-child {
  min-width: 0;
  overflow-wrap: anywhere;
}
.checkout-amount-summary__muted {
  color: #6b7280;
}
.checkout-amount-summary__saving {
  color: #15803d;
}
.checkout-amount-summary__shipping-prompt {
  color: #6b7280;
  font-size: 12px;
  text-align: right;
}
.checkout-amount-summary__coupon {
  display: flex;
  flex-direction: column;
  margin-top: 5px;
  overflow-wrap: anywhere;
}
.checkout-amount-summary__total {
  color: #ff6b35;
  font-weight: 700;
}
@media (max-width: 767px) {
  .checkout-amount-summary__header-total,
  .checkout-amount-summary__toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .checkout-amount-summary__details {
    display: none;
  }
  .checkout-amount-summary--expanded .checkout-amount-summary__details {
    display: block;
  }
}
@media (max-width: 380px) {
  .checkout-amount-summary {
    padding: 6px 0 0;
  }
}
</style>
