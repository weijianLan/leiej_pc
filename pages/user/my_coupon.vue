<template>
    <div class="my-coupon">
      <!-- Tab导航区 - 极简设计 -->
      <div class="order-tabs mb-8">
        <div class="flex items-center gap-6 md:gap-8 border-b border-gray-200 overflow-x-auto">
          <div
            class="tab-item flex items-center gap-2 pb-4 cursor-pointer transition-all whitespace-nowrap"
            :class="tabCur === 1 ? 'tab-active' : 'tab-inactive'"
            @click="bindTab(1)"
          >
            <span class="tab-text">{{$t('user.not_used')}}</span>
          </div>
          <div
            class="tab-item flex items-center gap-2 pb-4 cursor-pointer transition-all whitespace-nowrap"
            :class="tabCur === 2 ? 'tab-active' : 'tab-inactive'"
            @click="bindTab(2)"
          >
            <span class="tab-text">{{$t('user.used')}}/{{$t('user.expired')}}</span>
          </div>
        </div>
      </div>

      <!-- 优惠券列表 -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-4">
        <div
          v-for="item in list"
          :key="item.id"
          class="coupon-card flex flex-col md:flex-row bg-white rounded-xl border border-gray-200 overflow-hidden transition-all cursor-pointer"
          :class="tabCur === 2 ? 'opacity-50' : ''"
          @click="goStore(item)"
        >
          <!-- 金额区域 -->
          <div
            class="flex md:w-36 items-center md:flex-col md:justify-center text-white relative p-4 md:p-0"
            :class="{
              'bg-gradient-to-br from-gray-400 to-gray-500': tabCur === 2,
              'bg-gradient-to-br from-amber-600 to-amber-700': tabCur === 1 && item.receive_type === 4,
              'bg-gradient-to-br from-red-500 to-red-600': tabCur === 1 && item.receive_type !== 4
            }"
          >
            <div class="flex-1 md:flex-none md:text-center">
              <!-- 优惠券类型标签 -->
              <div class="text-xs opacity-90 mb-1">
                <span v-if="item.coupon && item.coupon.type === 0">{{$t('goods.store_coupon')}}</span>
                <span v-else-if="item.applicable_type === 1">{{$t('goods.class_coupon')}}</span>
                <span v-else>{{$t('goods.goods_coupon')}}</span>
              </div>
              <!-- 金额显示 -->
              <div class="flex items-start leading-none justify-center md:justify-start">
                <span class="text-lg md:text-xl font-bold mr-0.5">$</span>
                <span class="text-3xl md:text-5xl font-bold">{{ parseFloat(item.coupon_price) }}</span>
              </div>
            </div>
            <!-- 锯齿边装饰 (仅桌面端) -->
            <div class="hidden md:block absolute right-0 top-0 bottom-0 w-4 overflow-hidden">
              <div class="absolute -right-1.5 top-0 bottom-0 w-4 bg-white" style="background: radial-gradient(circle at left, transparent 8px, white 8px); background-size: 100% 16px;"></div>
            </div>
          </div>

          <!-- 信息区域 -->
          <div class="flex-1 p-3 md:p-5 flex flex-col">
            <!-- 优惠券标题 -->
            <div
              class="text-sm md:text-lg font-semibold mb-2 line-clamp-2"
              :class="tabCur === 2 ? 'text-gray-400' : 'text-gray-900'"
            >
              {{ item.coupon_title }}
            </div>

            <!-- 使用条件 -->
            <div
              class="text-xs md:text-sm mb-1.5"
              :class="tabCur === 2 ? 'text-gray-400' : 'text-gray-600'"
            >
              {{$t('goods.full')}} ${{ parseFloat(item.use_min_price) }} {{$t('goods.usable')}}
            </div>

            <!-- 有效期 -->
            <div
              class="text-xs mb-3"
              :class="tabCur === 2 ? 'text-gray-400' : 'text-gray-500'"
            >
              {{$t('goods.effective_time')}}：{{ item.start_time | timeYMD }} ~ {{ item.end_time | timeYMD }}
            </div>

            <!-- 状态按钮 -->
            <div class="mt-auto">
              <button
                v-if="item.status === 0"
                class="w-full md:w-auto px-6 py-2 text-sm rounded-lg transition-colors"
                :class="item.receive_type === 4 ? 'bg-amber-600 text-white hover:bg-amber-700' : 'bg-red-600 text-white hover:bg-red-700'"
              >
                <client-only>
                  <span v-if="isNotStarted(item.start_time)">{{$t('goods.not_started')}}</span>
                  <span v-else>{{$t('goods.usable')}}</span>
                </client-only>
              </button>
              <button
                v-if="item.status === 1"
                disabled
                class="w-full md:w-auto px-6 py-2 text-sm rounded-lg bg-gray-100 text-gray-400 cursor-not-allowed"
              >
                {{$t('user.used')}}
              </button>
              <button
                v-if="item.status === 2"
                disabled
                class="w-full md:w-auto px-6 py-2 text-sm rounded-lg bg-gray-100 text-gray-400 cursor-not-allowed"
              >
                {{$t('user.expired')}}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 分页区域 -->
      <div class="pages-box mt-6 md:mt-8 flex justify-center md:justify-end" v-if="total > limit">
        <el-pagination
          background
          layout="prev, pager, next"
          @current-change="bindPageCur"
          :current-page="page"
          :page-size="limit"
          :total="total">
        </el-pagination>
      </div>

      <!-- 空状态 -->
      <div class="empty-box flex flex-col items-center justify-center py-12 md:py-20" v-if="list.length === 0">
        <img src="~/assets/images/noCoupou.png" class="w-32 h-32 md:w-48 md:h-48 mb-4 opacity-50" alt="">
        <p class="text-gray-400 text-sm md:text-base">{{$t('user.no_coupon')}}~</p>
      </div>
    </div>
</template>

<script>
import { buildStorePath, getStoreNameByLocale } from '~/utils/store-url'

export default {
  name: "myCoupon",
  auth: "guest",
  scrollToTop: true,
  data() {
    return {
      tabCur: 1,
      list: [],
      total: 0,
      page: 1,
      limit: 20
    }
  },
  watch: {
    tabCur(nVal, oVal) {
      this.page = 1
      this.getCouponList()
    }
  },
  fetch({ store }) {
    store.commit("isHeader", true);
    store.commit("isFooter", true);
  },
  head() {
    return {
      title: this.$t('user.my_coupon') + "-" + this.$store.state.titleCon
    }
  },
  filters: {
    timeYMD: function (value) {
      if (value) {
        var newDate = /\d{4}-\d{1,2}-\d{1,2}/g.exec(value)
        return newDate[0]
      }
    }
  },
  beforeMount() {
    this.getCouponList();
    this.$axios.get('/api/common/userVisit' + '?page=' + this.$route.fullPath);
  },
  methods: {
    // 切换 Tab
    bindTab(status) {
      this.tabCur = status;
    },
    // 获取优惠券列表
    getCouponList() {
      this.list = []
      this.$axios
        .get("/api/coupon/list", {
          params: {
            statusTag: this.tabCur,
            page: this.page,
            limit: this.limit
          }
        }).then(res => {
          this.list = res.data.list
          this.total = res.data.count || 0
        }).catch(err => {
          this.$message.error(err);
        });
    },
    // 分页点击
    bindPageCur(data) {
      this.page = data
      this.getCouponList()
    },
    // 跳转到店铺
    goStore(item) {
      if (item.status == 0) {
        this.$router.push({ path: buildStorePath(getStoreNameByLocale(item.merchant || item, this.$i18n.locale), item.mer_id) });
      }
    },
    // 判断是否未开始
    isNotStarted(startTime) {
      if (!startTime) return false
      return new Date(startTime.replace(/-/g, '/')) > new Date()
    }
  }
}
</script>

<style lang="scss" scoped>
/* ========== Tab 导航 - 极简下划线风格 ========== */
.order-tabs {
  /* 隐藏滚动条但保留滚动功能 */
  ::-webkit-scrollbar {
    display: none;
  }
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.tab-item {
  position: relative;
  user-select: none;

  .tab-text {
    @apply text-sm md:text-base font-medium;
    transition: color 0.2s ease;
  }

  /* 下划线指示器 */
  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 2px;
    background-color: #fc780e;
    transform: scaleX(0);
    transition: transform 0.3s ease;
  }
}

/* 激活状态 */
.tab-active {
  .tab-text {
    color: #fc780e;
  }

  &::after {
    transform: scaleX(1);
  }
}

/* 未激活状态 */
.tab-inactive {
  .tab-text {
    @apply text-gray-600;
  }

  &:hover {
    .tab-text {
      color: #fc780e;
    }
  }
}

/* ========== 工具类样式补充 ========== */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* ========== 优惠券卡片悬浮阴影 ========== */
.coupon-card {
  &:hover {
    box-shadow: 0 0 16px rgba(0, 0, 0, 0.1);
  }
}

/* ========== Pagination 样式优化 ========== */
::v-deep .el-pagination.is-background .el-pager li:not(.disabled).active {
  background-color: #fc780e;
}

::v-deep .el-pagination.is-background .el-pager li:hover {
  color: #fc780e;
}
</style>

