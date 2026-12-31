<template>
  <div class="checkout-trust" role="note">
    <div class="checkout-trust__payment">
      <svg class="checkout-trust__symbol" viewBox="0 0 20 20" aria-hidden="true">
        <rect x="4" y="8" width="12" height="9" rx="2" />
        <path d="M6.5 8V5a3.5 3.5 0 0 1 7 0v3M10 11v3" />
      </svg>
      <span>{{ $t('checkout.secure_payments') }}</span>
      <img v-if="selectedMethod" :src="selectedMethod.icon" :alt="selectedMethod.name" class="checkout-trust__method" />
    </div>
    <div class="checkout-trust__returns">
      <svg class="checkout-trust__symbol" viewBox="0 0 20 20" aria-hidden="true">
        <path d="M5 6H3V2M3.5 6a7 7 0 1 1-.2 7M3 6h4" />
      </svg>
      <span>{{ $t('checkout.returns_14_days') }}</span>
    </div>
  </div>
</template>

<script>
import mercadoIcon from '@/assets/svg/footer/mercado.svg'
import oxxoIcon from '@/assets/svg/footer/oxxo.svg'
import cardIcon from '@/assets/svg/footer/visa&mastercard.svg'
import paypalIcon from '@/assets/svg/footer/paypal.svg'
import googlePayIcon from '@/assets/svg/footer/googlepay.svg'
import applePayIcon from '@/assets/svg/footer/applepay.svg'
import speiIcon from '@/assets/svg/footer/spei.svg'

const methods = {
  2: { name: 'Mercado Pago', icon: mercadoIcon },
  6: { name: 'OXXO Pay', icon: oxxoIcon },
  5: { name: 'VISA / Mastercard', icon: cardIcon },
  3: { name: 'PayPal', icon: paypalIcon },
  7: { name: 'Google Pay', icon: googlePayIcon },
  8: { name: 'Apple Pay', icon: applePayIcon },
  4: { name: 'SPEI', icon: speiIcon }
}

export default {
  name: 'CheckoutTrust',
  props: {
    value: { type: Number, default: 2 }
  },
  computed: {
    selectedMethod() {
      return methods[this.value] || null
    }
  }
}
</script>

<style scoped>
.checkout-trust {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 6px 13px;
  padding: 10px 8px;
  border: 1px solid #e9edf2;
  border-radius: 9px;
  background: #fff;
  color: #536173;
  font-size: 10px;
  line-height: 1.4;
}
.checkout-trust__payment,
.checkout-trust__returns {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}
.checkout-trust__symbol {
  flex: 0 0 14px;
  width: 14px;
  height: 14px;
  fill: none;
  stroke: #547f8e;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.checkout-trust__method {
  width: 42px;
  max-height: 17px;
  object-fit: contain;
}
</style>
