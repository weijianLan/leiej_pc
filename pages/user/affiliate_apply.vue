<template>
  <div class="affiliate-page affiliate-apply">
    <AffNav :title="$t('affiliate.apply_title')" />

    <div v-if="loadError" class="bg-white rounded-lg border border-red-100 max-w-2xl px-6 py-10 text-center">
      <span class="el-icon-warning-outline text-4xl text-red-300 block mb-3"></span>
      <p class="text-sm text-gray-500 mb-5">{{ loadError }}</p>
      <button class="btn-secondary w-full lg:w-auto" @click="loadProfile">{{ $t('affiliate.retry') }}</button>
    </div>

    <div v-else v-loading="loading" class="bg-white rounded-lg border border-gray-200 max-w-2xl">
      <div class="px-4 lg:px-6 py-5">
        <div v-if="profile.status === 'rejected' && profile.reject_reason"
          class="mb-5 p-3 bg-red-50 rounded border border-red-100 text-sm text-red-600">
          {{ $t('affiliate.last_rejected') }}：{{ profile.reject_reason }}。{{ $t('affiliate.modify_resubmit_hint') }}
        </div>
        <div v-if="profile.status === 'pending'"
          class="mb-5 p-3 bg-blue-50 rounded border border-blue-100 text-sm text-blue-600">
          {{ $t('affiliate.reviewing_lock') }}
        </div>

        <el-form ref="form" :model="form" :rules="rules" label-position="top" size="small">
          <template v-if="!isExistingProfile">
            <p class="text-sm font-semibold text-gray-800 mb-3">{{ $t('affiliate.basic_info') }}</p>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-4">
              <el-form-item :label="$t('affiliate.name')" prop="name">
                <el-input v-model="form.name" maxlength="64" />
              </el-form-item>
              <el-form-item :label="$t('affiliate.email')" prop="email">
                <el-input v-model="form.email" maxlength="128" />
              </el-form-item>
              <el-form-item :label="$t('affiliate.password')" prop="password">
                <el-input v-model="form.password" type="password" show-password maxlength="72"
                  :placeholder="$t('affiliate.password_required')" />
              </el-form-item>
            </div>

            <p class="text-sm font-semibold text-gray-800 mb-3 mt-1">{{ $t('affiliate.social_info') }}</p>
            <el-form-item :label="$t('affiliate.channel')" prop="channel">
              <el-select v-model="form.channel" :placeholder="$t('affiliate.pls_channel')" class="w-full" filterable allow-create>
                <el-option v-for="channel in channels" :key="channel" :label="channel" :value="channel" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('affiliate.social_media_link')" prop="social_media_link">
              <el-input v-model="form.social_media_link" maxlength="255" placeholder="https://" />
            </el-form-item>

            <el-form-item prop="agreed" class="mb-2">
              <el-checkbox v-model="form.agreed">{{ $t('affiliate.agree_terms') }}</el-checkbox>
              <nuxt-link class="profile-link" to="/affiliate_agreement" target="_blank" rel="noopener">{{ $t('affiliate.view_agreement') }}</nuxt-link>
            </el-form-item>
            <p class="text-xs text-gray-400 mb-1">{{ $t('affiliate.privacy_hint') }}</p>
            <p class="text-xs text-gray-400 mb-5">{{ $t('affiliate.agree_hint') }}</p>
          </template>

          <el-collapse v-else v-model="activeSections" class="profile-sections">
            <el-collapse-item name="basic">
              <template slot="title">{{ $t('affiliate.basic_info') }}</template>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-x-4">
                <el-form-item :label="$t('affiliate.name')" prop="name">
                  <el-input v-model="form.name" :disabled="formLocked" maxlength="64" />
                </el-form-item>
                <el-form-item :label="$t('affiliate.email')" prop="email">
                  <el-input v-model="form.email" disabled maxlength="128" />
                  <p class="profile-help">{{ $t('affiliate.email_readonly_hint') }}</p>
                </el-form-item>
                <el-form-item :label="$t('affiliate.phone')" prop="phone">
                  <el-input v-model="form.phone" :disabled="formLocked" maxlength="32" />
                </el-form-item>
                <el-form-item :label="$t('affiliate.country')" prop="country">
                  <el-select v-model="form.country" :disabled="formLocked" filterable class="w-full"><el-option v-for="country in countries" :key="country" :value="country" :label="country" /></el-select>
                </el-form-item>
              </div>
              <el-form-item :label="$t('affiliate.channels_required')"><el-select v-model="form.channels" multiple filterable allow-create :disabled="formLocked" class="w-full"><el-option v-for="channel in channels" :key="channel" :value="channel" :label="channel" /></el-select></el-form-item>
            </el-collapse-item>
            <el-collapse-item name="social">
              <template slot="title">{{ $t('affiliate.social_info') }}</template>
              <div v-for="(account, index) in form.social_accounts" :key="index" class="social-account">
                <el-form-item :label="$t('affiliate.social_platform')"><el-select v-model="account.platform" :disabled="formLocked" filterable allow-create class="w-full"><el-option v-for="channel in channels" :key="channel" :value="channel" :label="channel" /></el-select></el-form-item>
                <el-form-item :label="$t('affiliate.social_media_link')"><el-input v-model.trim="account.url" :disabled="formLocked" maxlength="255" placeholder="https://" /></el-form-item>
                <el-form-item :label="$t('affiliate.followers')"><el-input v-model="account.followers" :disabled="formLocked" type="number" min="0" max="999999999" /></el-form-item>
                <button type="button" class="profile-danger" :disabled="formLocked" @click="form.social_accounts.splice(index, 1)">{{ $t('affiliate.delete') }}</button>
              </div>
              <button type="button" class="btn-secondary" :disabled="formLocked || form.social_accounts.length >= 10" @click="form.social_accounts.push({ platform: '', url: '', followers: '' })">{{ $t('affiliate.add_social') }}</button>
            </el-collapse-item>
            <el-collapse-item name="payout">
              <template slot="title">{{ $t('affiliate.payout_info') }} <span v-if="!payoutComplete" class="payout-dot">!</span></template>
              <p v-if="!payoutComplete" class="payout-incomplete">{{ $t('affiliate.payout_incomplete') }}</p>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-x-4">
                <el-form-item :label="$t('affiliate.account_name') + ' *'"><el-input v-model.trim="payout.account_name" maxlength="128" /></el-form-item>
                <el-form-item label="CLABE *"><el-input v-model.trim="payout.account_number" maxlength="18" inputmode="numeric" /></el-form-item>
                <el-form-item :label="$t('affiliate.bank_optional')"><el-input v-model.trim="payout.bank_name" maxlength="128" /></el-form-item>
                <el-form-item label="RFC"><el-input v-model.trim="payout.rfc" maxlength="13" /></el-form-item>
              </div>
              <button type="button" class="btn-secondary" :disabled="savingPayout || formLocked" @click="savePayout">{{ $t('affiliate.save_payout') }}</button>
            </el-collapse-item>
            <el-collapse-item name="shipping">
              <template slot="title">{{ $t('affiliate.shipping_address') }}</template>
              <AffiliateAddress v-if="activeSections.includes('shipping')" />
              <nuxt-link class="profile-link" to="/user/affiliate_promote#samples">{{ $t('affiliate.view_samples') }}</nuxt-link>
            </el-collapse-item>
            <el-collapse-item name="other">
              <template slot="title">{{ $t('affiliate.other_info') }}</template>
              <nuxt-link class="profile-link" to="/affiliate_agreement" target="_blank" rel="noopener">{{ $t('affiliate.view_agreement') }}</nuxt-link>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <p><span class="text-gray-400">{{ $t('affiliate.ref_code') }}:</span> {{ profile.ref_code || '-' }}</p>
                <p><span class="text-gray-400">{{ $t('affiliate.current_rate') }}:</span> {{ profile.commission_rate || 0 }}%</p>
              </div>
            </el-collapse-item>
          </el-collapse>

          <div v-if="!formLocked" class="flex flex-col lg:flex-row gap-3 mt-5">
            <button type="button" class="btn-primary w-full lg:w-auto" :disabled="submitting" @click="submit">
              <span v-if="submitting" class="el-icon-loading mr-1"></span>
              {{ submitText }}
            </button>
          </div>
        </el-form>
        <div v-if="isExistingProfile" class="profile-logout">
          <button type="button" class="affiliate-profile-signout" :disabled="loggingOut" @click="logoutAffiliate">
            <span :class="loggingOut ? 'el-icon-loading' : 'el-icon-switch-button'"></span>
            {{ $t('affiliate.account_sign_out') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import AffNav from '@/components/AffNav.vue'
import AffiliateAddress from '@/components/AffiliateAddress.vue'
import { normalizeSocialAccounts, normalizePayoutProfile, validPayoutProfile, validSocialAccounts } from '@/utils/affiliate-creator'
import { createAffiliateApi, getAffiliateErrorMessage } from '@/utils/affiliate-api'

const emptyForm = () => ({
  name: '',
  email: '',
  password: '',
  phone: '',
  country: '',
  channel: '',
  social_media_link: '',
  channels: [],
  social_accounts: [],
  agreed: false
})

export default {
  name: 'AffiliateApply',
  middleware: 'affiliate-auth',
  components: { AffNav, AffiliateAddress },
  data() {
    const validatePassword = (rule, value, callback) => {
      if (!this.isExistingProfile && !value) return callback(new Error(this.$t('affiliate.pls_password')))
      if (value && value.length < 6) return callback(new Error(this.$t('affiliate.password_length')))
      callback()
    }
    const validateAgreement = (rule, value, callback) => {
      if (!this.isExistingProfile && !value) return callback(new Error(this.$t('affiliate.agree_terms_required')))
      callback()
    }
    const validateApplicationChannel = (rule, value, callback) => {
      if (!this.isExistingProfile && !String(value || '').trim()) return callback(new Error(this.$t('affiliate.pls_channel')))
      callback()
    }
    const validateApplicationLink = (rule, value, callback) => {
      if (!this.isExistingProfile && !String(value || '').trim()) return callback(new Error(this.$t('affiliate.pls_social_media_link')))
      if (value && !/^https?:\/\//i.test(value)) return callback(new Error(this.$t('affiliate.invalid_social_media_link')))
      callback()
    }

    return {
      loading: false,
      loadError: '',
      submitting: false,
      loggingOut: false,
      activeSections: ['basic'],
      payout: normalizePayoutProfile(), savingPayout: false,
      countries: ['México', 'United States', 'Canada', 'Colombia', 'Argentina', 'Chile', 'Perú', 'Ecuador', 'España', 'Brasil', 'China'],
      profile: { status: 'none' },
      channels: ['TikTok', 'Instagram', 'YouTube', 'Facebook', 'Affiliate', 'Kol'],
      form: emptyForm(),
      rules: {
        name: [{ required: true, message: this.$t('affiliate.pls_name'), trigger: 'blur' }],
        email: [
          { required: true, message: this.$t('affiliate.pls_email'), trigger: 'blur' },
          { type: 'email', message: this.$t('affiliate.invalid_email'), trigger: ['blur', 'change'] }
        ],
        password: [{ validator: validatePassword, trigger: 'blur' }],
        agreed: [{ validator: validateAgreement, trigger: 'change' }],
        channel: [{ validator: validateApplicationChannel, trigger: ['blur', 'change'] }],
        social_media_link: [{ validator: validateApplicationLink, trigger: 'blur' }]
      }
    }
  },
  computed: {
    isExistingProfile() {
      return this.profile.status !== 'none'
    },
    formLocked() {
      return this.profile.status === 'pending' || this.profile.status === 'disabled'
    },
    payoutComplete() { return validPayoutProfile(this.payout) },
    submitText() {
      if (this.isExistingProfile) return this.$t('affiliate.save_profile')
      return this.$t('affiliate.submit_apply')
    }
  },
  created() {
    const api = this.affiliateApi()
    if (api.hasSession()) {
      this.loadProfile()
    } else {
      this.prefillForm()
    }
  },
  methods: {
    affiliateApi() {
      return createAffiliateApi(this.$axios, this.$cookies, this.$auth && this.$auth.user)
    },
    prefillForm(profile = {}) {
      const user = (this.$auth && this.$auth.user) || {}
      if (profile.country && !this.countries.includes(profile.country)) this.countries.push(profile.country)
      this.form = {
        ...emptyForm(),
        name: profile.name || user.nickname || user.name || '',
        email: profile.email || user.email || '',
        phone: profile.phone || user.phone || '',
        country: profile.country || '',
        channel: profile.channel || '',
        social_media_link: profile.social_media_link || '',
        channels: profile.channels || [profile.channel].filter(Boolean),
        social_accounts: normalizeSocialAccounts(profile)
      }
    },
    async loadProfile() {
      const api = this.affiliateApi()
      if (!api.hasSession()) {
        this.profile = { status: 'none' }
        this.prefillForm()
        return
      }

      this.loading = true
      this.loadError = ''
      try {
        const profile = await api.fetchProfile()
        this.profile = profile
        this.prefillForm(profile)
        this.payout = normalizePayoutProfile(profile)
      } catch (error) {
        if (!api.hasSession()) {
          this.$message.warning(this.$t('affiliate.session_expired'))
          this.$router.replace({ path: '/user/affiliate', query: { redirect: this.$route.fullPath } })
        } else {
          this.loadError = getAffiliateErrorMessage(error, this.$t('affiliate.load_failed'))
        }
      } finally {
        this.loading = false
      }
    },
    async logoutAffiliate() {
      if (this.loggingOut) return
      try {
        await this.$confirm(this.$t('affiliate.logout_confirm'), this.$t('affiliate.account_sign_out'), {
          confirmButtonText: this.$t('affiliate.confirm_logout'),
          cancelButtonText: this.$t('affiliate.cancel'),
          type: 'warning'
        })
      } catch (error) {
        if (error === 'cancel' || error === 'close') return
        throw error
      }
      this.loggingOut = true
      try {
        await this.affiliateApi().logout()
        this.$message.success(this.$t('affiliate.logged_out'))
        this.$router.replace('/user/affiliate')
      } catch (error) {
        this.$message.error(getAffiliateErrorMessage(error, this.$t('affiliate.submit_failed')))
      } finally {
        this.loggingOut = false
      }
    },
    async savePayout() {
      if (this.savingPayout || this.formLocked) return
      if (!(this.profile.creator_features || []).includes('payout_profile')) { this.$message.warning(this.$t('affiliate.backend_update_required')); return }
      if (!validPayoutProfile(this.payout)) { this.$message.warning(this.$t('affiliate.payout_required')); return }
      this.savingPayout = true
      try { this.profile = await this.affiliateApi().savePayoutProfile(this.payout); this.payout = normalizePayoutProfile(this.profile); this.$message.success(this.$t('affiliate.profile_saved')) }
      catch (error) { this.$message.error(getAffiliateErrorMessage(error, this.$t('affiliate.submit_failed'))) }
      finally { this.savingPayout = false }
    },
    submit() {
      if (this.submitting || this.formLocked) return
      this.$refs.form.validate(async (valid) => {
        if (!valid) return
        if (this.isExistingProfile) {
          if (!validSocialAccounts(this.form.channels, this.form.social_accounts)) { this.$message.warning(this.$t('affiliate.social_required')); this.activeSections = ['basic', 'social']; return }
          if (!(this.profile.creator_features || []).includes('social_accounts')) { this.$message.warning(this.$t('affiliate.backend_update_required')); return }
          this.form.channel = this.form.social_accounts[0].platform
          this.form.social_media_link = this.form.social_accounts[0].url
        }
        this.submitting = true
        const api = this.affiliateApi()
        try {
          if (this.isExistingProfile) {
            this.profile = await api.updateProfile(this.form)
            this.prefillForm(this.profile)
            this.$message.success(this.$t('affiliate.profile_saved'))
          } else {
            const credentials = { email: this.form.email, password: this.form.password }
            await api.submitApplication(this.form)
            try {
              await api.loginWithPassword(credentials)
              this.$message.success(this.$t('affiliate.submitted_ok'))
            } catch (loginError) {
              this.$message.warning(this.$t('affiliate.submitted_login_required'))
            }
            this.$router.push('/user/affiliate')
          }
        } catch (error) {
          if (!api.hasSession() && this.isExistingProfile) {
            this.$message.warning(this.$t('affiliate.session_expired'))
            this.$router.replace({ path: '/user/affiliate', query: { redirect: this.$route.fullPath } })
          } else {
            this.$message.error(getAffiliateErrorMessage(error, this.$t('affiliate.submit_failed')))
          }
        } finally {
          this.submitting = false
        }
      })
    }
  }
}
</script>

<style scoped>
.profile-sections { border-top: 0; }
.profile-logout { display: flex; justify-content: flex-end; margin-top: 24px; padding-top: 16px; border-top: 1px solid #f3f4f6; }
.affiliate-profile-signout { border: 0; padding: 8px 0; color: #dc2626; background: transparent; font-size: 13px; cursor: pointer; }
.affiliate-profile-signout:hover { color: #991b1b; }
.profile-help{font-size:12px;color:#6b7280;line-height:1.6}.social-account{padding:12px;margin-bottom:12px;border:1px solid #e5e7eb;border-radius:8px}.profile-danger{color:#b91c1c;font-size:13px}.profile-link{display:inline-block;color:#c2410c;font-size:13px;margin:10px 8px 10px 0}.payout-incomplete{padding:10px;background:#fffbeb;color:#92400e;font-size:13px;margin-bottom:12px}.payout-dot{margin-left:8px;color:#92400e;background:#fef3c7;border-radius:50%;padding:0 8px}
.affiliate-profile-signout:disabled { cursor: wait; opacity: .6; }
</style>
