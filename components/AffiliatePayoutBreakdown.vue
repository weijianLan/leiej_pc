<template>
  <details class="payout-breakdown">
    <summary>{{ $t('affiliate.payout_sources') }}</summary>
    <ul>
      <li v-for="(line,index) in lines" :key="index">
        <button v-if="line.id && line.order_id" type="button" @click="$emit('detail',line.id)">{{ line.order_no || ('#' + line.order_id) }}</button>
        <span v-else>{{ line.order_id ? (line.order_no || ('#' + line.order_id)) : $t('affiliate.historical_balance') }}</span>
        <strong>{{ money(line.amount) }}</strong>
        <small v-if="line.reversed">{{ $t('affiliate.source_refunded') }}</small>
      </li>
      <li v-if="unattributed > 0"><span>{{ $t('affiliate.unattributed_payout') }}</span><strong>{{ money(unattributed) }}</strong></li>
    </ul>
    <p>{{ $t('affiliate.payout_sources_note') }}</p>
  </details>
</template>
<script>
export default { name: 'AffiliatePayoutBreakdown', props: { lines: { type: Array, default: () => [] }, unattributed: { type: Number, default: 0 } },
  methods: { money(value) { return '$' + Number(value || 0).toFixed(2) } } }
</script>
<style scoped>
.payout-breakdown{margin-top:8px;font-size:12px;font-weight:400;min-width:0;overflow-wrap:anywhere}.payout-breakdown summary{cursor:pointer;color:#c65300;line-height:1.5}.payout-breakdown ul{list-style:none;padding:0;margin:8px 0}.payout-breakdown li{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.payout-breakdown button{color:#c65300;text-decoration:underline;text-align:left;overflow-wrap:anywhere}.payout-breakdown strong{white-space:nowrap}.payout-breakdown small{display:block;flex-basis:100%;color:#b91c1c}.payout-breakdown p{color:#6b7280;line-height:1.6}
</style>
