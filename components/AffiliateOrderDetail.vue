<template>
  <el-dialog :title="$t('affiliate.order_detail')" :visible="id !== null" width="720px" custom-class="creator-order-detail" @close="$emit('close')">
    <div v-loading="loading">
      <p v-if="error" class="detail-error" role="alert">{{ error }} <button type="button" @click="load">{{ $t('affiliate.retry') }}</button></p>
      <template v-else-if="order">
        <strong>{{ order.order_no }}</strong>
        <p class="detail-note">{{ $t('affiliate.base_explanation') }}</p>
        <p class="detail-note">{{ $t('affiliate.attribution_method') }}: {{ $t(Number(order.attribution_type) === 2 ? 'affiliate.attribution_code' : 'affiliate.attribution_link') }} · {{ order.utm_source || '—' }}</p>
        <article v-for="(item,index) in order.items" :key="index" class="detail-product">
          <img v-if="item.image" :src="item.image" alt="">
          <div><strong>{{ item.name || ('#' + item.product_id) }}</strong><p>#{{ item.product_id }} · {{ money(item.unit_price) }} × {{ item.quantity }}</p><p>{{ $t('affiliate.commission') }}: {{ item.commission === null ? $t('affiliate.snapshot_missing') : money(item.commission) }}</p></div>
        </article>
        <dl class="detail-totals"><div v-for="row in totals" :key="row.key"><dt>{{ $t('affiliate.' + row.key) }}</dt><dd>{{ row.value === null ? '—' : money(row.value) }}</dd></div></dl>
        <p v-if="!order.commission_snapshot" class="detail-note">{{ $t('affiliate.snapshot_missing') }}</p>
        <template v-if="order.payout">
          <h3>{{ $t('affiliate.payout_progress') }}</h3>
          <dl class="detail-totals"><div><dt>{{ $t('affiliate.comm_payout_pending') }}</dt><dd>{{ money(order.payout.pending) }}</dd></div><div><dt>{{ $t('affiliate.comm_paid') }}</dt><dd>{{ money(order.payout.paid) }}</dd></div></dl>
          <p class="detail-note">{{ $t('affiliate.payout_progress_note') }}</p>
        </template>
        <h3>{{ $t('affiliate.order_timeline') }}</h3>
        <ol class="detail-timeline"><li v-for="(event,index) in order.timeline" :key="index"><time>{{ event.time }}</time><span>{{ eventLabel(event.type) }}</span></li></ol>
        <h3 v-if="order.refunds && order.refunds.length">{{ $t('affiliate.refund_adjustment') }}</h3>
        <p v-for="refund in order.refunds" :key="refund.id" class="detail-note">{{ refund.time }} · {{ money(refund.amount) }} · {{ $t('affiliate.refund_adjustment') }}</p>
      </template>
    </div>
  </el-dialog>
</template>
<script>
import { createAffiliateApi, getAffiliateErrorMessage } from '@/utils/affiliate-api'
export default {
  name: 'AffiliateOrderDetail', props: { id: { default: null } },
  data: () => ({ loading: false, error: '', order: null, request: 0 }),
  computed: { totals() { if (!this.order) return []; return [
    { key:'order_total_amount',value:this.order.order_amount }, { key:'coupon_discount',value:this.order.coupon_discount == null ? null : this.order.coupon_discount },
    { key:'freight_amount',value:this.order.freight_amount }, { key:'comm_base',value:this.order.commission_base }, { key:'commission',value:this.order.commission }
  ] } },
  watch: { id: { immediate: true, handler(id) { if (id !== null) this.load(); else this.request++ } } },
  methods: {
    money(value) { return '$' + Number(value || 0).toFixed(2) },
    eventLabel(type) { return this.$t('affiliate.event_' + ({ create:'create', pay_success:'paid', delivery_0:'shipped', delivery_1:'shipped', delivery_2:'shipped', receipt:'received', take:'received', commission_available:'available', commission_reversed:'reversed' }[type] || 'updated')) },
    async load() { const request = ++this.request; this.loading = true; this.error = ''; this.order = null
      try { const order = await createAffiliateApi(this.$axios,this.$cookies,this.$auth && this.$auth.user).fetchOrderDetail(this.id); if (request === this.request) this.order = order }
      catch(error) { if(request === this.request) this.error = getAffiliateErrorMessage(error,this.$t('affiliate.load_failed')) }
      finally { if(request === this.request) this.loading = false }
    }
  }
}
</script>
<style>
.creator-order-detail{max-width:calc(100% - 24px)}.creator-order-detail h3{font-size:14px;margin:20px 0 10px;color:#374151}.detail-product{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid #eee;overflow-wrap:anywhere}.detail-product img{width:56px;height:56px;object-fit:contain}.detail-product p,.detail-note{font-size:12px;color:#6b7280;line-height:1.7;margin:6px 0}.detail-totals{margin-top:16px}.detail-totals>div{display:flex;justify-content:space-between;gap:16px;margin:10px 0}.detail-totals dd{font-weight:600}.detail-timeline li{display:flex;gap:16px;padding:8px 0;font-size:13px;border-left:2px solid #fed7aa;padding-left:12px}.detail-timeline time{color:#6b7280}.detail-error{color:#b91c1c;font-size:13px}@media(max-width:600px){.detail-timeline li{flex-direction:column;gap:4px}}
</style>
