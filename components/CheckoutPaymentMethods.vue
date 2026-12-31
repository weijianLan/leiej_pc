<template>
  <section class="checkout-payment-methods" :class="{ 'checkout-payment-methods--compact': compact }" :aria-label="$t('checkout.payment_method')">
    <h2 v-if="!compact" class="checkout-payment-methods__title">{{ $t('checkout.payment_method') }}</h2>
    <button
      v-if="compact"
      type="button"
      class="checkout-payment-methods__summary"
      :disabled="disabled"
      :aria-label="$t('checkout.payment_selected') + ': ' + (selectedMethod ? selectedMethod.name : '') + '. ' + $t('checkout.change_payment')"
      @click="$emit('request-change')"
    >
      <img v-if="selectedMethod" :src="selectedMethod.icon" alt="" class="checkout-payment-methods__icon" />
      <span class="checkout-payment-methods__summary-copy">
        <span class="checkout-payment-methods__summary-label">{{ $t('checkout.payment_selected') }}</span>
        <span class="checkout-payment-methods__name">{{ selectedMethod ? selectedMethod.name : $t('checkout.payment_method') }}</span>
      </span>
      <span class="checkout-payment-methods__summary-change">{{ $t('checkout.change_payment') }}</span>
      <i class="el-icon-arrow-right" aria-hidden="true"></i>
    </button>
    <div v-else class="checkout-payment-methods__grid" role="group" :aria-label="$t('checkout.payment_method')">
      <button
        v-for="method in methods"
        :key="method.id"
        type="button"
        class="checkout-payment-methods__option"
        :class="{
          'checkout-payment-methods__option--primary': method.id === 2,
          'checkout-payment-methods__option--selected': value === method.id
        }"
        :aria-pressed="value === method.id"
        :disabled="disabled"
        @click="selectMethod(method.id)"
      >
        <img :src="method.icon" alt="" class="checkout-payment-methods__icon" />
        <span class="checkout-payment-methods__name">{{ method.name }}</span>
        <span v-if="value === method.id" class="checkout-payment-methods__selected">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 8 2.5 2.5L12 5" /></svg>
          <span class="checkout-payment-methods__sr-only">{{ $t('checkout.payment_selected') }}</span>
        </span>
      </button>
    </div>
  </section>
</template>

<script>
import mercadoIcon from '@/assets/svg/footer/mercado.svg'
import oxxoIcon from '@/assets/svg/footer/oxxo.svg'
import cardIcon from '@/assets/svg/footer/visa&mastercard.svg'
import paypalIcon from '@/assets/svg/footer/paypal.svg'
import googlePayIcon from '@/assets/svg/footer/googlepay.svg'
import applePayIcon from '@/assets/svg/footer/applepay.svg'
import speiIcon from '@/assets/svg/footer/spei.svg'

export default {
  name: 'CheckoutPaymentMethods',
  props: {
    value: { type: Number, default: 2 },
    disabled: { type: Boolean, default: false },
    compact: { type: Boolean, default: false }
  },
  data() {
    return {
      allMethods: [
        { id: 2, name: 'Mercado Pago', icon: mercadoIcon },
        { id: 5, name: 'VISA · Mastercard', icon: cardIcon },
        { id: 6, name: 'OXXO Pay', icon: oxxoIcon },
        { id: 4, name: 'SPEI', icon: speiIcon },
        { id: 3, name: 'PayPal', icon: paypalIcon },
        { id: 7, name: 'Google Pay', icon: googlePayIcon, device: 'chrome' },
        { id: 8, name: 'Apple Pay', icon: applePayIcon, device: 'apple' }
      ],
      showGooglePay: false,
      showApplePay: false
    }
  },
  mounted() {
    if (typeof window === 'undefined') return
    const ua = window.navigator.userAgent || ''
    const vendor = window.navigator.vendor || ''
    this.showGooglePay = /Chrome|Chromium|CriOS/i.test(ua) &&
      !/Edg|Edge|OPR|Opera/i.test(ua)
    this.showApplePay = /iPhone|iPad|iPod|Macintosh|Mac OS|MacIntel/i.test(ua) ||
      (/MacIntel/.test(window.navigator.platform || '') &&
        window.navigator.maxTouchPoints > 1)
  },
  computed: {
    methods() {
      return this.allMethods.filter(method => {
        if (method.device === 'chrome') return this.showGooglePay
        if (method.device === 'apple') return this.showApplePay
        return true
      })
    },
    selectedMethod() {
      return this.methods.find(method => method.id === this.value) || null
    }
  },
  methods: {
    selectMethod(id) {
      if (this.disabled || this.value === id) return
      this.$emit('input', id)
      this.$emit('change', id)
    }
  }
}
</script>

<style scoped>
.checkout-payment-methods__title {
  margin: 0 0 9px;
  color: #1f2937;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
}
.checkout-payment-methods__summary {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 52px;
  padding: 6px 9px;
  border: 1px solid #dce1e8;
  border-radius: 8px;
  background: #fff;
  color: #374151;
  text-align: left;
}
.checkout-payment-methods__summary:focus-visible {
  outline: 2px solid #009ee3;
  outline-offset: 2px;
}
.checkout-payment-methods__summary:disabled {
  opacity: .65;
}
.checkout-payment-methods__summary-copy {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  gap: 1px;
}
.checkout-payment-methods__summary-label {
  color: #667085;
  font-size: 10px;
  line-height: 1.2;
}
.checkout-payment-methods__summary-change {
  color: #087ea4;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}
.checkout-payment-methods__summary > .el-icon-arrow-right {
  color: #087ea4;
  font-size: 13px;
}
.checkout-payment-methods__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
}
.checkout-payment-methods__option {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 7px;
  min-width: 0;
  min-height: 43px;
  padding: 7px 9px;
  border: 1px solid #dce1e8;
  border-radius: 9px;
  background: #fff;
  color: #374151;
  cursor: pointer;
  text-align: left;
  transition: border-color .15s ease, background-color .15s ease;
}
.checkout-payment-methods__option:hover:not(:disabled) {
  border-color: #70c8ee;
  background: #f5fcff;
}
.checkout-payment-methods__option--primary {
  grid-column: 1 / -1;
  min-height: 45px;
  padding-right: 35px;
}
.checkout-payment-methods__option--selected {
  border: 2px solid #009ee3;
  padding: 6px 8px;
  background: #effaff;
}
.checkout-payment-methods__option--primary.checkout-payment-methods__option--selected {
  padding-right: 34px;
}
.checkout-payment-methods__option--selected:not(.checkout-payment-methods__option--primary) {
  padding-right: 21px;
}
.checkout-payment-methods__option:focus-visible {
  outline: 2px solid #009ee3;
  outline-offset: 2px;
}
.checkout-payment-methods__option:disabled {
  opacity: .65;
  cursor: not-allowed;
}
.checkout-payment-methods__icon {
  flex: 0 0 36px;
  width: 36px;
  height: 23px;
  object-fit: contain;
}
.checkout-payment-methods__option--primary .checkout-payment-methods__icon {
  flex-basis: 66px;
  width: 66px;
  height: 25px;
}
.checkout-payment-methods__name {
  min-width: 0;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.3;
  overflow-wrap: anywhere;
}
.checkout-payment-methods__option--primary .checkout-payment-methods__name {
  font-size: 13px;
}
.checkout-payment-methods__selected {
  position: absolute;
  top: 50%;
  right: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #009ee3;
  transform: translateY(-50%);
}
.checkout-payment-methods__selected svg {
  width: 13px;
  height: 13px;
  fill: none;
  stroke: #fff;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.checkout-payment-methods__sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
