<template>
  <div class="min-h-screen bg-[#f5f5f5]">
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
          <div v-if="orderData.status >= 0" class="bg-orange-50 border border-gray-200 rounded-lg p-4">
            <div class="flex items-center gap-3">
              <svg class="w-6 h-6 text-orange-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"/>
              </svg>
              <div>
                <div class="text-sm font-semibold text-orange-800">
                  {{$t('order.order_status')}}：
                  <span class="text-orange-600" v-if="orderData.step === 1">{{$t('other.Deposit_paid')}}</span>
                  <span class="text-orange-600" v-if="orderData.status === 6">{{$t('other.In_production')}}</span>
                  <span class="text-orange-600" v-if="orderData.status === 7">{{$t('other.In_quality_inspection')}}</span>
                  <span class="text-orange-600" v-if="orderData.status === 8">{{$t('other.Logistics_confirmation')}}</span>
                  <span class="text-orange-600" v-if="orderData.step === 3 && orderData.status != 8">{{$t('other.Balance_paid')}}</span>
                  <span class="text-orange-600" v-if="orderData.status === 0 && orderData.step != 1">{{$t('user.wait_deliver')}}</span>
                  <span class="text-orange-600" v-if="orderData.status === 12">{{$t('other.Customs_clearance_paid')}}</span>
                  <span class="text-orange-600" v-if="orderData.status === 1">{{$t('user.wait_received')}}</span>
                  <span class="text-orange-600" v-if="orderData.status === 2">{{$t('user.wait_assess')}}</span>
                  <span class="text-orange-600" v-if="orderData.status === 3">{{$t('user.done')}}</span>
                </div>
              </div>
            </div>
          </div>
          <!-- 退款原因 -->
          <div v-if="orderData.refund_reason" class="bg-red-50 border border-red-200 rounded-lg p-4">
            <div class="flex items-center gap-2 mb-2">
              <span class="iconfont icon-tuikuantishi text-red-600"></span>
              <span class="text-sm font-semibold text-red-800">{{$t('order.refuse_refund')}}</span>
            </div>
            <div class="text-sm text-red-700">
              <span class="font-medium">{{$t('order.refuse_reason')}}：</span>
              <span>{{ orderData.refund_reason }}</span>
            </div>
          </div>

          <!-- 商品清单 -->
          <div class="bg-white border border-gray-200 rounded-lg shadow-sm">
            <div class="px-5 py-3 bg-gray-50 border-b border-gray-200 rounded-t-lg">
              <h2 v-if="orderData.merchant" class="text-sm font-medium text-gray-900">{{orderData.merchant.mer_name}}</h2>
              <h2 v-else class="text-sm font-medium text-gray-900">{{$t('order.order_detail')}}</h2>
            </div>

            <!-- 商品列表 -->
            <div class="divide-y divide-gray-200">
              <div v-for="(item,index) in orderData.orderProduct" :key="index" class="p-4 flex gap-4">
                <img :src="(item.cart_info.productAttr && item.cart_info.productAttr.image) || item.cart_info.product.image"
                     class="w-20 h-20 object-cover rounded border border-gray-200 flex-shrink-0">
                <div class="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <h4 class="text-sm font-medium text-gray-900 mb-1.5 line-clamp-2 leading-snug">
                      {{ item.cart_info.product.store_name }}
                    </h4>
                    <p v-if="getDisplaySku(item)" class="text-xs text-gray-500 bg-gray-100 inline-block px-2 py-0.5 rounded">
                      {{ getDisplaySku(item) }}
                    </p>
                  </div>
                </div>
                <div class="text-right flex-shrink-0 flex flex-col justify-between items-end">
                  <div class="text-base font-semibold text-gray-900">
                    MXN${{item.cart_info.productAttr.price}}
                  </div>
                  <div class="text-sm text-gray-600">
                    x{{ item.product_num }}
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

          <!-- 物流信息 -->
          <div v-if="hasLogisticsInfo" class="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
            <div class="px-5 py-4 bg-gradient-to-r from-orange-50 to-white border-b border-orange-100">
              <div class="flex items-center justify-between gap-3">
                <h3 class="min-w-0 flex items-center gap-2 text-sm font-semibold text-gray-900">
                  <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FF6B35] text-white shadow-sm">
                    <i class="el-icon-truck text-base"></i>
                  </span>
                  <span class="min-w-0 break-words">
                    {{$t('other.Logistics_query')}}
                  </span>
                </h3>
                <span
                  v-if="hasLogisticsTimeline"
                  class="hidden sm:inline-flex shrink-0 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#FF6B35] border border-orange-100">
                  {{ logisticsNodes.length }} {{$t('other.Logistics_updates')}}
                </span>
              </div>
            </div>
            <div class="p-5 space-y-5 text-sm">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="rounded-md border border-gray-100 bg-gray-50 px-4 py-3">
                  <div class="mb-1 text-xs text-gray-500">{{$t('refunded.company')}}</div>
                  <div class="text-gray-900 font-medium">{{ displayExpressInfo.delivery_name || 'iMile' }}</div>
                </div>
                <div v-if="displayExpressInfo.delivery_id" class="rounded-md border border-gray-100 bg-gray-50 px-4 py-3">
                  <div class="mb-1 text-xs text-gray-500">{{$t('refunded.track')}}</div>
                  <div class="flex items-center gap-2">
                    <span class="min-w-0 flex-1 break-all font-mono text-gray-900">{{ displayExpressInfo.delivery_id }}</span>
                    <button
                      v-clipboard:copy="displayExpressInfo.delivery_id"
                      v-clipboard:success="onCopySuccess"
                      v-clipboard:error="onCopyError"
                      class="shrink-0 px-2.5 py-1 text-xs font-medium text-gray-700 border border-gray-300 rounded hover:border-[#FF6B35] hover:text-[#FF6B35] hover:bg-white transition">
                      {{$t('chat.copy')}}
                    </button>
                  </div>
                </div>
              </div>
              <div
                v-if="displayExpressInfo.latest_status || displayExpressInfo.latest_locus || displayExpressInfo.latest_site || displayExpressInfo.latest_time"
                class="rounded-lg border border-orange-100 bg-orange-50/80 p-4">
                <div class="flex gap-3">
                  <span class="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FF6B35] text-white">
                    <i class="el-icon-check text-sm"></i>
                  </span>
                  <div class="min-w-0 flex-1">
                    <div class="text-xs font-semibold text-[#FF6B35]">{{$t('other.Logistics_latest')}}</div>
                    <div class="mt-1 break-words text-sm font-medium leading-6 text-gray-900">{{ displayExpressInfo.latest_locus || displayExpressInfo.latest_status }}</div>
                    <div v-if="formatLatestLogisticsMeta()" class="mt-1 text-xs text-gray-600">{{ formatLatestLogisticsMeta() }}</div>
                  </div>
                </div>
              </div>
              <div v-if="hasLogisticsTimeline" class="pt-1">
                <div class="mb-4 flex items-center justify-between border-b border-gray-100 pb-2">
                  <div class="text-xs font-semibold text-gray-500 uppercase">{{$t('other.Logistics_updates')}}</div>
                  <div v-if="formatLogisticsNodeTime(logisticsNodes[0])" class="text-xs text-gray-400">{{ formatLogisticsNodeTime(logisticsNodes[0]) }}</div>
                </div>
                <div class="space-y-0">
                  <div
                    v-for="(node, index) in logisticsNodes"
                    :key="getLogisticsNodeKey(node, index)"
                    class="relative pb-5 pl-8 last:pb-0">
                    <span
                      v-if="index < logisticsNodes.length - 1"
                      class="absolute left-1.5 top-5 bottom-0 w-px bg-gray-200"></span>
                    <span
                      class="absolute left-0 top-1 h-3 w-3 rounded-full border-2"
                      :class="index === 0 ? 'border-[#FF6B35] bg-[#FF6B35] ring-4 ring-orange-100' : 'border-gray-300 bg-white'"></span>
                    <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                      <p :class="index === 0 ? 'text-gray-900 font-semibold' : 'text-gray-800 font-medium'" class="break-words leading-6">
                        {{ formatLogisticsNodeTitle(node) }}
                      </p>
                      <p v-if="formatLogisticsNodeTime(node)" class="text-xs text-gray-500 whitespace-nowrap">{{ formatLogisticsNodeTime(node) }}</p>
                    </div>
                    <p v-if="formatLogisticsNodeDetail(node)" class="mt-1 text-xs leading-5 text-gray-500">{{ formatLogisticsNodeDetail(node) }}</p>
                  </div>
                </div>
              </div>
              <div
                v-else
                class="rounded-md border border-dashed border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-500">
                {{$t('other.Logistics_no_updates')}}
              </div>
              <div v-if="!hasLogisticsTimeline && displayExpressInfo.delivery_id" class="pt-2">
                <a
                  :href="getTrackingUrl(displayExpressInfo)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-2 px-4 py-2 bg-[#FF6B35] text-white rounded-md hover:bg-[#E85A2B] transition text-sm font-medium">
                  <i class="el-icon-position"></i>
                  {{$t('other.Logistics_query')}}
                </a>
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

              <div class="px-5 py-3 bg-gray-50 border-b border-gray-200">
                <h3 class="text-sm font-medium text-gray-900">{{$t('order.order_info')}}</h3>
              </div>

              <div class="p-5 space-y-3 text-sm pb-4 border-b border-gray-200">
                <div class="flex justify-between">
                  <span class="text-gray-600">{{$t('order.order_num')}}：</span>
                  <span class="text-gray-900 text-xs font-mono break-all">{{ orderData.order_sn }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">{{$t('user.order_time')}}：</span>
                  <span class="text-gray-900">{{ orderData.create_time }}</span>
                </div>
                <div v-if="orderData.mark" class="flex justify-between">
                  <span class="text-gray-600">{{$t('order.buyer_message')}}：</span>
                  <span class="text-gray-900">{{ orderData.mark }}</span>
                </div>
              </div>

              <!-- 费用明细 -->
              <div class="px-5 py-4 space-y-2 text-sm border-b border-gray-200">
                <div v-if="orderData.pay_postage" class="flex justify-between">
                  <span class="text-gray-600">{{$t('goods.freight')}}：</span>
                  <span class="text-gray-900">MXN${{ orderData.pay_postage }}</span>
                </div>
                <div v-if="orderData.coupon_price > 0" class="flex justify-between">
                  <span class="text-gray-600">{{$t('checkout.coupon_discount')}}：</span>
                  <span class="text-green-600 font-medium">-MXN${{ orderData.coupon_price }}</span>
                </div>
                <div v-if="parseFloat(orderData.integral_price) > 0" class="flex justify-between">
                  <span class="text-gray-600">{{$t('order.deduction_integral')}}：</span>
                  <span class="text-green-600">-MXN${{ orderData.integral_price }}</span>
                </div>
              </div>

              <!-- 商品数量 -->
              <div class="px-5 py-4 border-b border-gray-200">
                <div class="flex justify-between items-baseline">
                  <span class="text-sm text-gray-600">{{$t('user.goods_num')}}：</span>
                  <span class="text-sm font-medium text-gray-900">{{ orderData.total_num }}</span>
                </div>
              </div>

              <!-- 总计和操作按钮 -->
              <div class="px-5 py-4 bg-gray-50 border-t border-gray-200">
                <div class="flex items-baseline justify-between mb-4">
                  <span class="text-base font-semibold text-gray-900">{{$t('user.total_money')}}</span>
                  <span class="text-2xl font-bold text-[#FF6B35]">MXN${{ orderData.pay_price }}</span>
                </div>
                <div class="space-y-3">
                  <nuxt-link
                    v-if="(orderData.status == 1 || orderData.status == 2) && orderData.delivery_type == 1"
                    :to="{path: '/logistics',query: { orderId: orderData.order_id }}"
                    class="block w-full py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition font-medium text-center">
                    {{$t('user.logistics')}}
                  </nuxt-link>
                  <button
                    v-if="orderData.status === 1"
                    @click="confirmOrder"
                    class="w-full py-3 bg-[#FF6B35] text-white rounded-md hover:bg-[#E85A2B] transition font-medium">
                    {{$t('user.confirm_receipt')}}
                  </button>
                  <button
                    v-if="orderData.status === 4"
                    @click="delOrder"
                    class="w-full py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition font-medium">
                    {{$t('user.delete_order')}}
                  </button>
                  <button
                    v-if="(orderData.activity_type!=2 && orderData.activity_type!=3) && (orderData.status === 3 || orderData.status === 2)"
                    @click="goOrderConfirm"
                    class="w-full py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition font-medium">
                    {{$t('user.buy_again')}}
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

const DEFAULT_TRACKING_URL = 'https://mweb.imile.com/#/trackOrder?orderNumber=';

function normalizePostageUrl(url) {
  if (!url) return DEFAULT_TRACKING_URL;
  return 'https://' + String(url).replace(/^https?:\/\//, '');
}

function getLogisticsText(value) {
  if (value === undefined || value === null) return '';
  const text = String(value).trim();
  if (!text || /^\d+$/.test(text)) return '';
  return text;
}

function getLogisticsRawText(value) {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

function parseLogisticsObject(value) {
  if (!value || typeof value !== 'string') return value;
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === 'object' ? parsed : value;
  } catch (e) {
    return value;
  }
}

function normalizeExpressNodes(list) {
  const source = parseLogisticsObject(list);
  if (!Array.isArray(source)) return [];

  return source.map(item => {
    if (!item || typeof item !== 'object') {
      return {
        time: '',
        status: getLogisticsText(item),
        site: '',
        detail: ''
      };
    }

    return {
      time: getLogisticsRawText(item.time || item.latestStatusTime || item.statusTime || item.createTime || item.scanTime || item.created_at),
      status: getLogisticsText(item.status || item.latestStatus || item.latestLocus || item.locus || item.message || item.desc || item.description),
      site: getLogisticsText(item.site || item.latestSite),
      detail: getLogisticsText(item.detail || item.locusDetailed || item.locus_detailed)
    };
  }).filter(node => node.time || node.status || node.site || node.detail);
}

function hasLogisticsTimelinePayload(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const locus = parseLogisticsObject(value.locus);
  return Boolean(
    (Array.isArray(locus) && locus.length) ||
    value.latestLocus ||
    value.latestStatus ||
    value.latestStatusTime ||
    (value.billNo && (value.latestSite || value.latestStatusTime))
  );
}

function hasTrackingPayload(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  return Boolean(value.billNo || value.postage_code || value.delivery_id);
}

function findLogisticsPayloadDeep(source, visited = new Set(), depth = 0) {
  const value = parseLogisticsObject(source);
  if (!value || typeof value !== 'object' || depth > 6) return null;
  if (Array.isArray(value)) {
    for (const item of value) {
      const result = findLogisticsPayloadDeep(item, visited, depth + 1);
      if (result) return result;
    }
    return null;
  }
  if (visited.has(value)) return null;
  visited.add(value);

  if (hasLogisticsTimelinePayload(value)) return value;

  for (const key of Object.keys(value)) {
    const result = findLogisticsPayloadDeep(value[key], visited, depth + 1);
    if (result) return result;
  }

  return null;
}

function getLogisticsPayload(candidates = []) {
  for (const candidate of candidates) {
    const value = findLogisticsPayloadDeep(candidate);
    if (value) return value;
  }

  for (const candidate of candidates) {
    const value = parseLogisticsObject(candidate);
    if (!value || typeof value !== 'object' || Array.isArray(value)) continue;
    if (hasTrackingPayload(value)) return value;
  }

  return null;
}

function getDeliveryName(postage, orderPostage = {}) {
  const fromPostage = postage
    ? getLogisticsText(
      postage.postage_name ||
      postage.company ||
      postage.delivery_name ||
      postage.deliveryName ||
      postage.carrier ||
      postage.carrierName
    )
    : '';
  const fromOrderPostage = getLogisticsText(
    orderPostage.postage_name ||
    orderPostage.company ||
    orderPostage.delivery_name ||
    orderPostage.deliveryName
  );

  return fromPostage || fromOrderPostage || 'iMile';
}

function normalizeExpressInfo(order = {}) {
  const orderPostage = order.OrderPostage || {};
  const postage = getLogisticsPayload([orderPostage, order]);

  if (!postage && !orderPostage.postage_code) return null;

  const locus = postage ? normalizeExpressNodes(postage.locus) : [];

  return {
    delivery_name: getDeliveryName(postage, orderPostage),
    delivery_id: (postage && (postage.billNo || postage.postage_code || postage.delivery_id)) || orderPostage.postage_code || '',
    postage_url: normalizePostageUrl((postage && (postage.postage_url || postage.postageUrl)) || orderPostage.postage_url),
    latest_locus: postage ? getLogisticsText(postage.latestLocus) || (locus.length ? locus[0].status : '') : '',
    latest_site: postage ? getLogisticsText(postage.latestSite) : '',
    latest_status: postage ? getLogisticsText(postage.latestStatus) : '',
    latest_time: postage ? getLogisticsRawText(postage.latestStatusTime) : '',
    locus
  };
}

function buildOrderDetailState(orderData = {}) {
  const detailData = orderData.data || {};
  const orderProduct = Array.isArray(detailData.orderProduct) ? detailData.orderProduct : [];
  return {
    orderData: detailData,
    cartInfo: orderProduct,
    expressInfo: normalizeExpressInfo(detailData) || normalizeExpressInfo(orderData)
  };
}
export default {
  auth: "guest",
  components: {},
  data() {
    return {
      orderData: {},
      goodsNum: 0,
      refundNum: [],
      cartInfo: [],
      expressInfo: null,  // 物流信息
    };
  },
  async asyncData({ app, query }) {
    const orderData = await app.$axios.get('/api/order/detail/' + query.orderId);
    return buildOrderDetailState(orderData);
  },
  fetch({ store }) {
    store.commit("isHeader", true);
    store.commit("isFooter", true);
  },
  head() {
    return {
      title: this.$t('order.order_detail')+"-"+this.$store.state.titleCon
    }
  },
  beforeMount() {
    let that = this,
    num = 0;
    const cartInfo = Array.isArray(that.cartInfo) ? that.cartInfo : [];
    cartInfo.map(el => {
		if (el.refund_num == 0) {
			that.refundNum.push(el)
		}
	})
    that.goodsNum = num;
    this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);
  },
  mounted() {
    this.trackPurchase();
  },
  computed: {
    displayExpressInfo() {
      return this.expressInfo || normalizeExpressInfo(this.orderData);
    },
    logisticsNodes() {
      const info = this.displayExpressInfo;
      const nodes = info && Array.isArray(info.locus)
        ? info.locus
        : [];
      return nodes.filter(Boolean);
    },
    hasLogisticsTimeline() {
      return this.logisticsNodes.length > 0;
    },
    hasLogisticsInfo() {
      const info = this.displayExpressInfo;
      if (!info) return false;
      return Boolean(
        info.delivery_id ||
        info.latest_status ||
        info.latest_time ||
        info.latest_site ||
        info.latest_locus ||
        this.hasLogisticsTimeline
      );
    }
  },
  methods: {
    isInternalSkuValue(value) {
      const normalized = typeof value === 'string' ? value.trim() : '';
      if (!normalized) return true;
      return /^[a-f0-9]{10,32}$/i.test(normalized);
    },
    getDisplaySku(item) {
      const productAttrSku = item && item.cart_info && item.cart_info.productAttr
        ? item.cart_info.productAttr.sku
        : '';
      if (productAttrSku) {
        return productAttrSku;
      }

      const fallbackSku = item && item.product_sku ? String(item.product_sku).trim() : '';
      return this.isInternalSkuValue(fallbackSku) ? '' : fallbackSku;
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
    trackPurchase() {
      if (!this.orderData || !this.orderData.order_id) return;
      const orderId = this.orderData.order_id;
      const key = `purchase_event_${orderId}`;
      const legacyKey = `tt_purchase_${orderId}`;
      const groupOrderId = this.orderData.group_order_id || '';
      const groupKey = groupOrderId ? `purchase_event_group_${groupOrderId}` : '';
      const groupLegacyKey = groupOrderId ? `tt_purchase_group_${groupOrderId}` : '';
      try {
        if (
          localStorage.getItem(key) ||
          localStorage.getItem(legacyKey) ||
          (groupKey && localStorage.getItem(groupKey)) ||
          (groupLegacyKey && localStorage.getItem(groupLegacyKey))
        ) return;
      } catch (e) {
        // ignore
      }

      const paid =
        (this.orderData.paid && Number(this.orderData.paid) !== 0) ||
        this.orderData.step === 3 ||
        this.orderData.status === 1 ||
        this.orderData.status === 2 ||
        this.orderData.status === 3 ||
        this.orderData.status === 12;

      if (!paid) return;

      const items = Array.isArray(this.orderData.orderProduct) ? this.orderData.orderProduct : [];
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
        event_id: `purchase_${orderId}`
      });

      this.$fbEvent('Purchase', purchaseEvent, {
        event_id: `purchase_${orderId}`,
        user_data: this.buildFacebookPurchaseUserData()
      });

      try {
        localStorage.setItem(key, '1');
        localStorage.setItem(legacyKey, '1');
        if (groupKey) localStorage.setItem(groupKey, '1');
        if (groupLegacyKey) localStorage.setItem(groupLegacyKey, '1');
      } catch (e) {
        // ignore
      }
    },
    getTrackingUrl(info) {
      if (!info) return '#';
      const baseUrl = info.postage_url || DEFAULT_TRACKING_URL;
      return baseUrl.includes('?') ? `${baseUrl}${info.delivery_id}` : `${baseUrl}?orderNumber=${info.delivery_id}`;
    },
    formatLatestLogisticsMeta() {
      const info = this.displayExpressInfo;
      if (!info) return '';
      return [info.latest_site, info.latest_time].filter(Boolean).join(' / ');
    },
    getLogisticsNodeKey(node, index) {
      return [
        this.formatLogisticsNodeTime(node),
        this.formatLogisticsNodeTitle(node),
        node && typeof node === 'object' ? (node.latestSite || node.site) : '',
        index
      ].filter(Boolean).join('_');
    },
    formatLogisticsNodeTitle(node) {
      if (!node || typeof node !== 'object') {
        return getLogisticsText(node) || this.$t('other.Logistics_updated');
      }
      return (
        getLogisticsText(node.latestLocus) ||
        getLogisticsText(node.locus) ||
        getLogisticsText(node.message) ||
        getLogisticsText(node.desc) ||
        getLogisticsText(node.description) ||
        getLogisticsText(node.locusDetailed) ||
        getLogisticsText(node.locus_detailed) ||
        getLogisticsText(node.latestStatus) ||
        getLogisticsText(node.statusText) ||
        getLogisticsText(node.statusName) ||
        getLogisticsText(node.status) ||
        getLogisticsText(node.detail) ||
        this.$t('other.Logistics_updated')
      );
    },
    formatLogisticsNodeTime(node) {
      if (!node || typeof node !== 'object') return '';
      return getLogisticsRawText(node.latestStatusTime || node.statusTime || node.time || node.createTime || node.scanTime || node.created_at);
    },
    formatLogisticsNodeDetail(node) {
      if (!node || typeof node !== 'object') return '';
      const parts = [];
      const title = this.formatLogisticsNodeTitle(node);
      const status = getLogisticsText(node.latestStatus || node.statusText || node.statusName || node.status);
      const site = getLogisticsText(node.latestSite || node.site);
      const detail = getLogisticsText(node.detail || node.locusDetailed || node.locus_detailed);
      if (status && status !== title) {
        parts.push(status);
      }
      if (site) {
        parts.push(site);
      }
      if (detail && detail !== title && detail !== status) {
        parts.push(detail);
      }
      return parts.join(' / ');
    },
    onCopySuccess(e) {
      this.$message.success(this.$t('chat.copy') + ' ✓');
    },
    onCopyError(e) {
      this.$message.error('Copy failed');
    },
    getOrderInfo() {
      const orderId = this.orderData.order_id;
      this.$axios.get('/api/order/detail/' + orderId).then(res => {
        const state = buildOrderDetailState(res);
        this.orderData = state.orderData;
        this.cartInfo = state.cartInfo;
        this.expressInfo = state.expressInfo;
      });
    },
    // 取消订单
    cancelOrder() {
      let that = this;
      this.$confirm(that.$t('user.cancel_msg'),that.$t('user.tips')).then(res => {
        that.$axios
          .post("/api/order/cancel", {
            id: that.orderData.order_id
          })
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
          result: this.orderData.group_order_id || this.orderData.order_id,
          paid: this.$route.query.paid || this.orderData.paid || 2
        }
      });
    },
    //确认收货
    confirmOrder() {
      let that = this;
      this.$confirm(that.$t('user.receiving_msg'),that.$t('user.tips')).then(res => {
        that.$axios
          .post("/api/order/take/"+ that.orderData.order_id
          )
          .then(data => {
            Message.success("Success");
            that.getOrderInfo();
          });
      });
    },
    //删除订单
    delOrder() {
      let that = this;
      this.$confirm(that.$t('user.delete_msg'), that.$t('user.tips')).then(res => {
        that.$axios
          .post("/order/del", {
            uni: that.orderData.order_id
          })
          .then(data => {
            Message.success("Success");
            that.$router.replace({path:'/user/order_list',query:{type:1}});
          });
      });
    },
    //  再次购买
    goOrderConfirm() {
      let that = this;
      let data = []
      this.cartInfo.map((item, index) => {
        let obj = {}
        obj.product_id = item.product_id
        obj.product_attr_unique = item.product_sku
        obj.cart_num = item.product_num
        obj.store_name = item.cart_info.product.store_name
        data.push(obj)
      })

      this.$router.replace({
              path: `/goods_detail/${data[0].product_id}/${data[0].store_name.replace(/\s+/g, '-')}`
            });
    },
    //  去评价
    goEvaluate(item) {
      this.$router.push({
        path: "/evaluation",
        query: {
          unique: item.order_product_id,
          order_id: this.orderData.order_id
        }
      });
    },
     //批量退款
    allRefund() {
        if (this.orderData.status == 0) {
          this.$router.push({
            path: "/refund",
            query: {
              orderId: this.orderData.order_id,
              refund_type: 1,
              type: 2
            }
          });
        } else {
          this.$router.push({
            path: "/user/refund_select",
            query: {
              orderId: this.orderData.order_id,
              type: 2
            }
          });
        }
    },
    //退款
    refund(item){
        if(this.orderData.status == 0 || this.orderData.status == 9){
            this.$router.push({
                path: "/refund_confirm",
                query: {
                    orderId: this.orderData.order_id,
                    type: 1,
                    ids: item.order_product_id,
                    refund_type: 1,
                }
            });
		    }else{
            this.$router.push({
                path: "/user/refund_select",
                query: {
                    orderId: this.orderData.order_id,
                    type: 1,
                    ids: item.order_product_id
                }
            });
		    }
    }
  }
};
</script>
<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
