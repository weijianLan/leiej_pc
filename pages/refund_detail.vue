<template>
  <div class="min-h-screen bg-[#F9F9F9]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <!-- Breadcrumb -->
      <div class="flex items-center gap-1 text-sm text-[#666] mb-4">
        <nuxt-link class="cursor-pointer hover:text-[#FF6B35] transition-colors" to="/">{{$t('goods.index')}}</nuxt-link>
        <i class="el-icon-arrow-right text-xs mx-1.5 text-gray-400"></i>
        <nuxt-link class="cursor-pointer hover:text-[#FF6B35] transition-colors" :to="{path:'/user',query:{type:0}}">{{$t('order.user_info')}}</nuxt-link>
        <i class="el-icon-arrow-right text-xs mx-1.5 text-gray-400"></i>
        <nuxt-link class="cursor-pointer hover:text-[#FF6B35] transition-colors" :to="{path:'/user/refund_list'}">{{$t('order.post_sale')}}</nuxt-link>
        <i class="el-icon-arrow-right text-xs mx-1.5 text-gray-400"></i>
        <span>{{$t('user.details')}}</span>
      </div>

      <!-- 主要内容区 -->
      <!-- 状态卡片 -->
      <div class="status-card bg-gradient-to-r rounded-lg shadow-md p-6 md:p-8 mb-4 md:mb-6 text-white relative overflow-hidden"
           :class="getStatusCardClass(type)">
        <!-- 背景图标 -->
        <div class="absolute top-0 right-4 md:right-8 opacity-20">
          <i class="text-6xl md:text-8xl" :class="getStatusIcon(type)"></i>
        </div>

        <!-- 状态内容 -->
        <div class="relative z-10">
          <!-- 已拒绝状态 -->
          <template v-if="type == -1">
            <div class="flex items-center gap-3 mb-3">
              <i class="iconfont icon-yijujue1 text-3xl md:text-4xl"></i>
              <h2 class="text-xl md:text-2xl font-bold">{{ $t('refunded.refund7') }}</h2>
            </div>
            <div class="text-sm md:text-base opacity-90">
              {{ $t('other.refund_time') }}：{{ orderData.status_time}}
            </div>
          </template>

          <!-- 审核中状态 -->
          <template v-else-if="type == 0">
            <div class="flex items-center gap-3 mb-3">
              <i class="iconfont icon-shenhezhong1 text-3xl md:text-4xl"></i>
              <h2 class="text-xl md:text-2xl font-bold">{{ $t('refunded.refund2') }}</h2>
            </div>
            <div class="text-sm md:text-base opacity-90">
              {{ $t('other.refund_time') }}：{{ orderData.status_time}}
            </div>
          </template>

          <!-- 待退货状态 -->
          <template v-else-if="type == 1">
            <div class="flex items-center gap-3 mb-3">
              <i class="iconfont icon-daituihuo text-3xl md:text-4xl"></i>
              <h2 class="text-xl md:text-2xl font-bold">{{ $t('refunded.refund3') }}</h2>
            </div>
            <div class="text-sm md:text-base opacity-90">
              {{ $t('other.refund_time') }}：{{ orderData.status_time}}
            </div>
          </template>

          <!-- 退货中状态 -->
          <template v-else-if="type == 2">
            <div class="flex items-center gap-3 mb-3">
              <i class="iconfont icon-tuihuozhong text-3xl md:text-4xl"></i>
              <h2 class="text-xl md:text-2xl font-bold">{{ $t('refunded.refund4') }}</h2>
            </div>
            <div class="flex items-center gap-2 text-sm md:text-base opacity-90">
              <span>{{ $t('refunded.refund5') }}：</span>
              <countDown
                :is-day="false"
                :tip-text="' '"
                :day-text="' '"
                :hour-text="' : '"
                :minute-text="' : '"
                :second-text="' '"
                :datatime="datatime"
              ></countDown>
            </div>
          </template>

          <!-- 已退款状态 -->
          <template v-else-if="type == 3">
            <div class="flex items-center gap-3 mb-3">
              <i class="iconfont icon-yituikuan text-3xl md:text-4xl"></i>
              <h2 class="text-xl md:text-2xl font-bold">{{ $t('refunded.refund6') }} MXN${{orderData.refund_price}}</h2>
            </div>
            <div class="text-sm md:text-base opacity-90">
              {{ $t('other.refund_time') }}：{{ orderData.status_time}}
            </div>
          </template>
        </div>
      </div>

      <!-- 拒绝原因卡片 -->
      <div v-if="type == -1" class="info-card bg-white rounded-lg border border-red-200 p-4 md:p-6 mb-4 md:mb-6">
        <div class="flex items-center gap-2 text-red-600 font-semibold mb-3 text-sm md:text-base">
          <i class="iconfont icon-tuikuantishi text-lg md:text-xl"></i>
          <span>{{ $t('refunded.refund10') }}</span>
        </div>
        <div class="bg-red-50 rounded p-3 md:p-4">
          <div class="flex flex-col md:flex-row md:items-start gap-2">
            <span class="text-gray-700 font-medium text-sm md:text-base whitespace-nowrap">{{ $t('refunded.refund7') }}：</span>
            <span class="text-gray-600 text-sm md:text-base flex-1">{{ orderData.fail_message }}</span>
          </div>
        </div>
      </div>

      <!-- 待退货/退货中 - 退货地址 -->
      <div v-if="type == 1 || type == 2" class="info-card bg-white rounded-lg border border-gray-200 p-4 md:p-6 mb-4 md:mb-6">
        <div v-if="type == 2" class="flex items-center gap-2 text-orange-600 font-semibold mb-4 text-sm md:text-base">
          <i class="iconfont icon-zhuyi-copy text-lg md:text-xl"></i>
          <span>{{ $t('refunded.refund9') }}</span>
        </div>

        <div class="bg-blue-50 rounded-lg p-4 md:p-5 border-l-4 border-primary">
          <div class="flex items-center gap-2 text-primary font-semibold mb-3 text-sm md:text-base">
            <i class="iconfont icon-tuikuantishi text-lg md:text-xl"></i>
            <span v-if="type == 1">{{ $t('refunded.refund9') }}</span>
            <span v-else>{{ $t('refunded.refund11') }}</span>
          </div>
          <div class="space-y-2 text-sm md:text-base">
            <div class="flex flex-col sm:flex-row sm:items-center gap-1">
              <span class="text-gray-700 font-medium min-w-[100px]">{{ $t('order.receiver') }}：</span>
              <span class="text-gray-800">{{ orderData.mer_delivery_user }}</span>
            </div>
            <div class="flex flex-col sm:flex-row sm:items-center gap-1">
              <span class="text-gray-700 font-medium min-w-[100px]">{{ $t('order.receiver_phone') }}：</span>
              <span class="text-gray-800">{{ orderData.phone }}</span>
            </div>
            <div class="flex flex-col sm:flex-row sm:items-start gap-1">
              <span class="text-gray-700 font-medium min-w-[100px] flex-shrink-0">{{ $t('order.address') }}：</span>
              <span class="text-gray-800 flex-1">{{ orderData.mer_delivery_address }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 退款信息卡片 -->
      <div class="info-card bg-white rounded-lg border border-gray-200 p-4 md:p-6 mb-4 md:mb-6">
        <h3 class="text-base md:text-lg font-semibold text-gray-800 mb-4 pb-3 border-b border-gray-200">
          {{ $t('other.refund_info') }}
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 text-sm md:text-base">
          <div class="flex flex-col sm:flex-row sm:items-center gap-1">
            <span class="text-gray-600 font-medium min-w-[100px]">{{ $t('order.order_num') }}：</span>
            <span class="text-gray-800 break-all">{{ orderData.refund_order_sn }}</span>
          </div>
          <div class="flex flex-col sm:flex-row sm:items-center gap-1">
            <span class="text-gray-600 font-medium min-w-[100px]">{{ $t('user.total_money') }}：</span>
            <span class="text-primary font-semibold">MXN${{ orderData.refund_price }}</span>
          </div>
          <div class="flex flex-col sm:flex-row sm:items-center gap-1">
            <span class="text-gray-600 font-medium min-w-[100px]">{{ $t('goods.number') }}：</span>
            <span class="text-gray-800">{{ orderData.refund_num }}</span>
          </div>
          <div class="flex flex-col sm:flex-row sm:items-center gap-1">
            <span class="text-gray-600 font-medium min-w-[100px]">{{ $t('other.refund_time') }}：</span>
            <span class="text-gray-800">{{ orderData.create_time }}</span>
          </div>
          <div v-if="orderData.mark" class="flex flex-col sm:flex-row sm:items-start gap-1 md:col-span-2">
            <span class="text-gray-600 font-medium min-w-[100px] flex-shrink-0">{{ $t('other.remark_information') }}：</span>
            <span class="text-gray-800 flex-1">{{ orderData.mark }}</span>
          </div>
        </div>
      </div>

      <!-- 商品列表卡片 -->
      <div class="info-card bg-white rounded-lg border border-gray-200 overflow-hidden">
        <!-- 商品列表 -->
        <div class="divide-y divide-gray-200">
          <div
            v-for="(item,index) in orderData.refundProduct"
            :key="index"
            class="p-4 md:p-6 hover:bg-gray-50 transition-colors">
            <div class="flex gap-3 md:gap-4">
              <!-- 商品图片 -->
              <div class="flex-shrink-0 w-20 h-20 md:w-28 md:h-28 rounded overflow-hidden bg-gray-100">
                <img
                  v-if="item.product.cart_info.productAttr.image"
                  :src="(item.product.cart_info.productAttr && item.product.cart_info.productAttr.image) || item.product.cart_info.product.image"
                  class="w-full h-full object-cover"
                  alt=""
                />
              </div>

              <!-- 商品信息 -->
              <div class="flex-1 flex flex-col justify-between min-w-0">
                <div>
                  <h4 class="text-sm md:text-base font-medium text-gray-800 line-clamp-2 mb-2">
                    {{ item.product.cart_info.product.store_name }}
                  </h4>
                  <div
                    v-if="item.product.cart_info && item.product.cart_info.productAttr && item.product.cart_info.productAttr.sku"
                    class="text-xs md:text-sm text-gray-500 mb-2"
                  >
                    {{item.product.cart_info.productAttr.sku}}
                  </div>
                </div>
                <div class="flex items-center justify-between mt-2">
                  <span
                    class="text-primary font-semibold text-sm md:text-base"
                    v-if="item.product.cart_info && item.product.cart_info.productAttr"
                  >
                    MXN${{item.product.cart_info.productAttr.price}}
                  </span>
                  <span class="text-gray-500 text-xs md:text-sm">x{{ item.refund_num }}</span>
                </div>
              </div>

              <!-- 退款按钮 -->
              <div v-if="item.is_refund == 0 && orderData.status != 9" class="flex-shrink-0 flex items-center">
                <button
                  @click="refund(item)"
                  class="btn-secondary text-xs md:text-sm px-3 md:px-4 py-2 whitespace-nowrap"
                >
                  {{ $t('order.apply_refunding') }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 底部总计和操作 -->
        <div class="bg-gray-50 border-t border-gray-200 p-4 md:p-6">
          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <!-- 总计信息 -->
            <div class="text-sm md:text-base text-gray-600 order-2 md:order-1">
              {{$t('user.goods_num')}}：<span class="font-medium text-gray-800">{{ getRefundTotal(orderData) }}</span>
              <span class="mx-2 hidden sm:inline">|</span>
              <span class="block sm:inline mt-1 sm:mt-0">{{$t('user.total_money')}}：</span>
              <span class="text-primary font-bold text-lg md:text-xl">MXN${{ orderData.refund_price }}</span>
            </div>

            <!-- 操作按钮 -->
            <div class="flex flex-wrap items-center justify-end gap-2 md:gap-3 order-1 md:order-2">
              <!-- 已拒绝 - 再次申请 -->
              <button
                v-if="type == -1"
                @click="applyAgain"
                class="btn-primary"
              >
                {{ $t('refunded.refund14') }}
              </button>

              <!-- 待退货 - 退回商品 -->
              <button
                v-else-if="type == 1"
                @click="goPage"
                class="btn-primary"
              >
                {{ $t('refunded.refund15') }}
              </button>

              <!-- 退货中 - 查看物流 -->
              <nuxt-link
                v-else-if="type == 2"
                :to="{path: '/refund_logistics',query: { orderId: orderData.refund_order_id }}"
                class="btn-primary inline-flex items-center"
              >
                {{ $t('user.logistics') }}
              </nuxt-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
// +----------------------------------------------------------------------
// | CRMEB [ CRMEB赋能开发者，助力企业发展 ]
// +----------------------------------------------------------------------
// | Copyright (c) 2016~2021 https://www.crmeb.com All rights reserved.
// +----------------------------------------------------------------------
// | Licensed CRMEB并不是自由软件，未经许可不能去掉CRMEB相关版权
// +----------------------------------------------------------------------
// | Author: CRMEB Team <admin@crmeb.com>
// +----------------------------------------------------------------------
import countDown from "@/components/countDown";
export default {
  auth: "guest",
  components: {countDown },
  data() {
    return {
      orderData: {},
      goodsNum: 0,
      refundNum: [],
      cartInfo: [],
      type: 0,
      datatime: 0,
      refund_order_id: 0
    };
  },
  async asyncData({ app, query }) {
    let [ orderData ] = await Promise.all([
            app.$axios.get(`/api/refund/detail/${query.id}`)
        ]);
    return {
      type: orderData.data.status,
      datatime: orderData.data.auto_refund_time,
      orderData: orderData.data,
      refund_order_id: query.id
    };
  },
  fetch({ store }) {
    store.commit("isHeader", true);
    store.commit("isFooter", true);
  },
  head() {
    return {
      title: this.$t('order.order_info') + "-"+this.$store.state.titleCon
    }
  },
  beforeMount() {
    this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);
  },
  methods: {
    getRefundTotal(refund){
      return refund.refundProduct.reduce((i,pro)=>{
        return i + pro.refund_num;
      }, 0)
    },
    getOrderInfo() {
      this.$axios.get(`/api/refund/detail/${this.orderData.order_id}`).then(res => {
        this.orderData = res.data;
      });
    },
    // 再次申请
    applyAgain(){
      this.$router.push({
        path: `/order_detail`,
        query:{
          orderId:this.orderData.refundProduct[0].product.order_id
        }
      })
    },
    // 退回商品
    goPage(){
      this.$router.push({
        path: `/refund_goods`,
        query:{
          id:this.orderData.refund_order_id
        }
      })
    },
    // 获取状态卡片样式类
    getStatusCardClass(type) {
      const classMap = {
        '-1': 'from-red-500 to-red-600',      // 已拒绝
        '0': 'from-orange-500 to-orange-600', // 审核中
        '1': 'from-blue-500 to-blue-600',     // 待退货
        '2': 'from-purple-500 to-purple-600', // 退货中
        '3': 'from-green-500 to-green-600'    // 已退款
      }
      return classMap[type] || 'from-gray-500 to-gray-600'
    },
    // 获取状态图标
    getStatusIcon(type) {
      const iconMap = {
        '-1': 'icon-yijujue1',
        '0': 'icon-shenhezhong1',
        '1': 'icon-daituihuo',
        '2': 'icon-tuihuozhong',
        '3': 'icon-yituikuan'
      }
      return iconMap[type] || ''
    }
  }
};
</script>

<style lang="scss" scoped>
/* ========== 卡片基础样式 ========== */
.info-card {
  transition: box-shadow 0.3s ease;

  &:hover {
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  }
}

.status-card {
  transition: transform 0.3s ease, box-shadow 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  }
}

/* ========== 工具类样式 ========== */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* ========== 按钮样式 ========== */
.btn-primary {
  @apply px-4 py-2 text-sm md:text-base text-white border-none rounded transition-all cursor-pointer whitespace-nowrap;
  background-color: #fc780e;
  min-width: 80px;
  height: 36px;
  line-height: 20px;

  &:hover {
    background-color: #e36700;
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(252, 120, 14, 0.3);
  }

  &:active {
    transform: translateY(0);
  }
}

.btn-secondary {
  @apply px-4 py-2 text-sm md:text-base bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded transition-all cursor-pointer whitespace-nowrap;
  min-width: 80px;
  height: 36px;
  line-height: 20px;

  &:hover {
    border-color: #fc780e;
    color: #fc780e;
    box-shadow: 0 2px 8px rgba(252, 120, 14, 0.2);
  }
}

/* ========== 响应式优化 ========== */
@media (max-width: 640px) {
  .status-card {
    padding: 1.25rem;
  }

  .info-card {
    border-radius: 0.5rem;
  }
}

/* ========== 渐变背景动画 ========== */
@keyframes gradient-shift {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

.status-card {
  background-size: 200% 200%;
  animation: gradient-shift 8s ease infinite;
}
</style>
