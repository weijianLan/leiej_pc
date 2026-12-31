<template>
  <div v-if="visible" class="fixed bottom-0 left-0 right-0 z-50">
    <div class="mx-auto w-full max-w-[1200px] px-4 pb-4">
      <div class="bg-white/95 backdrop-blur border border-gray-200 shadow-lg rounded-2xl p-4 md:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div class="text-xs md:text-sm text-gray-700 leading-relaxed">
          {{ $t('privacy.notice') }}
          <a
            class="text-[#FF6B35] hover:text-[#E85A2B] underline underline-offset-2"
            href="https://www.leiej.com/news_detail/5"
            target="_blank"
            rel="noopener"
          >{{ $t('privacy.policy') }}</a>.
        </div>
        <div class="flex items-center gap-2 md:gap-3 shrink-0">
          <button
            type="button"
            class="px-3 py-2 text-xs md:text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            @click="disableTracking"
          >
            {{ $t('privacy.disable') }}
          </button>
          <button
            type="button"
            class="px-3 py-2 text-xs md:text-sm rounded-lg bg-[#FF6B35] text-white hover:bg-[#E85A2B]"
            @click="acceptNotice"
          >
            {{ $t('privacy.accept') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
const NOTICE_COOKIE = 'privacy_notice_ack';
const OPT_OUT_COOKIE = 'tt_pixel_opt_out';

export default {
  name: 'PrivacyBanner',
  data() {
    return {
      visible: false
    };
  },
  mounted() {
    const hasAck = String(this.$cookies.get(NOTICE_COOKIE) || '') === '1';
    const optedOut = String(this.$cookies.get(OPT_OUT_COOKIE) || '') === '1';
    this.visible = !hasAck && !optedOut;
  },
  methods: {
    acceptNotice() {
      this.$cookies.set(NOTICE_COOKIE, '1', '180d');
      this.visible = false;
    },
    disableTracking() {
      this.$cookies.set(OPT_OUT_COOKIE, '1', '365d');
      this.visible = false;
      if (window.ttq && window.ttq.disableCookie) {
        window.ttq.disableCookie();
      }
      if (window.ttq && window.ttq.revokeConsent) {
        window.ttq.revokeConsent();
      }
    }
  }
};
</script>
