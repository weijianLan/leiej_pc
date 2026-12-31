<template>
  <div class="user-order-list">
    <!-- Tab导航区 - 极简设计 -->
    <div class="order-tabs mb-8">
      <div class="flex items-center gap-6 md:gap-8 border-b border-gray-200 overflow-x-auto">
        <div
          v-for="(tab, index) in tabs"
          :key="index"
          class="tab-item flex items-center gap-2 pb-4 cursor-pointer transition-all whitespace-nowrap"
          :class="orderStatus === tab.status ? 'tab-active' : 'tab-inactive'"
          @click="bindTab(tab.status)"
        >
          <span class="tab-text">{{ tab.label }}</span>
          <span class="tab-count">{{ tab.count }}</span>
        </div>
      </div>
    </div>

    <!-- 订单列表区 - 卡片式设计 -->
    <div class="order-recovery-panel mb-6">
      <div class="recovery-main">
        <div class="recovery-copy">
          <div class="recovery-title">{{ $t('user.find_order_entry') }}</div>
          <p class="recovery-desc">{{ $t('user.find_order_desc') }}</p>
        </div>
        <div class="recovery-actions">
          <button type="button" class="btn-secondary recovery-btn" @click="openOtherAccountLogin">
            <i class="el-icon-user"></i>
            <span>{{ $t('user.try_other_account') }}</span>
          </button>
          <button type="button" class="btn-primary recovery-btn" :disabled="whatsappLoading" @click="openWhatsappSupport">
            <i class="el-icon-chat-line-round"></i>
            <span>{{ whatsappLoading ? $t('user.loading_support') : $t('user.get_support') }}</span>
          </button>
        </div>
      </div>

      <div class="recovery-search">
        <div class="recovery-search-form">
          <el-input
            v-model.trim="recoveryKeyword"
            clearable
            :placeholder="$t('user.find_order_placeholder')"
            @keyup.enter.native="submitFindOrder"
          >
            <i slot="prefix" class="el-input__icon el-icon-search"></i>
          </el-input>
          <button
            type="button"
            class="btn-secondary recovery-search-btn"
            :disabled="findOrderLoading"
            @click="submitFindOrder"
          >
            <span>{{ findOrderLoading ? $t('user.find_order_searching') : $t('user.find_order_search') }}</span>
          </button>
        </div>

        <div v-if="findOrderSearched" class="recovery-results">
          <div v-if="findOrderLoading" class="recovery-loading">
            {{ $t('user.find_order_searching') }}
          </div>
          <template v-else-if="findOrderList.length">
            <div class="recovery-result-count">
              {{ $t('user.find_order_found') }} <strong>{{ findOrderTotal }}</strong>
            </div>
            <div class="recovery-result-list">
              <div
                v-for="(order, index) in findOrderList"
                :key="getRecoveredOrderKey(order, index)"
                class="recovery-result-item"
              >
                <div class="recovery-result-info">
                  <div class="recovery-result-sn">{{ getRecoveredOrderSn(order) }}</div>
                  <div class="recovery-result-meta">
                    <span v-if="order.create_time">{{ order.create_time }}</span>
                    <span v-if="getRecoveredOrderAmount(order)">MXN${{ getRecoveredOrderAmount(order) }}</span>
                    <span v-if="getRecoveredOrderStatus(order)">{{ getRecoveredOrderStatus(order) }}</span>
                  </div>
                </div>
                <button
                  v-if="canOpenRecoveredOrder(order)"
                  type="button"
                  class="recovery-detail-btn"
                  @click="goRecoveredOrderDetail(order)"
                >
                  {{ $t('user.details') }}
                </button>
              </div>
            </div>
            <el-pagination
              v-if="findOrderTotal > findOrderLimit"
              small
              background
              layout="prev, pager, next"
              :current-page="findOrderPage"
              :page-size="findOrderLimit"
              :total="findOrderTotal"
              @current-change="changeFindOrderPage"
            />
          </template>
          <div v-else class="recovery-empty">
            {{ $t('user.find_order_empty') }}
          </div>
        </div>
      </div>
    </div>

    <div v-if="orderList.length > 0" class="order-list space-y-4 md:space-y-5">
      <!-- 非待付款订单列表 -->
      <ul v-if="orderStatus !== 0" class="space-y-4 md:space-y-5">
        <li v-for="(item,index) in orderList" :key="index" class="order-card bg-white rounded-lg border border-gray-200 overflow-hidden">
          <!-- 订单头部信息 -->
          <div class="order-header bg-gray-50 px-4 md:px-6 py-3 md:py-4 border-b border-gray-200">
            <!-- 第一行：时间和店铺 -->
            <div class="flex items-center justify-between md:justify-start gap-2 md:gap-4 mb-2">
              <!-- 时间 -->
              <span class="text-gray-600 text-xs md:text-sm flex-shrink-0">
                <span class="hidden md:inline">{{$t('user.order_time')}}: </span><span class="font-medium">{{item.create_time}}</span>
              </span>

              <!-- 店铺 -->
              <nuxt-link
                class="text-gray-600 hover:text-danger transition-colors font-medium text-xs md:text-sm flex-shrink-0 truncate max-w-[45%] md:max-w-none"
                :to="{path: getStorePath(item)}"
              >
                🏪 {{item.merchant.mer_name}}
              </nuxt-link>
            </div>

            <!-- 第二行：订单号和状态（一左一右对齐） -->
            <div class="flex items-center justify-between">
              <span class="text-xs md:text-sm text-gray-400 truncate max-w-[60%]">
                <template v-if="orderStatus == -1">
                  {{$t('other.order_sn')}}：{{ item.order_sn }}
                </template>
                <template v-else-if="orderStatus == 0">
                  {{$t('chat.order_num')}}：{{ item.p_order_sn }}
                </template>
                <template v-else>
                  {{$t('other.order_sn')}}：{{ item.order_sn }}
                </template>
              </span>
              <span class="status text-primary text-sm md:text-base font-semibold whitespace-nowrap">
                <template v-if="orderStatus === -2">
                  {{$t('user.canceled_order')}}
                </template>
                <template v-else-if="item.orderProduct[0].is_refund == 1">
                  {{$t('order.refunding')}}
                </template>
                <template v-else>
                  <span v-if="item.step === 1">{{$t('other.Deposit_paid')}}</span>
                  <span v-if="item.status === -1">{{$t('user.refunded')}}</span>
                  <span v-if="item.status === 6">{{ item.orderProduct[0].is_refund == 0 ? $t('other.In_production') : $t('order.refunding') }}</span>
                  <span v-if="item.status === 7">{{$t('other.In_quality_inspection')}}</span>
                  <span v-if="item.status === 8">{{$t('other.Logistics_confirmation')}}</span>
                  <span v-if="item.step === 3 && item.status != 8">{{$t('other.Balance_paid')}}</span>
                  <span v-if="item.status === 0 && item.step != 1">{{$t('user.wait_deliver')}}</span>
                  <span v-if="item.status === 12">{{$t('other.Customs_clearance_paid')}}</span>
                  <span v-if="item.status === 14">{{$t('order.refunding')}}</span>
                  <span v-if="item.status === 1">{{$t('user.wait_received')}}</span>
                  <span v-if="item.status == 4">{{$t('user.wait_payment')}}</span>
                  <span v-else-if="item.status == 2">{{$t('user.wait_assess')}}</span>
                  <span v-else-if="item.status == 3">{{$t('user.done')}}</span>
                </template>
              </span>
            </div>
          </div>

          <!-- 订单内容区 -->
          <div class="order-content p-4 md:p-6">
            <!-- 多商品标题 -->
            <div v-if="item.orderProduct.length > 1" class="text-base md:text-lg font-bold text-gray-800 mb-3 md:mb-4">
              {{ item.orderProduct[0].cart_info.product.store_name}}
            </div>

            <!-- 商品展示区域 -->
            <div class="flex items-start gap-2 md:gap-4">
              <!-- 拆分订单展开按钮 -->
              <div
                v-if="item.child.length != 0 && orderStatus==-1"
                @click="changeChild(index)"
                class="flex-shrink-0 flex items-center justify-center w-8 h-8 md:w-10 md:h-10 cursor-pointer hover:bg-gray-100 rounded transition-colors"
              >
                <img
                  v-show="!item.childList"
                  src="~assets/images/right-none.png"
                  class="w-5 h-5 md:w-7 md:h-7 transition-transform"
                  alt=""
                >
                <img
                  v-show="item.childList"
                  src="~assets/images/down-none.png"
                  class="w-5 h-5 md:w-7 md:h-7 transition-transform"
                  alt=""
                >
              </div>

              <!-- 商品列表 -->
              <div
                class="flex-1 overflow-hidden overflow-x-auto cursor-pointer"
                @click="goDetail(item)"
              >
                <!-- 单商品横向布局 -->
                <div v-if="item.orderProduct.length == 1" class="flex gap-4 md:gap-6">
                  <div v-for="(goods, gIndex) in item.orderProduct" :key="gIndex" class="flex gap-3 md:gap-4 flex-1">
                    <!-- 商品图片 -->
                    <div class="flex-shrink-0 w-20 h-20 md:w-28 md:h-28 lg:w-32 lg:h-32 rounded overflow-hidden bg-gray-100">
                      <img
                        v-if="goods.cart_info.productAttr.image"
                        :src="(goods.cart_info.productAttr && goods.cart_info.productAttr.image) || goods.cart_info.product.image"
                        class="w-full h-full object-cover"
                        alt=""
                      >
                      <img
                        v-else
                        :src="goods.cart_info.product.image"
                        class="w-full h-full object-cover"
                        alt=""
                      >
                    </div>

                    <!-- 商品信息 -->
                    <div class="flex-1 flex flex-col justify-center min-w-0">
                      <div class="text-sm md:text-base font-medium text-gray-800 line-clamp-2 mb-1 md:mb-2">
                        {{goods.cart_info.product.store_name}}
                      </div>
                      <div v-if="goods.cart_info.productAttr.sku" class="text-xs md:text-sm text-gray-400 mb-2 md:mb-3 truncate">
                        {{goods.cart_info.productAttr.sku}}
                      </div>
                      <div class="flex items-center justify-between">
                        <div class="text-primary font-semibold text-sm md:text-base lg:text-lg">
                          MXN$ {{ goods.cart_info.productAttr.price || goods.cart_info.product.price }}
                        </div>
                        <span class="text-gray-500 text-xs md:text-sm">
                          x{{ item.child.length > 0 && orderStatus == -1 ? item.total_num : goods.product_num }}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 多商品横向滚动 -->
                <div v-else class="flex gap-2 md:gap-3 overflow-x-auto pb-2">
                  <div
                    v-for="(goods, gIndex) in item.orderProduct"
                    :key="gIndex"
                    class="flex-shrink-0 w-20 h-20 md:w-28 md:h-28 rounded overflow-hidden bg-gray-100"
                  >
                    <img
                      v-if="goods.cart_info.productAttr.image"
                      :src="(goods.cart_info.productAttr && goods.cart_info.productAttr.image) || goods.cart_info.product.image"
                      class="w-full h-full object-cover"
                      alt=""
                    >
                    <img
                      v-else
                      :src="goods.cart_info.product.image"
                      class="w-full h-full object-cover"
                      alt=""
                    >
                  </div>
                </div>
              </div>
            </div>

            <!-- 拆分子订单列表 -->
            <div
              v-show="item.childList && orderStatus==-1"
              v-for="(childOrder, cIdx) in item.child"
              :key="cIdx"
              @click.stop="goDetail(childOrder)"
              class="mt-4 p-3 md:p-4 ml-0 md:ml-12 bg-gray-50 rounded-lg border border-gray-200 cursor-pointer"
            >
              <span class="text-xs text-gray-400 block mb-2">
                {{ childOrder.order_sn }}（{{$t('other.order_from')}}{{item.order_sn}}）
              </span>

              <div class="flex gap-2 overflow-x-auto">
                <div
                  v-for="(goods2, gIdx2) in childOrder.orderProduct"
                  :key="gIdx2"
                  class="flex-shrink-0 flex items-center gap-2 min-w-max"
                >
                  <div class="w-12 h-12 md:w-16 md:h-16 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                    <img
                      v-if="goods2.cart_info.productAttr.image"
                      :src="(goods2.cart_info.productAttr && goods2.cart_info.productAttr.image) || goods2.cart_info.product.image"
                      class="w-full h-full object-cover"
                      alt=""
                    >
                    <img
                      v-else
                      :src="goods2.cart_info.product.image"
                      class="w-full h-full object-cover"
                      alt=""
                    >
                  </div>

                  <div class="text-xs">
                    <div v-if="goods2.cart_info.productAttr.sku" class="text-gray-500 mb-1 max-w-[120px] truncate">
                      {{goods2.cart_info.productAttr.sku}}
                    </div>
                    <div class="text-primary font-semibold">
                      MXN$ {{ goods2.cart_info.productAttr.price || goods2.cart_info.product.price }}
                    </div>
                    <span class="text-gray-500">x{{ goods2.product_num }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 订单底部 - 金额和操作 -->
          <div class="order-footer border-t border-gray-200 px-4 md:px-6 py-4">
            <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-4">
              <!-- 订单金额信息 -->
              <div
                v-if="(item.child.length == 0 && orderStatus == -1) || orderStatus != -1"
                class="text-xs md:text-sm text-gray-600 order-2 md:order-1"
              >
                {{$t('user.goods_num')}}：<span class="font-medium">{{ item.total_num || 0 }}</span>
                <span class="mx-2">{{$t('user.total_money')}}：</span>
                <span class="text-primary font-bold text-base md:text-lg">MXN${{ item.pay_price }}</span>
              </div>

              <!-- 操作按钮组 -->
              <div v-if="orderStatus !== -2" class="flex flex-wrap items-center justify-end gap-2 md:gap-3 order-1 md:order-2">
                <!-- 清关费支付 -->
                <button
                  v-if="item.status == 12 && item.storeOrderOfflie3"
                  class="btn-secondary opacity-60 cursor-not-allowed"
                  disabled
                >
                  {{$t('order.paid')}}( {{$t('user.reviewed')}})
                </button>
                <button
                  v-if="item.status == 12 && item.clearance_price==0"
                  class="btn-secondary opacity-60 cursor-not-allowed"
                  disabled
                >
                  {{$t('other.Customs_clearance_fee')}}( {{$t('other.clearance_wait')}})
                </button>
                <button
                  v-if="item.status == 12 && item.clearance_price!=0 && !item.storeOrderOfflie3"
                  @click="goBuy_clearance(item)"
                  class="btn-primary"
                >
                  {{$t('user.payment')}}( ${{item.clearance_price}} )
                </button>

                <!-- 尾款支付 -->
                <button
                  v-if="item.status == 11 && item.storeOrderOfflie2"
                  class="btn-secondary opacity-60 cursor-not-allowed"
                  disabled
                >
                  {{$t('order.paid')}}( {{$t('user.reviewed')}})
                </button>
                <button
                  v-if="item.status == 11 && !item.storeOrderOfflie2"
                  @click="goBuy_final(item)"
                  class="btn-primary"
                >
                  {{$t('user.payment')}}( ${{item.pay_postage*1+item.final_price*1}} )
                </button>

                <!-- 常规操作按钮 -->
                <button
                  v-if="item.status == 3"
                  @click="goOrderConfirm(item)"
                  class="btn-secondary"
                >
                  {{$t('user.buy_again')}}
                </button>

                <template v-if="(item.status == 0 && item.paid == 2) || item.status == 2 || item.status == 3">
                  <button
                    v-if="item.orderProduct[0].is_refund == 0"
                    @click="applyRefund(item,index)"
                    class="btn-secondary"
                  >
                    {{$t('order.apply_refunding')}}
                  </button>
                </template>

                <button
                  v-if="item.status == 2"
                  @click="goEvaluation(item)"
                  class="btn-primary"
                >
                  {{$t('user.go_evaluate')}}
                </button>

                <button
                  v-if="item.status == 1 && (item.delivery_type == 1)"
                  @click="goLogistics(item)"
                  class="btn-secondary"
                >
                  {{$t('user.logistics')}}
                </button>

                <button
                  v-if="item.status == 1"
                  @click="confirmOrder(item,index)"
                  class="btn-primary"
                >
                  {{$t('user.confirm_receipt')}}
                </button>

                <button
                  @click="goDetail(item)"
                  class="btn-primary"
                >
                  {{$t('user.details')}}
                </button>
              </div>
              <div v-else class="flex flex-wrap items-center justify-end gap-2 md:gap-3 order-1 md:order-2">
                <button
                  @click="goDetail(item)"
                  class="btn-secondary"
                >
                  {{$t('user.details')}}
                </button>
              </div>
            </div>
          </div>
        </li>
      </ul>

      <!-- 待付款订单列表 -->
      <ul v-else-if="orderStatus == 0" class="space-y-4 md:space-y-5">
        <li v-for="(item,index) in orderList" :key="index" class="order-card bg-white rounded-lg border border-gray-200 overflow-hidden">
          <!-- 订单头部 -->
          <div class="order-header bg-gray-50 px-4 md:px-6 py-3 md:py-4 border-b border-gray-200">
            <!-- 第一行：时间 -->
            <div class="flex items-center justify-between md:justify-start gap-2 md:gap-4 mb-2">
              <!-- 时间 -->
              <span class="text-gray-600 text-xs md:text-sm flex-shrink-0">
                <span class="hidden md:inline">{{$t('user.order_time')}}: </span><span class="font-medium">{{item.create_time}}</span>
              </span>
            </div>

            <!-- 第二行：订单号和状态（一左一右对齐） -->
            <div class="flex items-center justify-between">
              <span class="text-xs md:text-sm text-gray-400 truncate max-w-[60%]">
                {{$t('other.order_sn')}}：{{ item.group_order_sn }}
              </span>
              <span class="status text-primary text-sm md:text-base font-semibold whitespace-nowrap">
                {{$t('other.Deposit_paid')}}
              </span>
            </div>
          </div>

          <!-- 订单内容 -->
          <div class="order-content p-4 md:p-6">
            <div
              class="overflow-hidden overflow-x-auto cursor-pointer"
              @click="goDetail(item)"
            >
              <!-- 多SKU商品 -->
              <div v-if="item.sku_num > 1" class="flex gap-2 md:gap-3 overflow-x-auto pb-2">
                <template v-for="(order, j) in item.orderList">
                  <div
                    v-for="(goods,g) in order.orderProduct"
                    :key="order.order_id+j+g"
                    class="flex-shrink-0 w-20 h-20 md:w-28 md:h-28 rounded overflow-hidden bg-gray-100"
                  >
                    <img
                      v-if="goods.cart_info.productAttr.image"
                      :src="(goods.cart_info.productAttr && goods.cart_info.productAttr.image) || goods.cart_info.product.image"
                      class="w-full h-full object-cover"
                      alt=""
                    >
                    <img
                      v-else
                      :src="goods.cart_info.product.image"
                      class="w-full h-full object-cover"
                      alt=""
                    >
                  </div>
                </template>
              </div>

              <!-- 单SKU商品 -->
              <div v-else-if="item.orderList && item.orderList.length > 0">
                <div class="flex gap-4 md:gap-6">
                  <div v-for="(goods,g) in item.orderList[0].orderProduct" :key="g" class="flex gap-3 md:gap-4 flex-1">
                    <div class="flex-shrink-0 w-20 h-20 md:w-28 md:h-28 lg:w-32 lg:h-32 rounded overflow-hidden bg-gray-100">
                      <img
                        v-if="goods.cart_info.productAttr.image"
                        :src="(goods.cart_info.productAttr && goods.cart_info.productAttr.image) || goods.cart_info.product.image"
                        class="w-full h-full object-cover"
                        alt=""
                      >
                      <img
                        v-else
                        :src="goods.cart_info.product.image"
                        class="w-full h-full object-cover"
                        alt=""
                      >
                    </div>

                    <div class="flex-1 flex flex-col justify-center min-w-0">
                      <div class="text-sm md:text-base font-medium text-gray-800 line-clamp-2 mb-1 md:mb-2">
                        {{goods.cart_info.product.store_name}}
                      </div>
                      <div v-if="goods.cart_info.productAttr.sku" class="text-xs md:text-sm text-gray-400 mb-2 md:mb-3 truncate">
                        {{goods.cart_info.productAttr.sku}}
                      </div>
                      <div class="flex items-center justify-between">
                        <div class="text-primary font-semibold text-sm md:text-base lg:text-lg">
                          MXN$ {{ goods.cart_info.productAttr.price || goods.cart_info.product.price }}
                        </div>
                        <span class="text-gray-500 text-xs md:text-sm">x{{ goods.product_num }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 订单底部 -->
          <div class="order-footer border-t border-gray-200 px-4 md:px-6 py-4">
            <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-4">
              <div class="text-xs md:text-sm text-gray-600 order-2 md:order-1">
                {{$t('user.goods_num')}}：<span class="font-medium">{{ item.total_num || 0 }}</span>
                <span class="mx-2">{{$t('user.total_money')}}：</span>
                <span class="text-primary font-bold text-base md:text-lg">MXN${{ item.pay_price }}</span>
                <!-- <span class="mx-2">{{$t('other.order_deposit')}}：</span>
                <span class="text-primary font-bold text-base md:text-lg">MXN${{ item.deposit_price }}</span> -->
              </div>

              <div class="flex flex-wrap items-center justify-end gap-2 md:gap-3 order-1 md:order-2">
                <button
                  v-if="item.pay_type!=9"
                  @click="cancelOrder(item,index)"
                  class="btn-secondary"
                >
                  {{$t('user.cancel_order')}}
                </button>
                <button
                  v-if="item.pay_type==9"
                  class="btn-warning"
                  disabled
                >
                  {{$t('user.reviewed')}}
                </button>
                <button
                  v-if="item.pay_type!=9"
                  @click="goBuy(item)"
                  class="btn-primary"
                >
                  {{$t('user.payment')}}
                </button>
                <button
                  @click="goDetail(item)"
                  class="btn-primary"
                >
                  {{$t('user.details')}}
                </button>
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
      <p class="text-gray-400 text-sm md:text-base">{{$t('user.no_order_msg')}}</p>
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
            v-if="refunds.item.status != 0"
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
import {Message, MessageBox} from "element-ui";
import CustomDialog from '@/components/CustomDialog.vue';
import { buildStorePath, getStoreNameByLocale } from '~/utils/store-url'
export default {
    name: "orderList",
    auth: "guest",
    components: { CustomDialog },
    scrollToTop: true,
    data() {
      return {
        disable: false,
        upLoadUrl: process.env.BASE_URL + "/api/upload/image/file",
        fileList:[],
        img_url:'',
        show_img:false,

        reason: '',
        dialogVisible: false,
        tabCur: '',
        refund_type: 1,
        tabList: [
          {
            title: this.$t('user.all_order'),
            key: '-2'
          },
          {
            title: this.$t('user.wait_payment'),
            key: '0',
            numberName: 'unpaid_count'
          },
          {
            title: this.$t('user.wait_deliver'),
            key: '0',
            numberName: 'unshipped_count'
          },
          {
            title:this.$t('user.wait_received'),
            key: '1',
            numberName: 'received_count'
          },
          {
            title: this.$t('user.wait_assess'),
            key: '2',
            numberName: 'evaluated_count'
          }
        ],
        orderList: [
        ],
        orderData: {},
        orderStatus: -1,
        total:0,
        page: 1,
        limit: 10,
        refunds: {
          item: {},
          index: 0
        },
        bank_name: '',
        bank_account: '',
        account_key: '',
        account_name: '',
        cancelTokenSource: null, // 用于取消请求
        recoveryLoginPending: false,
        recoveryKeyword: '',
        findOrderLoading: false,
        findOrderSearched: false,
        findOrderList: [],
        findOrderTotal: 0,
        findOrderPage: 1,
        findOrderLimit: 5,
        whatsappLoading: false,
        whatsappContact: ''
      }
    },
    fetch({ store }) {
      store.commit("isHeader", true);
      store.commit("isFooter", true);
    },
    head() {
      return {
        title: this.$t('user.mine_order')+"-"+this.$store.state.titleCon
      }
    },
    beforeMount(){
      this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);
    },
    computed: {
      tabs() {
        return [
          {
            status: -1,
            label: this.$t('user.all_order'),
            count: this.orderData.all || 0
          },
          {
            status: 0,
            label: this.$t('other.Deposit_paid'),
            count: this.orderData.noPay || 0
          },
          {
            status: 1,
            label: this.$t('user.wait_deliver'),
            count: this.orderData.deliver || 0
          },
          {
            status: 2,
            label: this.$t('user.wait_received'),
            count: this.orderData.received || 0
          },
          {
            status: 4,
            label: this.$t('user.done'),
            count: this.orderData.done || 0
          },
          {
            status: -2,
            label: this.$t('user.canceled_order'),
            count: this.cancelOrderCount
          }
        ];
      },
      cancelOrderCount() {
        const data = this.orderData || {};
        const candidates = [
          data.cancel,
          data.canceled,
          data.cancel_count,
          data.canceled_count,
          data.cancelled_count,
          data.cancelCount,
          data.canceledCount,
          data.cancelledCount,
          this.orderStatus === -2 ? this.total : 0
        ];
        const value = candidates.find(item => item !== undefined && item !== null && item !== '');
        const count = Number(value);
        return Number.isNaN(count) ? 0 : count;
      },
      isLoggedIn() {
        return Boolean(this.$auth && this.$auth.loggedIn);
      }
    },
    watch: {
      '$store.state.login'(visible) {
        if (!visible) {
          this.refreshOrdersAfterRecoveryLogin();
        }
      },
      isLoggedIn(loggedIn) {
        if (loggedIn) {
          this.refreshOrdersAfterRecoveryLogin();
        }
      }
    },
    mounted() {
      // Read initial status from query param (for mobile quick access)
      const initialStatus = this.$route.query.status;
      if (initialStatus !== undefined) {
        this.orderStatus = parseInt(initialStatus);
      }

      Promise.all([this.loadCurrentList(), this.getNumber()]).then(() => {
        this.$nextTick(() => {
          this.initImageLazyLoad();
        });
      });
    },
    beforeDestroy() {
      // 取消所有待处理的请求
      if (this.cancelTokenSource) {
        this.cancelTokenSource.cancel('组件销毁，取消请求');
      }

      if (this._imageObserver) {
        this._imageObserver.disconnect();
        this._imageObserver = null;
      }
    },
    methods: {
      openOtherAccountLogin() {
        this.recoveryLoginPending = true;
        this.$store.commit('setLoginMode', 'switch');
        this.$store.commit('isLogin', true);
      },
      refreshOrdersAfterRecoveryLogin() {
        if (!this.recoveryLoginPending || !this.isLoggedIn) return;

        this.recoveryLoginPending = false;
        this.orderStatus = -1;
        this.page = 1;
        this.$set(this, 'orderList', []);
        Promise.all([this.loadCurrentList(), this.getNumber()]).then(() => {
          this.$nextTick(() => {
            this.initImageLazyLoad();
          });
        });
      },
      submitFindOrder() {
        if (!this.recoveryKeyword) {
          return this.$message.error(this.$t('user.find_order_keyword_required'));
        }
        return this.getFindOrderList(1);
      },
      changeFindOrderPage(page) {
        return this.getFindOrderList(page);
      },
      getFindOrderList(page = 1) {
        this.findOrderPage = page;
        this.findOrderLoading = true;
        this.findOrderSearched = true;

        return this.$axios.get('/api/common/findOrder', {
          params: {
            keyword: this.recoveryKeyword,
            page: this.findOrderPage,
            limit: this.findOrderLimit
          }
        }).then(res => {
          const payload = this.getFindOrderPayload(res);
          this.findOrderList = this.normalizeOrderItems(payload.list);
          this.findOrderTotal = payload.total;
        }).catch(err => {
          this.findOrderList = [];
          this.findOrderTotal = 0;
          this.$message.error(typeof err === 'string' ? err : this.$t('user.find_order_failed'));
        }).finally(() => {
          this.findOrderLoading = false;
        });
      },
      getFindOrderPayload(res) {
        const data = res && res.data !== undefined ? res.data : res;
        const nested = data && data.data ? data.data : data;
        const list = Array.isArray(nested)
          ? nested
          : (nested && Array.isArray(nested.list)
            ? nested.list
            : (nested && Array.isArray(nested.orders)
              ? nested.orders
              : (nested && Array.isArray(nested.orderList) ? nested.orderList : [])));
        const total = nested && (nested.count || nested.total || nested.total_count || nested.totalCount);

        return {
          list,
          total: Number(total || list.length || 0)
        };
      },
      getRecoveredOrderKey(order, index) {
        return order.order_id || order.group_order_id || order.order_sn || order.group_order_sn || index;
      },
      getRecoveredOrderSn(order) {
        return order.order_sn || order.group_order_sn || order.p_order_sn || order.order_no || this.$t('order.order_num');
      },
      getRecoveredOrderAmount(order) {
        const candidates = [
          order.pay_price,
          order.total_price,
          order.order_price,
          order.total_amount,
          order.price
        ];
        const value = candidates.find(item => item !== undefined && item !== null && item !== '');
        return value === undefined ? '' : String(value);
      },
      getRecoveredOrderStatus(order) {
        const direct = order.status_text || order.status_name || order.order_status_text || order.order_status_name;
        if (direct) return direct;
        const status = Number(order.status);
        if (Number.isNaN(status)) return '';
        const statusMap = {
          '-2': this.$t('user.canceled_order'),
          '-1': this.$t('user.refunded'),
          0: this.$t('user.wait_deliver'),
          1: this.$t('user.wait_received'),
          2: this.$t('user.wait_assess'),
          3: this.$t('user.done'),
          4: this.$t('user.wait_payment')
        };
        return statusMap[status] || '';
      },
      canOpenRecoveredOrder(order) {
        return Boolean(order.order_id || order.group_order_id);
      },
      goRecoveredOrderDetail(order) {
        if (order.order_id) {
          this.$router.push({
            path: '/order_detail',
            query: {
              orderId: order.order_id,
              paid: order.paid === undefined ? 2 : order.paid
            }
          });
          return;
        }

        if (order.group_order_id) {
          this.$router.push({
            path: '/order_stay_detail',
            query: {
              orderId: order.group_order_id,
              paid: 0
            }
          });
        }
      },
      openWhatsappSupport() {
        if (this.whatsappLoading) return;
        this.whatsappLoading = true;

        return this.fetchWhatsappContact().then(contact => {
          const target = this.buildWhatsappUrl(contact);
          if (!target) {
            this.$message.error(this.$t('user.whatsapp_unavailable'));
            return;
          }
          window.open(target, '_blank', 'noopener,noreferrer');
        }).catch(err => {
          this.$message.error(typeof err === 'string' ? err : this.$t('user.whatsapp_unavailable'));
        }).finally(() => {
          this.whatsappLoading = false;
        });
      },
      fetchWhatsappContact() {
        if (this.whatsappContact) {
          return Promise.resolve(this.whatsappContact);
        }

        return this.$axios.get('/api/common/whatsapp').then(res => {
          const payload = res && res.data !== undefined ? res.data : res;
          const contact = this.getWhatsappValue(payload);
          this.whatsappContact = contact;
          return contact;
        });
      },
      getWhatsappValue(data) {
        if (data === undefined || data === null) return '';
        if (typeof data === 'string' || typeof data === 'number') return String(data);

        const keys = [
          'url',
          'link',
          'href',
          'whatsapp',
          'whatsapp_url',
          'whatsappUrl',
          'whatsapp_number',
          'whatsappNumber',
          'phone',
          'mobile',
          'number',
          'account',
          'service_phone',
          'servicePhone',
          'customer_service',
          'customerService'
        ];
        const key = keys.find(item => data[item]);
        if (key) return String(data[key]);
        return data.data ? this.getWhatsappValue(data.data) : '';
      },
      buildWhatsappUrl(contact) {
        const value = String(contact || '').trim();
        if (!value) return '';
        if (/^https?:\/\//i.test(value)) return value;

        const phone = value.replace(/[^\d]/g, '');
        return phone ? `https://wa.me/${phone}` : '';
      },
      getStorePath(item) {
        return buildStorePath(getStoreNameByLocale(item.merchant, this.$i18n.locale), item.mer_id);
      },
      normalizeOrderItems(list = []) {
        if (!Array.isArray(list)) return [];
        return list.map(item => ({
          ...item,
          child: Array.isArray(item.child) ? item.child : [],
          orderProduct: Array.isArray(item.orderProduct) ? item.orderProduct : [],
          merchant: item.merchant || {},
          childList: false
        }));
      },
      loadCurrentList() {
        if (!this.isLoggedIn) {
          this.orderList = [];
          this.total = 0;
          return Promise.resolve();
        }
        if (this.orderStatus === 0) {
          return this.getUnPayList();
        }
        if (this.orderStatus === -2) {
          return this.getCanceledList();
        }
        return this.getList();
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
      },
      handleCloseImg() {
          this.show_img = false
      },


      changeChild(index){
        console.log(this.orderList);
        setTimeout(() => {
          this.orderList[index].childList = !this.orderList[index].childList
        }, 10);
        console.log(this.orderList[index]);
      },
      //  再次购买
      goOrderConfirm(order) {
        console.log(order);
        const data = order.orderProduct.map(pro => {
          return {
            cart_num: pro.product_num,
            product_attr_unique: pro.product_sku,
            product_id: pro.product_id
          }
        });

        this.$router.replace({
              path: `/goods_detail/${data[0].product_id}/${data[0].store_name.replace(/\s+/g, '-')}`
            });
      },
      // 选项卡
      bindTab(status){
        // 取消之前的请求
        if (this.cancelTokenSource) {
          this.cancelTokenSource.cancel('切换标签，取消之前的请求');
        }

        this.orderStatus = status;
        this.page = 1
        this.$set(this, 'orderList', []);
        this.loadCurrentList();
      },
      // 获取订单个数
      getNumber() {
        if (!this.isLoggedIn) {
          this.orderData = {};
          return Promise.resolve();
        }
        return this.$axios.get('/api/order/number').then(res => {
            this.orderData = res.data;
        })
      },
      // 获取订单列表
      getList() {
        // 创建新的取消令牌
        this.cancelTokenSource = this.$axios.CancelToken.source();

        if(this.orderStatus == 7){
          return this.$axios.get('/api/order/list',{
            params:{
              status:this.orderStatus-1,
              page:this.page,
              limit:this.limit,
              paid:2
            },
            cancelToken: this.cancelTokenSource.token
          }).then(res => {
            if (!res || !res.data || !res.data.list) {
              this.orderList = [];
              this.total = 0;
              return;
            }
            res.data.list.forEach(item => {
              item.childList = false
            })
            this.orderList = res.data.list
            this.total = res.data.count || 0
          }).catch(err => {
            if (this.$axios.isCancel(err)) {
              console.log('Request canceled:', err.message);
            } else {
              console.error('Error fetching orders:', err);
            }
            this.orderList = [];
            this.total = 0;
          })
        }else if(this.orderStatus == 2||this.orderStatus == 3||this.orderStatus == 4){
          return this.$axios.get('/api/order/list',{
            params:{
              status:this.orderStatus-1,
              paid:1,
              page:this.page,
              limit:this.limit
            },
            cancelToken: this.cancelTokenSource.token
          }).then(res => {
            if (!res || !res.data || !res.data.list) {
              this.orderList = [];
              this.total = 0;
              return;
            }
            res.data.list.forEach(item => {
              item.childList = false
            })
            this.orderList = res.data.list
            this.total = res.data.count || 0
          }).catch(err => {
            if (this.$axios.isCancel(err)) {
              console.log('Request canceled:', err.message);
            } else {
              console.error('Error fetching orders:', err);
            }
            this.orderList = [];
            this.total = 0;
          })
        }else{
          return this.$axios.get('/api/order/list',{
            params:{
              status: this.orderStatus == -1000 ? -1 : this.orderStatus-1,
              page:this.page,
              limit:this.limit,
              paid: 2
            },
            cancelToken: this.cancelTokenSource.token
          }).then(res => {
            if (!res || !res.data || !res.data.list) {
              this.orderList = [];
              this.total = 0;
              return;
            }
            res.data.list.forEach(item => {
              item.childList = false
            })
            this.orderList = res.data.list
            this.total = res.data.count || 0
          }).catch(err => {
            if (this.$axios.isCancel(err)) {
              console.log('Request canceled:', err.message);
            } else {
              console.error('Error fetching orders:', err);
            }
            this.orderList = [];
            this.total = 0;
          })
        }

      },
      //待付款订单列表
      getUnPayList(){
        // 创建新的取消令牌
        this.cancelTokenSource = this.$axios.CancelToken.source();

        return this.$axios.get('/api/order/group_order_list',{
          params:{
            page:this.page,
            limit:this.limit
          },
          cancelToken: this.cancelTokenSource.token
        }).then(res => {
          // 添加数据验证，防止访问 undefined
          if (!res || !res.data || !res.data.list) {
            this.orderList = [];
            this.total = 0;
            return;
          }

          this.orderList = res.data.list;
          this.orderList.forEach(item => {
							let sku_num = 0;
							// 确保 orderList 存在且是数组
							if (Array.isArray(item.orderList)) {
								item.orderList.forEach(sku => {
									// 确保 orderProduct 存在且是数组
									if (Array.isArray(sku.orderProduct)) {
										sku_num += sku.orderProduct.length;
									}
								});
							}
							item.sku_num = sku_num;
          });

          this.total = res.data.count || 0;
        }).catch(err => {
          // 处理请求被取消或其他错误
          if (this.$axios.isCancel(err)) {
            console.log('Request canceled:', err.message);
          } else {
            console.error('Error fetching unpaid orders:', err);
          }
          this.orderList = [];
          this.total = 0;
        })
      },
      getCanceledList() {
        this.cancelTokenSource = this.$axios.CancelToken.source();

        return this.$axios.get('/api/order/cancelLst', {
          params: {
            page: this.page,
            limit: this.limit
          },
          cancelToken: this.cancelTokenSource.token
        }).then(res => {
          if (!res || !res.data || !res.data.list) {
            this.orderList = [];
            this.total = 0;
            return;
          }
          this.orderList = this.normalizeOrderItems(res.data.list);
          this.total = res.data.count || 0;
        }).catch(err => {
          if (this.$axios.isCancel(err)) {
            console.log('Request canceled:', err.message);
          } else {
            console.error('Error fetching canceled orders:', err);
          }
          this.orderList = [];
          this.total = 0;
        });
      },
      handleClose(){
        this.dialogVisible = false
        this.reason = ''
        this.fileList = []
      },
      // 取消订单
      cancelOrder(item,index){
        this.$confirm(this.$t('user.cancel_msg'), this.$t('user.tips'), {
          confirmButtonText: this.$t('goods.determine'),
          cancelButtonText: this.$t('goods.cancel'),
          type: 'warning'
        }).then(res=>{
          this.$axios.post('/api/order/cancel/'+item.group_order_id).then(data=>{
            this.getUnPayList()
            this.getNumber()
            return Message.success(data.message)
          })
        }).catch(() => {})
      },
      // 申请退款
      applyRefund(item, index){
        console.log(item);
        this.refunds = {
          item: item,
          index: index
        }
        this.dialogVisible = true
      },
      bindSubmit(){
        let parms = {
        	refund_message: this.reason,
        	pics: this.fileList,
        	refund_type: this.refund_type
        }

        if(!this.reason){
          return this.$message.error(this.$t('other.refund_reason'));
        }

        if(this.fileList.length == 0){
          return this.$message.error(this.$t('refunded.upload_msg'));
        }

        if(this.refunds.item.pay_type == 9){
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



        let pid = this.refunds.item.orderProduct[0].cart_info.product.product_id

        this.$axios.post('/api/refund/apply/' + this.refunds.item.order_id, parms).then(data=>{
          this.dialogVisible = false
          this.getUnPayList()
          this.getNumber()
          return Message.success(data.message)
        })
      },
      // 查看详情
      goDetail(item){
        if(this.orderStatus === 0 || item.step === 1){
            this.$router.push({
                path: `/order_stay_detail`,
                query:{
                    orderId:item.group_order_id,
                    paid:0
                }
            })
        }else{
            this.$router.push({
                path: `/order_detail`,
                query:{
                    orderId:item.order_id,
                    paid:2
                }
            })
        }

      },
      // 去评价
      goEvaluation(item){
        // 获取第一个商品的order_product_id
        const orderProductId = item.orderProduct && item.orderProduct[0] && item.orderProduct[0].order_product_id;
        if (!orderProductId) {
          console.error('订单商品没有order_product_id字段', item);
          return this.$message.error(this.$t('user.order_error') || '订单数据异常');
        }

        this.$router.push({
          path: `/evaluation`,
          query:{
            unique: orderProductId,
            order_id: item.order_id
          }
        })
      },
      // 去退款
      goRefound(item){
        this.$router.push({
          path: `/refund_confirm`,
          query:{
            orderId:item.order_id
          }
        })
      },
      // 去物流
      goLogistics(item){
        this.$router.push({
          path: `/logistics`,
          query:{
            orderId:item.order_id
          }
        })
      },
      // 确认收货
      confirmOrder(item, index){
          let that = this;
          this.$confirm(that.$t('user.receiving_msg'), that.$t('user.tips'), {
            confirmButtonText: this.$t('goods.determine'),
            cancelButtonText: this.$t('goods.cancel'),
            type: 'warning'
          }).then(res=>{
            this.$axios.post('/api/order/take/'+item.order_id).then(data=>{
                that.orderList.splice(index, 1);
                that.getNumber();
                that.getList();
                return Message.success(data.message)
            })
        }).catch(() => {})
      },
      // 分页点击
      bindPageCur(data){
        // 取消之前的请求
        if (this.cancelTokenSource) {
          this.cancelTokenSource.cancel('切换分页，取消之前的请求');
        }

        this.page = data
        this.loadCurrentList();
        this.$nextTick(() => {
          this.initImageLazyLoad();
        });
      },
      initImageLazyLoad() {
        if (process.client && 'IntersectionObserver' in window) {
          if (this._imageObserver) {
            this._imageObserver.disconnect();
          }
          this.$nextTick(() => {
            const lazyImages = document.querySelectorAll('.order-list .order-content img');
            if (lazyImages.length === 0) return;

            const imageObserver = new IntersectionObserver((entries) => {
              entries.forEach(entry => {
                if (entry.isIntersecting) {
                  const img = entry.target;
                  const src = img.src || img.getAttribute('data-src');
                  if (src && !img.dataset.loaded) {
                    img.dataset.loaded = 'true';
                    img.classList.add('lazy-loading');
                    const tempImage = new Image();
                    tempImage.onload = () => {
                      img.src = src;
                      img.classList.remove('lazy-loading');
                      img.classList.add('lazy-loaded');
                    };
                    tempImage.src = src;
                  }
                  imageObserver.unobserve(img);
                }
              });
            }, { rootMargin: '100px', threshold: 0.01 });

            lazyImages.forEach(img => imageObserver.observe(img));
            this._imageObserver = imageObserver;
          });
        }
      },
      // 立即支付
      goBuy(item){
        console.log("123456")
        this.$router.push({
          path:'/payment',
          query:{
            result:item.group_order_id,
            paid:0
          }
        })
      },
      goBuy_final(item){
        this.$router.push({
          path:'/payment',
          query:{
            result:item.group_order_id,
            paid:2
          }
        })
      },
      goBuy_clearance(item){
        this.$router.push({
          path:'/payment',
          query:{
            result:item.group_order_id,
            paid:2
          }
        })
      },
    }
  }
</script>

<style lang="scss" scoped>
/* ========== Order recovery ========== */
.order-recovery-panel {
  @apply bg-white border border-orange-100 rounded-lg px-4 py-4 md:px-6 md:py-5;
  box-shadow: 0 8px 20px rgba(252, 120, 14, 0.08);
}

.recovery-main {
  @apply flex flex-col md:flex-row md:items-center md:justify-between gap-4;
}

.recovery-copy {
  @apply min-w-0;
}

.recovery-title {
  @apply text-base md:text-lg font-semibold text-gray-800;
}

.recovery-desc {
  @apply mt-1 text-xs md:text-sm text-gray-500 leading-5;
}

.recovery-actions {
  @apply flex flex-col sm:flex-row gap-2 md:gap-3 flex-shrink-0;
}

.recovery-btn {
  @apply inline-flex items-center justify-center gap-2;
}

.recovery-search {
  @apply mt-4 pt-4 border-t border-gray-100;
}

.recovery-search-form {
  @apply flex flex-col md:flex-row gap-3;

  ::v-deep .el-input {
    @apply flex-1;
  }
}

.recovery-search-btn {
  @apply inline-flex items-center justify-center;
  min-width: 120px;
}

.recovery-results {
  @apply mt-4;
}

.recovery-loading,
.recovery-empty {
  @apply text-sm text-gray-500;
}

.recovery-result-count {
  @apply text-sm text-gray-600 mb-3;

  strong {
    color: #fc780e;
  }
}

.recovery-result-list {
  @apply space-y-2;
}

.recovery-result-item {
  @apply flex items-center justify-between gap-3 rounded border border-gray-100 bg-gray-50 px-3 py-3;
}

.recovery-result-info {
  @apply min-w-0 flex-1;
}

.recovery-result-sn {
  @apply text-sm font-medium text-gray-800 truncate;
}

.recovery-result-meta {
  @apply mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500;
}

.recovery-detail-btn {
  @apply text-sm font-medium bg-transparent border-none cursor-pointer whitespace-nowrap;
  color: #fc780e;
}

.btn-primary:disabled,
.btn-secondary:disabled {
  @apply opacity-60 cursor-not-allowed;
}

@media (max-width: 640px) {
  .order-recovery-panel {
    @apply px-3 py-4;
  }

  .recovery-actions,
  .recovery-btn,
  .recovery-search-btn {
    @apply w-full;
  }

  .recovery-result-item {
    @apply items-start;
  }
}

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
