<template>
  <div class="affiliate-page affiliate-withdraw">
    <AffNav :title="$t('affiliate.withdraw_title')" />

    <div v-if="!ready" v-loading="true" class="bg-white rounded-lg border border-gray-200 h-48"></div>

    <div v-else-if="loadError" class="bg-white rounded-lg border border-red-100 px-6 py-10 text-center">
      <span class="el-icon-warning-outline text-4xl text-red-300 block mb-3"></span>
      <p class="text-sm text-gray-500 mb-5">{{ loadError }}</p>
      <button class="btn-secondary w-full lg:w-auto" type="button" @click="initialize">
        {{ $t('affiliate.retry') }}
      </button>
    </div>

    <template v-else>
      <div class="balance-panel">
        <div class="balance-stats">
          <div class="balance-stat available-stat">
            <p>{{ $t('affiliate.available') }}</p>
            <strong>{{ formatMoney(summary.available) }}</strong>
          </div>
          <div class="balance-stat frozen-stat">
            <p>{{ $t('affiliate.frozen') }}</p>
            <strong>{{ formatMoney(summary.frozen) }}</strong>
          </div>
          <div class="balance-stat pending-stat">
            <p>{{ $t('affiliate.pending_payout') }}</p>
            <strong>{{ formatMoney(summary.pending_withdrawal) }}</strong>
          </div>
          <div class="balance-stat total-stat">
            <p>{{ $t('affiliate.total_commission') }}</p>
            <strong>{{ formatMoney(summary.total_commission) }}</strong>
          </div>
        </div>
        <div class="withdraw-action">
          <p v-if="summary.available >= summary.min_withdraw">{{ $t('affiliate.manual_withdraw_hint', { min: formatMoney(summary.min_withdraw) }) }}</p>
          <p v-else>{{ $t('affiliate.small_withdraw_hint') }}</p>
          <button v-if="summary.available > 0" class="btn-primary" type="button" @click="openWithdrawal">
            <span class="el-icon-wallet mr-1"></span>
            {{ $t('affiliate.apply_withdraw') }}
          </button>
        </div>
      </div>

      <section class="finance-overview">
        <div class="finance-overview-heading">
          <p>{{ $t('affiliate.finance_overview') }}</p>
        </div>
        <div v-for="group in financeMetricGroups" :key="group.key" class="finance-group">
          <p class="finance-group-title">{{ group.title }}</p>
          <div class="finance-metric-grid">
            <div v-for="metric in group.metrics" :key="metric.key" class="finance-metric-item">
              <span>{{ metric.label }}</span>
              <strong>{{ metric.value }}</strong>
            </div>
          </div>
        </div>
      </section>

      <div v-loading="recordsLoading" class="records-panel">
        <div class="record-tabs" role="tablist">
          <button type="button" role="tab" :aria-selected="activeTab === 'ledger'"
            :class="{ active: activeTab === 'ledger' }" @click="selectTab('ledger')">
            {{ $t('affiliate.commission_ledger') }} ({{ ledgerTotal }})
          </button>
          <button type="button" role="tab" :aria-selected="activeTab === 'withdrawals'"
            :class="{ active: activeTab === 'withdrawals' }" @click="selectTab('withdrawals')">
            {{ $t('affiliate.withdrawals_tab') }} ({{ withdrawalTotal }})
          </button>
        </div>

        <template v-if="activeTab === 'ledger'">
          <div v-if="commissions.length" class="commission-ledger">
            <article v-for="order in commissions" :key="order.id" class="commission-ledger-row">
              <div><button type="button" class="ledger-order-link" @click="detailId = order.id">{{ order.order_no }}</button><p>{{ order.created_at }}</p></div>
              <div><span v-for="item in order.items" :key="item.product_id">{{ item.name || ('#' + item.product_id) }} </span></div>
              <div><p>{{ $t('affiliate.comm_base') }}</p><strong>{{ formatMoney(order.commission_base) }}</strong></div>
              <div><p>{{ $t('affiliate.commission') }}</p><strong class="ledger-commission">{{ formatMoney(order.commission) }}</strong></div>
              <span class="status-tag" :class="statusClass(order.commission_status)">{{ $t('affiliate.comm_' + order.commission_status) }}</span>
            </article>
          </div>
          <p v-else class="empty-record">{{ $t('affiliate.no_record') }}</p>
          <div v-if="ledgerTotal > pageSize" class="list-pagination"><el-pagination background small layout="prev, pager, next" :current-page="ledgerPage" :page-size="pageSize" :total="ledgerTotal" @current-change="handleLedgerPageChange" /></div>
        </template>

        <template v-else>
          <template v-if="withdrawals.length">
            <div class="records-desktop">
              <div class="withdraw-grid records-head">
                <span>{{ $t('affiliate.wd_amount') }}</span>
                <span>{{ $t('affiliate.financial_sn') }}</span>
                <span>{{ $t('affiliate.withdraw_status') }}</span>
                <span>{{ $t('affiliate.apply_at') }}</span>
                <span>{{ $t('affiliate.paid_at') }}</span>
                <span>{{ $t('affiliate.account_tail') }}</span>
                <span>{{ $t('affiliate.voucher') }}</span>
              </div>
              <div v-for="item in withdrawals" :key="item.id" class="withdraw-grid records-row">
                <div class="text-sm font-semibold text-gray-800">{{ formatMoney(item.amount) }}</div>
                <p class="text-xs text-gray-500 break-all">{{ item.financial_sn || '-' }}</p>
                <div><span class="status-tag" :class="statusClass(item.status)">{{ withdrawalStatus(item.status) }}</span></div>
                <p class="text-sm text-gray-500">{{ item.apply_at }}</p>
                <p class="text-sm text-gray-500">{{ item.paid_at || '-' }}</p>
                <p class="text-sm text-gray-500">{{ item.account_tail ? `****${item.account_tail}` : '-' }}</p>
                <div class="voucher-links">
                  <a v-for="(voucher, index) in item.vouchers" :key="voucher" :href="voucher" target="_blank" rel="noopener noreferrer">
                    {{ $t('affiliate.view_voucher') }}{{ item.vouchers.length > 1 ? ` ${index + 1}` : '' }}
                  </a>
                  <span v-if="!item.vouchers.length">-</span>
                </div>
                <AffiliatePayoutBreakdown class="withdraw-source-row" :lines="item.allocations" :unattributed="item.unattributed_amount" @detail="detailId = $event" />
              </div>
            </div>
            <div class="records-mobile">
              <div v-for="item in withdrawals" :key="item.id" class="mobile-record">
                <div class="flex items-center justify-between gap-3">
                  <p class="text-base font-semibold text-gray-800">{{ formatMoney(item.amount) }}</p>
                  <span class="status-tag" :class="statusClass(item.status)">{{ withdrawalStatus(item.status) }}</span>
                </div>
                <AffiliatePayoutBreakdown :lines="item.allocations" :unattributed="item.unattributed_amount" @detail="detailId = $event" />
                <div class="mobile-withdraw-grid">
                  <div class="col-span-2">
                    <p>{{ $t('affiliate.financial_sn') }}</p>
                    <span class="break-all">{{ item.financial_sn || '-' }}</span>
                  </div>
                  <div>
                    <p>{{ $t('affiliate.apply_at') }}</p>
                    <span>{{ item.apply_at }}</span>
                  </div>
                  <div>
                    <p>{{ $t('affiliate.paid_at') }}</p>
                    <span>{{ item.paid_at || '-' }}</span>
                  </div>
                  <div>
                    <p>{{ $t('affiliate.account_tail') }}</p>
                    <span>{{ item.account_tail ? `****${item.account_tail}` : '-' }}</span>
                  </div>
                  <div v-if="item.vouchers.length" class="col-span-2">
                    <p>{{ $t('affiliate.voucher') }}</p>
                    <span class="voucher-links">
                      <a v-for="(voucher, index) in item.vouchers" :key="voucher" :href="voucher" target="_blank" rel="noopener noreferrer">
                        {{ $t('affiliate.view_voucher') }}{{ item.vouchers.length > 1 ? ` ${index + 1}` : '' }}
                      </a>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </template>
          <div v-else class="empty-record">{{ $t('affiliate.no_withdrawals') }}</div>
          <div v-if="withdrawalTotal > pageSize" class="list-pagination">
            <el-pagination background small layout="prev, pager, next" :current-page="withdrawalPage"
              :page-size="pageSize" :total="withdrawalTotal" @current-change="handleWithdrawalPageChange" />
          </div>
        </template>
      </div>
    </template>


    <AffiliateOrderDetail :id="detailId" @close="detailId = null" />
    <el-dialog :title="$t('affiliate.apply_withdraw')" :visible.sync="withdrawVisible" :width="dialogWidth"
      :close-on-click-modal="false">
      <el-form label-position="top" size="small" @submit.native.prevent="submitWithdrawal">
        <el-form-item :label="$t('affiliate.wd_amount')" :error="withdrawError">
          <el-input v-model.trim="withdrawAmount" type="number" min="0" step="0.01"
            :placeholder="$t('affiliate.amount_ph')" @input="withdrawTouched = true">
            <template slot="prepend">$</template>
          </el-input>
          <p class="withdraw-hint">
            {{ $t('affiliate.available_now', { available: formatMoney(summary.available) }) }}
          </p>
        </el-form-item>
        <p class="withdraw-section-title">{{ $t('affiliate.withdraw_details') }}</p>
        <div class="withdraw-account-grid">
          <el-form-item :label="$t('affiliate.withdraw_method')" :error="payoutFieldError('payment_method')">
            <el-select v-model="withdrawForm.payment_method" class="w-full" :disabled="submitting"
              :placeholder="$t('affiliate.pls_withdraw_method')" @change="withdrawTouched = true">
              <el-option :label="$t('affiliate.payment_bank')" value="银行卡" />
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('affiliate.account_name')" :error="payoutFieldError('account_name')">
            <el-input v-model.trim="withdrawForm.account_name" :disabled="submitting"
              :placeholder="$t('affiliate.pls_account_name')" maxlength="128" @input="withdrawTouched = true" />
          </el-form-item>
          <el-form-item :label="$t('affiliate.bank_optional')">
            <el-input v-model.trim="withdrawForm.bank_name" :disabled="submitting"
              :placeholder="$t('affiliate.pls_bank_name')" maxlength="128" @input="withdrawTouched = true" />
          </el-form-item>
          <el-form-item :label="$t('affiliate.account_number')" :error="payoutFieldError('account_number')">
            <el-input v-model.trim="withdrawForm.account_number" :disabled="submitting"
              :placeholder="$t('affiliate.pls_account_number')" maxlength="18" inputmode="numeric" @input="sanitizeClabe" />
          </el-form-item>
        </div>
        <p v-if="payoutError" class="withdraw-form-error">{{ payoutError }}</p>
      </el-form>
      <span slot="footer" class="flex justify-end gap-3">
        <button class="btn-secondary" type="button" @click="withdrawVisible = false">{{ $t('affiliate.cancel') }}</button>
        <button class="btn-primary" type="button" :disabled="submitting" @click="submitWithdrawal">
          <span v-if="submitting" class="el-icon-loading mr-1"></span>
          {{ $t('affiliate.confirm_withdraw') }}
        </button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import AffNav from '@/components/AffNav.vue'
import AffiliateOrderDetail from '@/components/AffiliateOrderDetail.vue'
import AffiliatePayoutBreakdown from '@/components/AffiliatePayoutBreakdown.vue'
import { createAffiliateApi, getAffiliateErrorMessage } from '@/utils/affiliate-api'

export default {
  name: 'AffiliateWithdraw',
  middleware: 'affiliate-auth',
  components: { AffNav, AffiliateOrderDetail, AffiliatePayoutBreakdown },
  data() {
    return {
      ready: false,
      recordsLoading: false,
      loadError: '',
      activeTab: 'ledger',
      summary: {
        available: 0,
        frozen: 0,
        withdrawn: 0,
        pending_withdrawal: 0,
        commission_balance: 0,
        total_promotion_money: 0,
        total_freight: 0,
        cumulative_refund: 0,
        total_commission_amount: 0,
        total_commission: 0,
        cumulative_refund_commission: 0,
        unpaid_order_amount: 0,
        unpaid_commission: 0,
        min_withdraw: 1000
      },
      detailId: null, payoutProfile: {}, commissions: [], ledger: [],
      ledgerPage: 1,
      ledgerTotal: 0,
      withdrawals: [],
      withdrawalPage: 1,
      withdrawalTotal: 0,
      pageSize: 20,
      withdrawVisible: false,
      withdrawAmount: '',
      withdrawForm: {
        payment_method: '银行卡',
        account_name: '',
        bank_name: '',
        account_number: ''
      },
      withdrawTouched: false,
      submitting: false,
      dialogWidth: '420px'
    }
  },
  computed: {
    withdrawValue() {
      return Number(this.withdrawAmount)
    },
    hasValidWithdrawAmount() {
      const value = String(this.withdrawAmount || '').trim()
      return /^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/.test(value) &&
        Number.isFinite(this.withdrawValue) && this.withdrawValue > 0
    },
    canWithdraw() {
      return this.hasValidWithdrawAmount &&
        this.withdrawValue <= Number(this.summary.available) && this.hasPayoutDetails
    },
    hasPayoutDetails() {
      return ['payment_method', 'account_name']
        .every((field) => String(this.withdrawForm[field] || '').trim()) &&
        /^\d{18}$/.test(String(this.withdrawForm.account_number || ''))
    },
    withdrawError() {
      if (!this.withdrawTouched) return ''
      if (!this.hasValidWithdrawAmount) {
        return this.$t('affiliate.invalid_amount')
      }
      if (this.withdrawValue > Number(this.summary.available)) return this.$t('affiliate.over_available')
      return ''
    },
    payoutError() {
      return this.withdrawTouched && !this.hasPayoutDetails
        ? this.$t('affiliate.payout_required')
        : ''
    },
    financeMetricGroups() {
      return [
        {
          key: 'sales',
          title: this.$t('affiliate.sales_overview'),
          metrics: [
            { key: 'total_promotion_money', label: this.$t('affiliate.total_promotion_money'), value: this.formatMoney(this.summary.total_promotion_money) },
            { key: 'total_freight', label: this.$t('affiliate.total_freight'), value: this.formatMoney(this.summary.total_freight) },
            { key: 'cumulative_refund', label: this.$t('affiliate.cumulative_refund'), value: this.formatMoney(this.summary.cumulative_refund) },
            { key: 'unpaid_order_amount', label: this.$t('affiliate.unpaid_order_amount'), value: this.formatMoney(this.summary.unpaid_order_amount) }
          ]
        },
        {
          key: 'commission',
          title: this.$t('affiliate.commission_overview'),
          metrics: [
            { key: 'total_commission_amount', label: this.$t('affiliate.total_commission_amount'), value: this.formatMoney(this.summary.total_commission_amount) },
            { key: 'total_commission', label: this.$t('affiliate.total_commission'), value: this.formatMoney(this.summary.total_commission) },
            { key: 'cumulative_refund_commission', label: this.$t('affiliate.cumulative_refund_commission'), value: this.formatMoney(this.summary.cumulative_refund_commission) },
            { key: 'withdrawn', label: this.$t('affiliate.withdrawn'), value: this.formatMoney(this.summary.withdrawn) }
          ]
        },
        {
          key: 'pending',
          title: this.$t('affiliate.pending_overview'),
          metrics: [
            { key: 'frozen', label: this.$t('affiliate.frozen'), value: this.formatMoney(this.summary.frozen) },
            { key: 'available', label: this.$t('affiliate.available'), value: this.formatMoney(this.summary.available) },
            { key: 'unpaid_commission', label: this.$t('affiliate.unpaid_commission'), value: this.formatMoney(this.summary.unpaid_commission) }
          ]
        }
      ]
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
        await this.loadFinance()
      } catch (error) {
        this.loadError = getAffiliateErrorMessage(error, this.$t('affiliate.load_failed'))
      } finally {
        this.ready = true
      }
    },
    async loadFinance() {
      this.recordsLoading = true
      try {
        const data = await this.affiliateApi().fetchFinance({
          ledgerPage: this.ledgerPage,
          withdrawalPage: this.withdrawalPage,
          limit: this.pageSize
        })
        this.summary = data.summary
        this.commissions = data.commissions
        this.payoutProfile = data.payoutProfile
        this.ledger = data.ledger
        this.ledgerTotal = data.commissionCount
        this.withdrawals = data.withdrawals
        this.withdrawalTotal = data.withdrawalCount
      } finally {
        this.recordsLoading = false
      }
    },
    selectTab(tab) {
      this.activeTab = tab
    },
    async handleLedgerPageChange(page) {
      this.ledgerPage = page
      try {
        await this.loadFinance()
      } catch (error) {
        this.$message.error(getAffiliateErrorMessage(error, this.$t('affiliate.load_failed')))
      }
    },
    async handleWithdrawalPageChange(page) {
      this.withdrawalPage = page
      try {
        await this.loadFinance()
      } catch (error) {
        this.$message.error(getAffiliateErrorMessage(error, this.$t('affiliate.load_failed')))
      }
    },
    openWithdrawal() {
      this.withdrawAmount = ''
      const previousPayout = this.payoutProfile.account_number ? this.payoutProfile : (this.withdrawals[0] || {})
      this.withdrawForm = {
        payment_method: '银行卡',
        account_name: previousPayout.account_name || '',
        bank_name: previousPayout.bank_name || '',
        account_number: previousPayout.account_number || ''
      }
      this.withdrawTouched = false
      this.withdrawVisible = true
    },
    payoutFieldError(field) {
      if (field === 'account_number' && this.withdrawForm.account_number && !/^\d{18}$/.test(this.withdrawForm.account_number)) {
        return this.withdrawTouched ? this.$t('affiliate.clabe_invalid') : ''
      }
      if (!this.withdrawTouched || String(this.withdrawForm[field] || '').trim()) return ''
      return this.$t('affiliate.payout_required')
    },
    sanitizeClabe(value) {
      this.withdrawForm.account_number = String(value || '').replace(/\D/g, '').slice(0, 18)
      this.withdrawTouched = true
    },
    async submitWithdrawal() {
      this.withdrawTouched = true
      if (!this.canWithdraw || this.submitting) return

      this.submitting = true
      try {
        await this.affiliateApi().requestWithdrawal(this.withdrawValue, this.withdrawForm)
        this.withdrawalPage = 1
        this.withdrawVisible = false
        this.activeTab = 'withdrawals'
        this.$message.success(this.$t('affiliate.withdraw_submitted'))
        try { await this.loadFinance() }
        catch (error) { this.$message.warning(this.$t('affiliate.withdraw_refresh_failed')) }
      } catch (error) {
        this.$message.error(getAffiliateErrorMessage(error, this.$t('affiliate.submit_failed')))
      } finally {
        this.submitting = false
      }
    },
    ledgerType(type) {
      return this.$t(`affiliate.ledger_${type}`)
    },
    withdrawalStatus(status) {
      return this.$t(`affiliate.wd_${status}`)
    },
    statusClass(status) {
      return `status-${status}`
    },
    formatMoney(value) {
      return `$${Number(value || 0).toFixed(2)}`
    },
    formatSignedMoney(value) {
      const amount = Number(value || 0)
      return `${amount >= 0 ? '+' : '-'}$${Math.abs(amount).toFixed(2)}`
    }
  }
}
</script>

<style scoped>
.balance-panel {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: stretch;
  overflow: hidden;
  margin-bottom: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
}
.balance-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
.balance-stat {
  min-width: 0;
  padding: 20px;
  border-right: 1px solid #f3f4f6;
}
.balance-stat p { color: #6b7280; font-size: 12px; line-height: 1.5; min-height: 36px; overflow-wrap: anywhere; }
.balance-stat strong {
  display: block;
  margin-top: 7px;
  color: #111827;
  font-size: 22px;
  line-height: 1.2;
}
.available-stat strong { color: #047857; font-size: 28px; }
.pending-stat strong { color: #1d4ed8; }
.total-stat strong { color: #6b7280; }
.frozen-stat strong { color: #b45309; }
.withdrawn-stat strong { color: #6b7280; }
.withdraw-action {
  display: flex;
  min-width: 190px;
  align-items: center;
  flex-direction: row;
  justify-content: space-between;
  border-top: 1px solid #e5e7eb;
  gap: 10px;
  padding: 18px 20px;
  background: #f9fafb;
}
.withdraw-action p { color: #6b7280; font-size: 12px; line-height: 1.6; max-width: 600px; }
.withdraw-action .btn-primary { flex-shrink: 0; }
.withdraw-action b { color: #374151; font-weight: 600; }
.finance-overview {
  margin-bottom: 16px;
  overflow: hidden;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
}
.finance-overview-heading {
  padding: 14px 16px;
  border-bottom: 1px solid #e5e7eb;
  color: #374151;
  font-size: 14px;
  font-weight: 600;
}
.finance-group { padding: 14px 16px 16px; }
.finance-group + .finance-group { border-top: 1px solid #f3f4f6; }
.finance-group-title { color: #6b7280; font-size: 12px; font-weight: 600; }
.finance-metric-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  margin-top: 10px;
}
.finance-metric-item {
  min-width: 0;
  padding: 10px;
  border-radius: 6px;
  background: #f9fafb;
}
.finance-metric-item span {
  display: block;
  overflow: hidden;
  color: #9ca3af;
  font-size: 11px;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: normal;
}
.finance-metric-item strong {
  display: block;
  margin-top: 4px;
  overflow: hidden;
  color: #374151;
  font-size: 15px;
  text-overflow: ellipsis;
}
.records-panel {
  overflow: hidden;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
}
.record-tabs {
  display: flex;
  overflow-x: auto;
  height: 48px;
  padding: 0 16px;
  border-bottom: 1px solid #e5e7eb;
  gap: 24px;
}
.record-tabs button {
  flex-shrink: 0;
  position: relative;
  border: 0;
  color: #6b7280;
  background: transparent;
  font-size: 14px;
  cursor: pointer;
}
.record-tabs button::after {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 2px;
  background: #fc780e;
  content: '';
  transform: scaleX(0);
}
.record-tabs button.active { color: #fc780e; font-weight: 600; }
.record-tabs button.active::after { transform: scaleX(1); }
.ledger-grid,
.withdraw-grid {
  display: grid;
  align-items: center;
  gap: 16px;
}
.ledger-grid { grid-template-columns: minmax(180px, 1.4fr) minmax(145px, 1fr) 110px 110px; }
.withdraw-grid { grid-template-columns: 100px minmax(125px, 1.2fr) 100px minmax(135px, 1fr) minmax(135px, 1fr) 90px minmax(130px, 1fr); }
.records-desktop { overflow-x: auto; }
.withdraw-grid { min-width: 1045px; }
.records-head {
  min-height: 42px;
  padding: 0 16px;
  border-bottom: 1px solid #e5e7eb;
  color: #6b7280;
  background: #f9fafb;
  font-size: 12px;
}
.records-row {
  min-height: 68px;
  padding: 12px 16px;
  border-bottom: 1px solid #f3f4f6;
}
.records-row:last-child { border-bottom: 0; }
.withdraw-source-row { grid-column: 1 / -1; max-width: 680px; }
.records-mobile { display: none; }
.list-pagination {
  display: flex;
  justify-content: center;
  padding: 16px;
  border-top: 1px solid #f3f4f6;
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
  overflow-wrap: anywhere;
}
.status-available { color:#047857; background:#ecfdf5; }
.status-pending { color:#b45309; background:#fffbeb; }
.status-payout_pending { color:#1d4ed8; background:#eff6ff; }
.status-frozen { color:#a16207; background:#fef9c3; }
.status-reversed { color:#b91c1c; background:#fef2f2; }
.status-paid { color: #6b7280; border-color: #e5e7eb; background: #f9fafb; }
.status-submitted,
.status-reviewing { color: #2563eb; border-color: #bfdbfe; background: #eff6ff; }
.status-rejected { color: #dc2626; border-color: #fecaca; background: #fef2f2; }
.empty-record { padding: 48px 16px; color: #9ca3af; font-size: 13px; text-align: center; }
.withdraw-hint { margin-top: 7px; color: #9ca3af; font-size: 12px; line-height: 1.5; }
.withdraw-section-title {
  margin: 16px 0 10px;
  color: #374151;
  font-size: 13px;
  font-weight: 600;
}
.withdraw-account-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 16px;
}
.withdraw-form-error { margin-top: -4px; color: #dc2626; font-size: 12px; }
.voucher-links { display: flex; min-width: 0; flex-wrap: wrap; gap: 4px 8px; color: #6b7280; font-size: 12px; }
.voucher-links a { color: #2563eb; text-decoration: none; }
.voucher-links a:hover { text-decoration: underline; }
@media (max-width: 767px) {
  .balance-panel { grid-template-columns: 1fr; }
  .balance-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .balance-stat { padding: 16px 12px; }
  .balance-stat:nth-child(even) { border-right: 0; }
  .balance-stat:nth-child(n + 3) { border-top: 1px solid #f3f4f6; }
  .balance-stat strong { font-size: 18px; }
  .withdraw-action {
    min-width: 0;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 14px 16px;
    border-top: 1px solid #f3f4f6;
  }
  .withdraw-action .btn-primary { min-height: 40px; padding: 0 14px; }
  .finance-metric-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 1200px) {
  .records-desktop { display: none; }
  .records-mobile { display: block; }
  .mobile-record {
    padding: 16px;
    border-bottom: 1px solid #f3f4f6;
  }
  .mobile-record:last-child { border-bottom: 0; }
  .mobile-meta {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 6px 12px;
    margin-top: 12px;
    color: #9ca3af;
    font-size: 11px;
  }
  .mobile-withdraw-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px 16px;
    margin-top: 14px;
  }
  .mobile-withdraw-grid p { color: #9ca3af; font-size: 11px; }
  .mobile-withdraw-grid span { display: block; margin-top: 3px; color: #4b5563; font-size: 12px; word-break: break-word; }
}
@media (max-width: 520px) {
  .withdraw-account-grid { grid-template-columns: 1fr; }
}
@media (max-width: 420px) {
  .balance-stat strong { font-size: 17px; }
}
.commission-ledger-row{display:grid;grid-template-columns:minmax(150px,1.2fr) minmax(130px,1fr) 110px 110px 100px;gap:16px;align-items:center;padding:16px;border-bottom:1px solid #eee;font-size:13px}.commission-ledger-row p{font-size:12px;color:#6b7280;margin-top:5px}.ledger-order-link{color:#c2410c;overflow-wrap:anywhere}.ledger-commission{color:#c2410c}.commission-ledger-row>div{min-width:0;overflow-wrap:anywhere}@media(max-width:1200px){.commission-ledger-row{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.balance-panel{display:block}}
</style>
