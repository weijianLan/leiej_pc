<template>
  <div class="user-order-list">
    <!-- Tab导航区 - 极简设计 -->
    <div class="order-tabs mb-8">
      <div class="flex items-center gap-6 md:gap-8 border-b border-gray-200 overflow-x-auto">
        <div
          v-for="(item,index) in tabList"
          :key="index"
          class="tab-item flex items-center gap-2 pb-4 cursor-pointer transition-all whitespace-nowrap"
          :class="tabCur === item.key ? 'tab-active' : 'tab-inactive'"
          @click="bindTab(item)"
        >
          <span class="tab-text">{{ item.title }}</span>
        </div>
      </div>
    </div>

    <!-- 退款列表区 - 卡片式设计 -->
    <div v-if="orderList.length > 0" class="order-list space-y-4 md:space-y-5">
      <ul class="space-y-4 md:space-y-5">
        <li v-for="(item,index) in orderList" :key="index" class="order-card bg-white rounded-lg border border-gray-200 overflow-hidden">
          <!-- 订单头部信息 -->
          <div class="order-header bg-gray-50 px-4 md:px-6 py-3 md:py-4 border-b border-gray-200">
            <!-- 第一行：店铺信息 -->
            <div class="flex items-center justify-between mb-2">
              <!-- 店铺 -->
              <nuxt-link
                class="text-gray-600 hover:text-danger transition-colors font-medium text-xs md:text-sm flex-shrink-0 truncate max-w-[60%]"
                :to="{path: getStorePath(item)}"
              >
                🏪 {{ item.merchant.mer_name }}
              </nuxt-link>
              <!-- 状态 -->
              <span class="status text-primary text-sm md:text-base font-semibold whitespace-nowrap">
                {{ status(item.status) }}
              </span>
            </div>
          </div>

          <!-- 订单内容区 -->
          <div class="order-content p-4 md:p-6">
            <!-- 商品列表 -->
            <div
              class="flex-1 overflow-hidden overflow-x-auto cursor-pointer"
              @click="goDetail(item)"
            >
              <!-- 单商品横向布局 -->
              <div v-if="item.refundProduct.length == 1" class="flex gap-4 md:gap-6">
                <div v-for="goods in item.refundProduct" :key="goods.order_product_id" class="flex gap-3 md:gap-4 flex-1">
                  <!-- 商品图片 -->
                  <div class="flex-shrink-0 w-20 h-20 md:w-28 md:h-28 lg:w-32 lg:h-32 rounded overflow-hidden bg-gray-100">
                    <img
                      v-if="goods.product.cart_info && goods.product.cart_info.product.image"
                      :src="goods.product.cart_info.product.image"
                      class="w-full h-full object-cover"
                      alt=""
                    >
                  </div>

                  <!-- 商品信息 -->
                  <div class="flex-1 flex flex-col justify-center min-w-0">
                    <div class="text-sm md:text-base font-medium text-gray-800 line-clamp-2 mb-1 md:mb-2">
                      {{ goods.product.cart_info.product.store_name }}
                    </div>
                    <div class="flex items-center justify-between">
                      <div class="text-primary font-semibold text-sm md:text-base lg:text-lg">
                        {{ $t('order.money') }}：MXN$ {{ item.refund_price }}
                      </div>
                      <span class="text-gray-500 text-xs md:text-sm">
                        x{{ goods.refund_num }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 多商品横向滚动 -->
              <div v-else class="flex gap-2 md:gap-3 overflow-x-auto pb-2">
                <div
                  v-for="goods in item.refundProduct"
                  :key="goods.order_product_id"
                  class="flex-shrink-0 w-20 h-20 md:w-28 md:h-28 rounded overflow-hidden bg-gray-100"
                >
                  <img
                    v-if="goods.product.cart_info && goods.product.cart_info.product.image"
                    :src="goods.product.cart_info.product.image"
                    class="w-full h-full object-cover"
                    alt=""
                  >
                </div>
              </div>
            </div>
          </div>

          <!-- 订单底部 - 金额和操作 -->
          <div class="order-footer border-t border-gray-200 px-4 md:px-6 py-4">
            <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-4">
              <!-- 订单金额信息 -->
              <div class="text-xs md:text-sm text-gray-600 order-2 md:order-1">
                {{$t('user.goods_num')}}：<span class="font-medium">{{ getRefundTotal(item) }}</span>
                <span class="mx-2">{{$t('user.total_money')}}：</span>
                <span class="text-primary font-bold text-base md:text-lg">MXN${{ item.refund_price }}</span>
              </div>

              <!-- 操作按钮组 -->
              <div class="flex flex-wrap items-center justify-end gap-2 md:gap-3 order-1 md:order-2">
                <!-- 待退货状态 -->
                <template v-if="item.status == 1">
                  <button
                    @click="goPage(item.refund_order_id)"
                    class="btn-secondary"
                  >
                    {{ $t('refunded.refund15') }}
                  </button>
                  <button
                    @click="goDetail(item)"
                    class="btn-primary"
                  >
                    {{ $t('user.details') }}
                  </button>
                </template>

                <!-- 已拒绝状态 -->
                <template v-else-if="item.status == -1">
                  <button
                    @click="applyAgain(item)"
                    class="btn-secondary"
                  >
                    {{ $t('refunded.refund14') }}
                  </button>
                  <button
                    @click="goDetail(item)"
                    class="btn-primary"
                  >
                    {{ $t('user.details') }}
                  </button>
                </template>

                <!-- 其他状态 -->
                <template v-else>
                  <button
                    v-if="item.status == 3"
                    @click="bindDetele(item,index)"
                    class="btn-secondary"
                  >
                    {{ $t('user.delete') }}
                  </button>
                  <button
                    @click="goDetail(item)"
                    class="btn-primary"
                  >
                    {{ $t('user.details') }}
                  </button>
                </template>
              </div>
            </div>
          </div>
        </li>
      </ul>
    </div>

    <!-- 分页区域 -->
    <div class="pages-box mt-6 md:mt-8 flex justify-center md:justify-end" v-if="total > 0">
      <el-pagination
        background
        layout="prev, pager, next"
        @current-change="bindPageCur"
        :total="total">
      </el-pagination>
    </div>

    <!-- 空状态 -->
    <div class="empty-box flex flex-col items-center justify-center py-12 md:py-20" v-if="orderList.length == 0">
      <img src="~assets/images/noorder.png" class="w-32 h-32 md:w-48 md:h-48 mb-4 opacity-50" alt="">
      <p class="text-gray-400 text-sm md:text-base">{{ $t('user.no_order_msg') }}</p>
    </div>

    <!-- 退款申请弹窗 -->
    <CustomDialog
      :title="$t('order.apply_refunding')"
      :visible.sync="dialogVisible"
      max-width="640px"
      @close="handleClose"
    >
      <div class="form-box px-2 sm:px-0">
        <!-- 退款类型选择 -->
        <div class="refund-select mb-4 flex flex-col gap-3">
          <div
            class="select-item flex items-start p-3 sm:p-4 border-2 rounded-lg cursor-pointer transition-all relative"
            :class="refund_type == 1 ? 'border-danger bg-red-50' : 'border-gray-300 hover:border-danger'"
            @click="refund_type = 1"
          >
            <div class="flex-1 pr-6">
              <div class="text-sm sm:text-base font-semibold text-gray-800 mb-1">{{$t('user.apply_refund')}}</div>
              <div class="text-xs text-gray-500">{{$t('user.apply_refund_msg')}}</div>
            </div>
            <div v-if="refund_type == 1" class="iconfont icon-xuanzhong4 text-danger text-lg sm:text-xl absolute right-2 bottom-2"></div>
          </div>

          <div
            class="select-item flex items-start p-3 sm:p-4 border-2 rounded-lg cursor-pointer transition-all relative"
            :class="refund_type == 2 ? 'border-danger bg-red-50' : 'border-gray-300 hover:border-danger'"
            @click="refund_type = 2"
          >
            <div class="flex-1 pr-6">
              <div class="text-sm sm:text-base font-semibold text-gray-800 mb-1">{{$t('user.apply_refund_goods')}}</div>
              <div class="text-xs text-gray-500">{{$t('user.apply_refund_goods_msg')}}</div>
            </div>
            <div v-if="refund_type == 2" class="iconfont icon-xuanzhong4 text-danger text-lg sm:text-xl absolute right-2 bottom-2"></div>
          </div>
        </div>

        <!-- 银行信息 -->
        <template v-if="refunds.item.pay_type == 9">
          <div class="flex flex-col sm:flex-row gap-3 mb-4">
            <div class="flex-1">
              <el-input type="text" v-model="bank_name" :placeholder="$t('other.pay_name')"></el-input>
            </div>
            <div class="flex-1">
              <el-input type="text" v-model="bank_account" :placeholder="$t('other.payer_name')"></el-input>
            </div>
          </div>
          <div class="flex flex-col sm:flex-row gap-3 mb-4">
            <div class="flex-1">
              <el-input type="text" v-model="account_key" :placeholder="$t('other.payer_address')"></el-input>
            </div>
            <div class="flex-1">
              <el-input type="text" v-model="account_name" :placeholder="$t('other.payer_mer_name')"></el-input>
            </div>
          </div>
        </template>

        <!-- 退款原因 -->
        <div class="mb-4">
          <el-input
            type="textarea"
            rows="3"
            v-model="reason"
            :placeholder="$t('order.apply_refunding') + $t('user.reason')"
          ></el-input>
        </div>

        <!-- 图片上传 -->
        <div class="upload-img">
          <el-upload
            v-if="disable"
            multiple
            ref="upload"
            :action="upLoadUrl"
            :show-file-list="true"
            :limit="1"
            :file-list="fileList"
            :disabled="disable"
            list-type="picture-card"
            :on-success="handleSuccess"
            :on-preview="handlePictureCardPreview"
            :on-remove="handleRemove"
          >
            <div class="unload_box flex items-center justify-center">
              <i class="el-icon-upload text-2xl"></i>
            </div>
          </el-upload>

          <el-upload
            v-if="!disable"
            multiple
            ref="upload"
            :action="upLoadUrl"
            :show-file-list="true"
            :limit="1"
            :disabled="disable"
            list-type="picture-card"
            :on-success="handleSuccess"
            :on-preview="handlePictureCardPreview"
            :on-remove="handleRemove"
          >
            <div class="unload_box flex items-center justify-center">
              <i class="el-icon-upload text-2xl"></i>
            </div>
          </el-upload>
        </div>
      </div>

      <template #footer>
        <button type="button" @click="handleClose" class="custom-btn-secondary w-full sm:w-auto">{{$t('user.cancel')}}</button>
        <button type="button" @click="bindSubmit" class="custom-btn-primary w-full sm:w-auto">{{$t('user.confirm')}}</button>
      </template>
    </CustomDialog>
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
  import {
    Message,
    MessageBox
  } from "element-ui";
  import CustomDialog from '@/components/CustomDialog.vue';
  import { buildStorePath, getStoreNameByLocale } from '~/utils/store-url'
  export default {
    name: "orderList",
    auth: "guest",
    components: { CustomDialog },
    scrollToTop: true,
    data() {
      return {
        dialogVisible: false,
        refund_type: 1,
        refunds: {
          item: {},
        },
        reason: '',
        bank_name: '',
        bank_account: '',
        account_key: '',
        account_name: '',
        disable: false,
        upLoadUrl: process.env.BASE_URL + "/api/upload/image/file",
        fileList: [],

        tabCur: '0',
        tabList: [{
            title: this.$t('goods.all'),
            key: '0'
          },
          {
            title: this.$t('order.refunding'),
            key: '1'
          },
          {
            title: this.$t('user.refunded'),
            key: '2'
          }
        ],
        orderList: [],
        orderData: {},
        orderStatus: -1,
        total: 0,
        page: 1,
        limit: 10
      }
    },
    fetch({
      store
    }) {
      store.commit("isHeader", true);
      store.commit("isFooter", true);
    },
    head() {
      return {
        title: this.$t('order.post_sale') + "-" + this.$store.state.titleCon
      }
    },
    mounted() {
      this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);
      Promise.all([this.getRefundList()])
    },
    methods: {
      getStorePath(item) {
        return buildStorePath(getStoreNameByLocale(item.merchant, this.$i18n.locale), item.mer_id);
      },
      bindSubmit(){
        let parms = {
        	refund_message: this.reason,
        	pics: this.fileList,
        	refund_type: this.refund_type
        }

        if(this.refunds.item.refundProduct[0].product.pay_type == 9){
        	if(!this.bank_name || !this.bank_account || !this.account_key || !this.account_name) {
            return this.$message.error(this.$t('refunded.refund_card_msg'));
        	}

        	parms = {
        		bank_name: this.bank_name,
        		bank_account: this.bank_account,
        		account_key: this.account_key,
        		account_name: this.account_name,
        		...parms
        	}
        }

        if(!this.reason){
          return this.$message.error(this.$t('other.refund_reason'));
        }

        //let pid = this.refunds.item.orderProduct[0].cart_info.product.product_id

        this.$axios.post('/api/refund/apply/' + this.refunds.item.refundProduct[0].product.order_id, parms).then(data=>{
          this.dialogVisible = false
          this.page = 1
          this.orderList = []
          this.getRefundList()
          return Message.success(data.message)
        })
      },
      handleClose(){
        this.dialogVisible = false
        this.reason = ''
        this.fileList = []
      },
      status(status) {
        const statusMap = {
          '0': this.$t('refunded.refund2'),
          '1': this.$t('refunded.wait_refund'),
          '2': this.$t('refunded.wait_mer'),
          '3': this.$t('user.refunded'),
          '4': this.$t('user.reviewed'),
          '5': this.$t('user.reviewed'),
          '6': this.$t('user.reviewed'),
          '-1': this.$t('refunded.refund10')
        }
        return statusMap[status]
      },
      getRefundTotal(refund) {
        return refund.refundProduct.reduce((i, pro) => {
          return i + pro.refund_num;
        }, 0)
      },
      // 选项卡
      bindTab(item) {
        this.tabCur = item.key
        this.page = 1
        this.orderList = []
        this.getRefundList()
      },
      /**退款订单 */
      getRefundList() {
        this.$axios.get('/api/refund/list', {
          params: {
            type: this.tabCur,
            page: this.page,
            limit: this.limit
          }
        }).then(res => {
          this.orderList = res.data.list
          this.total = res.data.count
        })
      },
      // 退回商品
      goPage(id) {
        this.$router.push({
          path: `/refund_goods`,
          query: {
            id: id
          }
        })
      },
      // 查看详情
      goDetail(item) {
        this.$router.push({
          path: `/refund_detail`,
          query: {
            id: item.refund_order_id
          }
        })
      },
      // 再次申请
      applyAgain(item) {
        this.refunds = {
          item: item
        }
        this.dialogVisible = true

        //   this.$router.push({
        //     path: `/order_detail`,
        //     query:{
        //         orderId:item.refundProduct[0].product.order_id
        //     }
        // })
      },
      // 删除记录
      bindDetele(item, index) {
        let that = this;
        this.$confirm("确定删除该记录吗？", "提示").then(res => {
          that.$axios.post("/api/refund/del/" + item.refund_order_id)
            .then(data => {
              that.orderList.splice(index, 1);
              return Message.success("删除成功");
            });
        });
      },
      //店铺首页
      goStore(item) {

      },
      // 分页点击
      bindPageCur(data) {
        this.page = data
        this.getRefundList();
      },
      handleSuccess(response, file, fileList) {
        this.fileList = [];
        fileList.forEach(item => {
          this.fileList.push(item.response.data.path);
        });
      },
      handlePictureCardPreview(file) {
        console.log(file);
      },
      handleRemove(file, fileList) {
        this.fileList = [];
        fileList.forEach(item => {
          this.fileList.push(item.response.data.path);
        });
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

  .tab-count {
    @apply text-xs md:text-sm;
    transition: all 0.2s ease;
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

  .tab-count {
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

  .tab-count {
    @apply text-gray-400;
  }

  &:hover {
    .tab-text {
      color: #fc780e;
    }

    .tab-count {
      color: #fc780e;
    }
  }
}

/* ========== 订单卡片悬浮阴影 ========== */
.order-card {
  transition: box-shadow 0.3s ease;

  &:hover {
    box-shadow: 0 0 16px rgba(0, 0, 0, 0.1);
  }
}

/* ========== 工具类样式补充 ========== */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* ========== 按钮样式 ========== */
.btn-primary {
  @apply px-4 py-2 text-sm md:text-base text-white border-none rounded transition-colors cursor-pointer whitespace-nowrap;
  background-color: #fc780e;
  min-width: 80px;
  height: 36px;
  line-height: 20px;

  &:hover {
    background-color: #e36700;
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
  }
}

.btn-warning {
  @apply px-4 py-2 text-sm md:text-base bg-white text-orange-500 border border-orange-500 rounded cursor-not-allowed whitespace-nowrap;
  min-width: 80px;
  height: 36px;
  line-height: 20px;
}

/* ========== Element UI 优化 ========== */
/* Dialog 响应式优化 */
::v-deep .refund-dialog {
  @apply mx-4;
  max-width: 640px;
}

@media (max-width: 640px) {
  ::v-deep .refund-dialog {
    width: 95% !important;
    margin: 0 auto !important;
    top: 50% !important;
    transform: translateY(-50%) !important;
  }

  ::v-deep .el-dialog__header {
    padding: 16px 20px;
  }

  ::v-deep .el-dialog__body {
    padding: 16px 20px;
    max-height: 60vh;
    overflow-y: auto;
  }

  ::v-deep .el-dialog__footer {
    padding: 16px 0;
  }
}

@media (min-width: 640px) {
  ::v-deep .refund-dialog {
    @apply mx-auto;
  }

  ::v-deep .el-dialog__footer {
    padding: 20px 0;
  }
}

/* Pagination 样式优化 */
::v-deep .el-pagination.is-background .el-pager li:not(.disabled).active {
  background-color: #fc780e;
}

::v-deep .el-pagination.is-background .el-pager li:hover {
  color: #fc780e;
}

/* ========== 图片懒加载动画 ========== */
.lazy-loading {
  opacity: 0.6;
  transition: opacity 0.3s;
}

.lazy-loaded {
  opacity: 1;
}

/* ========== 退款弹窗上传组件优化 ========== */
::v-deep .upload-img .el-upload-list--picture-card .el-upload-list__item {
  width: 100px;
  height: 100px;
}

::v-deep .upload-img .el-upload--picture-card {
  width: 100px;
  height: 100px;
  line-height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
}

::v-deep .upload-img .unload_box {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

@media (max-width: 640px) {
  ::v-deep .upload-img .el-upload-list--picture-card .el-upload-list__item {
    width: 80px;
    height: 80px;
  }

  ::v-deep .upload-img .el-upload--picture-card {
    width: 80px;
    height: 80px;
    line-height: 80px;
  }
}

/* ========== 弹窗自定义按钮样式 ========== */
.custom-btn-primary,
.custom-btn-secondary {
  min-width: 120px;
  padding: 10px 32px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid transparent;
  outline: none;
}

.custom-btn-primary {
  background: #fc780e;
  color: white;
  border-color: #fc780e;
}

.custom-btn-primary:hover {
  background: #e36700;
  border-color: #e36700;
}

.custom-btn-primary:active {
  background: #d45f00;
}

.custom-btn-secondary {
  background: white;
  color: #606266;
  border-color: #DCDFE6;
}

.custom-btn-secondary:hover {
  color: #fc780e;
  border-color: #fc780e;
  background: #fff7ed;
}

.custom-btn-secondary:active {
  color: #e36700;
  border-color: #e36700;
}

@media (max-width: 640px) {
  .custom-btn-primary,
  .custom-btn-secondary {
    height: 44px;
    padding: 12px 24px;
  }
}

/* ========== MessageBox 确认弹窗居中优化 ========== */
::v-deep .custom-message-box {
  width: 90%;
  max-width: 420px;
}

@media (max-width: 640px) {
  ::v-deep .custom-message-box .el-message-box__header {
    padding: 16px 20px 10px;
  }

  ::v-deep .custom-message-box .el-message-box__content {
    padding: 16px 20px;
  }

  ::v-deep .custom-message-box .el-message-box__btns {
    padding: 12px 20px 16px;
  }

  ::v-deep .custom-message-box .el-message-box__message {
    font-size: 14px;
  }
}
</style>

<style lang="scss">
/* ========== 全局样式：MessageBox 手机端居中 ========== */
@media (max-width: 640px) {
  .el-message-box__wrapper {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
  }

  .custom-message-box {
    width: 85% !important;
    position: relative !important;
    top: auto !important;
    left: auto !important;
    transform: none !important;
    margin: 0 !important;
  }
}
</style>
