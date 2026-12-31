<template>
  <div class="min-h-screen bg-[#F9F9F9]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <!-- 面包屑导航 -->
      <div class="flex items-center gap-1 text-sm text-[#666] mb-4">
        <nuxt-link class="cursor-pointer hover:text-[#FF6B35] transition-colors" to="/">{{$t('goods.index')}}</nuxt-link>
        <i class="el-icon-arrow-right text-xs mx-1.5 text-gray-400"></i>
        <nuxt-link class="cursor-pointer hover:text-[#FF6B35] transition-colors" :to="{path:'/user',query:{type:0}}">{{$t('order.user_info')}}</nuxt-link>
        <i class="el-icon-arrow-right text-xs mx-1.5 text-gray-400"></i>
        <span class="text-gray-900">{{$t('order.order_info')}}</span>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <!-- 左侧：订单详情和商品 -->
        <div class="lg:col-span-2 space-y-4">
          <!-- 订单状态提示 -->
          <div class="bg-orange-50 border border-gray-200 rounded-lg p-4">
            <div class="flex items-center gap-3">
              <svg class="w-6 h-6 text-orange-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"/>
              </svg>
              <div>
                <div class="text-sm font-semibold text-orange-800">{{$t('order.order_status')}}：<span class="text-orange-600">{{$t('other.Deposit_paid')}}</span></div>
              </div>
            </div>
          </div>
          <!-- 商品清单 -->
          <div class="bg-white border border-gray-200 rounded-lg shadow-sm">
            <div class="px-5 py-3 bg-gray-50 border-b border-gray-200 rounded-t-lg">
              <h2 class="text-sm font-medium text-gray-900">{{$t('order.order_detail')}}</h2>
            </div>

            <div class="divide-y divide-gray-200">
              <div v-for="(item,index) in orderData.orderList" :key="index" class="p-4">
                <!-- 店铺名称 -->
                <div v-if="item.merchant" class="flex items-center gap-2 mb-3">
                  <span class="font-medium text-gray-900 text-sm">{{item.merchant.mer_name}}</span>
                </div>

                <!-- 商品列表 -->
                <div class="space-y-3">
                  <div v-for="(goods,j) in item.orderProduct" :key="j" class="flex gap-4 p-3 rounded-lg bg-gray-50">
                    <img v-if="goods.cart_info && goods.cart_info.product"
                         :src="goods.cart_info.productAttr.image || goods.cart_info.product.image"
                         class="w-20 h-20 object-cover rounded border border-gray-200 flex-shrink-0">
                    <div class="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <h4 v-if="goods.cart_info && goods.cart_info.product" class="text-sm font-medium text-gray-900 mb-1.5 line-clamp-2 leading-snug">
                          {{ goods.cart_info.product.store_name }}
                        </h4>
                        <p v-if="getDisplaySku(goods)" class="text-xs text-gray-500 bg-gray-100 inline-block px-2 py-0.5 rounded">
                          {{ getDisplaySku(goods) }}
                        </p>
                      </div>
                    </div>
                    <div class="text-right flex-shrink-0 flex flex-col justify-between items-end">
                      <div v-if="goods.cart_info && goods.cart_info.productAttr" class="text-base font-semibold text-gray-900">
                        MXN${{ goods.cart_info.productAttr.price }}
                      </div>
                      <div class="text-sm text-gray-600">
                        x{{ goods.product_num }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 收货信息 -->
          <div class="bg-white border border-gray-200 rounded-lg shadow-sm">
            <div class="px-5 py-3 bg-gray-50 border-b border-gray-200 rounded-t-lg">
              <h3 class="text-sm font-medium text-gray-900">{{$t('order.receiving_info')}}</h3>
            </div>
            <div class="p-5 space-y-3 text-sm">
              <div class="flex">
                <span class="text-gray-600 w-24">{{$t('order.receiver')}}：</span>
                <span class="text-gray-900">{{ orderData.real_name }}</span>
              </div>
              <div class="flex">
                <span class="text-gray-600 w-24">{{$t('order.receiver_phone')}}：</span>
                <span class="text-gray-900">{{ orderData.user_phone }}</span>
              </div>
              <div class="flex">
                <span class="text-gray-600 w-24">{{$t('order.address')}}：</span>
                <span class="text-gray-900">{{ orderData.user_address }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧：订单信息和操作 -->
        <div class="lg:col-span-1">
          <div class="sticky top-4">
            <div class="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
            <!-- 配送提示 -->
            <div class="px-5 py-3 bg-green-50 border-b border-green-100">
              <div class="flex items-center gap-2 text-sm">
                <i class="el-icon-truck text-[#00A650]"></i>
                <span class="font-medium text-gray-900">{{$t('other.shipping_time')}}</span>
              </div>
              <p class="text-xs text-gray-600 mt-1">{{$t('other.expected_3_12')}}</p>
            </div>

            <div class="px-5 py-3 bg-gray-50 border-b border-gray-200 rounded-t-lg">
              <h3 class="text-sm font-medium text-gray-900">{{$t('order.order_info')}}</h3>
            </div>

            <div class="p-5 space-y-3 text-sm pb-4 border-b border-gray-200">
              <div class="flex justify-between">
                <span class="text-gray-600">{{$t('order.order_num')}}：</span>
                <span class="text-gray-900 text-xs font-mono">{{ orderData.group_order_sn }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-600">{{$t('user.order_time')}}：</span>
                <span class="text-gray-900">{{ orderData.create_time }}</span>
              </div>
              <div v-if="orderData.storeOrderOffline" class="flex justify-between items-start">
                <span class="text-gray-600">{{$t('other.offline_payment')}}：</span>
                <el-image
                  class="w-16 h-16 rounded border border-gray-200"
                  :src="orderData.storeOrderOffline.img"
                  :preview-src-list="[orderData.storeOrderOffline.img]">
                </el-image>
              </div>
              <div v-else class="flex justify-between">
                <span class="text-gray-600">{{$t('order.pay_status')}}：</span>
                <span class="text-orange-600 font-medium">{{$t('other.unpaid')}}</span>
              </div>
              <div v-if="orderData.mark" class="flex justify-between">
                <span class="text-gray-600">{{$t('order.buyer_message')}}：</span>
                <span class="text-gray-900">{{ orderData.mark }}</span>
              </div>
            </div>

            <!-- 价格明细 -->
            <div class="px-5 py-4 space-y-2.5 border-b border-gray-200">
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">{{$t('goods.number')}}</span>
                <span class="text-gray-900">{{ orderData.total_num }} {{$t('chat.goods_num')}}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">{{$t('order.order_money')}}</span>
                <span class="text-gray-900">MXN${{ orderData.total_price || 0 }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">{{$t('goods.freight')}}</span>
                <span class="text-gray-900">MXN${{ orderData.postage_price || 0 }}</span>
              </div>
              <div v-if='orderData.coupon_price>0' class="flex justify-between text-sm">
                <span class="text-gray-600">{{$t('checkout.coupon_discount')}}</span>
                <span class="text-green-600 font-medium">-MXN${{ orderData.coupon_price }}</span>
              </div>
              <div v-if="parseFloat(orderData.deduction_price) > 0" class="flex justify-between text-sm">
                <span class="text-gray-600">{{$t('order.deduction_integral')}}</span>
                <span class="text-green-600">-MXN${{ orderData.deduction_price }}</span>
              </div>
            </div>

            <!-- 总计和操作按钮 -->
            <div class="px-5 py-4 bg-gray-50 border-t border-gray-200">
              <div class="flex items-baseline justify-between mb-4">
                <span class="text-base font-semibold text-gray-900">{{$t('user.total_money')}}</span>
                <span class="text-2xl font-bold text-[#FF6B35]">MXN${{ orderData.pay_price }}</span>
              </div>
              <div class="space-y-3">
                <button @click="goPay"
                        class="w-full py-3 bg-[#FF6B35] text-white rounded-md hover:bg-[#E85A2B] transition font-medium">
                  {{$t('user.payment')}}
                </button>
                <button @click.stop="cancelOrder"
                        class="w-full py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition font-medium">
                  {{$t('user.cancel_order')}}
                </button>
              </div>
            </div>

              <!-- 驳回原因 -->
              <div v-if="orderData.audit_cause" class="mx-5 mb-5 p-3 bg-red-50 rounded-lg">
                <div class="text-xs text-gray-600 mb-1">{{$t('other.reject_reason')}}：</div>
                <div class="text-sm text-red-600">{{ orderData.audit_cause }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import {Message, MessageBox} from "element-ui";
import { getAccountUid as resolveAccountUid } from '@/utils/account-switch'
import { formatPhoneForEvent } from '@/utils/facebook-match'
export default {
  auth: "guest",
  components: {},
  data() {
    return {
      orderData: {},
      userVisitTimer: null,
      paymentStatusTimer: null,
      paymentStatusAttempts: 0,
      maxPaymentStatusChecks: 6,
    };
  },
  async asyncData({ app, query, redirect }) {
    const orderId = query.orderId || query.result || query.id || ''
    const paid = query.paid !== undefined && query.paid !== null && query.paid !== '' ? query.paid : 0
    const fallbackData = {
      id: orderId,
      paid,
      orderData: {}
    }

    if (!orderId) {
      redirect('/user/order_list?type=1')
      return fallbackData
    }

    let orderData
    try {
      orderData = await app.$axios.get('/api/order/group_order_detail/' + encodeURIComponent(orderId) + "?paid=" + encodeURIComponent(paid))
    } catch (error) {
      redirect('/user/order_list?type=1')
      return fallbackData
    }
    return {
      id: orderId,
      paid,
      orderData: orderData.data
    };
  },
  fetch({ store }) {
    store.commit("isHeader", true);
    store.commit("isFooter", true);
  },
  head() {
    return {
      title: this.$t('order.order_info')+"-"+this.$store.state.titleCon
    }
  },
  beforeMount() {
    this.scheduleUserVisitPing();
  },
  mounted() {
    this.trackPurchase();
    this.schedulePaymentStatusSync();
  },
  beforeDestroy() {
    if (this.userVisitTimer) {
      clearTimeout(this.userVisitTimer);
      this.userVisitTimer = null;
    }
    if (this.paymentStatusTimer) {
      clearTimeout(this.paymentStatusTimer);
      this.paymentStatusTimer = null;
    }
  },
  methods: {
    isInternalSkuValue(value) {
      const normalized = typeof value === 'string' ? value.trim() : '';
      if (!normalized) return true;
      return /^[a-f0-9]{10,32}$/i.test(normalized);
    },
    getDisplaySku(goods) {
      const productAttrSku = goods && goods.cart_info && goods.cart_info.productAttr
        ? goods.cart_info.productAttr.sku
        : '';
      if (productAttrSku) {
        return productAttrSku;
      }

      const fallbackSku = goods && goods.product_sku ? String(goods.product_sku).trim() : '';
      return this.isInternalSkuValue(fallbackSku) ? '' : fallbackSku;
    },
    scheduleUserVisitPing() {
      this.userVisitTimer = setTimeout(() => {
        this.userVisitTimer = null;
        this.$axios.get('/api/common/userVisit' + '?page=' + this.$route.fullPath).catch(() => {});
      }, 1800);
    },
    getFacebookLoginId(source = {}) {
      return (
        source.fb_login_id ||
        source.facebookid ||
        source.facebook_id ||
        source.fbLoginId ||
        ''
      );
    },
    buildFacebookPurchaseUserData() {
      const authUser = (this.$auth && this.$auth.user) || {};
      const email =
        this.orderData.user_email ||
        this.orderData.email ||
        authUser.email ||
        authUser.mail ||
        authUser.email_address ||
        '';
      const rawPhone =
        this.orderData.user_phone ||
        this.orderData.phone ||
        authUser.phone ||
        authUser.mobile ||
        authUser.tel ||
        '';
      const phone = formatPhoneForEvent(rawPhone, this.orderData.area_code || '+52');
      const externalId =
        this.orderData.uid ||
        this.orderData.user_id ||
        resolveAccountUid(authUser) ||
        authUser.uid ||
        '';
      const fbLoginId = this.getFacebookLoginId(this.orderData) || this.getFacebookLoginId(authUser);
      const userData = {};

      if (email) userData.email = email;
      if (phone) userData.phone = phone;
      if (externalId) userData.external_id = externalId;
      if (fbLoginId) userData.fb_login_id = fbLoginId;

      return userData;
    },
    isOrderPaid(order = this.orderData) {
      return (
        (order && order.paid && Number(order.paid) !== 0) ||
        order.step === 3 ||
        order.status === 1 ||
        order.status === 2 ||
        order.status === 3 ||
        order.status === 12
      );
    },
    getTrackingItems() {
      const groups = Array.isArray(this.orderData.orderList) ? this.orderData.orderList : [];
      const items = [];

      groups.forEach(order => {
        if (Array.isArray(order.orderProduct)) {
          items.push(...order.orderProduct);
        }
      });

      return items;
    },
    trackPurchase() {
      if (!this.orderData || !this.orderData.group_order_id || !this.isOrderPaid()) return;

      const orderId = this.orderData.group_order_id;
      const key = `purchase_event_group_${orderId}`;
      const legacyKey = `tt_purchase_group_${orderId}`;

      try {
        if (localStorage.getItem(key) || localStorage.getItem(legacyKey)) return;
      } catch (e) {
        // ignore
      }

      const items = this.getTrackingItems();
      const contentIds = Array.from(new Set(items.map(item =>
        (item.cart_info && item.cart_info.product && item.cart_info.product.product_id) || item.product_id
      ).filter(Boolean)));
      const contentNames = Array.from(new Set(items.map(item =>
        (item.cart_info && item.cart_info.product && item.cart_info.product.store_name)
      ).filter(Boolean)));
      const purchaseItems = items.map(item => {
        const product = item.cart_info && item.cart_info.product || {};
        const variant = item.cart_info && item.cart_info.productAttr || {};
        const id = product.product_id || item.product_id;
        if (!id) return null;
        const price = Number(variant.price != null ? variant.price : item.product_price || 0);
        const quantity = Number(item.product_num || 1);
        return {
          id: String(id),
          name: product.store_name || '',
          item_price: Number.isFinite(price) && price >= 0 ? price : 0,
          quantity: Number.isFinite(quantity) && quantity > 0 ? quantity : 1
        };
      }).filter(Boolean);
      const purchaseValue = Number(this.orderData.pay_price || 0);
      const purchaseEvent = {
        content_ids: contentIds,
        contents: purchaseItems,
        content_type: 'product',
        content_name: contentNames.slice(0, 5).join(', '),
        transaction_id: String(orderId),
        value: Number.isFinite(purchaseValue) && purchaseValue >= 0 ? purchaseValue : 0,
        currency: 'MXN'
      };

      this.$ttEvent('Purchase', {
        ...purchaseEvent,
        content_id: contentIds.join(',')
      }, {
        event_id: `purchase_group_${orderId}`
      });

      this.$fbEvent('Purchase', purchaseEvent, {
        event_id: `purchase_group_${orderId}`,
        user_data: this.buildFacebookPurchaseUserData()
      });

      try {
        localStorage.setItem(key, '1');
        localStorage.setItem(legacyKey, '1');
      } catch (e) {
        // ignore
      }
    },
    schedulePaymentStatusSync(delay = 5000) {
      if (this.isOrderPaid() || this.paymentStatusAttempts >= this.maxPaymentStatusChecks) {
        return;
      }

      this.paymentStatusTimer = setTimeout(() => {
        this.paymentStatusTimer = null;
        this.syncPaymentStatus();
      }, delay);
    },
    async syncPaymentStatus() {
      if (this.isOrderPaid() || this.paymentStatusAttempts >= this.maxPaymentStatusChecks) {
        return;
      }

      this.paymentStatusAttempts += 1;

      try {
        const statusRes = await this.$axios.get(`/api/order/status/${this.id}`);
        if (statusRes.data && Number(statusRes.data.paid) !== 0) {
          await this.getOrderInfo();
          this.trackPurchase();
          return;
        }
      } catch (e) {
        // ignore
      }

      this.schedulePaymentStatusSync(5000);
    },
    async getOrderInfo() {
      const res = await this.$axios.get(`/api/order/group_order_detail/` + this.id);
      this.orderData = res.data;
      return this.orderData;
    },
    // 取消订单
    cancelOrder() {
      let that = this;
      this.$confirm(that.$t('user.cancel_msg'),that.$t('user.tips')).then(res => {
        that.$axios
          .post("/api/order/cancel/"+that.orderData.group_order_id)
          .then(data => {
            Message.success(data.message);
            that.$router.replace({path:'/user/order_list',query:{type:1}});
          });
      });
    },
    //去支付
    goPay() {
      this.$router.push({
        path: "/payment",
        query: {
          result: this.orderData.group_order_id || this.id,
          paid: this.paid !== undefined && this.paid !== null && this.paid !== '' ? this.paid : 0
        }
      });
    },
    paysuccess(){
      this.$axios.get(`/api/order/status/`+this.id).then(res => {
          if(res.data.paid !== 0){
            window.clearInterval(this.timer);
          }
      });
    }
  }
};
</script>
