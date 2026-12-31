<template>
  <div class="affiliate-page affiliate-home">
    <AffNav :title="$t('affiliate.menu_title')" back="/user" />

    <!-- 未登录引导 -->
    <div v-if="!isLoggedIn" class="affiliate-empty-state bg-white rounded-lg border border-gray-200 px-6 py-10 text-center max-w-xl mx-auto">
      <component is="icon-login" theme="outline" size="40" fill="#fc780e" class="inline-block mb-4" />
      <p class="text-base font-semibold text-gray-900 mb-2">{{ $t('affiliate.login_required_title') }}</p>
      <p class="text-sm text-gray-500 max-w-md mx-auto mb-6">{{ $t('affiliate.login_required_desc') }}</p>
      <button class="btn-primary w-full lg:w-auto" @click="openLogin">{{ $t('affiliate.login_now') }}</button>
    </div>

    <div v-else-if="!affiliateLoggedIn"
      class="bg-white rounded-lg border border-gray-200 px-4 lg:px-6 py-6 max-w-xl mx-auto">
      <div class="text-center mb-5">
        <span class="el-icon-user text-4xl text-orange-400 block mb-3"></span>
        <p class="text-base font-semibold text-gray-900 mb-2">{{ $t('affiliate.account_login_title') }}</p>
        <p class="text-sm text-gray-500">{{ $t('affiliate.account_login_desc') }}</p>
      </div>

      <div class="affiliate-login-mode" role="tablist">
        <button type="button" :class="{ active: loginMode === 'password' }" @click="setLoginMode('password')">
          {{ $t('affiliate.login_with_password') }}
        </button>
        <button type="button" :class="{ active: loginMode === 'email' }" @click="setLoginMode('email')">
          {{ $t('affiliate.login_with_email_code') }}
        </button>
      </div>

      <el-form ref="loginForm" :model="loginForm" :rules="loginRules" label-position="top" size="small"
        @submit.native.prevent="loginAffiliate">
        <el-form-item :label="$t('affiliate.email')" prop="email">
          <el-input v-model.trim="loginForm.email" maxlength="128" autocomplete="username" />
        </el-form-item>
        <el-form-item v-if="loginMode === 'password'" :label="$t('affiliate.password')" prop="password">
          <el-input v-model="loginForm.password" type="password" show-password maxlength="72"
            autocomplete="current-password" />
        </el-form-item>
        <el-form-item v-else :label="$t('affiliate.verification_code')" prop="code">
          <el-input v-model.trim="loginForm.code" maxlength="6" inputmode="numeric" autocomplete="one-time-code">
            <button slot="append" class="affiliate-code-button" type="button"
              :disabled="sendingCode || codeCooldown > 0" @click="sendLoginCode">
              {{ codeButtonText }}
            </button>
          </el-input>
        </el-form-item>
        <button class="btn-primary w-full" type="submit" :disabled="loggingIn">
          <span v-if="loggingIn" class="el-icon-loading mr-1"></span>
          {{ $t('affiliate.account_sign_in') }}
        </button>
      </el-form>

      <div class="mt-5 pt-5 border-t border-gray-100 text-center">
        <p class="text-sm text-gray-500 mb-3">{{ $t('affiliate.first_time_hint') }}</p>
        <button class="btn-secondary w-full" type="button" @click="$router.push('/user/affiliate_apply')">
          {{ $t('affiliate.apply_now') }}
        </button>
      </div>
    </div>

    <template v-else>
      <div v-if="loadError" class="bg-white rounded-lg border border-red-100 px-6 py-10 text-center">
        <span class="el-icon-warning-outline text-4xl text-red-300 block mb-3"></span>
        <p class="text-sm text-gray-500 mb-5">{{ loadError }}</p>
        <button class="btn-secondary w-full lg:w-auto" @click="loadProfile">{{ $t('affiliate.retry') }}</button>
      </div>

      <template v-else>
      <!-- 达人信息卡（带状态） -->
      <div v-loading="loading" class="bg-white rounded-lg border border-gray-200 p-4 lg:p-5 mb-3">
        <div class="affiliate-profile-heading">
          <img class="w-12 h-12 rounded-full object-cover border border-gray-100"
            :src="($auth.user && $auth.user.avatar) || require('~/assets/svg/DefaultAvatar.svg')" alt="avatar">
          <div class="flex-1 min-w-0">
            <p class="text-[15px] font-semibold text-gray-900 truncate">{{ profile.name || ($auth.user && $auth.user.nickname) || '-' }}</p>
            <!-- 状态行 -->
            <div class="affiliate-profile-status">
              <template v-if="profile.status === 'approved'">
                <span class="el-icon-success text-green-500 text-sm"></span>
                <span class="text-xs text-green-500 font-medium">{{ statusText('approved') }}</span>
                <span class="text-xs text-gray-400 ml-2">{{ $t('affiliate.current_rate') }}
                  <b style="color:#fc780e">{{ formatRate(profile.commission_rate) }}%</b>
                </span>
              </template>
              <template v-else-if="profile.status === 'pending'">
                <span class="el-icon-time text-blue-500 text-sm"></span>
                <span class="text-xs text-blue-500 font-medium">{{ statusText('pending') }}</span>
              </template>
              <template v-else-if="profile.status === 'rejected'">
                <span class="el-icon-error text-red-500 text-sm"></span>
                <span class="text-xs text-red-500 font-medium">{{ statusText('rejected') }}</span>
              </template>
              <template v-else-if="profile.status === 'disabled'">
                <span class="el-icon-remove text-gray-400 text-sm"></span>
                <span class="text-xs text-gray-400 font-medium">{{ statusText('disabled') }}</span>
              </template>
              <template v-else>
                <span class="text-xs text-gray-400">{{ statusText('none') }}</span>
              </template>
            </div>
          </div>
        </div>

        <!-- 拒绝原因 -->
        <div v-if="profile.status === 'rejected' && profile.reject_reason"
          class="mt-3 p-3 bg-red-50 rounded border border-red-100 text-sm text-red-600">
          {{ $t('affiliate.reject_reason') }}：{{ localizedText(profile.reject_reason) }}
        </div>
        <!-- 审核中 / 停用 提示 -->
        <p v-if="profile.status === 'pending'" class="mt-3 text-sm text-gray-500">{{ $t('affiliate.reviewing_wait') }}</p>
        <p v-if="profile.status === 'disabled'" class="mt-3 text-sm text-gray-400">{{ $t('affiliate.disabled_hint') }}</p>

        <!-- 主行动按钮：手机全宽、PC 自适应 -->
        <button v-if="profile.status === 'none' || profile.status === 'rejected'"
          class="btn-primary w-full lg:w-auto mt-4"
          @click="$router.push('/user/affiliate_apply')">
          {{ profile.status === 'rejected' ? $t('affiliate.resubmit') : $t('affiliate.apply_now') }}
        </button>

        <div v-if="profile.status === 'approved'" class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 mt-5 pt-4 border-t border-gray-100">
          <div v-for="item in profileDetails" :key="item.key" class="min-w-0">
            <p class="text-xs text-gray-400">{{ item.label }}</p>
            <p class="text-sm text-gray-800 mt-1 truncate">{{ item.value || '-' }}</p>
          </div>
          <div class="affiliate-invite-code">
            <div class="min-w-0">
              <p class="text-xs text-gray-400">{{ $t('affiliate.ref_code') }}</p>
              <p class="text-sm font-semibold text-gray-800 mt-1">{{ profile.ref_code || '-' }}</p>
            </div>
            <el-tooltip v-if="profile.ref_code" :content="$t('affiliate.copy')" placement="top">
              <button class="affiliate-copy-code" type="button" :aria-label="$t('affiliate.copy')"
                @click="copyInviteCode(profile.ref_code)">
                <i class="el-icon-copy-document"></i>
              </button>
            </el-tooltip>
          </div>
        </div>
      </div>

      <section v-if="profile.status === 'approved'" class="affiliate-performance">
        <div class="affiliate-performance-heading">
          <div>
            <p class="text-sm font-semibold text-gray-800">{{ $t('affiliate.performance_title') }}</p>
            <p class="text-xs text-gray-400 mt-1">{{ $t('affiliate.performance_desc') }}</p>
          </div>
          <button v-if="performanceError" class="affiliate-performance-retry" type="button" @click="loadPerformance">
            {{ $t('affiliate.retry') }}
          </button>
        </div>

        <div v-if="performanceLoading" v-loading="true" class="affiliate-performance-loading"></div>
        <p v-else-if="performanceError" class="text-xs text-red-400 mt-4">{{ performanceError }}</p>
        <div v-else class="affiliate-performance-grid">
          <div v-for="item in performanceMetrics" :key="item.key" class="affiliate-performance-item"
            :class="`metric-${item.key}`">
            <p>{{ item.label }}</p>
            <b>{{ item.value }}</b>
          </div>
        </div>
      </section>

      <!-- 功能入口（仅已通过）：统一 cell 列表，手机原生列表感，PC 双列卡片 -->
      <div v-if="profile.status === 'approved'"
        class="bg-white rounded-lg border border-gray-200 overflow-hidden lg:bg-transparent lg:border-0 lg:grid lg:grid-cols-2 lg:gap-3">
        <div v-for="entry in entries" :key="entry.link"
          class="flex items-center gap-3 px-4 py-3.5 transition-colors
                 border-b border-gray-100 last:border-0 active:bg-gray-50
                 lg:border lg:last:border lg:border-gray-200 lg:rounded-lg lg:bg-white lg:py-4 lg:hover:border-orange-200 lg:hover:bg-orange-50"
          :class="entry.available ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'"
          @click="openEntry(entry)">
          <div class="w-9 h-9 lg:w-10 lg:h-10 rounded-lg bg-orange-50 flex items-center justify-center flex-shrink-0">
            <component :is="entry.icon" theme="outline" size="19" fill="#fc780e" />
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-gray-900">{{ entry.title }}</p>
            <p class="text-xs text-gray-400 mt-0.5 truncate">{{ entry.desc }}</p>
          </div>
          <span v-if="!entry.available" class="text-xs text-gray-400 flex-shrink-0">{{ $t('affiliate.backend_pending') }}</span>
          <i v-else class="el-icon-arrow-right text-gray-300 text-sm"></i>
        </div>
      </div>

      <!-- 未申请引导 -->
      <div v-if="profile.status === 'none'" class="bg-white rounded-lg border border-gray-200 px-6 py-8 text-center text-sm text-gray-500">
        {{ $t('affiliate.none_guide') }}
      </div>
      </template>
    </template>
  </div>
</template>

<script>
import AffNav from '@/components/AffNav.vue'
import { createAffiliateApi, getAffiliateErrorMessage } from '@/utils/affiliate-api'

export default {
  name: 'AffiliateHome',
  components: { AffNav },
  data() {
    return {
      affiliateLoggedIn: false,
      loading: false,
      loadError: '',
      loggingIn: false,
      loginMode: 'password',
      sendingCode: false,
      codeCooldown: 0,
      codeTimer: null,
      loginForm: {
        email: '',
        password: '',
        code: ''
      },
      profile: { status: 'none', commission_rate: 0 },
      performance: [],
      performanceLoading: false,
      performanceError: ''
    }
  },
  computed: {
    isLoggedIn() {
      return !!(this.$auth && this.$auth.loggedIn)
    },
    profileDetails() {
      return [
        { key: 'channel', label: this.$t('affiliate.channel'), value: this.profile.channel }
      ]
    },
    loginRules() {
      return {
        email: [
          { required: true, message: this.$t('affiliate.pls_email'), trigger: 'blur' },
          { type: 'email', message: this.$t('affiliate.invalid_email'), trigger: ['blur', 'change'] }
        ],
        password: this.loginMode === 'password'
          ? [{ required: true, message: this.$t('affiliate.pls_password'), trigger: 'blur' }]
          : [],
        code: this.loginMode === 'email'
          ? [{ required: true, message: this.$t('affiliate.pls_verification_code'), trigger: 'blur' }]
          : []
      }
    },
    codeButtonText() {
      return this.codeCooldown > 0
        ? this.$t('affiliate.resend_in', { seconds: this.codeCooldown })
        : this.$t('affiliate.send_code')
    },
    performanceMetrics() {
      const sum = (key) => this.performance.reduce((total, item) => total + Number(item[key] || 0), 0)
      return [
        { key: 'paid_orders', label: this.$t('affiliate.performance_paid_orders'), value: sum('pay_order_count') },
        { key: 'paid_amount', label: this.$t('affiliate.performance_paid_amount'), value: this.formatMoney(sum('pay_amount')) },
        { key: 'available', label: this.$t('affiliate.available'), value: this.formatMoney(this.profile.withdrawable_balance !== undefined ? this.profile.withdrawable_balance : this.profile.balance) },
        { key: 'frozen', label: this.$t('affiliate.frozen'), value: this.formatMoney(this.profile.frozen_balance) },
        { key: 'pending_withdrawal', label: this.$t('affiliate.pending_payout'), value: this.formatMoney(this.profile.pending_withdrawal) },
        { key: 'total_commission', label: this.$t('affiliate.total_commission'), value: this.formatMoney(this.profile.total_commission) }
      ]
    },
    entries() {
      return [
        { link: '/user/affiliate_promote', available: true, icon: 'icon-star', title: this.$t('affiliate.promote_title'), desc: this.$t('affiliate.entry_promote_desc') },
        { link: '/user/affiliate_apply', available: true, icon: 'icon-file-text', title: this.$t('affiliate.my_profile'), desc: this.$t('affiliate.entry_profile_desc') },
        { link: '/user/affiliate_orders', available: true, icon: 'icon-order', title: this.$t('affiliate.orders_title'), desc: this.$t('affiliate.entry_orders_desc') },
        { link: '/user/affiliate_withdraw', available: true, icon: 'icon-wallet', title: this.$t('affiliate.withdraw_title'), desc: this.$t('affiliate.entry_withdraw_desc') }
      ]
    }
  },
  created() {
    if (this.isLoggedIn) {
      this.initializeAffiliate()
    }
  },
  beforeDestroy() {
    if (this.codeTimer) clearInterval(this.codeTimer)
  },
  watch: {
    isLoggedIn(loggedIn) {
      if (loggedIn) {
        this.initializeAffiliate()
      } else {
        this.affiliateLoggedIn = false
        this.profile = { status: 'none', commission_rate: 0 }
        this.performance = []
        this.performanceError = ''
      }
    }
  },
  methods: {
    affiliateApi() {
      return createAffiliateApi(this.$axios, this.$cookies, this.$auth && this.$auth.user)
    },
    initializeAffiliate() {
      const api = this.affiliateApi()
      const user = (this.$auth && this.$auth.user) || {}
      this.loginForm.email = this.loginForm.email || user.email || ''
      this.affiliateLoggedIn = api.hasSession()
      if (this.affiliateLoggedIn) this.loadProfile()
    },
    openLogin() {
      this.$store.commit('isRegister', false)
      this.$store.commit('isLogin', true)
    },
    setLoginMode(mode) {
      this.loginMode = mode
      this.loginForm.password = ''
      this.loginForm.code = ''
      this.$nextTick(() => this.$refs.loginForm && this.$refs.loginForm.clearValidate())
    },
    loginAffiliate() {
      if (this.loggingIn) return
      this.$refs.loginForm.validate(async (valid) => {
        if (!valid) return

        this.loggingIn = true
        const api = this.affiliateApi()
        try {
          if (this.loginMode === 'email') {
            await api.loginWithEmailCode(this.loginForm)
          } else {
            await api.loginWithPassword(this.loginForm)
          }
          this.loginForm.password = ''
          this.loginForm.code = ''
          this.affiliateLoggedIn = true
          this.$message.success(this.$t('affiliate.account_login_success'))

          const redirect = this.$route.query.redirect
          if (typeof redirect === 'string' && /^\/user\/affiliate(?:_|$)/.test(redirect) && redirect !== this.$route.path) {
            await this.$router.push(redirect)
          } else {
            await this.loadProfile()
          }
        } catch (error) {
          this.$message.error(getAffiliateErrorMessage(error, this.$t('affiliate.account_login_failed')))
        } finally {
          this.loggingIn = false
        }
      })
    },
    async sendLoginCode() {
      const email = String(this.loginForm.email || '').trim()
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      if (!isEmail) {
        this.$message.error(this.$t('affiliate.invalid_email'))
        return
      }

      this.sendingCode = true
      try {
        await this.affiliateApi().sendEmailCode(email)
        this.$message.success(this.$t('affiliate.code_sent'))
        this.codeCooldown = 60
        if (this.codeTimer) clearInterval(this.codeTimer)
        this.codeTimer = setInterval(() => {
          this.codeCooldown -= 1
          if (this.codeCooldown <= 0) {
            clearInterval(this.codeTimer)
            this.codeTimer = null
          }
        }, 1000)
      } catch (error) {
        this.$message.error(getAffiliateErrorMessage(error, this.$t('affiliate.submit_failed')))
      } finally {
        this.sendingCode = false
      }
    },
    async loadProfile() {
      const api = this.affiliateApi()
      if (!api.hasSession()) {
        this.affiliateLoggedIn = false
        return
      }

      this.loading = true
      this.loadError = ''
      try {
        this.profile = await api.fetchProfile()
        if (this.profile.status === 'approved') await this.loadPerformance()
      } catch (error) {
        if (!api.hasSession()) {
          this.affiliateLoggedIn = false
          this.$message.warning(this.$t('affiliate.session_expired'))
        } else {
          this.loadError = getAffiliateErrorMessage(error, this.$t('affiliate.load_failed'))
        }
      } finally {
        this.loading = false
      }
    },
    async loadPerformance() {
      const api = this.affiliateApi()
      if (!api.hasSession()) return

      this.performanceLoading = true
      this.performanceError = ''
      try {
        this.performance = await api.fetchPerformance()
      } catch (error) {
        this.performance = []
        this.performanceError = getAffiliateErrorMessage(error, this.$t('affiliate.load_failed'))
      } finally {
        this.performanceLoading = false
      }
    },
    openEntry(entry) {
      if (entry.available) this.$router.push(entry.link)
    },
    formatRate(value) {
      return Number(value || 0).toFixed(2).replace(/\.00$/, '')
    },
    formatMoney(value) {
      return `$${Number(value || 0).toFixed(2)}`
    },
    copyInviteCode(value) {
      const code = String(value || '')
      const success = () => this.$message.success(this.$t('affiliate.copied'))
      if (!code) return
      if (this.$copyText) return this.$copyText(code).then(success)
      if (process.client && navigator.clipboard) {
        return navigator.clipboard.writeText(code).then(success)
      }
    },
    statusText(s) { return this.$t('affiliate.status_' + s) },
    localizedText(text) {
      return text && text.indexOf('affiliate.') === 0 ? this.$t(text) : text
    }
  }
}
</script>

<style scoped>
.affiliate-sign-out {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 32px;
  padding: 0 8px;
  border: 0;
  color: #6b7280;
  background: transparent;
  font-size: 12px;
  cursor: pointer;
}
.affiliate-sign-out:hover { color: #fc780e; }
.affiliate-sign-out:disabled { cursor: wait; opacity: 0.6; }

.affiliate-login-mode {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-bottom: 16px;
  overflow: hidden;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
}
.affiliate-login-mode button {
  min-height: 34px;
  border: 0;
  border-right: 1px solid #e5e7eb;
  color: #6b7280;
  background: #fff;
  font-size: 12px;
  cursor: pointer;
}
.affiliate-login-mode button:last-child { border-right: 0; }
.affiliate-login-mode button.active { color: #fff; background: #fc780e; }
.affiliate-code-button {
  min-width: 88px;
  height: 30px;
  padding: 0 8px;
  border: 0;
  color: #fc780e;
  background: transparent;
  font-size: 12px;
  cursor: pointer;
}
.affiliate-code-button:disabled { color: #9ca3af; cursor: wait; }

.affiliate-performance {
  margin-bottom: 12px;
  padding: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
}
.affiliate-performance-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}
.affiliate-performance-retry {
  flex-shrink: 0;
  padding: 0;
  border: 0;
  color: #fc780e;
  background: transparent;
  font-size: 12px;
  cursor: pointer;
}
.affiliate-performance-loading { height: 82px; }
.affiliate-performance-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 8px;
  margin-top: 14px;
}
.affiliate-performance-item {
  min-width: 0;
  padding: 10px;
  border-radius: 6px;
  background: #f9fafb;
}
.affiliate-performance-item p {
  overflow: hidden;
  color: #6b7280;
  font-size: 11px;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.affiliate-performance-item b {
  display: block;
  margin-top: 4px;
  overflow: hidden;
  color: #111827;
  font-size: 16px;
  text-overflow: ellipsis;
}
.affiliate-performance-item.metric-available {
  background: #ecfdf5;
}
.affiliate-performance-item.metric-available p,
.affiliate-performance-item.metric-available b {
  color: #047857;
}
.affiliate-performance-item.metric-available b {
  font-size: 20px;
}
.affiliate-performance-item.metric-frozen {
  background: #fff7ed;
}
.affiliate-performance-item.metric-frozen p,
.affiliate-performance-item.metric-frozen b {
  color: #c2410c;
}
.affiliate-performance-item.metric-pending_withdrawal {
  background: #eff6ff;
}
.affiliate-performance-item.metric-pending_withdrawal p,
.affiliate-performance-item.metric-pending_withdrawal b {
  color: #1d4ed8;
}
.affiliate-performance-item.metric-total_commission {
  background: #f3f4f6;
}
.affiliate-performance-item.metric-total_commission p,
.affiliate-performance-item.metric-total_commission b {
  color: #4b5563;
}
.affiliate-performance-item.metric-available { grid-column: span 2; }
.affiliate-performance-item.metric-commission { background: #ecfdf5; }
.affiliate-performance-item.metric-commission p,
.affiliate-performance-item.metric-commission b { color: #047857; }
.affiliate-performance-item.metric-commission b { font-size: 20px; }
.affiliate-invite-code {
  display: flex;
  min-width: 0;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.affiliate-copy-code {
  display: inline-flex;
  width: 32px;
  height: 32px;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  color: #6b7280;
  background: #fff;
  cursor: pointer;
}
.affiliate-copy-code:hover { color: #fc780e; border-color: #fed7aa; background: #fff7ed; }

.affiliate-profile-heading {
  display: grid;
  grid-template-columns: 3rem minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.75rem;
}

.affiliate-profile-status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem;
  margin-top: 0.125rem;
}

@media (max-width: 639px) {
  .affiliate-profile-heading {
    grid-template-columns: 3rem minmax(0, 1fr);
    align-items: start;
  }

  .affiliate-sign-out {
    grid-column: 2;
    justify-self: start;
    min-height: 28px;
    padding: 0;
  }
  .affiliate-performance-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .affiliate-performance-item:last-child { grid-column: span 2; }
}
</style>
