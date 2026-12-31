<template>
  <div class="affiliate-page affiliate-orders">
    <AffNav :title="$t('affiliate.orders_title')" />

    <div v-if="!ready" v-loading="true" class="bg-white rounded-lg border border-gray-200 h-48"></div>

    <div v-else-if="loadError" class="bg-white rounded-lg border border-red-100 px-6 py-10 text-center">
      <span class="el-icon-warning-outline text-4xl text-red-300 block mb-3"></span>
      <p class="text-sm text-gray-500 mb-5">{{ loadError }}</p>
      <button class="btn-secondary w-full lg:w-auto" type="button" @click="initialize">
        {{ $t('affiliate.retry') }}
      </button>
    </div>

    <template v-else>
      <div class="order-toolbar">
        <div class="order-filters" role="tablist">
          <button v-for="item in filters" :key="item.value" type="button" role="tab"
            :aria-selected="activeFilter === item.value"
            :class="{ active: activeFilter === item.value }" @click="selectFilter(item.value)">
            {{ item.label }}
          </button>
        </div>
        <span class="records-total">{{ $t('affiliate.records_total', { total }) }}</span>
      </div>
      <div class="order-date-filters" role="tablist">
        <button v-for="item in dateFilters" :key="item.value" type="button" role="tab"
          :aria-selected="dateFilter === item.value"
          :class="{ active: dateFilter === item.value }" @click="selectDateFilter(item.value)">
          {{ item.label }}
        </button>
      </div>
      <p v-if="activeFilter !== 'all'" class="filter-note">{{ $t('affiliate.current_range_filter') }}</p>

      <div v-loading="loading" class="orders-panel">
        <template v-if="visibleOrders.length">
          <div class="orders-desktop">
            <div class="orders-grid orders-head">
              <span>{{ $t('affiliate.order_no') }}</span>
              <span>{{ $t('affiliate.scope_goods') }}</span>
              <span>{{ $t('affiliate.order_total_amount') }}</span>
              <span>{{ $t('affiliate.commission') }}</span>
              <span>{{ $t('affiliate.attribution_method') }}</span>
              <span>{{ $t('affiliate.comm_status') }}</span>
              <span>{{ $t('affiliate.actions') }}</span>
            </div>
            <div v-for="order in visibleOrders" :key="order.id" class="orders-grid orders-row">
              <div class="min-w-0">
                <p class="text-sm font-medium text-gray-800 truncate">{{ order.order_no }}</p>
                <p class="text-xs text-gray-400 mt-1">{{ order.created_at }}</p>
              </div>
              <div class="min-w-0">
                <div class="order-products"><img v-if="order.items[0] && order.items[0].image" :src="order.items[0].image" alt="" loading="lazy"><div><p v-for="(item,index) in order.items" :key="index" class="order-product-name">{{ item.name || ('#' + item.product_id) }} <small>#{{ item.product_id }}</small></p><p v-if="!order.items.length">{{ scopeLabel(order) }}</p></div></div>
                <p class="text-xs text-gray-400 mt-1 truncate">{{ order.utm_source }}</p>
              </div>
              <div>
                <p class="text-sm text-gray-700">{{ formatMoney(order.order_amount) }}</p>
                <p class="text-xs text-gray-400 mt-1">{{ $t('affiliate.comm_base') }} {{ formatMoney(order.commission_base) }}</p>
              </div>
              <p class="order-commission">{{ formatMoney(order.commission) }}</p>
              <p class="attribution-label">{{ $t(Number(order.attribution_type) === 2 ? 'affiliate.attribution_code' : 'affiliate.attribution_link') }}</p>
              <div><span class="status-tag" :class="statusClass(order.commission_status)">{{ commissionStatus(order.commission_status) }}</span></div>
              <div>
                <el-tooltip :content="$t('affiliate.view_detail')" placement="top">
                  <button class="detail-button" type="button" :aria-label="$t('affiliate.view_detail')" @click="openDetail(order)">
                    <span class="el-icon-view"></span>
                  </button>
                </el-tooltip>
              </div>
            </div>
          </div>

          <div class="orders-mobile">
            <div v-for="order in visibleOrders" :key="order.id" class="mobile-order">
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <p class="text-sm font-semibold text-gray-800 truncate">{{ order.order_no }}</p>
                  <p class="text-xs text-gray-400 mt-1">{{ order.created_at }}</p>
                </div>
                <span class="status-tag flex-shrink-0" :class="statusClass(order.commission_status)">
                  {{ commissionStatus(order.commission_status) }}
                </span>
              </div>
              <div class="mobile-order-grid">
                <div>
                  <p class="field-label">{{ $t('affiliate.scope_goods') }}</p>
                  <div class="order-products"><img v-if="order.items[0] && order.items[0].image" :src="order.items[0].image" alt="" loading="lazy"><div><p v-for="(item,index) in order.items" :key="index">{{ item.name || ('#' + item.product_id) }} <small>#{{ item.product_id }}</small></p><p v-if="!order.items.length">{{ scopeLabel(order) }}</p></div></div>
                </div>
                <div>
                  <p class="field-label">{{ $t('affiliate.order_total_amount') }}</p>
                  <p class="field-value">{{ formatMoney(order.order_amount) }}</p>
                </div>
                <div>
                  <p class="field-label">{{ $t('affiliate.commission') }}</p>
                  <p class="order-commission">{{ formatMoney(order.commission) }}</p>
                </div>
                <div>
                  <p class="field-label">{{ $t('affiliate.attribution_method') }}</p>
                  <p class="field-value">{{ $t(Number(order.attribution_type) === 2 ? 'affiliate.attribution_code' : 'affiliate.attribution_link') }}</p>
                </div>
              </div>
              <button class="mobile-detail-button" type="button" @click="openDetail(order)">
                <span class="el-icon-view mr-1"></span>{{ $t('affiliate.view_detail') }}
              </button>
            </div>
          </div>
        </template>

        <div v-else class="text-center text-sm text-gray-400 py-12">
          {{ $t('affiliate.no_orders') }}
        </div>
      </div>

      <div v-if="total > pageSize" class="list-pagination">
        <el-pagination background small layout="prev, pager, next" :current-page="page"
          :page-size="pageSize" :total="total" @current-change="handlePageChange" />
      </div>

      <p class="orders-note">{{ $t('affiliate.base_explanation') }}</p>
      <p class="orders-note">{{ $t('affiliate.orders_note') }}</p>
    </template>

    <AffiliateOrderDetail :id="detailVisible && selectedOrder ? selectedOrder.id : null" @close="detailVisible = false" />

  </div>
</template>

<script>
import AffNav from '@/components/AffNav.vue'
import AffiliateOrderDetail from '@/components/AffiliateOrderDetail.vue'
import { createAffiliateApi, getAffiliateErrorMessage, LINK_TYPE } from '@/utils/affiliate-api'

export default {
  name: 'AffiliateOrders',
  middleware: 'affiliate-auth',
  components: { AffNav, AffiliateOrderDetail },
  data() {
    return {
      ready: false,
      loading: false,
      loadError: '',
      activeFilter: 'all',
      dateFilter: '',
      orders: [],
      page: 1,
      pageSize: 20,
      total: 0,
      detailVisible: false,
      selectedOrder: null,
      dialogWidth: '640px'
    }
  },
  computed: {
    filters() {
      return [
        { value: 'all', label: this.$t('affiliate.filter_all') },
        { value: 'pending', label: this.$t('affiliate.comm_pending') },
        { value: 'available', label: this.$t('affiliate.comm_available') },
        { value: 'payout_pending', label: this.$t('affiliate.comm_payout_pending') },
        { value: 'frozen', label: this.$t('affiliate.comm_frozen') },
        { value: 'reversed', label: this.$t('affiliate.comm_reversed') },
        { value: 'paid', label: this.$t('affiliate.comm_paid') },
        { value: 'unpaid', label: this.$t('affiliate.comm_unpaid') }
      ]
    },
    dateFilters() {
      return [
        { value: '', label: this.$t('affiliate.date_all') },
        { value: 'lately7', label: this.$t('affiliate.date_last7') },
        { value: 'lately30', label: this.$t('affiliate.date_last30') }
      ]
    },
    filteredOrders() {
      if (this.activeFilter === 'all') return this.orders
      return this.orders.filter((order) => order.commission_status === this.activeFilter)
    },
    visibleOrders() {
      const start = (this.page - 1) * this.pageSize
      return this.filteredOrders.slice(start, start + this.pageSize)
    }
  },
  created() {
    this.initialize()
  },
  mounted() {
    if (process.client && window.innerWidth < 640) this.dialogWidth = '92%'
  },
  methods: {
    affiliateApi() {
      return createAffiliateApi(this.$axios, this.$cookies, this.$auth && this.$auth.user)
    },
    async initialize() {
      const api = this.affiliateApi()
      if (!api.hasSession()) {
        this.$router.replace({ path: '/user/affiliate', query: { redirect: this.$route.fullPath } })
        return
      }

      this.ready = false
      this.loadError = ''
      try {
        await this.loadOrders()
      } catch (error) {
        this.loadError = getAffiliateErrorMessage(error, this.$t('affiliate.load_failed'))
      } finally {
        this.ready = true
      }
    },
    async loadOrders() {
      this.loading = true
      try {
        this.orders = await this.affiliateApi().fetchAllOrders({ date: this.dateFilter })
        this.total = this.filteredOrders.length
        const lastPage = Math.max(1, Math.ceil(this.total / this.pageSize))
        if (this.page > lastPage) this.page = lastPage
      } finally {
        this.loading = false
      }
    },
    selectFilter(value) {
      this.activeFilter = value
      this.page = 1
      this.total = this.filteredOrders.length
    },
    async selectDateFilter(value) {
      if (value === this.dateFilter) return
      this.dateFilter = value
      this.page = 1
      try {
        await this.loadOrders()
      } catch (error) {
        this.$message.error(getAffiliateErrorMessage(error, this.$t('affiliate.load_failed')))
      }
    },
    handlePageChange(page) {
      this.page = page
    },
    openDetail(order) {
      this.selectedOrder = order
      this.detailVisible = true
    },
    productIds(order) {
      if (Array.isArray(order.product_id)) return order.product_id.filter(Boolean).join(', ')
      return String(order.product_id || '').split(',').map((item) => item.trim()).filter(Boolean).join(', ')
    },
    scopeLabel(order) {
      if (Number(order.link_type) === LINK_TYPE.HOME) return this.$t('affiliate.scope_home')
      const label = Number(order.link_type) === LINK_TYPE.CATEGORY
        ? this.$t('affiliate.scope_category')
        : this.$t('affiliate.scope_product')
      return `${label} #${order.target_id}`
    },
    orderStatus(status) {
      return this.$t(`affiliate.order_${status}`)
    },
    commissionStatus(status) {
      return this.$t(`affiliate.comm_${status}`)
    },
    statusClass(status) {
      return `status-${status}`
    },
    formatMoney(value) {
      return `$${Number(value || 0).toFixed(2)}`
    },
    formatRate(value) {
      return Number(value || 0).toFixed(2).replace(/\.00$/, '')
    }
  }
}
</script>

<style scoped>
.order-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}
.order-filters {
  display: inline-flex;
  min-width: 0;
  overflow-x: auto;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  background: #fff;
  scrollbar-width: none;
}
.order-filters::-webkit-scrollbar { display: none; }
.order-date-filters { display: flex; gap: 8px; margin: 0 0 12px; overflow-x: auto; }
.order-date-filters button { min-height: 32px; padding: 0 12px; border: 1px solid #e5e7eb; border-radius: 4px; color: #6b7280; background: #fff; font-size: 12px; white-space: nowrap; }
.order-date-filters button.active { border-color: #fc780e; color: #fc780e; background: #fff7ed; }
.order-filters button {
  flex-shrink: 0;
  min-width: 68px;
  min-height: 36px;
  padding: 0 12px;
  border: 0;
  border-right: 1px solid #e5e7eb;
  color: #6b7280;
  background: #fff;
  font-size: 12px;
  white-space: nowrap;
  cursor: pointer;
}
.order-filters button:last-child { border-right: 0; }
.order-filters button.active { color: #fff; background: #fc780e; }
.records-total {
  flex-shrink: 0;
  color: #9ca3af;
  font-size: 12px;
}
.filter-note { margin: -4px 0 10px; color: #9ca3af; font-size: 11px; }
.orders-panel {
  overflow: hidden;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
}
.orders-desktop { overflow-x: auto; }
.orders-grid {
  min-width: 820px;
  display: grid;
  grid-template-columns: minmax(150px, 1.3fr) minmax(115px, 1fr) 92px 86px 100px 100px 36px;
  gap: 14px;
  align-items: center;
}
.orders-head {
  min-height: 42px;
  padding: 0 16px;
  border-bottom: 1px solid #e5e7eb;
  color: #6b7280;
  background: #f9fafb;
  font-size: 12px;
}
.orders-row {
  min-height: 72px;
  padding: 12px 16px;
  border-bottom: 1px solid #f3f4f6;
}
.orders-row:last-child { border-bottom: 0; }
.orders-mobile { display: none; }
.detail-button {
  display: inline-flex;
  width: 32px;
  height: 32px;
  align-items: center;
  justify-content: center;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  color: #6b7280;
  background: #fff;
  cursor: pointer;
}
.detail-button:hover { color: #fc780e; border-color: #fdba74; background: #fff7ed; }
.mobile-detail-button {
  display: flex;
  width: 100%;
  min-height: 38px;
  align-items: center;
  justify-content: center;
  margin-top: 14px;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  color: #6b7280;
  background: #fff;
  font-size: 12px;
}
.list-pagination { display: flex; justify-content: center; margin-top: 16px; }
.order-detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px 24px;
}
.order-detail-item { min-width: 0; }
.order-detail-item dt { color: #9ca3af; font-size: 12px; }
.order-detail-item dd {
  margin-top: 5px;
  color: #374151;
  font-size: 14px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.status-tag {
  display: inline-flex;
  min-height: 24px;
  align-items: center;
  padding: 2px 7px;
  border: 1px solid transparent;
  border-radius: 4px;
  font-size: 11px;
  line-height: 1.2;
  white-space: normal;
  max-width: 100%;
  overflow-wrap: anywhere;
}
.status-paid,
.status-available { color: #047857; border-color: #a7f3d0; background: #ecfdf5; }
.status-pending { color: #2563eb; border-color: #bfdbfe; background: #eff6ff; }
.status-frozen { color: #b45309; border-color: #fde68a; background: #fffbeb; }
.status-reversed,
.status-refunded { color: #dc2626; border-color: #fecaca; background: #fef2f2; }
.status-part_refunded { color: #c2410c; border-color: #fed7aa; background: #fff7ed; }
.status-unpaid { color: #6b7280; border-color: #e5e7eb; background: #f9fafb; }
.orders-note {
  margin: 12px 4px 0;
  color: #9ca3af;
  font-size: 12px;
  line-height: 1.6;
}
@media (max-width: 767px) {
  .order-toolbar { align-items: flex-start; }
  .order-filters { flex: 1; }
  .orders-desktop { display: none; }
  .orders-mobile { display: block; }
  .mobile-order {
    padding: 16px;
    border-bottom: 1px solid #f3f4f6;
  }
  .mobile-order:last-child { border-bottom: 0; }
  .mobile-order-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px 18px;
    margin-top: 16px;
  }
  .field-label { color: #9ca3af; font-size: 11px; }
  .field-value { margin-top: 3px; color: #374151; font-size: 13px; }
  .order-detail-grid { grid-template-columns: 1fr; gap: 14px; }
}
.order-products{display:flex;gap:10px;align-items:center;min-width:0}.order-products img{width:42px;height:42px;object-fit:contain;flex-shrink:0}.order-product-name{font-size:13px;color:#374151;overflow-wrap:anywhere}.order-products small{color:#9ca3af;font-size:11px}.order-commission{font-size:20px;font-weight:700;color:#c2410c}.attribution-label{font-size:12px;color:#6b7280}.status-payout_pending{color:#1d4ed8;background:#eff6ff;border-color:#bfdbfe}.status-pending{color:#b45309;background:#fffbeb;border-color:#fde68a}.status-frozen{color:#a16207;background:#fef9c3;border-color:#fde047}.status-paid{color:#6b7280;background:#f9fafb;border-color:#e5e7eb}
</style>
