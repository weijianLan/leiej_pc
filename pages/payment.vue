<template>
  <div class="payment-page min-h-screen bg-[#F9F9F9]">
    <div class="max-w-4xl mx-auto px-4 py-4">
      <!-- 支付提示 -->
      <div class="bg-orange-50 rounded-lg shadow-sm p-3 mb-3 border border-orange-200">
        <div class="flex items-center gap-2 mb-2">
          <i class="el-icon-success text-2xl text-[#00A650]"></i>
          <div class="text-base font-medium text-gray-900">{{$t('other.pay_msg')}}</div>
        </div>
        <div v-if="orderDetail.paid==0" class="flex items-center gap-2 text-sm text-gray-700">
          <span>{{$t('other.last_time')}}：</span>
          <countDown v-if="orderDetail.cancel_unix" :is-day="false" :tip-text="' '" :day-text="' '" :hour-text="' h '"
                     :minute-text="' m '" :second-text="'s '"
                     :datatime="orderDetail.cancel_unix"></countDown>
        </div>
      </div>

      <!-- 支付方式放在首屏，避免被订单资料推到页面底部 -->
      <div class="bg-white rounded-lg shadow-sm p-3 md:p-4 mb-3 payment-section" :class="{'payment-error': showPaymentError}" :key="showPaymentError">
        <checkout-payment-methods :value="current" :disabled="disabeld" @input="currentPay" />
        <div v-if="current===5" class="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
          {{ $t('other.visa_credit_only_notice_prefix') }}
          <span class="font-semibold text-[#FF6B35]">Mercado Pago</span>
          {{ $t('other.visa_credit_only_notice_middle') }}
          <span class="font-semibold text-[#FF6B35]">SPEI</span>
          {{ $t('other.visa_credit_only_notice_suffix') }}
        </div>
        <div v-else-if="current===2" class="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
          {{ $t('other.mercado_pago_notice') }}
        </div>
        <div v-else-if="current===6" class="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
          {{ $t('other.oxxo_notice') }}
        </div>
        <div v-else-if="current===4" class="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
          {{ $t('other.spei_notice') }}
        </div>
        <div v-else-if="current===3" class="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
          {{ $t('other.paypal_notice') }}
        </div>
        <checkout-trust :value="current" class="mt-3" />
      </div>

      <!-- 订单详情 -->
      <details class="payment-order-details bg-white rounded-lg shadow-sm mb-3">
        <summary class="payment-order-details__heading">
          <span>{{$t('order.order_detail')}}</span>
          <span class="font-semibold text-[#FF6B35]">MXN${{ paymentAmount }}</span>
          <i class="el-icon-arrow-down" aria-hidden="true"></i>
        </summary>
        <div class="space-y-2 text-sm px-4 pb-4">
          <div class="flex justify-between">
            <span class="text-gray-600">{{$t('order.order_num')}}</span>
            <span class="text-gray-900">{{ orderDetail.order_id ? orderDetail.order_sn : orderDetail.group_order_sn }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-600">{{$t('other.order_price')}}</span>
            <span class="text-[#FF6B35] font-semibold">MXN${{ orderDetail.pay_price }}</span>
          </div>
          <div v-if="orderDetail.order_class == 2" class="flex justify-between">
            <span class="text-gray-600">{{$t('other.order_deposit')}}</span>
            <span class="text-[#FF6B35] font-semibold">MXN${{ orderDetail.deposit_price }}</span>
          </div>
          <div v-if="orderDetail.order_class == 2" class="flex justify-between">
            <span class="text-gray-600">{{$t('other.Balance_price')}}</span>
            <span class="text-[#FF6B35] font-semibold">MXN${{ orderDetail.final_price }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-600">{{$t('other.Logistics_price')}}</span>
            <span class="text-gray-900">MXN${{ orderDetail.pay_postage }}<span v-if="orderDetail.order_class == 2" class="text-xs text-gray-500 ml-1">（{{ $t('other.freight_msg')}}）</span></span>
          </div>
          <div v-if="orderDetail.coupon_price > 0" class="flex justify-between">
            <span class="text-gray-600">{{$t('checkout.coupon_discount')}}</span>
            <span class="text-green-600 font-medium">-MXN${{ orderDetail.coupon_price }}</span>
          </div>
          <div v-if="orderDetail.order_class == 2" class="flex justify-between">
            <span class="text-gray-600">{{$t('other.Customs_clearance_fee')}}</span>
            <span class="text-gray-900">MXN${{ orderDetail.clearance_price }}<span class="text-xs text-gray-500 ml-1">（{{ $t('other.freight_msg')}}）</span></span>
          </div>
          <div v-if="orderDetail.order_class == 1" class="flex justify-between pt-2 border-t">
            <span class="text-gray-900 font-medium">{{$t('user.total_money')}}</span>
            <span class="text-[#FF6B35] font-bold text-lg">MXN${{ orderDetail.deposit_price }}</span>
          </div>
          <div class="pt-2 border-t text-xs text-gray-600">
            <div class="mb-1">{{$t('order.receiving_info')}}：{{ orderDetail.real_name }} {{ orderDetail.user_phone }}</div>
            <div class="text-gray-500">{{ orderDetail.user_address }}</div>
          </div>
          <div class="text-xs text-gray-600">
            {{$t('other.goods_name')}}：{{ firstProductName }}
          </div>
          <div v-if="orderDetail.step==3" class="pt-2 border-t">
            <div class="text-sm text-gray-900 mb-2">{{$t('other.clearance_pay')}}：</div>
            <el-radio-group v-model="clearance_type" size="small">
              <el-radio :label="0">{{$t('other.clearance_platform')}}</el-radio>
              <el-radio :label="1">{{$t('other.clearance_self')}}</el-radio>
            </el-radio-group>
          </div>
        </div>
      </details>

      <!-- 线下支付信息 -->
      <div v-if="current===4" class="bg-white rounded-lg shadow-sm p-4 md:p-6 mb-4">
        <div class="max-w-2xl mx-auto">
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">{{$t('other.input_pay_account')}}</label>
            <el-select v-model="cur_bank" size="medium" class="w-full">
              <el-option v-for="(item,index) in bankData" :key="index" :label="item.bank_name" :value="index"></el-option>
            </el-select>
          </div>

          <div v-if="selectedBank" class="bg-gray-50 rounded-lg p-3 md:p-4 mb-4 space-y-3 text-xs md:text-sm">
            <div class="flex flex-col md:flex-row md:justify-between gap-1 md:gap-2">
              <span class="text-gray-600">{{$t('other.pay_name')}}</span>
              <span class="text-gray-900 font-medium">{{ selectedBank.bank_name }}</span>
            </div>
            <div class="flex flex-col md:flex-row md:justify-between gap-1 md:gap-2">
              <span class="text-gray-600">{{$t('other.payer_name')}}</span>
              <span class="text-gray-900 font-medium">{{ selectedBank.username }}</span>
            </div>
            <div class="flex flex-col md:flex-row md:justify-between gap-1 md:gap-2">
              <span class="text-gray-600">{{$t('other.payer_address')}}</span>
              <span class="text-gray-900 font-medium">{{ selectedBank.user_address }}</span>
            </div>
            <div class="flex flex-col md:flex-row md:justify-between gap-1 md:gap-2">
              <span class="text-gray-600">{{$t('other.payer_mer_name')}}</span>
              <span class="text-gray-900 font-medium">{{ selectedBank.swift_code }}</span>
            </div>
          </div>

          <div v-if="orderDetail.step==1" class="bg-orange-50 rounded-lg p-4 mb-4 flex justify-between items-center">
            <span class="text-gray-900 font-medium">{{$t('other.pay_money')}}</span>
            <span class="text-[#FF6B35] font-bold text-xl">${{orderDetail.deposit_price}}</span>
          </div>
          <div v-if="orderDetail.step==3" class="bg-orange-50 rounded-lg p-4 mb-4 flex justify-between items-center">
            <span class="text-gray-900 font-medium">{{$t('other.pay_money')}}</span>
            <span class="text-[#FF6B35] font-bold text-xl">${{orderDetail.final_price*1 + orderDetail.pay_postage*1 }}</span>
          </div>
          <div v-if="orderDetail.step==5" class="bg-orange-50 rounded-lg p-4 mb-4 flex justify-between items-center">
            <span class="text-gray-900 font-medium">{{$t('other.pay_money')}}</span>
            <span class="text-[#FF6B35] font-bold text-xl">${{orderDetail.clearance_price }}</span>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-3 text-center">{{$t('other.pay_voucher')}}</label>
            <div class="flex justify-center">
              <el-upload multiple :action="upLoadUrl" :headers="myHeaders" :show-file-list="true" :limit="1" list-type="picture-card" :on-success="handleSuccess" :on-preview="handlePictureCardPreview" :on-remove="handleRemove" :before-upload="beforeUpload" class="upload-center upload-hide-tip">
                <div class="flex flex-col items-center justify-center py-2">
                  <i class="el-icon-upload text-3xl text-gray-400 mb-2"></i>
                  <span class="text-xs text-gray-600">{{$t('inquiry.upload_picture')}}</span>
                </div>
              </el-upload>
            </div>
          </div>
        </div>
      </div>

      <img src="../assets/images/loading.gif" id="loading_gif">
      <div class="goPay acea-row row-right" v-if="current===4">
        <button class="button" @click="goPay()" :disabled="disabeld">
          {{$t('inquiry.submit')}}
        </button>
      </div>
      <div class="goPay acea-row row-right" v-else>
        <button class="button" v-if="orderDetail.step==1" @click="goPay" :disabled="disabeld">{{$t('user.payment')}} (MXN${{orderDetail.deposit_price}})</button>
        <button class="button" v-if="orderDetail.step==3" @click="goPay" :disabled="disabeld">{{$t('user.payment')}} (MXN${{orderDetail.final_price*1 + orderDetail.pay_postage*1 }})</button>
        <button class="button" v-if="orderDetail.step==5" @click="goPay" :disabled="disabeld">{{$t('user.payment')}} (MXN${{orderDetail.clearance_price }})</button>
      </div>
      <nuxt-link to="/goods_list" class="payment-continue-shopping">{{ $t('checkout.continue_shopping') }}</nuxt-link>
    </div>

    <div v-if="show_img" @click="show_img = false" class="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
      <img :src="img_url" class="max-w-full max-h-full object-contain">
    </div>
  </div>
</template>

<script>
import countDown from '@/components/countDown';
import CheckoutPaymentMethods from '@/components/CheckoutPaymentMethods.vue';
import CheckoutTrust from '@/components/CheckoutTrust.vue';

export default {
  name: "payment",
  auth: "guest",
  layout: 'checkout',
  components: {
    countDown,
    CheckoutPaymentMethods,
    CheckoutTrust
  },
  data() {
    return {
      upLoadUrl: process.env.BASE_URL + "/api/upload/image/file",
      myHeaders: {},
      fileList:[],
      img_url:'',
      show_img:false,
      orderId: 0,
      orderDetail: {},
      paid:'',
      current: 2,
      showPaymentError: false,
      bankData:[],
      cur_bank:0,
      payArr: ['balance', 'weixinQr', 'Mercado', 'paypalQr', 'offline'],
      payType: 'Mercado',
      dialogVisible: false,
      totalPrice: 0,
      codeUrl: '',
      invalid: 0,
      endTime: '',
      timeName: null,
      failCode: false,
      failCodeStatus: null,
      paypal_link: '',
      paypal_status: '',
      paypal_msg: '',
      oxxo_link: '',
      oxxo_status: '',
      oxxo_msg: '',
      marks: {
        20: '20%',
        30: '30%',
        50: {
          style: {
            color: '#1989FA'
          },
          label: this.$createElement('strong', '50%')
        },
        70: '70%',
        100: '100%',
      },
      clearance_type:0,
      guestSessionPromise: null,
      guestBootstrapTimer: null,
      userVisitTimer: null,
      bankLoading: false,
      bankDataPromise: null,
    }
  },
  async asyncData({app, query, redirect}) {
    const orderId = query.result || query.orderId || query.id || ''
    const paid = query.paid !== undefined && query.paid !== null && query.paid !== '' ? query.paid : 0
    const fallbackData = {
      orderId,
      paid,
      orderDetail: {},
      bankData: [],
      cur_bank: 0,
      disabeld: false
    }

    if (!orderId) {
      redirect('/user/order_list?type=1')
      return fallbackData
    }

    let orderMsg
    try {
      orderMsg = await app.$axios.get('/api/order/group_order_detail/' + encodeURIComponent(orderId) + "?paid=" + encodeURIComponent(paid));
    } catch (error) {
      redirect('/user/order_list?type=1')
      return fallbackData
    }
    return {
      orderId,
      paid,
      orderDetail: orderMsg.data,
      bankData: [],
      cur_bank:0,
      disabeld: false
    }
  },
  computed: {
    paymentAmount() {
      const step = Number(this.orderDetail.step);
      const amount = step === 3
        ? Number(this.orderDetail.final_price || 0) + Number(this.orderDetail.pay_postage || 0)
        : step === 5 ? Number(this.orderDetail.clearance_price || 0) : Number(this.orderDetail.deposit_price || 0);
      return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    },
    firstProductName() {
      const order = (this.orderDetail.orderList || [])[0];
      const product = order && (order.orderProduct || [])[0];
      return product && product.cart_info && product.cart_info.product ? product.cart_info.product.store_name : '';
    },
    selectedBank() {
      return Array.isArray(this.bankData) ? this.bankData[this.cur_bank] || null : null;
    }
  },
  watch: {
    endTime(n) {
      if (n === 1) {
        this.clearStatus();
      }
    },
  },
  fetch({store}) {
    store.commit('isHeader', true);
    store.commit('isFooter', false);
  },
  head() {
    return {
      title: this.$t('other.pay')+"-" + this.$store.state.titleCon
    }
  },
  mounted() {
    this.scheduleDeferredTasks();
  },
  beforeDestroy() {
    this.clearStatus();
    this.clearFailCodeStatus();
    this.guestBootstrapTimer = this.clearDeferredTask(this.guestBootstrapTimer);
    this.userVisitTimer = this.clearDeferredTask(this.userVisitTimer);
  },
  methods: {
    scheduleDeferredTask(handler, timeout = 1200) {
      if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
        return {
          type: 'idle',
          id: window.requestIdleCallback(handler, { timeout })
        };
      }

      return {
        type: 'timeout',
        id: window.setTimeout(handler, timeout)
      };
    },
    clearDeferredTask(taskRef) {
      if (!taskRef) return null;

      if (taskRef.type === 'idle' && typeof window !== 'undefined' && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(taskRef.id);
      } else if (taskRef.type === 'timeout') {
        clearTimeout(taskRef.id);
      }

      return null;
    },
    scheduleDeferredTasks() {
      this.userVisitTimer = this.scheduleDeferredTask(() => {
        this.userVisitTimer = null;
        this.pingUserVisit();
      }, 1800);

      if (!this.$auth.loggedIn) {
        this.guestBootstrapTimer = this.scheduleDeferredTask(() => {
          this.guestBootstrapTimer = null;
          this.ensureGuestSession().catch(() => {});
        }, 1600);
      }
    },
    pingUserVisit() {
      this.$axios.get('/api/common/userVisit' + '?page=' + this.$route.fullPath).catch(() => {});
    },
    ensureBankData() {
      if (Array.isArray(this.bankData) && this.bankData.length) {
        return Promise.resolve(this.bankData);
      }
      if (this.bankDataPromise) return this.bankDataPromise;

      this.bankLoading = true;
      this.bankDataPromise = this.$axios.get('/api/common/bank').then(res => {
        this.bankData = Array.isArray(res.data) ? res.data : [];
        if (this.cur_bank >= this.bankData.length) {
          this.cur_bank = 0;
        }
        return this.bankData;
      }).catch(() => {
        this.bankData = [];
        return [];
      }).finally(() => {
        this.bankLoading = false;
        this.bankDataPromise = null;
      });

      return this.bankDataPromise;
    },
    ensureGuestSession() {
      if (this.$auth.loggedIn) return Promise.resolve(true);
      if (this.guestSessionPromise) return this.guestSessionPromise;

      this.guestSessionPromise = this.$axios.post('/api/auth/registerlogin', {
        phone: ''
      }).then(res => {
        if (res.status === 200 && res.data && res.data.token && res.data.user) {
          this.$auth.setUserToken(res.data.token);
          this.$auth.setUser(res.data.user);
          return true;
        }
        return false;
      }).catch(() => false)
        .finally(() => {
          this.guestSessionPromise = null;
        });

      return this.guestSessionPromise;
    },
    clearStatus() {
      if (this.timeName) {
        clearInterval(this.timeName);
      }
      this.timeName = null;
    },
    clearFailCodeStatus() {
      if (this.failCodeStatus) {
        clearTimeout(this.failCodeStatus);
        this.failCodeStatus = null;
      }
    },
    currentPay(index) {
      let that = this;
      if (that.disabeld) return;
      that.current = index;
      that.showPaymentError = false;
      that.payType = that.payArr[index];
      if (index === 4) {
        that.ensureBankData();
      }
    },
    getPaidParam() {
      return this.paid !== undefined && this.paid !== null && this.paid !== '' ? this.paid : 0;
    },
    getOrderStayQuery(orderId = this.orderId) {
      return {
        orderId,
        paid: this.getPaidParam()
      };
    },
    getOrderStayUrl(orderId = this.orderId) {
      const params = new URLSearchParams(this.getOrderStayQuery(orderId));
      return window.location.protocol + "//" + window.location.host + '/order_stay_detail?' + params.toString();
    },
    redirectToOrderDetail(orderId = this.orderId) {
      this.disabeld = false;
      this.$router.replace({
        path: '/order_stay_detail',
        query: this.getOrderStayQuery(orderId)
      });
    },
    redirectToHome() {
      this.disabeld = false;
      this.$router.push({path: '/'});
    },
    completePaymentFlow(orderId = this.orderId) {
      this.gainCount();
      this.redirectToOrderDetail(orderId);
    },
    handleGatewayRedirectSuccess(redirectUrl, paymentWindow) {
      if (paymentWindow) {
        paymentWindow.location.href = redirectUrl;
      }
      this.completePaymentFlow(this.orderId);
    },
    redirectToProductDetail(productId, storeName = '') {
      this.disabeld = false;
      const slug = String(storeName || '').replace(/\s+/g, '-');
      this.$router.replace({ path: `/goods_detail/${productId}/${slug}` });
    },
    handleGatewayResponseError(response = {}, paymentWindow) {
      if (paymentWindow) paymentWindow.close();
      this.disabeld = false;

      if (response.errorCode === '1100' && response.product_id && response.store_name) {
        this.$message.error(this.$t('order.oxxo_error'));
        this.redirectToProductDetail(response.product_id, response.store_name);
        return true;
      }

      this.$message.error(response.errorMsg || response.message || this.$t('other.processing'));
      return true;
    },
    async goPay() {
      let that = this;
      if (that.current === null) {
        that.showPaymentError = false;
        that.$nextTick(() => {
          that.showPaymentError = true;
        });
        return that.$message.error(this.$t('other.select_payment_method'));
      }
      if(that.fileList.length==0&&that.current === 4){
        that.$message.error("请上传支付凭证");
        return
      }
      if (that.current === 4) {
        const bankData = await that.ensureBankData();
        if (!bankData.length || !that.selectedBank) {
          that.$message.error(this.$t('other.processing'));
          return;
        }
      }
      if (!that.$auth.loggedIn) {
        const sessionReady = await that.ensureGuestSession();
        if (!sessionReady) {
          that.$message.error(this.$t('other.processing'));
          return;
        }
      }
      this.disabeld = true
      this.clearFailCodeStatus();
      this.clearStatus();
      var pay_data = {
        type: 'paypalQr',
        return_url: that.getOrderStayUrl(that.orderId),
        paid: that.getPaidParam(),
        clearance_type:that.clearance_type
      }
      if(that.current === 4){
        pay_data['offline_info'] = {}
      }

      // 对于需要打开新窗口的支付方式，立即在用户点击事件中打开窗口（修复iOS拦截问题）
      let paymentWindow = null;
      if ([2, 3, 5, 6, 7, 8].includes(this.current)) {
        paymentWindow = window.open('', '_blank');
        if (paymentWindow) {
          // 显示加载提示
          paymentWindow.document.write('<html><head><title>Loading...</title></head><body style="margin:0;padding:0;display:flex;align-items:center;justify-content:center;height:100vh;font-family:Arial,sans-serif;"><div style="text-align:center;"><div style="border:4px solid #f3f3f3;border-top:4px solid #FF6B35;border-radius:50%;width:40px;height:40px;animation:spin 1s linear infinite;margin:0 auto 20px;"></div><p style="color:#666;font-size:14px;">Processing payment...</p></div><style>@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}</style></body></html>');
        }
      }

      // if (this.current === 0 && parseFloat(that.userInfo.now_money) < parseFloat(that.orderDetail.pay_price)) return that.$message.error(that.$t('other.balance_not_enough'));
      if (this.current === 0) {
        that.$axios.post('/api/order/pay/' + that.orderId, pay_data).then(res => {
          if (res.data.status === 'error') {
            this.disabeld = false;
            that.$message.error(res.message);
            return
          }
          that.$message.success(res.message);
          that.completePaymentFlow(that.orderId);
        }).catch(err => {
          that.$message.error(err);
          that.redirectToHome();
        })
      }else if(this.current === 2){
        pay_data['type'] = 'Mercado';
        that.$axios.post('/api/order/pay/' + that.orderId, pay_data).then(res => {
          if (res.data.status === 'error') {
            if (paymentWindow) paymentWindow.close();
            that.$message.error(res.message);
            this.disabeld = false;
            return
          }
          // 更新已打开窗口的URL
          that.handleGatewayRedirectSuccess(res.data.result.config, paymentWindow);
        }).catch(err => {
          if (paymentWindow) paymentWindow.close();
          that.$message.error(err);
          this.disabeld = false;
          that.redirectToHome();
        })
      }else if(this.current === 3){
        pay_data['type'] = 'paypalQr';
        that.$axios.post('/api/order/pay/' + that.orderId, pay_data).then(res => {
          if (res.data.status === 'error') {
            if (paymentWindow) paymentWindow.close();
            that.$message.error(res.message);
            this.disabeld = false;
            return
          }
          // 更新已打开窗口的URL
          that.handleGatewayRedirectSuccess(res.data.result.config, paymentWindow);
        }).catch(err => {
          if (paymentWindow) paymentWindow.close();
          that.$message.error(err);
          this.disabeld = false;
          that.redirectToHome();
        })
      }else if(this.current === 4){
        // pay_data['paid'] = 2
        pay_data['offline_info']['type'] = that.orderDetail.step==1?1:(that.orderDetail.step==3?2:3)
        pay_data['offline_info']['img'] = that.fileList[0]
        pay_data['offline_info']['bank_id'] = that.selectedBank.id
        pay_data['type'] = 'offline';
        that.$axios.post('/api/order/offline_pay/' + that.orderId, pay_data).then(res => {
          if (res.data.status === 'error') {
            that.$message.error(res.message);
            this.disabeld = false;
            return
          }
          that.completePaymentFlow(that.orderId);
        }).catch(err => {
          that.$message.error(err);
          this.disabeld = false;
          that.redirectToHome();
        })
      }else if(this.current === 6){
        pay_data['type'] = 'oxxo';
        that.$axios.post('/api/pay/oxxopay/' + that.orderId + '?type=PC', pay_data).then(res => {
          if (res.data.errorCode !== '0000') {
            that.handleGatewayResponseError(res.data, paymentWindow);
            return;
          }
          // 更新已打开窗口的URL
          that.handleGatewayRedirectSuccess(res.data.redirectUrl, paymentWindow);

        }).catch(err => {
          if (paymentWindow) paymentWindow.close();
          that.$message.error(err);
          this.disabeld = false;
          that.redirectToHome();
        })

      }else if(this.current === 7){
        that.$axios.post('/api/pay/googlepay/' + that.orderId + '?type=PC', pay_data).then(res => {
          if (res.data.errorCode !== '0000') {
            that.handleGatewayResponseError(res.data, paymentWindow);
            return;
          }
          // 更新已打开窗口的URL
          that.handleGatewayRedirectSuccess(res.data.redirectUrl, paymentWindow);

        }).catch(err => {
          if (paymentWindow) paymentWindow.close();
          that.$message.error(err);
          this.disabeld = false;
          that.redirectToHome();
        })

      }else if(this.current === 8){
        that.$axios.post('/api/pay/applepay/' + that.orderId + '?type=PC', pay_data).then(res => {
          if (res.data.errorCode !== '0000') {
            that.handleGatewayResponseError(res.data, paymentWindow);
            return;
          }
          // 更新已打开窗口的URL
          that.handleGatewayRedirectSuccess(res.data.redirectUrl, paymentWindow);

        }).catch(err => {
          if (paymentWindow) paymentWindow.close();
          that.$message.error(err);
          this.disabeld = false;
          that.redirectToHome();
        })

      }else if(this.current === 5){
        that.$axios.post('/api/pay/createtoken/' + that.orderId + '?type=PC', pay_data).then(res => {
          if (res.data.errorCode !== '0000') {
            that.handleGatewayResponseError(res.data, paymentWindow);
            return;
          }
          // 更新已打开窗口的URL
          that.handleGatewayRedirectSuccess(res.data.redirectUrl, paymentWindow);

        }).catch(err => {
          if (paymentWindow) paymentWindow.close();
          that.$message.error(err);
          this.disabeld = false;
          that.redirectToHome();
        })
      }
      // else {
      //   that.$axios.post('/api/order/pay/' + that.orderId, {
      //     type: that.payType,
      //     return_url: window.location.protocol + "//" + window.location.host + '/user/order_list?type=1'
      //   }).then(res => {
      //     if (res.data.status === 'error') {
      //       that.$message.error(res.message);
      //       return
      //     }
      //     this.failCode = false;
      //     this.dialogVisible = true;
      //     this.codeUrl = res.data.result.config;
      //     this.failCodeStatus = setTimeout(() => {
      //       this.failCode = true;
      //     }, 1000 * 60 * 3);

      //     if (!this.timeName) {
      //       this.timeName = setInterval(() => {
      //         this.wxSuccess()
      //       }, 2000)
      //     }
      //   }).catch(err => {
      //     that.$message.error(err);
      //     setTimeout(function () {
      //       that.$router.push({path: '/'});
      //     }, 1000);
      //   })
      // }
    },
    gainCount: function() {
      let that = this;
      that.$axios.get('/api/user/cart/count').then(res=>{
        that.$store.commit('cartNum', res.data[0].count || 0);
      });
    },
    wxSuccess() {
      let that = this;
      that.$axios.get('/api/order/status/' + that.orderId).then(res => {
        that.endTime = res.data.paid;
        if (res.data.paid) {
          this.clearStatus();
          this.clearFailCodeStatus();
          that.$message.success('Success');
          that.completePaymentFlow(that.orderId);
        }
      }).catch(err => {
        that.$message.error(err);
        that.redirectToHome();
      })
    },
    handleClose() {
      this.dialogVisible = false
      this.disabeld = false
      this.show_img = false
      this.clearFailCodeStatus();
      this.clearStatus();
    },
    handleCloseImg() {
      this.show_img = false
    },
    beforeUpload(file) {
      const isJPG = file.type === 'image/jpeg' || file.type === 'image/jpg' || file.type === 'image/png';
      if (!isJPG) {
        this.$message.error(this.$t('chat.only_picture'));
        return false;
      }
      return true;
    },
    handleSuccess(response, file, fileList) {
      this.fileList = []
      fileList.forEach(item => {
        this.fileList.push(item.response.data.path);
      });
    },
    handleRemove(file, fileList) {
      this.fileList = [];
      fileList.forEach(item => {
        this.fileList.push(item.response.data.path);
      });
    },
    handlePictureCardPreview(file){
      this.img_url = file.url;
      this.show_img = true;
    }
  }
}
</script>
<style scoped>
.payment-order-details__heading {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto 12px;
  align-items: center;
  gap: 10px;
  padding: 13px 16px;
  color: #374151;
  cursor: pointer;
  list-style: none;
  font-size: 13px;
}
.payment-order-details__heading::-webkit-details-marker {
  display: none;
}
.payment-order-details__heading:focus-visible {
  outline: 2px solid #009ee3;
  outline-offset: -2px;
  border-radius: 8px;
}
.payment-order-details[open] > summary i {
  transform: rotate(180deg);
}
.payment-continue-shopping {
  display: block;
  width: fit-content;
  margin: 14px auto 0;
  padding: 5px 8px;
  color: #008ac7;
  font-size: 13px;
  font-weight: 600;
  text-align: center;
}
.payment-continue-shopping:hover {
  text-decoration: underline;
}
.payment-continue-shopping:focus-visible {
  outline: 2px solid #009ee3;
  outline-offset: 2px;
  border-radius: 4px;
}
#loading_gif {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 60px;
  z-index: 9999;
  display: none;
}
.goPay {
  margin-top: 24px;
  display: flex;
  justify-content: center;
}
.goPay .button {
  width: 100%;
  max-width: 320px;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 500;
  color: #fff;
  border-radius: 6px;
  text-align: center;
  cursor: pointer;
  outline: none;
  border: none;
  background-color: #FF6B35;
  transition: background-color 0.2s;
}
.goPay .button:hover {
  background-color: #E85A2B;
}
.goPay .button:disabled {
  background-color: #d1d5db;
  cursor: not-allowed;
}
@media (max-width: 640px) {
  .goPay .button {
    max-width: 100%;
  }
}
.upload-center >>> .el-upload-list--picture-card {
  display: flex;
  justify-content: center;
}
.upload-center >>> .el-upload--picture-card {
  display: flex;
  align-items: center;
  justify-content: center;
}
.upload-hide-tip >>> .el-upload__tip {
  display: none !important;
}

/* 支付方式错误提示动画 */
@keyframes payment-error-flash {
  0% {
    outline: 3px solid rgba(239, 68, 68, 0.4);
    box-shadow: 0 0 15px rgba(239, 68, 68, 0.2);
  }
  15%, 45%, 75% {
    outline: 3px solid rgba(239, 68, 68, 1);
    box-shadow: 0 0 25px rgba(239, 68, 68, 0.6);
  }
  30%, 60%, 90% {
    outline: 3px solid rgba(239, 68, 68, 0.4);
    box-shadow: 0 0 15px rgba(239, 68, 68, 0.2);
  }
  100% {
    outline: 3px solid rgba(239, 68, 68, 1);
    box-shadow: 0 0 20px rgba(239, 68, 68, 0.4);
  }
}

.payment-section {
  position: relative;
  transition: all 0.3s ease;
}

.payment-error {
  animation: payment-error-flash 1.8s ease-in-out forwards;
  outline: 3px solid rgba(239, 68, 68, 1);
  outline-offset: -3px;
  box-shadow: 0 0 20px rgba(239, 68, 68, 0.4);
  border-radius: 4px;
}
</style>
