<template>
  <div class="checkout-page min-h-screen bg-[#F9F9F9]">
    <!-- 自定义加载动画 -->
    <div v-if="showLoading" class="custom-loading-overlay">
      <div class="loading-content">
        <div class="dot-spinner">
          <div class="dot-spinner__dot"></div>
          <div class="dot-spinner__dot"></div>
          <div class="dot-spinner__dot"></div>
          <div class="dot-spinner__dot"></div>
          <div class="dot-spinner__dot"></div>
          <div class="dot-spinner__dot"></div>
          <div class="dot-spinner__dot"></div>
          <div class="dot-spinner__dot"></div>
        </div>
        <div class="loading-text">{{$t('other.processing')}}</div>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <!-- Breadcrumb -->
      <div class="hidden lg:flex items-center gap-1 text-sm text-[#666] mb-4">
        <nuxt-link class="cursor-pointer hover:text-[#FF6B35] transition-colors" to="/">{{$t('goods.index')}}</nuxt-link>
        <i class="el-icon-arrow-right text-xs mx-1.5 text-gray-400"></i>
        <span v-if="!news" class="cursor-pointer hover:text-[#FF6B35] transition-colors" @click="$router.push('/shopping_cart')">{{$t('home.cart')}}</span>
        <i v-if="!news" class="el-icon-arrow-right text-xs mx-1.5 text-gray-400"></i>
        <span class="text-gray-900">{{$t('order.sub_order')}}</span>
      </div>

      <section v-if="shippingProgress.visible" class="checkout-shipping" aria-live="polite">
        <div class="checkout-shipping__title">
          <i class="el-icon-truck" aria-hidden="true"></i>
          <span>{{ $t('checkout.free_shipping_title', { amount: formatFreeShippingAmount(shippingProgress.threshold) }) }}</span>
        </div>
        <div class="checkout-shipping__track" role="progressbar" :aria-label="$t('checkout.free_shipping_title', { amount: formatFreeShippingAmount(shippingProgress.threshold) })" :aria-valuenow="shippingProgress.percent" aria-valuemin="0" aria-valuemax="100">
          <span :style="{ width: shippingProgress.percent + '%' }"></span>
        </div>
        <p>{{ !shippingProgress.loaded ? $t('checkout.free_shipping_calculating') : shippingProgress.qualified ? $t('checkout.free_shipping_qualified') : shippingProgress.verify ? $t('checkout.free_shipping_verify') : $t('checkout.free_shipping_remaining', { amount: formatFreeShippingAmount(shippingProgress.remaining) }) }}</p>
      </section>

      <div class="checkout-payment-quick-access">
        <checkout-payment-methods
          :value="currentPay"
          :compact="true"
          :disabled="submittingOrder"
          @request-change="scrollToPaymentError('paymentSection')"
        />
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 checkout-grid">
        <!-- 左侧主要内容区 -->
        <div class="lg:col-span-2 space-y-4 checkout-main">

          <!-- 收货地址 -->
          <div ref="addressSection" class="address-card checkout-order-address bg-white border border-gray-200 rounded-lg shadow-sm">
            <div class="address-card__header px-5 py-3 bg-gray-50 border-b border-gray-200 rounded-t-lg flex items-center justify-between gap-2">
              <h2 class="text-sm font-medium text-gray-900">{{$t('order.address')}}</h2>
              <button v-if="addressList.length > 0 && !showAddForm" @click="addAddress"
                      class="address-card__add-btn whitespace-nowrap">
                <i class="el-icon-plus" aria-hidden="true"></i>
                <span>{{$t('user.add_new_address')}}</span>
                <i class="el-icon-arrow-right address-card__add-arrow" aria-hidden="true"></i>
              </button>
            </div>

            <!-- 已有地址列表 -->
            <div v-if="!showAddForm && addressList.length > 0" class="address-card__body address-card__list p-5">
              <div class="address-card__grid">
                <button
                  v-for="entry in visibleAddressEntries"
                  :key="entry.item.address_id || entry.index"
                  type="button"
                  @click="tapCurrent(entry.index,entry.item)"
                  class="address-card__item"
                  :class="{ 'address-card__item--active': current === entry.index }"
                >
                  <div class="address-card__item-main">
                    <div class="address-card__item-topline">
                      <span class="address-card__recipient">{{ entry.item.real_name }} {{ entry.item.last_name }}</span>
                      <span class="address-card__phone">{{ entry.item.phone }}</span>
                    </div>
                    <p class="address-card__location">
                      {{entry.item.street}} {{entry.item.external_number}}, {{entry.item.detail}}, {{entry.item.district}}, {{entry.item.city}}, {{entry.item.province}} {{entry.item.post_code}}
                    </p>
                  </div>
                  <div class="address-card__item-side">
                    <span v-if="entry.item.is_default == 1" class="address-card__default-tag">{{$t('user.default')}}</span>
                    <span class="address-card__selected-mark" aria-hidden="true">
                      <span class="address-card__selected-dot"></span>
                    </span>
                  </div>
                </button>
              </div>
              <div v-if="shouldCollapseAddressList" class="address-card__toggle-row">
                <button type="button" class="address-card__toggle-btn" @click="toggleAddressList">
                  <span>{{addressListExpanded ? $t('order.hide_address') : $t('order.show_address')}}</span>
                  <i :class="addressListExpanded ? 'el-icon-arrow-up' : 'el-icon-arrow-down'" aria-hidden="true"></i>
                </button>
              </div>
            </div>

            <!-- 添加地址表单 -->
            <div v-if="showAddForm || addressList.length === 0" class="address-card__body address-card__form p-4 sm:p-5">
              <div class="mb-4 flex items-center justify-between">
                <h3 class="text-sm font-medium text-gray-900">
                  {{addressList.length > 0 ? $t('user.add_new_address') : $t('user.add_address')}}
                </h3>
                <button v-if="addressList.length > 0" @click="handleClose" class="text-gray-400 hover:text-gray-600">
                  <i class="el-icon-close"></i>
                </button>
              </div>

              <el-form ref="addressForm" :model="formData" :rules="formRules" class="address-form">
                <el-form-item prop="full_name" class="mb-6">
                  <el-input v-model="formData.full_name" maxlength="100" :placeholder="$t('user.full_name')" size="small"></el-input>
                </el-form-item>

                <!-- 电话和邮箱 -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                  <el-form-item prop="phone">
                    <el-input
                      v-model="formData.phone"
                      :placeholder="$t('user.phone')"
                      :class="{ 'phone-input--invalid': phoneTouched && isPhoneFormatInvalid }"
                      :aria-invalid="phoneTouched && isPhoneFormatInvalid ? 'true' : 'false'"
                      @input="handlePhoneChange"
                      @blur="validatePhoneOnBlur"
                      @keypress.native="handlePhoneInput"
                      maxlength="10"
                      size="small"
                    >
                      <template slot="prepend">{{areaCode}}</template>
                    </el-input>
                  </el-form-item>
                  <el-form-item prop="email">
                    <el-input v-model="formData.email" type="email" :placeholder="$t('inquiry.input_email')" size="small"></el-input>
                  </el-form-item>
                </div>

                <!-- 邮编（优先输入，自动填充地址） -->
                <div class="mb-6">
                  <el-form-item prop="post_code">
                    <div class="postcode-input-wrapper">
                      <el-input
                        v-model="formData.post_code"
                        :placeholder="$t('user.postcode_msg')"
                        maxlength="5"
                        size="small"
                        @input="handlePostCodeInput"
                        @keypress.native="handlePostCodeKeypress"
                        :class="{ 'is-loading': postCodeLoading }"
                      >
                        <i v-if="postCodeLoading" slot="suffix" class="el-icon-loading"></i>
                        <i v-else-if="postCodeStatus === 'success'" slot="suffix" class="el-icon-success text-green-500"></i>
                        <i v-else-if="postCodeStatus === 'error'" slot="suffix" class="el-icon-warning text-orange-500"></i>
                      </el-input>
                      <div v-if="postCodeStatus === 'error' && postCodeMessage" class="postcode-message text-orange-600">
                        {{ postCodeMessage }}
                      </div>
                    </div>
                  </el-form-item>
                </div>

                <!-- 州、城市、区 -->
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                  <el-form-item prop="selectedState">
                    <el-select
                      ref="stateSelect"
                      v-model="formData.selectedState"
                      :placeholder="$t('user.state')"
                      @change="handleStateChange"
                      @focus="handleSelectFocus('state')"
                      @visible-change="handleSelectVisibleChange($event, 'state')"
                      :filterable="!isMobile"
                      size="small"
                      class="w-full"
                    >
                      <el-option
                        v-for="state in mexicoStates"
                        :key="state.id"
                        :label="state.name"
                        :value="state.id"
                      ></el-option>
                    </el-select>
                  </el-form-item>
                  <el-form-item prop="selectedCity">
                    <el-select
                      ref="citySelect"
                      v-model="formData.selectedCity"
                      :placeholder="$t('user.city_msg')"
                      @change="handleCityChange"
                      @focus="handleSelectFocus('city')"
                      @visible-change="handleSelectVisibleChange($event, 'city')"
                      :filterable="!isMobile"
                      :disabled="!formData.selectedState"
                      size="small"
                      class="w-full"
                    >
                      <el-option
                        v-for="city in availableCities"
                        :key="city.id"
                        :label="city.name"
                        :value="city.id"
                      ></el-option>
                    </el-select>
                  </el-form-item>
                  <el-form-item prop="selectedStreet">
                    <el-select
                      v-model="formData.selectedStreet"
                      :placeholder="$t('user.street_select') || 'Seleccionar Colonia'"
                      @change="handleStreetChange"
                      :filterable="!isMobile"
                      :disabled="availableStreets.length === 0"
                      size="small"
                      class="w-full"
                    >
                      <el-option
                        v-for="street in availableStreets"
                        :key="street.id"
                        :label="street.name"
                        :value="street.id"
                      ></el-option>
                    </el-select>
                  </el-form-item>
                </div>

                <!-- 街道、门牌号 -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                  <el-form-item prop="street">
                    <el-input type="text" v-model="formData.street" :placeholder="$t('user.street_msg')" size="small"></el-input>
                  </el-form-item>
                  <el-form-item prop="external_number">
                    <el-input type="text" v-model="formData.external_number" :placeholder="$t('user.external_number')" size="small"></el-input>
                  </el-form-item>
                </div>

                <!-- 详细地址 -->
                <el-form-item prop="con" class="mb-6">
                  <el-input type="textarea" rows="2" v-model="formData.con" :placeholder="$t('user.address_detail')" size="small"></el-input>
                </el-form-item>

                <!-- 设为默认 -->
                <el-form-item class="mt-2 mb-5">
                  <el-checkbox v-model="formData.checked">{{$t('user.set_default')}}</el-checkbox>
                </el-form-item>

                <!-- 操作按钮 -->
                <div class="flex gap-3 justify-end">
                  <button v-if="addressList.length > 0" @click="handleClose" type="button" class="form-btn form-btn-cancel">
                    {{$t('user.cancel')}}
                  </button>
                </div>
              </el-form>
            </div>
          </div>

          <!-- 商品清单 -->
          <div class="checkout-order-items bg-white border border-gray-200 rounded-lg shadow-sm">
            <div class="px-5 py-3 bg-gray-50 border-b border-gray-200 rounded-t-lg">
              <h2 class="text-sm font-medium text-gray-900">{{$t('order.order_detail')}}</h2>
            </div>

            <div class="divide-y divide-gray-200">
              <div v-for="(item, index) in cartInfo" :key="index" class="p-4">
                <!-- 店铺名称 -->
                <div class="flex items-center gap-2 mb-3">
                  <span class="font-medium text-gray-900 text-sm">{{ item.mer_name }}</span>
                </div>

                <!-- 商品列表 -->
                <div class="space-y-3 mb-4">
                  <div v-for="(itemn, indexn) in item.list" :key="indexn" class="flex gap-4 p-3 rounded-lg bg-gray-50">
                    <img :src="itemn.productAttr && itemn.productAttr.image ? itemn.productAttr.image : itemn.product.image"
                         class="w-20 h-20 object-cover rounded border border-gray-200 flex-shrink-0">
                    <div class="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <h4 class="text-sm font-medium text-gray-900 mb-1.5 line-clamp-2 leading-snug">
                          {{ itemn.product.store_name }}
                        </h4>
                        <p v-if="getDisplaySku(itemn)" class="text-xs text-gray-500 bg-gray-100 inline-block px-2 py-0.5 rounded">
                          {{ getDisplaySku(itemn) }}
                        </p>
                      </div>
                      <div v-if="itemn.undelivered && addressInfo.real_name"
                           class="flex items-center gap-1 text-xs text-red-600 mt-1">
                        <i class="el-icon-warning-outline"></i>
                        <span>{{$t('order.not_support_delivery')}}</span>
                      </div>
                    </div>
                    <div class="text-right flex-shrink-0 flex flex-col justify-between items-end">
                      <div class="text-base font-semibold text-gray-900">
                        {{ formatMoney(linePricing(itemn, orderClass).unit) }}
                      </div>
                      <div class="text-sm text-gray-600">
                        x{{ itemn.cart_num }}
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 优惠券 -->
                <div v-if="!item.order.order_type && availableCoupons(item, item.coupon).length" class="border-t border-gray-200 pt-4 mb-4">
                  <div class="flex items-center gap-2 mb-3">
                    <svg class="w-5 h-5 text-[#E93323] flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z"></path>
                      <path fill-rule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clip-rule="evenodd"></path>
                    </svg>
                    <span class="text-sm text-gray-900 font-medium">{{$t('order.use_coupons')}}</span>
                  </div>
                  <div class="flex flex-wrap gap-2">
                    <button v-for="couponItem in availableCoupons(item, item.coupon)" :key="couponItem.coupon_user_id || couponItem.coupon_id"
                         type="button"
                         :aria-pressed="Boolean(isSelected(item.mer_id, couponItem.coupon_user_id))"
                         :disabled="!canUseCoupon(item, couponItem) || submittingOrder"
                         @click="canUseCoupon(item, couponItem) && selectCoupon(item.mer_id, couponItem.coupon_user_id)"
                         class="relative inline-flex flex-wrap items-center border-2 rounded-md shadow-sm transition-all text-left"
                         :class="[
                           canUseCoupon(item, couponItem) ? 'cursor-pointer hover:shadow-md' : 'opacity-50 cursor-not-allowed',
                           isSelected(item.mer_id, couponItem.coupon_user_id) ? 'border-[#E93323] bg-red-50' : 'border-gray-300 bg-white'
                         ]">
                      <span v-if="isSelected(item.mer_id, couponItem.coupon_user_id)" class="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#00A650] flex items-center justify-center z-10">
                        <i class="el-icon-check text-white text-xs"></i>
                      </span>
                      <span class="px-3 py-2 text-xs font-semibold" :class="canUseCoupon(item, couponItem) ? 'text-[#E93323]' : 'text-gray-400'">
                        −{{ formatMoney(moneyCents(couponItem.coupon_price)) }} · {{ couponCondition(couponItem) }}
                      </span>
                    </button>
                  </div>
                </div>

              </div>
            </div>
            <div class="checkout-mobile-order-summary lg:hidden">
              <div v-if="open_integral && order_type == 0" class="checkout-mobile-order-summary__points">
                <label class="flex items-center cursor-pointer">
                  <input type="checkbox" :checked="use_integral" @change="changeIntegral" class="w-4 h-4 text-[#FF6B35] rounded focus:ring-[#FF6B35]">
                  <span class="ml-2 text-sm text-gray-900">{{$t('order.deduction_integral')}}</span>
                </label>
                <div v-if="use_integral && userInfo.integral > 0" class="mt-2 text-sm text-gray-600">
                  {{$t('order.use_integral')}}{{integral_count}} (-MXN${{integral_price}})
                </div>
              </div>
              <div class="checkout-mobile-order-summary__body">
                <div class="flex justify-between text-sm mb-2">
                  <span class="text-gray-600">{{$t('goods.number')}}</span>
                  <span class="text-gray-900">{{ totalNum }} {{$t('chat.goods_num')}}</span>
                </div>
                <checkout-amount-summary
                  :pricing="checkoutPricing"
                  :ref-code="refCode"
                  :ref-code-applied="refCodeReady && Boolean(refCode && refCode.trim())"
                  :code-disabled="submittingOrder"
                  :has-address="Boolean(addressId)"
                  :is-deposit="orderClass == 2"
                  :deposit-rate="pay_start"
                  @update:ref-code="setRefCode"
                  @apply-code="applyRefCode"
                />
                <div v-if="pricingResponse && !checkoutPricing.consistent" role="alert" class="text-sm text-red-600 mt-3">
                  <p>{{ $t('checkout.pricing_error') }}</p>
                  <button type="button" class="underline mt-1" @click="getConfirm({ redirectOnError: false }).catch(() => null)">{{ $t('checkout.refresh_pricing') }}</button>
                </div>
              </div>
            </div>
          </div>

          <section ref="paymentSection" class="checkout-order-payment bg-white border border-gray-200 rounded-lg shadow-sm p-4 sm:p-5 payment-section" :class="{'payment-error': showPaymentError}" :key="showPaymentError">
            <checkout-payment-methods v-model="currentPay" :disabled="submittingOrder" @change="showPaymentError = false" />
            <checkout-trust :value="currentPay" />
            <div v-if="currentPay===5" class="inline-form-note mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
              {{ $t('other.visa_credit_only_notice_prefix') }}
              <span class="font-semibold text-[#FF6B35]">Mercado Pago</span>
              {{ $t('other.visa_credit_only_notice_middle') }}
              <span class="font-semibold text-[#FF6B35]">SPEI</span>
              {{ $t('other.visa_credit_only_notice_suffix') }}
            </div>
            <div v-else-if="currentPay===2" class="inline-form-note mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
              {{ $t('other.mercado_pago_notice') }}
            </div>
            <div v-else-if="currentPay===6" class="inline-form-note mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
              {{ $t('other.oxxo_notice') }}
            </div>
            <div v-else-if="currentPay===4" class="inline-form-note mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
              {{ $t('other.spei_notice') }}
            </div>
            <div v-else-if="currentPay===3" class="inline-form-note mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
              {{ $t('other.paypal_notice') }}
            </div>

            <div v-if="currentPay===4" ref="offlinePaymentSection" class="mt-4 border-t border-gray-200 pt-4">
              <div ref="bankField" class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">{{$t('other.input_pay_account')}}</label>
                <el-select v-model="cur_bank" size="medium" class="w-full" :loading="bankLoading">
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
              <div v-else class="bg-gray-50 rounded-lg p-4 mb-4 text-sm text-gray-500">
                {{ bankLoading ? $t('other.processing') : $t('other.select_payment_method') }}
              </div>
              <div ref="voucherField">
                <label class="block text-sm font-medium text-gray-700 mb-3 text-center">{{$t('other.pay_voucher')}}</label>
                <div class="flex justify-center">
                  <el-upload :action="upLoadUrl" :headers="myHeaders" :show-file-list="true" :limit="1" list-type="picture-card" :on-success="handleSuccess" :on-remove="handleRemove" :before-upload="beforeUpload" class="upload-center upload-hide-tip">
                    <div class="flex flex-col items-center justify-center py-2">
                      <i class="el-icon-upload text-3xl text-gray-400 mb-2"></i>
                      <span class="text-xs text-gray-600">{{$t('inquiry.upload_picture')}}</span>
                    </div>
                  </el-upload>
                </div>
              </div>
            </div>
          </section>

          <div class="checkout-mobile-actions lg:hidden">
            <button @click="SubOrder($event)"
                    :disabled="submittingOrder || !checkoutPricing.consistent || Boolean(confirmRequestPromise)"
                    class="checkout-mobile-actions__pay"
                    :class="{'button-shake': showPaymentError}">
              {{$t('checkout.pay_now')}}
            </button>
            <nuxt-link to="/goods_list" class="checkout-mobile-actions__continue">
              <i class="el-icon-arrow-left" aria-hidden="true"></i>
              {{ $t('checkout.continue_shopping') }}
            </nuxt-link>
          </div>

          <!-- 支付定金滑块 -->
          <div v-if="orderClass == 2" class="checkout-order-deposit bg-white border border-gray-200 rounded-lg shadow-sm p-5">
            <h3 class="font-medium text-gray-900 mb-4">{{$t('other.chose_pay_start')}}</h3>
            <el-slider v-model="pay_start" @change="payChange" :step="10" :min="20" :max="100"
                       :marks="marks" show-stops show-tooltip></el-slider>
          </div>
        </div>

        <!-- 右侧订单摘要 -->
        <div class="lg:col-span-1 checkout-sidebar">
          <div class="order-summary-sticky sticky top-4">
            <div class="order-summary-card checkout-order-summary bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
              <!-- 积分抵扣 -->
              <div v-if="open_integral && order_type == 0" class="px-5 py-4 border-b border-gray-200">
                <label class="flex items-center cursor-pointer">
                  <input type="checkbox" :checked="use_integral" @change="changeIntegral"
                         class="w-4 h-4 text-[#FF6B35] rounded focus:ring-[#FF6B35]">
                  <span class="ml-2 text-sm text-gray-900">{{$t('order.deduction_integral')}}</span>
                </label>
                <div v-if="use_integral && userInfo.integral > 0" class="mt-2 text-sm text-gray-600">
                  {{$t('order.use_integral')}}{{integral_count}} (-MXN${{integral_price}})
                </div>
              </div>

              <!-- 价格明细 -->
              <div class="px-5 py-4 space-y-2.5">
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">{{$t('goods.number')}}</span>
                  <span class="text-gray-900">{{ totalNum }} {{$t('chat.goods_num')}}</span>
                </div>
                <checkout-amount-summary
                  :pricing="checkoutPricing"
                  :ref-code="refCode"
                  :ref-code-applied="refCodeReady && Boolean(refCode && refCode.trim())"
                  :code-disabled="submittingOrder"
                  :has-address="Boolean(addressId)"
                  :is-deposit="orderClass == 2"
                  :deposit-rate="pay_start"
                  @update:ref-code="setRefCode"
                  @apply-code="applyRefCode"
                />
                <div v-if="pricingResponse && !checkoutPricing.consistent" role="alert" class="text-sm text-red-600">
                  <p>{{ $t('checkout.pricing_error') }}</p>
                  <button type="button" class="underline mt-1" @click="getConfirm({ redirectOnError: false }).catch(() => null)">{{ $t('checkout.refresh_pricing') }}</button>
                </div>
              </div>

              <!-- 总计和提交 -->
              <div class="px-5 py-4 bg-gray-50 border-t border-gray-200">
                <button @click="SubOrder($event)"
                        :disabled="submittingOrder || !checkoutPricing.consistent || Boolean(confirmRequestPromise)"
                        class="w-full bg-[#FF6B35] hover:bg-[#E85A2B] text-white py-3 rounded-md font-medium transition disabled:bg-gray-400 disabled:cursor-not-allowed"
                        :class="{'button-shake': showPaymentError}">
                  {{$t('checkout.pay_now')}}
                </button>
                <nuxt-link to="/goods_list" class="checkout-continue">
                  <i class="el-icon-arrow-left" aria-hidden="true"></i>
                  {{ $t('checkout.continue_shopping') }}
                </nuxt-link>
              </div>
            </div>
          </div>
        </div>
      </div>
      <checkout-recommendations :products="checkoutProducts" :order-class="orderClass" />
    </div>
  </div>
</template>

<script>
import {Message} from 'element-ui';
import country from '@/plugins/country'
import mexicoAddressService from '@/plugins/mexico-address-service'
import { getAffiliatePayload } from '@/utils/influencer'
import { getAccountUid as resolveAccountUid } from '@/utils/account-switch'
import { formatPhoneForEvent } from '@/utils/facebook-match'
import CheckoutAmountSummary from '@/components/CheckoutAmountSummary.vue'
import CheckoutPaymentMethods from '@/components/CheckoutPaymentMethods.vue'
import CheckoutTrust from '@/components/CheckoutTrust.vue'
import CheckoutRecommendations from '@/components/CheckoutRecommendations.vue'
import { checkoutShippingProgress, formatFreeShippingAmount as formatFreeShippingAmountValue } from '@/utils/checkout-experience'
import { buildCheckoutPricing, checkoutLinePrice, formatCheckoutMoney, toCents, appliedCouponIds, normalizeCouponState, canApplyCheckoutCoupon, toggleCheckoutCoupon, checkoutDepositCents } from '@/utils/checkout-pricing'
import { prepareCheckoutCoupons } from '@/utils/coupon-display'

export default {
  name: "order_confirm",
  auth: "guest",
  layout: 'checkout',
  components: { CheckoutAmountSummary, CheckoutPaymentMethods, CheckoutTrust, CheckoutRecommendations },
  data() {
    return {
      isMobile: false, // 是否移动端
      ttInitiateCheckoutSent: false,
      ttAddPaymentInfoSent: false,
      fbInitiateCheckoutSent: false,
      fbAddPaymentInfoSent: false,
      selectClickedState: {
        state: false, // 州下拉框是否已被点击过
        city: false   // 城市下拉框是否已被点击过
      },
      postCodeLoading: false, // 邮编查询中
      postCodeStatus: '', // 邮编查询状态: success/error/''
      postCodeMessage: '', // 邮编查询提示信息
      mexicoStates: [], // 墨西哥所有州的数据（异步加载）
      mexicoStatesPromise: null,
      availableCities: [], // 根据选中的州过滤的城市列表
      availableStreets: [], // 根据邮编/城市匹配的街道列表
      logistics: [],
      logistic: '',
      orderClass: 1,
      postagePrice: 0,
      showAddForm: false,
      isShowSelect: false,
      formData: {
        full_name: '',
        phone: '',
        con: '',
        checked: false,
        province: 'México',
        post_code: '',
        district: '',
        city: '',
        external_number: '',
        street: '',
        email: '',
        selectedState: '', // 选中的州 ID
        selectedCity: '', // 选中的城市 ID
        selectedStreet: '', // 选中的街道 ID
        stateName: '', // 州名称
        cityName: '', // 城市名称
        streetName: '', // 街道名称
      },
      cityData: {
        pid: 1,
        step: 2,
        list: [],
        con: '',
        province: {},
        city: {},
        county: {},
        district: {}
      },
      cityDataOrg:[],
      addressList: [],
      addressListExpanded: false,
      current: 0,
      news: 1,
      cartInfo: [],
      addressId: 0,
      useIntegral: false,
      couponId: 0,
      subCoupon: {},
      refCode: '',
      refCodeReady: false,
      order_type: '',
      computeData: {},
      userInfo: {},
      mark: {},
      totalNum: 1,
      priceGroup: {},
      totalPrice: 0,
      seckillId: 0,
      isShow:false,
      freight: 0,
      orderStatus: '',
      proPrice: '',
      coupon_price: '',
      addressInfo: {},
      open_integral: 0,
      coupon_number: 0,
      coupon_amount: '',
      integral_count: '',
      use_integral: false,
      integral_price: 0,
      selectedIndex: -1,
      selectedArr: [],
      stepStop: false,
      couponIndex: 0,
      coupon: {
        status: false,
        list: [],
      },
      pay_start:50,
      marks: {
        20: '20%',
        30: '30%',
        40: '40%',
        50: {
          style: {
            color: '#FF6B35'
          },
          label: this.$createElement('strong', '50%')
        },
        60: '60%',
        70: '70%',
        100: '100%',
      },
      deposit_num:0,
      showCountry:false,
      country:country,
      areaCity:country[0].name_en,
      areaCode:country[0].area_code,
      is_change:1,
      currentPay: 2,
      showPaymentError: false,
      phoneTouched: false,
      bankData: [],
      bankLoading: false,
      bankDataPromise: null,
      cur_bank: 0,
      fileList: [],
      upLoadUrl: process.env.BASE_URL + "/api/upload/image/file",
      myHeaders: {},
      showLoading: false,
      logisticsTimer: null,
      userVisitTimer: null,
      pricingResponse: null,
      confirmRequestPromise: null,
      confirmRequestToken: 0,
      submittingOrder: false,
      pendingConfirmStateKey: '',
      lastConfirmedStateKey: ''
    }
  },
  computed: {
    checkoutProducts() {
      return this.cartInfo.reduce((lines, merchant) => lines.concat(merchant.list || []), [])
    },
    shippingProgress() {
      return checkoutShippingProgress(this.checkoutPricing, this.orderClass, Boolean(this.pricingResponse))
    },
    checkoutPricing() {
      return buildCheckoutPricing(this.pricingResponse || {})
    },
    selectedBank() {
      return Array.isArray(this.bankData) ? this.bankData[this.cur_bank] || null : null
    },
    shouldCollapseAddressList() {
      return Array.isArray(this.addressList) && this.addressList.length > 2
    },
    isPhoneFormatInvalid() {
      return !/^\d{10}$/.test(String(this.formData.phone || ''))
    },
    visibleAddressEntries() {
      const list = Array.isArray(this.addressList) ? this.addressList : []
      const entries = list.map((item, index) => ({ item, index }))

      if (!this.shouldCollapseAddressList || this.addressListExpanded) {
        return entries
      }

      const preferredIndexes = []
      if (this.current >= 0 && this.current < list.length) {
        preferredIndexes.push(this.current)
      }

      const defaultIndex = list.findIndex(item => Number(item && item.is_default) === 1)
      if (defaultIndex >= 0) {
        preferredIndexes.push(defaultIndex)
      }

      for (let index = 0; index < list.length; index += 1) {
        preferredIndexes.push(index)
      }

      const visibleIndexes = []
      preferredIndexes.forEach(index => {
        if (visibleIndexes.length < 2 && !visibleIndexes.includes(index)) {
          visibleIndexes.push(index)
        }
      })

      return visibleIndexes
        .sort((left, right) => left - right)
        .map(index => entries[index])
    },
    formRules() {
      // 手机号验证
      const validatePhone = (rule, value, callback) => {
        if (!value) {
          callback(new Error(this.$t('login.phone')))
        } else if (!/^\d{10}$/.test(value)) {
          callback(new Error(this.$t('checkout.phone_invalid')))
        } else {
          callback()
        }
      }

      // 邮箱验证
      const validateEmail = (rule, value, callback) => {
        if (!value) {
          callback(new Error(this.$t('inquiry.input_email')))
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          callback(new Error(this.$t('user.email_format_error')))
        } else {
          callback()
        }
      }

      // 邮政编码验证
      const validatePostCode = (rule, value, callback) => {
        if (!value) {
          callback(new Error(this.$t('user.post_code_alert')))
        } else if (!/^\d{5}$/.test(value)) {
          callback(new Error(this.$t('user.post_code_format_error')))
        } else {
          callback()
        }
      }

      return {
        full_name: [
          { required: true, message: this.$t('user.name_msg'), trigger: 'blur' }
        ],
        phone: [
          { required: true, validator: validatePhone, trigger: ['blur', 'change'] }
        ],
        email: [
          { required: true, validator: validateEmail, trigger: 'blur' }
        ],
        selectedState: [
          { required: true, message: this.$t('user.city_msg_alerter'), trigger: 'change' }
        ],
        selectedCity: [
          { required: true, message: this.$t('user.city_msg_alerter'), trigger: 'change' }
        ],
        street: [
          { required: true, message: this.$t('user.street_alert'), trigger: 'blur' }
        ],
        post_code: [
          { required: true, validator: validatePostCode, trigger: 'blur' }
        ],
        con: [
          { required: true, message: this.$t('user.address_detail_msg'), trigger: 'blur' }
        ],
      }
    }
  },
  watch: {
    currentPay(value) {
      if (value === 4) {
        this.ensureBankData()
      }
    }
  },
  async asyncData({app, query}) {
    let list = {data:{list:[]}};
    let userMsg = {data:{}};
    try{
      [list, userMsg] = await Promise.all([
        app.$axios.get('/api/user/address/lst', {
          params: {
            page: 1,
            limit: 50
          }
        }),
        app.$axios.get('/api/user').catch(() => ({ data: {} }))
      ])
    }catch (e){
    }
    return {
      addressList: Array.isArray(list.data && list.data.list) ? list.data.list : [],
      cartId: query.cartId,
      news: query.new ? 1 : 0,
      bankData: [],
      userInfo: userMsg.data || {},
      logistics: [],
      cur_bank: 0
    }
  },
  fetch({store}) {
    store.commit('isHeader', true);
    store.commit('isFooter', false);
  },
  head() {
    return {
      title: this.$t('order.confirm_order')+"-" + this.$store.state.titleCon
    }
  },
  beforeMount() {
    this.initializeAddressState();
    if (!this.userInfo || !Object.keys(this.userInfo).length) {
      this.getUserInfo();
    }
    // detect mobile layout
    this.checkIsMobile()
  },
  mounted() {
    window.addEventListener('resize', this.checkIsMobile)
    this.scheduleLogisticsLoad()
    this.scheduleUserVisitPing()
    if (this.showAddForm || this.addressList.length === 0) {
      this.loadMexicoStates()
    }
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.checkIsMobile)
    this.logisticsTimer = this.clearDeferredTask(this.logisticsTimer)
    this.userVisitTimer = this.clearDeferredTask(this.userVisitTimer)
  },
  methods: {
    isInternalSkuValue(value) {
      const normalized = typeof value === 'string' ? value.trim() : '';
      if (!normalized) return true;
      return /^[a-f0-9]{10,32}$/i.test(normalized);
    },
    getDisplaySku(item) {
      const productAttrSku = item && item.productAttr ? item.productAttr.sku : '';
      if (productAttrSku) {
        return productAttrSku;
      }

      const fallbackSku = item && item.product_sku ? String(item.product_sku).trim() : '';
      return this.isInternalSkuValue(fallbackSku) ? '' : fallbackSku;
    },
    scheduleDeferredTask(handler, timeout = 1200) {
      if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
        return {
          type: 'idle',
          id: window.requestIdleCallback(handler, { timeout })
        }
      }

      return {
        type: 'timeout',
        id: window.setTimeout(handler, timeout)
      }
    },
    clearDeferredTask(taskRef) {
      if (!taskRef) return null

      if (taskRef.type === 'idle' && typeof window !== 'undefined' && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(taskRef.id)
      } else if (taskRef.type === 'timeout') {
        clearTimeout(taskRef.id)
      }

      return null
    },
    scrollToSection(target, offset = 96) {
      if (typeof window === 'undefined' || !target) return

      const el = target.$el || target
      if (!el || typeof el.getBoundingClientRect !== 'function') return

      const top = Math.max(window.pageYOffset + el.getBoundingClientRect().top - offset, 0)
      window.requestAnimationFrame(() => {
        window.scrollTo({
          top,
          behavior: 'smooth'
        })
      })
    },
    getFirstInvalidFieldWrapper() {
      if (!this.$el) return null

      return this.$el.querySelector('.address-form .el-form-item.is-error')
    },
    getFirstInvalidFieldNode() {
      const wrapper = this.getFirstInvalidFieldWrapper()
      if (!wrapper) return null

      return wrapper.querySelector('[aria-invalid="true"]')
        || wrapper.querySelector('input')
        || wrapper.querySelector('textarea')
        || wrapper.querySelector('.el-input__inner')
    },
    focusFirstInvalidField(invalidFields = {}) {
      if (this.isMobile) return

      this.$nextTick(() => {
        const invalidProps = Object.keys(invalidFields || {})
        if (invalidProps.length > 0) {
          const invalidNode = this.getFirstInvalidFieldNode()
          if (invalidNode && typeof invalidNode.focus === 'function') {
            window.setTimeout(() => {
              try {
                invalidNode.focus({ preventScroll: true })
              } catch (error) {
                invalidNode.focus()
              }
            }, 260)
          }
        }
      })
    },
    scrollToAddressError(invalidFields = {}) {
      this.$nextTick(() => {
        const invalidWrapper = this.getFirstInvalidFieldWrapper()
        this.scrollToSection(invalidWrapper || this.$refs.addressSection, this.isMobile ? 72 : 88)
        this.focusFirstInvalidField(invalidFields)
      })
    },
    scrollToPaymentError(targetRef = 'paymentSection') {
      this.$nextTick(() => {
        this.scrollToSection(this.$refs[targetRef] || this.$refs.paymentSection, this.isMobile ? 72 : 88)
      })
    },
    setSubmittingState(isSubmitting, btn = null) {
      this.submittingOrder = isSubmitting
      this.showLoading = isSubmitting
      if (btn) {
        btn.disabled = isSubmitting
      }
    },
    closePaymentWindow(paymentWindow) {
      if (paymentWindow && !paymentWindow.closed) {
        paymentWindow.close()
      }
    },
    resetOrderSubmission(btn = null, paymentWindow = null) {
      this.setSubmittingState(false, btn)
      this.closePaymentWindow(paymentWindow)
    },
    openPaymentWindow() {
      const paymentWindow = window.open('', '_blank')
      if (!paymentWindow) return null

      paymentWindow.document.write('<html><head><title>Loading...</title></head><body style="margin:0;padding:0;display:flex;align-items:center;justify-content:center;height:100vh;font-family:Arial,sans-serif;"><div style="text-align:center;"><div style="border:4px solid #f3f3f3;border-top:4px solid #FF6B35;border-radius:50%;width:40px;height:40px;animation:spin 1s linear infinite;margin:0 auto 20px;"></div><p style="color:#666;font-size:14px;">Processing payment...</p></div><style>@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}</style></body></html>')
      return paymentWindow
    },
    applyOptimisticAddress(payload, savedId) {
      const optimisticAddress = {
        ...payload,
        address_id: savedId
      }
      const nextAddressList = Array.isArray(this.addressList)
        ? this.addressList
          .filter(item => Number(item.address_id) !== Number(savedId))
          .map(item => payload.is_default ? { ...item, is_default: 0 } : item)
        : []

      this.addressList = [optimisticAddress, ...nextAddressList]
      this.current = 0
      this.addressId = savedId
      this.addressInfo = optimisticAddress
      this.is_change = 1
      return optimisticAddress
    },
    extractAddressIdFromResponse(payload = {}) {
      const candidates = [
        payload && payload.id,
        payload && payload.address_id,
        payload && payload.data && payload.data.id,
        payload && payload.data && payload.data.address_id,
        payload && payload.address && payload.address.id,
        payload && payload.address && payload.address.address_id
      ]

      const matched = candidates
        .map(item => Number(item))
        .find(item => Number.isFinite(item) && item > 0)

      return matched || 0
    },
    normalizeAddressCompareValue(value) {
      return String(value == null ? '' : value)
        .trim()
        .toLowerCase()
    },
    resolveRequestErrorMessage(error, fallbackMessage) {
      return (
        error && error.response && error.response.data && (error.response.data.msg || error.response.data.message)
      ) || (
        error && (error.msg || error.message)
      ) || fallbackMessage
    },
    isSameAddressRecord(item = {}, payload = {}) {
      const keys = [
        'real_name',
        'last_name',
        'phone',
        'external_number',
        'street',
        'detail',
        'post_code',
        'email',
        'district',
        'state',
        'city'
      ]

      return keys.every(key => this.normalizeAddressCompareValue(item[key]) === this.normalizeAddressCompareValue(payload[key]))
    },
    findCreatedAddressId(payload, previousAddressIds = new Set()) {
      if (!Array.isArray(this.addressList) || !this.addressList.length) return 0

      const freshMatch = this.addressList.find(item => {
        const addressId = Number(item && item.address_id)
        return addressId > 0 && !previousAddressIds.has(addressId) && this.isSameAddressRecord(item, payload)
      })

      if (freshMatch && freshMatch.address_id) {
        return Number(freshMatch.address_id)
      }

      const fallbackMatch = this.addressList.find(item => this.isSameAddressRecord(item, payload))
      return Number((fallbackMatch && fallbackMatch.address_id) || 0)
    },
    buildConfirmStateKey() {
      const couponState = normalizeCouponState(this.subCoupon || {})

      return JSON.stringify({
        cartId: String(this.cartId || ''),
        addressId: Number(this.addressId || 0),
        logistic: String(this.logistic || ''),
        useIntegral: Boolean(this.use_integral),
        couponState
      })
    },
    hasFreshConfirmState() {
      return Boolean(
        this.lastConfirmedStateKey &&
        this.lastConfirmedStateKey === this.buildConfirmStateKey() &&
        Array.isArray(this.cartInfo) &&
        this.cartInfo.length
      )
    },
    scheduleLogisticsLoad() {
      if (Array.isArray(this.logistics) && this.logistics.length) return
      if (this.logisticsTimer) return

      this.logisticsTimer = this.scheduleDeferredTask(() => {
        this.logisticsTimer = null
        this.$axios.get('/api/v2/express/lst').then(res => {
          this.logistics = Array.isArray(res.data) ? res.data : []
        }).catch(() => {
          this.logistics = []
        })
      }, 1200)
    },
    ensureBankData() {
      if (Array.isArray(this.bankData) && this.bankData.length) {
        return Promise.resolve(this.bankData)
      }
      if (this.bankDataPromise) return this.bankDataPromise

      this.bankLoading = true
      this.bankDataPromise = this.$axios.get('/api/common/bank').then(res => {
        this.bankData = Array.isArray(res.data) ? res.data : []
        if (this.cur_bank >= this.bankData.length) {
          this.cur_bank = 0
        }
        return this.bankData
      }).catch(() => {
        this.bankData = []
        return []
      }).finally(() => {
        this.bankLoading = false
        this.bankDataPromise = null
      })

      return this.bankDataPromise
    },
    scheduleUserVisitPing() {
      this.userVisitTimer = this.scheduleDeferredTask(() => {
        this.userVisitTimer = null
        this.$axios.get('/api/common/userVisit' + '?page=' + this.$route.fullPath).catch(() => {})
      }, 1800)
    },
    setActiveAddress(preferredAddressId = null) {
      if (!Array.isArray(this.addressList) || this.addressList.length === 0) {
        this.addressInfo = {}
        this.addressId = 0
        this.current = 0
        this.is_change = 1
        return null
      }

      let activeIndex = -1
      if (preferredAddressId) {
        activeIndex = this.addressList.findIndex(item => Number(item.address_id) === Number(preferredAddressId))
      }
      if (activeIndex < 0) {
        const defaultIndex = this.addressList.findIndex(item => item.is_default)
        activeIndex = defaultIndex >= 0 ? defaultIndex : 0
      }

      const activeAddress = this.addressList[activeIndex]
      this.current = activeIndex
      this.addressId = activeAddress.address_id
      this.addressInfo = activeAddress
      this.is_change = 1
      return activeAddress
    },
    initializeAddressState({ preferredAddressId = null, refreshConfirm = true } = {}) {
      const activeAddress = this.setActiveAddress(preferredAddressId)
      if (!refreshConfirm) {
        return Promise.resolve(activeAddress)
      }

      return this.getConfirm({ redirectOnError: false }).catch(() => null)
    },
    async refreshAddressList(preferredAddressId = this.addressId) {
      const res = await this.$axios.get('/api/user/address/lst', {
        params: {
          page: 1,
          limit: 50
        }
      })
      this.addressList = Array.isArray(res.data && res.data.list) ? res.data.list : []
      this.showAddForm = this.addressList.length === 0
      this.addressListExpanded = false
      this.setActiveAddress(preferredAddressId)
      return this.addressList
    },
    syncConfirmForCurrentAddress(options = {}) {
      const { force = false } = options
      if (!this.addressId) {
        return Promise.resolve(null)
      }

      const stateKey = this.buildConfirmStateKey()

      if (!force && this.hasFreshConfirmState()) {
        return Promise.resolve(this.cartInfo)
      }

      if (
        this.confirmRequestPromise &&
        this.pendingConfirmStateKey === stateKey
      ) {
        return this.confirmRequestPromise
      }

      return this.getConfirm(options)
    },
    getTrackingItems() {
      const items = [];
      this.cartInfo.forEach(order => {
        if (Array.isArray(order.list)) items.push(...order.list);
        if (Array.isArray(order.orderProduct)) items.push(...order.orderProduct);
      });
      return items;
    },
    buildOrderTrackingProps() {
      const items = this.getTrackingItems();
      const contentIds = Array.from(new Set(items.map(item =>
        item.product_id || (item.product && item.product.product_id) || (item.cart_info && item.cart_info.product && item.cart_info.product.product_id)
      ).filter(Boolean)));
      const contentNames = Array.from(new Set(items.map(item =>
        (item.product && item.product.store_name) ||
        (item.cart_info && item.cart_info.product && item.cart_info.product.store_name)
      ).filter(Boolean)));
      return {
        content_id: contentIds.join(','),
        content_type: 'product',
        content_name: contentNames.slice(0, 5).join(', '),
        value: this.totalPrice || this.proPrice || 0,
        currency: 'MXN'
      };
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
    buildFacebookUserData(extra = {}) {
      const authUser = (this.$auth && this.$auth.user) || {};
      const email =
        extra.email ||
        this.formData.email ||
        this.addressInfo.email ||
        authUser.email ||
        authUser.mail ||
        authUser.email_address ||
        '';
      const rawPhone =
        extra.phone ||
        this.formData.phone ||
        this.addressInfo.phone ||
        authUser.phone ||
        authUser.mobile ||
        authUser.tel ||
        '';
      const phone = formatPhoneForEvent(
        rawPhone,
        extra.area_code || this.areaCode || this.addressInfo.area_code || '+52'
      );
      const externalId =
        extra.external_id ||
        resolveAccountUid(authUser) ||
        authUser.uid ||
        authUser.user_id ||
        '';
      const fbLoginId = extra.fb_login_id || this.getFacebookLoginId(extra) || this.getFacebookLoginId(authUser);
      const userData = {};

      if (email) userData.email = email;
      if (phone) userData.phone = phone;
      if (externalId) userData.external_id = externalId;
      if (fbLoginId) userData.fb_login_id = fbLoginId;

      return userData;
    },
    trackInitiateCheckout() {
      if (!this.cartInfo || this.cartInfo.length === 0) return;

      if (!this.ttInitiateCheckoutSent) {
        this.ttInitiateCheckoutSent = true;
        this.$ttEvent('InitiateCheckout', this.buildOrderTrackingProps());
      }

      if (!this.fbInitiateCheckoutSent) {
        this.fbInitiateCheckoutSent = true;
        this.$fbEvent('InitiateCheckout', this.buildOrderTrackingProps(), {
          user_data: this.buildFacebookUserData()
        });
      }
    },
    trackAddPaymentInfo() {
      if (!this.ttAddPaymentInfoSent) {
        this.ttAddPaymentInfoSent = true;
        this.$ttEvent('AddPaymentInfo', this.buildOrderTrackingProps());
      }

      if (!this.fbAddPaymentInfoSent) {
        this.fbAddPaymentInfoSent = true;
        this.$fbEvent('AddPaymentInfo', this.buildOrderTrackingProps(), {
          user_data: this.buildFacebookUserData()
        });
      }
    },
    trackPlaceAnOrder(orderId) {
      this.$ttEvent('PlaceAnOrder', this.buildOrderTrackingProps(), {
        event_id: orderId ? `order_${orderId}` : undefined
      });
    },
    // 检测是否为移动端
    checkIsMobile() {
      this.isMobile = window.innerWidth <= 768
    },
    getSelectRef(type) {
      return type === 'state' ? this.$refs.stateSelect : this.$refs.citySelect
    },
    getSelectInput(type) {
      const selectRef = this.getSelectRef(type)
      if (!selectRef || !selectRef.$el) return null
      return selectRef.$el.querySelector('input')
    },
    sanitizeAddressOptions(list) {
      if (!Array.isArray(list)) return []
      return list.filter(item =>
        item &&
        typeof item === 'object' &&
        item.id !== undefined &&
        item.id !== null &&
        item.name
      )
    },
    // 处理下拉框显示/隐藏状态变化
    handleSelectVisibleChange(visible, type) {
      if (!this.isMobile) return
      const input = this.getSelectInput(type)
      if (!input) return

      if (visible) {
        this.selectClickedState[type] = true
        if (input) {
          input.setAttribute('readonly', 'readonly')
          input.blur()
        }
        return
        // 下拉框打开时，如果是第一次点击，阻止键盘弹出
        if (!this.selectClickedState[type]) {
          this.$nextTick(() => {
            const selectRef = type === 'state' ? this.$refs.stateSelect : this.$refs.citySelect
            if (selectRef && selectRef.$el) {
              const input = selectRef.$el.querySelector('input')
              if (input) {
                input.setAttribute('readonly', 'readonly')
                // 设置已点击标记
                this.selectClickedState[type] = true
              }
            }
          })
        } else {
          // 第二次及以后点击，移除 readonly 允许搜索
          const selectRef = type === 'state' ? this.$refs.stateSelect : this.$refs.citySelect
          if (selectRef && selectRef.$el) {
            const input = selectRef.$el.querySelector('input')
            if (input) {
              input.removeAttribute('readonly')
            }
          }
        }
      } else {
        this.selectClickedState[type] = false
        if (input) {
          input.removeAttribute('readonly')
        }
        return
        // 下拉框关闭时，重置点击状态
        this.selectClickedState[type] = false
        // 确保移除 readonly
        const selectRef = type === 'state' ? this.$refs.stateSelect : this.$refs.citySelect
        if (selectRef && selectRef.$el) {
          const input = selectRef.$el.querySelector('input')
          if (input) {
            input.removeAttribute('readonly')
          }
        }
      }
    },
    // 处理下拉框聚焦事件
    handleSelectFocus(type) {
      if (!this.isMobile) return
      const input = this.getSelectInput(type)
      if (!input) return

      if (!this.selectClickedState[type]) {
        input.setAttribute('readonly', 'readonly')
        input.blur()
        return
      }

      // 如果是第一次点击，阻止键盘弹出
      if (!this.selectClickedState[type]) {
        const selectRef = type === 'state' ? this.$refs.stateSelect : this.$refs.citySelect
        if (selectRef && selectRef.$el) {
          const input = selectRef.$el.querySelector('input')
          if (input) {
            input.blur() // 立即失焦，阻止键盘弹出
            // 但保持下拉框打开状态
            this.$nextTick(() => {
              if (selectRef.visible === false) {
                selectRef.visible = true
              }
            })
          }
        }
      }
    },
    changeLogistic(val){
      this.is_change = 2;
      this.getConfirm({ redirectOnError: false }).catch(() => null)
    },
    choseCountry(item){
      this.areaCode = item.area_code
      this.showCountry = false
    },
    formReset() {
      this.formData = {
        full_name: '',
        phone: '',
        con: '',
        checked: false,
        province: 'México',
        post_code: '',
        district: '',
        city: '',
        external_number: '',
        street: '',
        email: '',
        selectedState: '',
        selectedCity: '',
        selectedStreet: '',
        stateName: '',
        cityName: '',
        streetName: '',
      }
      this.phoneTouched = false
      this.availableCities = []
      this.availableStreets = []
      this.cityData.province = {}
      this.cityData.city = {}
      this.cityData.county = {}
      this.cityData.district = {}
      this.cityData.step = 2
      this.cityData.pid = 0
      this.selectedArr = []
      // 重置下拉框点击状态
      this.selectClickedState = {
        state: false,
        city: false
      }
      // 重置邮编状态
      this.postCodeLoading = false
      this.postCodeStatus = ''
      this.postCodeMessage = ''
      this.availableStreets = []
      this.formData.selectedStreet = ''
      this.formData.streetName = ''
      this.formData.district = ''
      if (this.$refs.addressForm) {
        this.$refs.addressForm.clearValidate()
      }
    },
    // 限制手机号只能输入数字
    handlePhoneInput(event) {
      if (event.ctrlKey || event.metaKey || ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End'].includes(event.key)) return
      if (!/^\d$/.test(event.key || '')) {
        event.preventDefault()
      }
    },
    handlePhoneChange(value) {
      const digits = String(value || '').replace(/\D/g, '').slice(0, 10)
      if (digits !== value) this.formData.phone = digits
      this.validatePhoneOnInput()
    },

    // 限制邮编只能输入数字
    handlePostCodeKeypress(event) {
      const char = String.fromCharCode(event.keyCode)
      if (!/^\d+$/.test(char)) {
        event.preventDefault()
      }
    },

    // 邮编输入处理 - 自动查询并填充地址
    async handlePostCodeInput(value) {
      this.formData.post_code = value.replace(/\D/g, '')

      this.postCodeStatus = ''
      this.postCodeMessage = ''
      this.availableStreets = []
      this.formData.selectedStreet = ''
      this.formData.streetName = ''
      this.formData.district = ''

      if (this.formData.post_code.length !== 5) {
        return
      }

      this.postCodeLoading = true

      try {
        const result = await mexicoAddressService.findByPostCode(this.formData.post_code)
        const state = result && result.state && typeof result.state === 'object' ? result.state : null
        const city = result && result.city && typeof result.city === 'object' ? result.city : null
        const cities = this.sanitizeAddressOptions(result && result.cities)
        const streets = this.sanitizeAddressOptions(result && result.streets)

        if (!result || !result.found) {
          this.postCodeStatus = 'error'
          this.postCodeMessage = this.$t('user.postcode_not_found') || 'No se encontró dirección para este código postal'
          return
        }

        this.availableStreets = streets

        if (result.exact && state && city && streets.length === 1) {
          this.formData.selectedState = state.id
          this.formData.stateName = state.name
          this.availableCities = this.sanitizeAddressOptions(await mexicoAddressService.getCitiesByState(state.id))
          this.formData.selectedCity = city.id
          this.formData.cityName = city.name
          this.formData.selectedStreet = streets[0].id
          this.formData.streetName = streets[0].name
          this.formData.district = streets[0].name || ''
          this.postCodeStatus = 'success'
          this.postCodeMessage = this.$t('user.postcode_auto_filled') || 'Dirección autocompletada'
        } else if (state && city && cities.length === 1 && streets.length > 1) {
          this.formData.selectedState = state.id
          this.formData.stateName = state.name
          this.availableCities = this.sanitizeAddressOptions(await mexicoAddressService.getCitiesByState(state.id))
          this.formData.selectedCity = city.id
          this.formData.cityName = city.name
          this.formData.selectedStreet = ''
          this.formData.streetName = ''
          this.formData.district = ''
          this.postCodeStatus = 'success'
          this.postCodeMessage = this.$t('user.postcode_select_street') || 'Por favor seleccione la colonia'
        } else if (state && cities.length > 1) {
          this.formData.selectedState = state.id
          this.formData.stateName = state.name
          this.availableCities = cities
          this.formData.selectedCity = ''
          this.formData.cityName = ''
          this.formData.selectedStreet = ''
          this.formData.streetName = ''
          this.formData.district = ''
          this.postCodeStatus = 'success'
          this.postCodeMessage = this.$t('user.postcode_select_city') || 'Por favor seleccione la ciudad'
        } else {
          this.postCodeStatus = 'error'
          this.postCodeMessage = this.$t('user.postcode_multiple_regions') || 'Múltiples regiones, seleccione manualmente'
        }
      } catch (error) {
        console.error('邮编查询失败:', error)
        this.postCodeStatus = 'error'
        this.postCodeMessage = this.$t('user.postcode_query_error') || 'Error al buscar código postal'
      } finally {
        this.postCodeLoading = false
      }
    },
    // 加载墨西哥州数据
    async loadMexicoStates() {
      if (Array.isArray(this.mexicoStates) && this.mexicoStates.length) {
        return this.mexicoStates
      }
      if (this.mexicoStatesPromise) {
        return this.mexicoStatesPromise
      }

      this.mexicoStatesPromise = mexicoAddressService.getStates().then(states => {
        this.mexicoStates = this.sanitizeAddressOptions(states)
        return this.mexicoStates
      }).catch(error => {
        console.error('加载州数据失败:', error)
        this.mexicoStates = []
        return this.mexicoStates
      }).finally(() => {
        this.mexicoStatesPromise = null
      })

      return this.mexicoStatesPromise
    },
    // 州选择改变 - 级联加载城市
    async handleStateChange(stateId) {
      if (!this.mexicoStates.length) {
        await this.loadMexicoStates()
      }
      const selectedState = this.mexicoStates.find(s => String(s.id) === String(stateId))
      if (selectedState) {
        this.formData.stateName = selectedState.name
        this.availableCities = this.sanitizeAddressOptions(await mexicoAddressService.getCitiesByState(stateId))
        this.formData.selectedCity = ''
        this.formData.cityName = ''
        this.formData.selectedStreet = ''
        this.formData.streetName = ''
        this.formData.district = ''
        this.availableStreets = []
        if (this.formData.post_code) {
          this.formData.post_code = ''
          this.postCodeStatus = ''
          this.postCodeMessage = ''
        }
      }
    },
    // 城市选择改变
    async handleCityChange(cityId) {
      const selectedCity = this.sanitizeAddressOptions(this.availableCities).find(c => String(c.id) === String(cityId))
      if (selectedCity) {
        this.formData.cityName = selectedCity.name
      }
      this.formData.selectedStreet = ''
      this.formData.streetName = ''
      this.formData.district = ''
      if (this.formData.post_code) {
        this.formData.post_code = ''
        this.postCodeStatus = ''
        this.postCodeMessage = ''
      }
      if (cityId) {
        try {
          this.availableStreets = this.sanitizeAddressOptions(await mexicoAddressService.getStreetsByCity(cityId))
        } catch (error) {
          console.error('加载街道列表失败:', error)
          this.availableStreets = []
        }
      } else {
        this.availableStreets = []
      }
    },
    handleStreetChange(streetId) {
      const selectedStreet = this.sanitizeAddressOptions(this.availableStreets).find(s => String(s.id) === String(streetId))
      if (selectedStreet) {
        this.formData.streetName = selectedStreet.name
        this.formData.district = selectedStreet.name || ''
        if (selectedStreet.post_code) {
          this.formData.post_code = selectedStreet.post_code
          this.postCodeStatus = 'success'
          this.postCodeMessage = this.$t('user.postcode_auto_filled_from_address') || 'Código postal autocompletado desde dirección'
        }
      }
    },
    payChange(e){
      this.pay_start = e
      this.deposit_num = (checkoutDepositCents(toCents(this.proPrice), this.pay_start) / 100).toFixed(2)
    },
    handleClose() {
      this.formReset()
      this.$refs.addressForm && this.$refs.addressForm.clearValidate()
      this.showAddForm = false
      this.isShowSelect = false
    },
    getUserInfo(){
      this.$axios.get(`/api/user`).then(res => {
        this.userInfo = res.data
      })
    },
    canUseCoupon(item, coupon) {
      return this.isSelected(item.mer_id, coupon.coupon_user_id) || canApplyCheckoutCoupon(item, coupon, this.orderClass)
    },
    formatMoney: formatCheckoutMoney,
    formatFreeShippingAmount(cents) {
      return formatFreeShippingAmountValue(cents)
    },
    moneyCents: toCents,
    linePricing: checkoutLinePrice,
    couponCondition(coupon) {
      const minimum = toCents(coupon.use_min_price)
      return minimum > 0 ? this.$t('checkout.coupon_minimum', { amount: formatCheckoutMoney(minimum) })
        : this.$t('checkout.coupon_no_minimum')
    },
    uniqueCoupons(coupons) {
      const seen = new Set()
      const selected = this.subCoupon
        ? Object.keys(this.subCoupon).reduce((ids, key) => ids.concat(this.subCoupon[key] || []), [])
        : []
      const unique = (Array.isArray(coupons) ? coupons : []).filter(coupon => {
        if (!coupon) return false
        const key = coupon.coupon_user_id != null
          ? `user:${coupon.coupon_user_id}`
          : coupon.coupon_id != null
            ? `coupon:${coupon.coupon_id}`
            : `value:${coupon.coupon_price}:${coupon.use_min_price}:${coupon.type || ''}`
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
      return prepareCheckoutCoupons(unique, selected)
    },
    availableCoupons(merchant, coupons) {
      return this.uniqueCoupons(coupons).filter(coupon => this.canUseCoupon(merchant, coupon))
    },
    isSelected(mer_id, coupon_user_id) {
      return (this.subCoupon[mer_id] || []).some(id => String(id) === String(coupon_user_id))
    },
    selectCoupon(mer_id, coupon_user_id) {
      if (this.submittingOrder) return
      const merchant = this.cartInfo.find(item => String(item.mer_id) === String(mer_id))
      if (!merchant) return
      const selected = this.subCoupon[mer_id] || []
      this.$set(this.subCoupon, mer_id, toggleCheckoutCoupon(merchant, selected, coupon_user_id))
      this.is_change = 1;
      this.getConfirm({ redirectOnError: false }).catch(() => null);
    },
    addAddress() {
      this.showAddForm = true
      this.addressListExpanded = false
      if (!this.mexicoStates.length) {
        this.loadMexicoStates()
      }
      // detect mobile layout?
      this.selectClickedState = {
        state: false,
        city: false
      }
    },
    buildAddressPayload() {
      const fullName = String(this.formData.full_name || '').trim().replace(/\s+/g, ' ')
      return {
        is_default: this.addressList.length === 0 ? 1 : (this.formData.checked ? 1 : 0),
        real_name: fullName,
        last_name: '',
        phone: this.formData.phone,
        external_number: this.formData.external_number,
        street: this.formData.street,
        detail: this.formData.con,
        address_id: '',
        area_code: this.areaCode,
        post_code: this.formData.post_code,
        email: this.formData.email,
        district: this.formData.district,
        state: this.formData.cityName,
        city_id: this.formData.selectedState,
        city: this.formData.stateName,
        province: 'M\u00E9xico'
      }
    },
    validateAddressForm() {
      return new Promise((resolve) => {
        if (!this.$refs.addressForm) {
          resolve({ valid: false, invalidFields: {} })
          return
        }

        this.$refs.addressForm.validate((valid, invalidFields) => {
          resolve({
            valid,
            invalidFields: invalidFields || {}
          })
        })
      })
    },
    validatePhoneOnInput() {
      if (this.phoneTouched && this.$refs.addressForm) this.$refs.addressForm.validateField('phone')
    },
    validatePhoneOnBlur() {
      this.phoneTouched = true
      if (this.$refs.addressForm) this.$refs.addressForm.validateField('phone')
    },
    async saveAddressForm({ silent = false, refreshList = true, syncConfirm = true } = {}) {
      const { valid, invalidFields } = await this.validateAddressForm()
      if (!valid) {
        this.scrollToAddressError(invalidFields)
        return null
      }

      let savedId = 0
      try {
        const payload = this.buildAddressPayload()
        const previousAddressIds = new Set(
          (Array.isArray(this.addressList) ? this.addressList : [])
            .map(item => Number(item && item.address_id))
            .filter(item => Number.isFinite(item) && item > 0)
        )
        const res = await this.$axios.post('/api/user/address/create', payload)
        savedId = this.extractAddressIdFromResponse(res && res.data)

        if (refreshList || !savedId) {
          await this.refreshAddressList(savedId)
          if (!savedId) {
            savedId = this.findCreatedAddressId(payload, previousAddressIds)
          }
        } else {
          this.applyOptimisticAddress(payload, savedId)
        }

        if (!savedId) {
          savedId = Number(this.addressId || 0)
        }

        if (!savedId) {
          throw new Error('address_create_failed')
        }

        this.setActiveAddress(savedId)

        this.showAddForm = false
        this.formReset()
        this.$refs.addressForm && this.$refs.addressForm.clearValidate()

        if (!refreshList && savedId) {
          this.refreshAddressList(savedId).catch(() => {})
        }

        if (syncConfirm) {
          await this.syncConfirmForCurrentAddress({ redirectOnError: false })
        }

        if (!silent) {
          Message.success('Success')
        }

        return savedId
      } catch (err) {
        this.scrollToAddressError()
        const fallbackMessage = this.$i18n.locale === 'zh-CN'
          ? '地址保存失败，请重新填写后再试'
          : (this.$i18n.locale === 'es-ES' ? 'No se pudo guardar la direccion. Intentalo nuevamente.' : 'Unable to save the address. Please try again.')
        const message = err && err.message === 'address_create_failed'
          ? fallbackMessage
          : this.resolveRequestErrorMessage(err, fallbackMessage)
        Message.error(message)
        return null
      }
    },
    bindSubmit() {
      return this.saveAddressForm()
    },
    setRefCode(value) {
      this.refCode = value
      this.refCodeReady = false
    },
    applyRefCode() {
      this.refCode = String(this.refCode || '').trim()
      if (!this.refCode) return Message.error(this.$t('checkout.ref_code_required'))
      // The order creation API validates the code and applies the discount.
      // The current order-check API does not return a ref_code quote.
      this.refCodeReady = true
      return true
    },
    async SubOrder(event) {
      let that = this;
      let btn = event.currentTarget || event.target;
      if (that.submittingOrder) {
        return
      }
      if (that.currentPay === null) {
        that.showPaymentError = false;
        that.$nextTick(() => {
          that.showPaymentError = true;
        });
        that.scrollToPaymentError('paymentSection')
        return Message.error(this.$t('other.select_payment_method'))
      }
      if (that.currentPay === 4 && that.fileList.length === 0) {
        that.scrollToPaymentError('voucherField')
        return Message.error(this.$t('other.pay_voucher_required'))
      }

      that.setSubmittingState(true, btn)

      let paymentWindow = null;
      if ([2, 3, 5, 6, 7, 8].includes(that.currentPay)) {
        paymentWindow = that.openPaymentWindow();
      }

      if (that.showAddForm || !that.addressId) {
        const savedAddressId = await that.saveAddressForm({
          silent: true,
          refreshList: false,
          syncConfirm: false
        })
        if (!savedAddressId) {
          that.resetOrderSubmission(btn, paymentWindow)
          return
        }
      }

      if (!that.addressId) {
        that.resetOrderSubmission(btn, paymentWindow)
        that.scrollToAddressError()
        return Message.error(this.$t('user.add_address'))
      }

      try {
        await that.syncConfirmForCurrentAddress({ redirectOnError: false })
      } catch (err) {
        that.resetOrderSubmission(btn, paymentWindow)
        that.scrollToAddressError()
        return Message.error(err)
      }

      if (!that.checkoutPricing.consistent) {
        that.resetOrderSubmission(btn, paymentWindow)
        return Message.error(that.$t('checkout.pricing_error'))
      }

      let data = {
        address_id: that.addressId,
        coupon: that.subCoupon,
        order_type: that.order_type,
        cart_id: that.cartId.split(","),
        mark: {},
        pay_type: 'pc',
        use_integral: that.use_integral,
        return_url: window.location.protocol + '//' + window.location.host + '/user/order_list?type=1',
        deposit_point: that.orderClass == 1 ? 1 : (that.pay_start/100).toFixed(2),
        express_id: that.logistic || 1,
        ref_code: that.refCodeReady ? String(that.refCode || '').trim() : '',
        ...getAffiliatePayload(that.$cookies)
      };

      that.$axios.post('/api/v2/order/create', data).then(res => {
        that.trackAddPaymentInfo();
        localStorage.setItem('lastOrderId', res.data.order_id);
        that.trackPlaceAnOrder(res.data.order_id);
        if (toCents(that.proPrice) <= 0) {
          that.resetOrderSubmission(btn, paymentWindow);
          that.$router.replace({path: '/user/order_list?type=1'});
        } else {
          that.payOrder(res.data.order_id, btn, paymentWindow);
        }
      }).catch(err => {
        that.resetOrderSubmission(btn, paymentWindow);
        return Message.error(err);
      })
    },
    getOrderStayQuery(orderId, paid = 0) {
      return {
        orderId,
        paid
      }
    },
    getOrderStayUrl(orderId, paid = 0) {
      const params = new URLSearchParams(this.getOrderStayQuery(orderId, paid))
      return window.location.protocol + "//" + window.location.host + '/order_stay_detail?' + params.toString()
    },
    completeOrderPayment(orderId) {
      this.gainCount();
      this.submittingOrder = false;
      this.showLoading = false;
      this.$router.replace({
        path: '/order_stay_detail',
        query: this.getOrderStayQuery(orderId)
      });
    },
    payOrder(orderId, btn, paymentWindow) {
      let that = this;
      let pay_data = {
        type: 'paypalQr',
        return_url: that.getOrderStayUrl(orderId),
        paid: '',
        clearance_type: 0
      };

      if (that.currentPay === 2) {
        pay_data['type'] = 'Mercado';
        that.$axios.post('/api/order/pay/' + orderId, pay_data).then(res => {
          if (res.data.status === 'error') {
            that.resetOrderSubmission(btn, paymentWindow);
            return Message.error(res.message);
          }
          // 更新已打开窗口的URL
          if (paymentWindow) {
            paymentWindow.location.href = res.data.result.config;
          }
          that.completeOrderPayment(orderId);
        }).catch(err => {
          that.resetOrderSubmission(btn, paymentWindow);
          Message.error(err);
        });
      } else if (that.currentPay === 3) {
        pay_data['type'] = 'paypalQr';
        that.$axios.post('/api/order/pay/' + orderId, pay_data).then(res => {
          if (res.data.status === 'error') {
            that.resetOrderSubmission(btn, paymentWindow);
            return Message.error(res.message);
          }
          // 更新已打开窗口的URL
          if (paymentWindow) {
            paymentWindow.location.href = res.data.result.config;
          }
          that.completeOrderPayment(orderId);
        }).catch(err => {
          that.resetOrderSubmission(btn, paymentWindow);
          Message.error(err);
        });
      } else if (that.currentPay === 4) {
        if (!that.selectedBank) {
          that.resetOrderSubmission(btn, paymentWindow);
          that.scrollToPaymentError('bankField')
          return Message.error(this.$t('other.processing'));
        }
        pay_data['offline_info'] = {
          type: 1,
          img: that.fileList[0],
          bank_id: that.selectedBank.id
        };
        pay_data['type'] = 'offline';
        that.$axios.post('/api/order/offline_pay/' + orderId, pay_data).then(res => {
          if (res.data.status === 'error') {
            that.resetOrderSubmission(btn, paymentWindow);
            return Message.error(res.message);
          }
          that.completeOrderPayment(orderId);
        }).catch(err => {
          that.resetOrderSubmission(btn, paymentWindow);
          Message.error(err);
        });
      } else if (that.currentPay === 5) {
        that.$axios.post('/api/pay/createtoken/' + orderId + '?type=PC', pay_data).then(res => {
          if (res.data.errorCode !== '0000') {
            that.resetOrderSubmission(btn, paymentWindow);
            return Message.error(res.data.errorMsg);
          }
          // 更新已打开窗口的URL
          if (paymentWindow) {
            paymentWindow.location.href = res.data.redirectUrl;
          }
          that.completeOrderPayment(orderId);
        }).catch(err => {
          that.resetOrderSubmission(btn, paymentWindow);
          Message.error(err);
        });
      } else if (that.currentPay === 6) {
        pay_data['type'] = 'oxxo';
        that.$axios.post('/api/pay/oxxopay/' + orderId + '?type=PC', pay_data).then(res => {
          if (res.data.errorCode !== '0000') {
            that.resetOrderSubmission(btn, paymentWindow);
            return Message.error(res.data.errorMsg);
          }
          // 更新已打开窗口的URL
          if (paymentWindow) {
            paymentWindow.location.href = res.data.redirectUrl;
          }
          that.completeOrderPayment(orderId);
        }).catch(err => {
          that.resetOrderSubmission(btn, paymentWindow);
          Message.error(err);
        });
      } else if (that.currentPay === 7) {
        that.$axios.post('/api/pay/googlepay/' + orderId + '?type=PC', pay_data).then(res => {
          if (res.data.errorCode !== '0000') {
            that.resetOrderSubmission(btn, paymentWindow);
            return Message.error(res.data.errorMsg);
          }
          // 更新已打开窗口的URL
          if (paymentWindow) {
            paymentWindow.location.href = res.data.redirectUrl;
          }
          that.completeOrderPayment(orderId);
        }).catch(err => {
          that.resetOrderSubmission(btn, paymentWindow);
          Message.error(err);
        });
      } else if (that.currentPay === 8) {
        that.$axios.post('/api/pay/applepay/' + orderId + '?type=PC', pay_data).then(res => {
          if (res.data.errorCode !== '0000') {
            that.resetOrderSubmission(btn, paymentWindow);
            return Message.error(res.data.errorMsg);
          }
          // 更新已打开窗口的URL
          if (paymentWindow) {
            paymentWindow.location.href = res.data.redirectUrl;
          }
          that.completeOrderPayment(orderId);
        }).catch(err => {
          that.resetOrderSubmission(btn, paymentWindow);
          Message.error(err);
        });
      }
    },
    gainCount() {
      let that = this;
      that.$axios.get('/api/user/cart/count').then(res => {
        that.$store.commit('cartNum', res.data[0].count || 0);
      });
    },
    beforeUpload(file) {
      const isJPG = file.type === 'image/jpeg' || file.type === 'image/jpg' || file.type === 'image/png';
      if (!isJPG) {
        Message.error(this.$t('chat.only_picture'));
        return false;
      }
      return true;
    },
    handleSuccess(response, file, fileList) {
      this.fileList = [];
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
    changeIntegral: function(e) {
      this.use_integral = !this.use_integral;
      this.is_change = 1;
      this.getConfirm({ redirectOnError: false }).catch(() => null);
    },
    getConfirm({ redirectOnError = true } = {}) {
      let that = this;
      const requestToken = ++that.confirmRequestToken
      const requestStateKey = that.buildConfirmStateKey()
      const requestPromise = that.$axios.post("/api/v2/order/check", {
        cart_id: that.cartId.split(","),
        address_id: that.addressId,
        use_coupon: that.subCoupon,
        use_integral: that.use_integral,
        express_id: that.logistic
      }).then(res => {
        if (requestToken !== that.confirmRequestToken) {
          return res
        }
        let totalNum = 0;
        res.data.order.forEach(el => {
          el.isTake = 0
          totalNum += Number(el.order.total_num) || 0;
          // Highlight only coupons actually applied by the server, including []
          // after explicit deselection. Never select another coupon locally.
          that.$set(that.subCoupon, el.mer_id, appliedCouponIds(el))
        })
        that.pricingResponse = res.data
        that.$set(that, 'coupon_price', (toCents(res.data.order_coupon_price) / 100).toFixed(2));
        that.$set(that, 'cartInfo', res.data.order);
        that.$set(that, 'order_type', res.data.order_type);
        that.$set(that, 'integral_count', res.data.order_total_integral);
        that.$set(that, 'integral_price', res.data.order_total_integral_price);
        that.$set(that, 'open_integral', res.data.openIntegral);
        that.$set(that, 'use_integral', res.data.useIntegral);
        if(that.is_change == 1){
          that.$set(that, 'logistic', res.data.recommend_id);
        }
        that.totalPrice = res.data.order_price
        that.deposit_num = (checkoutDepositCents(toCents(res.data.total_price), that.pay_start) / 100).toFixed(2)
        that.orderStatus = res.data.status
        that.orderClass = res.data.order_class
        that.postagePrice = res.data.postage_price
        that.proPrice = res.data.total_price
        that.order_type = res.data.order_type
        that.totalNum = totalNum ? totalNum : 1;
        that.lastConfirmedStateKey = that.buildConfirmStateKey()
        that.trackInitiateCheckout();
        return res
      }).catch(err=>{
        if (requestToken !== that.confirmRequestToken) {
          return null
        }
        that.lastConfirmedStateKey = ''
        if (redirectOnError) {
          const lastOrderId = localStorage.getItem('lastOrderId');
          if (lastOrderId) {
            that.$router.replace({
              path: '/order_stay_detail',
              query: that.getOrderStayQuery(lastOrderId)
            });
          } else {
            that.$router.replace({path: '/user/order_list?type=1'});
          }
          return null
        }
        return Promise.reject(err)
      }).finally(() => {
        if (that.confirmRequestPromise === requestPromise) {
          that.confirmRequestPromise = null
          that.pendingConfirmStateKey = ''
        }
      })
      that.confirmRequestPromise = requestPromise
      that.pendingConfirmStateKey = requestStateKey
      return requestPromise
    },
    async getAddressList(preferredAddressId = this.addressId) {
      await this.refreshAddressList(preferredAddressId)
      return this.initializeAddressState({
        preferredAddressId: this.addressId || preferredAddressId,
        refreshConfirm: true
      })
    },
    tapCurrent(index, item) {
      this.current = index;
      this.addressId = item.address_id;
      this.addressInfo = item;
      this.is_change = 1;
      this.getConfirm({ redirectOnError: false }).catch(() => null);
    },
    toggleAddressList() {
      this.addressListExpanded = !this.addressListExpanded
    },
    open() {
      this.isShow = true
    },
    close() {
      this.isShow = false
    }
  }
}
</script>

<style scoped>
.checkout-main { order: 1; min-width: 0; }
.checkout-sidebar { order: 2; min-width: 0; }
.checkout-payment-quick-access { display: none; }
.checkout-shipping { margin-bottom: 16px; padding: 10px 14px; border: 1px solid #bfe6d3; border-radius: 10px; background: #edf9f2; color: #17804b; }
.checkout-shipping__title { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; }
.checkout-shipping__track { height: 6px; margin-top: 7px; overflow: hidden; border-radius: 9px; background: #d3ebdd; }
.checkout-shipping__track > span { display: block; height: 100%; border-radius: inherit; background: #20a566; transition: width .2s ease; }
.checkout-shipping p { margin: 5px 0 0; font-size: 11px; line-height: 1.4; }
.checkout-continue { display: flex; justify-content: center; align-items: center; gap: 4px; padding-top: 12px; color: #2563eb; font-size: 12px; font-weight: 600; }
.checkout-continue:hover { text-decoration: underline; }
.payment-section > .checkout-trust { margin-top: 10px; }
.checkout-recommendations { margin-top: 16px; }
@media (min-width: 1024px) {
  .checkout-main { order: 1; }
  .checkout-sidebar { order: 2; }
  .checkout-shipping { max-width: none; }
}
@media (max-width: 1023px) {
  .checkout-main {
    display: contents;
  }

  .checkout-sidebar { display: none; }
  .checkout-order-address { order: 1; }
  .checkout-order-items { order: 2; }
  .checkout-order-payment { order: 4; }
  .checkout-mobile-actions { order: 4; }
  .checkout-order-deposit { order: 5; }

  .order-summary-sticky { position: static !important; }
}

.checkout-mobile-order-summary {
  padding: 16px 20px;
  border-top: 1px solid #e5e7eb;
}

.checkout-mobile-order-summary__points {
  padding-bottom: 12px;
  border-bottom: 1px solid #e5e7eb;
}

.checkout-mobile-order-summary__body {
  padding-top: 12px;
}

.checkout-mobile-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.checkout-mobile-actions__pay {
  width: 100%;
  min-height: 48px;
  border: 0;
  border-radius: 8px;
  background: #ff6b35;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
}

.checkout-mobile-actions__pay:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}

.checkout-mobile-actions__continue {
  display: flex;
  min-height: 40px;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: #4b5563;
  font-size: 13px;
  font-weight: 600;
}
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.upload-center >>> .el-upload-list--picture-card {
  display: flex;
  justify-content: center;
}
.upload-center >>> .el-upload--picture-card {
  width: 80px;
  height: 80px;
  line-height: 80px;
}
.upload-center >>> .el-upload-list--picture-card .el-upload-list__item {
  width: 80px;
  height: 80px;
}

/* 地址表单样式优化 */
.address-form >>> .el-form-item {
  margin-bottom: 0;
}

.address-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.address-card {
  background: #fffdfa;
  border-color: #eadfce;
  border-radius: 24px;
  box-shadow: none;
  overflow: hidden;
}

.address-card__header {
  padding: 18px 24px 12px;
  background: transparent;
  border-bottom: 1px solid #f1e9de;
}

.address-card__body {
  padding: 20px 24px 24px;
  background: transparent;
}

.address-card__add-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 36px;
  padding: 0 15px;
  border: 1px solid #ff6b35;
  border-radius: 999px;
  background: #ff6b35;
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
  box-shadow: 0 10px 22px rgba(255, 107, 53, 0.18);
  transition: border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}

.address-card__add-btn:hover {
  border-color: #e85a2b;
  background: #e85a2b;
  color: #ffffff;
  box-shadow: 0 12px 26px rgba(255, 107, 53, 0.24);
  transform: translateY(-1px);
}

.address-card__add-arrow {
  font-size: 13px;
}

.address-card__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
  gap: 12px;
}

.address-card__toggle-row {
  display: flex;
  justify-content: center;
  padding-top: 14px;
}

.address-card__toggle-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 34px;
  padding: 0 16px;
  border: 1px solid #eadfce;
  border-radius: 999px;
  background: #ffffff;
  color: #7c5d45;
  font-size: 12px;
  font-weight: 600;
  transition: border-color 0.2s ease, color 0.2s ease, background-color 0.2s ease;
}

.address-card__toggle-btn:hover {
  border-color: #ffb494;
  background: #fff7f1;
  color: #e85a2b;
}

.address-form > .grid,
.address-form > .mb-6 {
  margin-bottom: 0 !important;
  padding: 0;
  border: none;
  border-radius: 0;
  background: transparent;
}

.address-form > .mt-2.mb-5 {
  margin: 0 !important;
  padding: 0 4px;
}

.address-form >>> .el-form-item__error {
  position: static;
  padding-top: 0;
  margin-top: 6px;
  font-size: 12px;
  line-height: 1.4;
}

.address-form >>> .el-select {
  width: 100%;
}

.address-form >>> .el-input__inner,
.address-form >>> .el-textarea__inner {
  min-height: 44px;
  border-radius: 10px;
  font-size: 13px;
  border-color: #ddd2c3;
  background: #ffffff;
}

.address-form >>> .el-textarea__inner {
  min-height: 82px;
  padding-top: 12px;
}

/* 电话区号样式 - 使用 Element UI 的 prepend */
.address-form >>> .el-input.el-input-group {
  display: flex;
  align-items: stretch;
  width: 100%;
}

.address-form >>> .el-input-group__prepend {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  min-width: 56px;
  padding: 0 14px;
  white-space: nowrap;
  background-color: #f7f1e8;
  border: 1px solid #ddd2c3;
  border-right: 0;
  border-radius: 10px 0 0 10px;
  color: #6b5b4a;
  font-size: 13px;
  font-weight: 600;
  line-height: 1;
}

.address-form >>> .el-input-group--prepend > .el-input__inner {
  flex: 1 1 auto;
  width: 1%;
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
  border-left: 0;
}

.address-card__item {
  appearance: none;
  width: 100%;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  min-height: 132px;
  padding: 18px 18px 17px;
  border: 1px solid #e7dccd;
  border-radius: 18px;
  background: #ffffff;
  text-align: left;
  box-shadow: none;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.address-card__item:hover {
  border-color: #e7dccd;
  box-shadow: none;
}

.address-card__item:focus-visible {
  outline: none;
  border-color: #ff6b35;
  box-shadow: none;
}

.address-card__item--active {
  border-color: #ff6b35 !important;
  background: linear-gradient(180deg, #fffdfa 0%, #fff4ec 100%) !important;
  box-shadow: none;
}

.address-card__item-main {
  min-width: 0;
  flex: 1 1 auto;
}

.address-card__item-topline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.address-card__item-side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  min-width: 48px;
}

.address-card__recipient {
  display: inline-block;
  color: #1f2937;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
}

.address-card__default-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid #f5d6c8;
  background: #fff4ec;
  color: #e85a2b;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
}

.address-card__phone {
  color: #7c6a58;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
}

.address-card__location {
  color: #5f5347;
  font-size: 13px;
  line-height: 1.65;
}

.address-card__selected-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: 1.5px solid #d7c6b2;
  border-radius: 999px;
  background: #fff;
  opacity: 0.9;
  transition: border-color 0.2s ease, background-color 0.2s ease, transform 0.2s ease;
}

.address-card__selected-dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background: transparent;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.address-card__item--active .address-card__selected-mark {
  border-color: #ff6b35;
  background: #fff2e8;
  transform: scale(1);
}

.address-card__item--active .address-card__selected-dot {
  background: #ff6b35;
  transform: scale(1);
}

.order-summary-card {
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.inline-form-note {
  font-size: 12px;
  line-height: 1.5;
}

.address-form >>> .el-form-item.is-error .el-input__inner,
.address-form >>> .el-form-item.is-error .el-textarea__inner {
  border-color: #ef4444;
  box-shadow: 0 0 0 1px rgba(239, 68, 68, 0.08);
}

.address-form >>> .phone-input--invalid .el-input__inner,
.address-form >>> .phone-input--invalid .el-input-group__prepend {
  border-color: #ef4444;
}

.address-form >>> .phone-input--invalid .el-input__inner:focus {
  box-shadow: 0 0 0 1px rgba(239, 68, 68, 0.14);
}

/* 表单按钮样式 */
.form-btn {
  min-width: 100px;
  padding: 8px 20px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid transparent;
  outline: none;
}

.form-btn-cancel {
  background: white;
  color: #606266;
  border-color: #DCDFE6;
}

.form-btn-cancel:hover {
  color: #FF6B35;
  border-color: #FF6B35;
  background: #FFF7ED;
}

.form-btn-submit {
  background: #FF6B35;
  color: white;
  border-color: #FF6B35;
}

.form-btn-submit:hover {
  background: #E85A2B;
  border-color: #E85A2B;
}

.form-btn-submit:active {
  background: #D45320;
}

/* 响应式优化 */
@media (max-width: 640px) {
  .phone-prefix {
    width: 48px;
    min-width: 48px;
    font-size: 12px;
  }

  .form-btn {
    width: 100%;
    padding: 10px 20px;
  }

  .address-form {
    gap: 10px;
  }

  .address-form > .grid,
  .address-form > .mb-6 {
    padding: 0;
    border: none;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
  }

  .address-form > .grid {
    row-gap: 10px;
  }

  .address-form > .mt-2.mb-5 {
    padding: 4px 2px 0;
  }
}

/* ========== 移动端下拉框优化 ========== */
@media (max-width: 768px) {
  .checkout-page {
    background: #ffffff !important;
    padding-bottom: calc(72px + env(safe-area-inset-bottom));
  }

  .checkout-payment-quick-access {
    position: fixed;
    z-index: 40;
    right: 0;
    bottom: 0;
    left: 0;
    display: block;
    padding: 8px 12px calc(8px + env(safe-area-inset-bottom));
    border-top: 1px solid #e5e7eb;
    background: rgba(255, 255, 255, .98);
    box-shadow: 0 -4px 14px rgba(17, 24, 39, .08);
  }

  .order-summary-sticky {
    position: static !important;
    top: auto !important;
  }

  .order-summary-card {
    border-radius: 16px !important;
  }

  .address-card {
    background: transparent !important;
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
  }

  .address-card__header {
    padding: 0 0 10px !important;
    background: transparent !important;
    border: none !important;
    border-radius: 0 !important;
  }

  .address-card__body {
    padding-left: 0 !important;
    padding-right: 0 !important;
  }

  .address-card__list,
  .address-card__form {
    padding-top: 0 !important;
    padding-bottom: 0 !important;
  }

  .address-card__grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .address-card__item {
    min-height: 0;
    padding: 14px 14px 14px 16px !important;
    border-width: 1px !important;
    border-color: #ece3d7 !important;
    border-radius: 16px !important;
    background: #ffffff !important;
    box-shadow: none !important;
    transform: none !important;
    gap: 12px;
  }

  .address-card__item-topline {
    gap: 10px;
    margin-bottom: 8px;
  }

  .address-card__recipient {
    font-size: 15px;
  }

  .address-card__phone {
    font-size: 13px;
  }

  .address-card__location {
    font-size: 12px;
    line-height: 1.55;
  }

  .address-card__item-side {
    min-width: 38px;
    gap: 12px;
  }

  .address-card__item--active {
    border-color: #ff6b35 !important;
    background: #fff8f2 !important;
    box-shadow: 0 10px 22px rgba(255, 107, 53, 0.1) !important;
  }

  .address-card__default-tag {
    min-height: 22px;
    padding: 0 8px;
    font-size: 11px;
  }

  .address-card__selected-mark {
    width: 22px;
    height: 22px;
  }

  .address-card__selected-dot {
    width: 9px;
    height: 9px;
  }

  .address-card__add-btn {
    min-height: 34px;
    padding: 0 12px;
    font-size: 12px;
  }

  .address-card__toggle-row {
    padding-top: 12px;
  }

  .address-card__toggle-btn {
    width: 100%;
    min-height: 38px;
    background: #fff8f2;
  }

  .address-form {
    gap: 10px;
  }

  .address-form > .grid,
  .address-form > .mb-6 {
    padding: 0;
    border: none;
    border-radius: 0;
    background: transparent;
  }

  /* 优化输入框字体大小，防止 iOS 自动缩放 */
  .address-form >>> .el-input__inner,
  .address-form >>> .el-textarea__inner,
  .address-form >>> .el-select .el-input__inner {
    font-size: 16px !important;
    border-radius: 10px;
  }

  .address-form >>> .el-textarea__inner {
    min-height: 78px;
  }

  .address-form >>> .el-input-group__prepend {
    min-width: 52px;
    padding: 0 12px;
  }

  /* 下拉框 readonly 状态样式优化 - 保持正常外观 */
  .address-form >>> .el-select .el-input__inner[readonly] {
    cursor: pointer !important;
    background-color: #fff !important;
    color: #606266 !important;
  }

  .address-form >>> .el-form-item__error,
  .postcode-message,
  .inline-form-note {
    display: block;
    margin-top: 8px;
    padding: 8px 10px;
    border-radius: 10px;
    font-size: 12px !important;
    line-height: 1.5 !important;
  }

  .address-form >>> .el-form-item__error {
    position: static !important;
    color: #b91c1c;
    background: #fef2f2;
  }

  .postcode-message {
    background: #fff7ed;
    color: #c2410c;
  }

  .inline-form-note {
    margin-top: 10px;
  }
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

/* 按钮抖动动画 */
@keyframes button-shake {
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
  20%, 40%, 60%, 80% { transform: translateX(5px); }
}

.button-shake {
  animation: button-shake 0.5s ease-in-out;
}

/* 自定义加载遮罩层 */
.custom-loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}

.loading-text {
  color: #fff;
  font-size: 18px;
  font-weight: 500;
}

/* Dot Spinner 样式 */
.dot-spinner {
  --uib-size: 3.5rem;
  --uib-speed: .9s;
  --uib-color: #FF6B35;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  height: var(--uib-size);
  width: var(--uib-size);
}

.dot-spinner__dot {
  position: absolute;
  top: 0;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  height: 100%;
  width: 100%;
}

.dot-spinner__dot::before {
  content: '';
  height: 20%;
  width: 20%;
  border-radius: 50%;
  background-color: var(--uib-color);
  transform: scale(0);
  opacity: 0.5;
  animation: pulse0112 calc(var(--uib-speed) * 1.111) ease-in-out infinite;
  box-shadow: 0 0 20px rgba(255, 107, 53, 0.4);
}

.dot-spinner__dot:nth-child(2) {
  transform: rotate(45deg);
}

.dot-spinner__dot:nth-child(2)::before {
  animation-delay: calc(var(--uib-speed) * -0.875);
}

.dot-spinner__dot:nth-child(3) {
  transform: rotate(90deg);
}

.dot-spinner__dot:nth-child(3)::before {
  animation-delay: calc(var(--uib-speed) * -0.75);
}

.dot-spinner__dot:nth-child(4) {
  transform: rotate(135deg);
}

.dot-spinner__dot:nth-child(4)::before {
  animation-delay: calc(var(--uib-speed) * -0.625);
}

.dot-spinner__dot:nth-child(5) {
  transform: rotate(180deg);
}

.dot-spinner__dot:nth-child(5)::before {
  animation-delay: calc(var(--uib-speed) * -0.5);
}

.dot-spinner__dot:nth-child(6) {
  transform: rotate(225deg);
}

.dot-spinner__dot:nth-child(6)::before {
  animation-delay: calc(var(--uib-speed) * -0.375);
}

.dot-spinner__dot:nth-child(7) {
  transform: rotate(270deg);
}

.dot-spinner__dot:nth-child(7)::before {
  animation-delay: calc(var(--uib-speed) * -0.25);
}

.dot-spinner__dot:nth-child(8) {
  transform: rotate(315deg);
}

.dot-spinner__dot:nth-child(8)::before {
  animation-delay: calc(var(--uib-speed) * -0.125);
}

@keyframes pulse0112 {
  0%,
  100% {
    transform: scale(0);
    opacity: 0.5;
  }

  50% {
    transform: scale(1);
    opacity: 1;
  }
}

@media (max-width: 640px) {
  .dot-spinner {
    --uib-size: 3rem;
  }

  .loading-text {
    font-size: 16px;
  }

  .loading-content {
    gap: 20px;
  }
}

/* ========== 邮编输入框样式 ========== */
.postcode-input-wrapper {
  position: relative;

  .postcode-message {
    font-size: 12px;
    margin-top: 6px;
    line-height: 1.4;
  }

  ::v-deep .el-input__suffix {
    display: flex;
    align-items: center;

    i {
      font-size: 16px;
    }

    .el-icon-loading {
      color: #409EFF;
    }

    .el-icon-success {
      color: #67C23A;
    }

    .el-icon-warning {
      color: #E6A23C;
    }
  }
}
</style>
