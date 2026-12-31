<template>
  <div class="checkout-shell">
    <SiteAnnouncementBar />
    <header class="checkout-shell__header">
      <div class="checkout-shell__header-inner">
        <nuxt-link to="/shopping_cart" class="checkout-shell__back" :aria-label="$t('home.cart')">
          <i class="el-icon-arrow-left" aria-hidden="true"></i>
        </nuxt-link>
        <h1>{{ $t('checkout.title') }}</h1>
        <nuxt-link to="/" class="checkout-shell__brand" aria-label="LEIEJ">
          <img v-if="$store.state.logoUrl" :src="$store.state.logoUrl" alt="LEIEJ">
          <span v-else>LEIEJ</span>
        </nuxt-link>
      </div>
    </header>
    <div-login v-if="$store.state.login" />
    <nuxt />
  </div>
</template>

<script>
import SiteAnnouncementBar from '~/components/SiteAnnouncementBar.vue'

export default {
  components: {
    SiteAnnouncementBar,
    DivLogin: () => import('~/components/login.vue')
  },
  created() {
    const locale = this.$i18n.locale
    if (locale && locale !== this.$store.state.locale) this.$store.commit('SET_LANG', locale)
  },
  mounted() {
    // The normal storefront layout also dismisses the initial app loader.
    this.$nextTick(() => {
      const loader = document.getElementById('initial-loading')
      if (loader) loader.remove()
    })
  }
}
</script>

<style scoped>
.checkout-shell { min-height: 100vh; background: #f9f9f9; color: #111827; }
.checkout-shell__header { height: 56px; background: #fff; border-bottom: 1px solid #e5e7eb; }
.checkout-shell__header-inner { max-width: 1280px; height: 100%; margin: auto; padding: 0 24px; display: flex; align-items: center; gap: 10px; }
.checkout-shell__header h1 { margin: 0; font-size: 16px; font-weight: 600; }
.checkout-shell__back { display: grid; place-items: center; width: 32px; height: 36px; color: #6b7280; }
.checkout-shell__brand { margin-left: auto; font-size: 21px; font-weight: 800; letter-spacing: 1px; color: #ff6b35; }
.checkout-shell__brand img { width: 85px; height: 32px; object-fit: contain; }
@media (max-width: 640px) {
  .checkout-shell__header { height: 48px; }
  .checkout-shell__header-inner { padding: 0 12px; gap: 5px; }
  .checkout-shell__header h1 { font-size: 14px; }
  .checkout-shell__brand img { width: 68px; height: 28px; }
}
</style>
