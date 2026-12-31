<template>
  <div class="goods_count bg-[#f5f5f5] md:pb-0 pb-12">
    <div class="store-banner" v-if="storeDetail.top_banner">
      <img :src="storeDetail.top_banner" alt="">
    </div>
    <!-- -->
    <div class="w-full bg-white border-b border-gray-200">
      <!-- -->
      <div class="hidden md:flex flex-wrap items-center gap-x-4 gap-y-2 min-h-[50px] w-full max-w-[1200px] mx-auto px-4 py-2">
        <div class="flex flex-wrap items-center gap-1 text-sm text-[#666] flex-1 min-w-0">
          <span @click="tapCate(item, index)" v-for="(item, index) in storeInfo.categorylist" :key="index" class="flex items-center cursor-pointer hover:text-[#FF6B35] transition-colors">
            <span>{{item.title}}</span>
            <i v-if="index < storeInfo.categorylist.length - 1" class="el-icon-arrow-right text-xs mx-1.5 text-gray-400 flex-shrink-0"></i>
          </span>
          <span class="text-gray-300 mx-2">|</span>
          <div class="flex flex-wrap items-center gap-1 relative" @mouseleave="leave()">
            <a v-for="(menu,index) in userMenu" :key="index" @click="goPage(menu,index)" @mouseenter="showCategory(index)" class="px-2 py-1 text-sm text-[#333] cursor-pointer whitespace-nowrap hover:text-[#FF6B35] transition-colors">{{menu.title}}</a>
            <div v-if="seen" class="absolute top-full left-0 mt-2 bg-white rounded-lg border border-gray-200 shadow-lg z-50 min-w-[600px] p-4 after:content-[''] after:absolute after:bottom-full after:left-0 after:right-0 after:h-2">
              <div class="grid grid-cols-1 gap-3">
                <div v-for="(item, index) in category" :key="index" class="border-b border-gray-100 last:border-0 pb-3 last:pb-0">
                  <div class="font-medium text-sm text-[#333] mb-2 cursor-pointer hover:text-[#FF6B35]" @click="goCategoryGoods(item.store_category_id)">{{ item.cate_name }}</div>
                  <div class="flex flex-wrap gap-2">
                    <span v-for="(itemn, indexn) in item.children" :key="indexn" @click="goCategoryGoods(itemn.store_category_id)" class="text-xs text-[#666] cursor-pointer hover:text-[#FF6B35] transition-colors">{{ itemn.cate_name }}</span>
                  </div>
                </div>
              </div>
              <nuxt-link class="block mt-3 pt-3 border-t border-gray-200 text-center text-sm text-[#FF6B35] hover:text-[#E85A2B]" :to="{path: getStorePath('category')}">{{$t('goods.all_products')}}</nuxt-link>
            </div>
          </div>
        </div>
        <div class="flex-shrink-0 min-w-[120px]">
          <div class="flex items-center border border-gray-300 rounded-full overflow-hidden focus-within:border-[#FF6B35] transition-all">
            <input @keydown.enter.stop="submit" type="text" :placeholder="$t('goods.search')" v-model="search" class="w-24 px-3 py-1.5 text-sm outline-none"/>
            <button @click="submit" class="px-2 py-1.5 hover:bg-gray-100 transition-colors">
              <img src="@/assets/images/search.png" class="w-4 h-4"/>
            </button>
          </div>
        </div>
      </div>

      <!-- -->
      <div class="md:hidden w-full px-2 py-1.5">
        <div class="flex items-center gap-2 text-xs text-[#666] scrollbar-hide" style="overflow-x: auto; overflow-y: hidden; -webkit-overflow-scrolling: touch; scrollbar-width: none; -ms-overflow-style: none;">
          <span @click="tapCate(item, index)" v-for="(item, index) in storeInfo.categorylist" :key="index" class="flex items-center cursor-pointer hover:text-[#FF6B35] whitespace-nowrap">
            <span>{{item.title}}</span>
            <i v-if="index < storeInfo.categorylist.length - 1" class="el-icon-arrow-right text-xs mx-1 text-gray-400"></i>
          </span>
        </div>
        <div class="hidden flex items-center gap-2 text-xs scrollbar-hide" style="overflow-x: auto; overflow-y: hidden; -webkit-overflow-scrolling: touch; scrollbar-width: none; -ms-overflow-style: none;">
          <a v-for="(menu,index) in userMenu" :key="index" @click="goPage(menu,index)" class="text-[#333] cursor-pointer whitespace-nowrap">{{menu.title}}</a>
        </div>
        <div class="hidden flex items-center border border-gray-300 rounded-full overflow-hidden">
          <input @keydown.enter.stop="submit" type="text" :placeholder="$t('goods.search')" v-model="search" class="flex-1 px-3 py-1 text-xs outline-none"/>
          <button @click="submit" class="px-2 py-1">
            <img src="@/assets/images/search.png" class="w-3 h-3"/>
          </button>
        </div>
      </div>
    </div>
    <div class="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 py-2 lg:py-10">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-2 lg:gap-8">
        <!-- -->
        <div class="lg:col-span-9">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 bg-white rounded-lg border border-gray-200 p-2 md:p-6">
            <!-- -->
            <div class="md:col-span-5 md:sticky md:top-4 md:self-start relative z-10 mb-0 md:mb-0">
              <!-- -->
              <div v-if="isLoading" class="space-y-3">
                <div class="aspect-square w-full bg-gray-200 rounded-lg animate-pulse"></div>
                <div class="grid grid-cols-5 gap-2">
                  <div v-for="i in 5" :key="i" class="aspect-square bg-gray-200 rounded animate-pulse"></div>
                </div>
              </div>

              <!-- -->
              <div v-else class="space-y-3 relative">
                <!-- -->
                <div ref="mainImage" class="aspect-square w-full bg-gray-50 rounded-lg overflow-hidden border border-gray-200 relative cursor-zoom-in" @mousemove="handleZoom" @mouseenter="stopAutoPlay" @mouseleave="showZoom = false; startAutoPlay()">
                  <transition-group name="fade" tag="div" class="relative w-full h-full">
                    <img v-if="slideIndex != -1 || !storeInfo.video_link"
                         :key="slideIndex"
                      :src="displaySliderImages[slideIndex]"
                         class="absolute inset-0 w-full h-full object-cover"/>
                  </transition-group>
                  <video
                    v-if="slideIndex == -1 && storeInfo.video_link"
                    class="w-full h-full object-cover"
                    ref="myVideo"
                    :src="storeInfo.video_link"
                    controls="controls"
                    controlslist="nodownload noremoteplayback noplaybackrate"
                    :disablePictureInPicture="true"
                  ></video>
                  <ProductDiscountBadge v-if="buy_type" :product="detailPriceSource" />
                  <div v-if="showZoom && slideIndex != -1" :style="{left: zoomX + '%', top: zoomY + '%'}" class="hidden md:block absolute w-32 h-32 border-2 border-white shadow-lg pointer-events-none -translate-x-1/2 -translate-y-1/2 bg-white/20 rounded"></div>
                </div>
                <div v-if="showZoom && slideIndex != -1" class="hidden md:block absolute left-full top-0 ml-4 w-96 h-96 border border-gray-200 rounded-lg overflow-hidden bg-white shadow-2xl z-[9999]">
                  <div :style="{backgroundImage: `url(${displaySliderImages[slideIndex]})`, backgroundPosition: `${zoomX}% ${zoomY}%`, backgroundSize: '200%'}" class="w-full h-full"></div>
                </div>

                <!-- -->
                <div class="relative group">
                  <div ref="thumbSlider" @scroll="checkThumbScroll" class="flex gap-2 scrollbar-hide" style="overflow-x: auto; overflow-y: hidden; -webkit-overflow-scrolling: touch; scrollbar-width: none; -ms-overflow-style: none;">
                    <div
                      v-if="storeInfo.video_link"
                      @click="selectSlide(-1)"
                      :class="['flex-shrink-0 w-[70px] h-[70px] cursor-pointer rounded overflow-hidden border-2 transition-colors', slideIndex === -1 ? 'border-[#FF6B35]' : 'border-gray-200 hover:border-[#FF6B35]']"
                    >
                      <div class="w-full h-full flex items-center justify-center bg-gray-100">
                        <img src="@/assets/images/stop.png" class="w-12 h-12"/>
                      </div>
                    </div>
                    <div
                      v-for="(item, index) in displaySliderImages"
                      :key="index"
                      @click="selectSlide(index)"
                      :class="['flex-shrink-0 w-[70px] h-[70px] cursor-pointer rounded overflow-hidden border-2 transition-colors', slideIndex === index ? 'border-[#FF6B35]' : 'border-gray-200 hover:border-[#FF6B35]']"
                    >
                      <img :src="item" class="w-full h-full object-cover"/>
                    </div>
                  </div>
                  <button @click="scrollThumbs('left')" :disabled="thumbAtStart" :class="['absolute left-0 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10', thumbAtStart ? 'cursor-not-allowed opacity-30' : '']">
                    <svg class="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"/></svg>
                  </button>
                  <button @click="scrollThumbs('right')" :disabled="thumbAtEnd" :class="['absolute right-0 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10', thumbAtEnd ? 'cursor-not-allowed opacity-30' : '']">
                    <svg class="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"/></svg>
                  </button>
                </div>
              </div>
            </div>

            <!-- -->
            <div class="md:col-span-7">
              <div v-if="!isLoading" class="flex flex-col space-y-2 md:space-y-4">
                <!-- -->
                <div class="order-2 md:order-1 mt-1 md:mt-0">
                  <!-- -->
                  <button
                    @click="collect"
                    class="inline-block align-middle transition-all hover:scale-125 cursor-pointer mr-2"
                    :title="storeInfo.isRelation ? $t('goods.collected') : $t('goods.collect')"
                  >
                    <svg class="w-5 h-5 transition-colors" :class="storeInfo.isRelation ? 'text-red-500' : 'text-gray-400 hover:text-red-400'" :fill="storeInfo.isRelation ? 'currentColor' : 'none'" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                    </svg>
                  </button>
                  <h1 class="text-xl md:text-2xl font-medium text-gray-900 inline align-middle">{{ storeInfo.store_name }}</h1>
                </div>

                <!-- -->
                <div class="md:py-3 order-1 md:order-2">
                  <div class="flex items-start justify-between gap-4">
                    <!-- -->
                    <div class="flex-1">
                      <div class="flex items-baseline gap-3 mb-1">
                        <span class="text-3xl md:text-4xl font-bold text-[#FF6B35]">
                          {{ $t('other.currency_symbol') }}{{!buy_type ? parseFloat(i_price) : attrValueSelected ? attrValueSelected.price : storeInfo.price}}
                        </span>
                        <del v-if="buy_type && detailPricePresentation.originalText" class="text-base text-gray-400">
                          {{ $t('other.currency_symbol') }}{{ detailPricePresentation.originalText }}
                        </del>
                      </div>
                      <div v-if="storeInfo.vip_price && storeInfo.vip_price > 0" class="inline-flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-yellow-400 to-yellow-300 rounded text-gray-900 text-xs mt-2">
                        <span>VIP</span>
                        <span class="font-semibold">${{ storeInfo.vip_price }}</span>
                      </div>
                    </div>
                    <!-- -->
                    <div class="text-right space-y-1">
                      <div class="text-sm text-gray-600">
                        <span class="text-gray-500">{{$t('goods.sales')}}</span>
                        <span class="font-semibold text-gray-900 ml-1">{{ storeInfo.sales || 0 }}</span>
                      </div>
                      <div class="text-sm text-gray-600">
                        <span class="text-gray-500">{{$t('goods.stock')}}</span>
                        <span class="font-semibold text-gray-900 ml-1">{{ stock }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div v-if="reviewCount > 0" class="product-review-summary order-3 md:order-3">
                  <button
                    type="button"
                    class="product-review-summary__link"
                    :aria-label="$t('goods.review_summary_aria', { rating: reviewRatingText, count: reviewCount })"
                    @click="scrollToReviewPreview"
                  >
                    <span v-if="reviewRatingText" class="product-review-summary__rating">
                      <span aria-hidden="true">★</span>
                      <span>{{ reviewRatingText }}</span>
                      <span aria-hidden="true">·</span>
                    </span>
                    <span>{{ $t('goods.review_count', { count: reviewCount }) }}</span>
                    <span class="product-review-summary__arrow" aria-hidden="true">↓</span>
                  </button>
                </div>
                <div v-else-if="reviewSummaryLoaded" class="product-review-summary product-review-summary--empty order-3 md:order-3">
                  {{ $t('goods.no_reviews_yet') }}
                </div>

                <!-- -->
                <div v-if="storeInfo.max_integral > 0" class="inline-block px-3 py-1 text-sm text-orange-600 bg-orange-50 rounded order-3">
                  {{$t('goods.maximum_deductible_points')}}{{storeInfo.max_integral}}
                </div>

                <!-- -->
                <div v-if="makeCouponList.length" class="order-4">
                  <div class="flex items-center justify-between mb-3">
                    <div class="flex items-center gap-3">
                      <svg class="w-5 h-5 text-red-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z"></path>
                        <path fill-rule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clip-rule="evenodd"></path>
                      </svg>
                      <span class="text-sm text-gray-900">{{$t('goods.coupon')}}</span>
                    </div>
                    <button v-if="hasMoreCoupons" @click="getCouponList" class="text-xs text-[#E93323] hover:text-[#D42A1A] font-medium flex items-center gap-1">
                      <span>{{ couponHide ? $t('goods.put_away') : $t('goods.more_benefits') }}</span>
                      <span class="iconfont text-xs" :class="couponHide ? 'icon-xiangshang' : 'icon-xiangxia'"></span>
                    </button>
                  </div>
                  <div class="flex flex-wrap gap-2">
                    <div v-for="(item,index) in visibleCouponList" :key="item.coupon_id || item.id || index" class="inline-flex items-center bg-white border-2 border-red-500 rounded-md overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                      <div class="px-3 py-1.5 bg-red-500 text-white text-xs font-semibold">{{ item.type }}</div>
                      <div class="px-3 py-1.5 text-red-600 text-xs font-bold">{{ item.use_min_price }}-{{ item.coupon_price }}</div>
                      <button :disabled="item.issue" @click="getCoupon(index, item)" class="px-3 py-1.5 text-xs font-medium border-l border-[#E93323]" :class="item.issue ? 'text-gray-400 bg-gray-50 cursor-not-allowed' : 'text-[#E93323] hover:bg-red-50 transition-colors'">
                        {{ item.issue ? $t('goods.received') : $t('goods.receive') }}
                      </button>
                    </div>
                  </div>
                </div>

                <!-- -->
                <div v-if="siteConfig.length" class="space-y-1 order-5">
                  <div v-for="(item,index) in siteConfig" :key="item.id" class="flex items-center gap-3 py-1 cursor-pointer group" @click="detailpop(index)">
                    <svg class="w-5 h-5 text-green-600 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M3 13h1v7c0 1.103.897 2 2 2h12c1.103 0 2-.897 2-2v-7h1a1 1 0 0 0 .707-1.707l-9-9a.999.999 0 0 0-1.414 0l-9 9A1 1 0 0 0 3 13zm9-8.586 6 6V15l.001 5H6v-9.586l6-6z"></path>
                      <path d="M12 18c3.703 0 4.901-3.539 4.95-3.689l-1.9-.621c-.008.023-.781 2.31-3.05 2.31-2.238 0-3.02-2.221-3.051-2.316l-1.899.627C7.099 14.461 8.297 18 12 18z"></path>
                    </svg>
                    <span class="flex-1 text-sm text-gray-900 group-hover:text-green-600 transition-colors leading-5">{{ item.title || $t('other.to_tips2') }}</span>
                    <svg class="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                    </svg>
                  </div>
                </div>

                <ul class="product-trust-row order-6" :aria-label="$t('goods.product_trust_title')">
                  <li>
                    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 7h11v11H3zM14 10h4l3 3v5h-7zM7 18a2 2 0 1 0 4 0m5 0a2 2 0 1 0 4 0" /></svg>
                    <span>{{ $t('goods.trackable_shipping') }}</span>
                  </li>
                  <li>
                    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 7v5a8 8 0 1 1-2.34-5.66L20 8M20 3v5h-5" /></svg>
                    <span>{{ $t('goods.returns_14_days') }}</span>
                  </li>
                  <li>
                    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3 4 6v5c0 5 3.4 8.5 8 10 4.6-1.5 8-5 8-10V6zM8.5 12l2.3 2.3 4.7-4.8" /></svg>
                    <span>{{ $t('goods.secure_payment') }}</span>
                  </li>
                </ul>

                <!-- -->
                <div v-if="productAttr.length" class="space-y-3 order-7">
                  <div v-for="(item, index) in displayProductAttr" :key="index" class="flex">
                    <div class="w-20 text-sm text-gray-600 flex-shrink-0 pt-1">{{ item.attr_name }}</div>
                    <div class="flex-1 flex flex-wrap gap-2">
                      <label v-for="(itm, idx) in item.attr_values" :key="idx" :class="isSpecValueAvailable(item, itm) ? 'cursor-pointer' : 'cursor-not-allowed'">
                        <input v-model="attrSelected[index]" type="radio" :name="index" :value="itm" :checked="!idx" :disabled="!isSpecValueAvailable(item, itm)" class="hidden"/>
                        <div :class="['px-4 py-2 border rounded text-sm transition-colors', attrSelected[index] === itm ? 'border-[#FF6B35] text-[#FF6B35] bg-orange-50' : isSpecValueAvailable(item, itm) ? 'border-gray-300 hover:border-[#FF6B35]' : 'border-gray-200 text-gray-300 bg-gray-50 cursor-not-allowed']">
                          {{ itm }}
                        </div>
                      </label>
                    </div>
                  </div>
                </div>

                <!-- -->
                <div v-if="guarantee && guarantee.length" class="flex group relative order-8">
                  <div class="w-20 text-sm text-gray-600 flex-shrink-0 pt-1">
                    {{$t('goods.guarantee')}}
                    <span class="iconfont icon-duoshanghupc-shuomingdanchuang text-[#E93323] text-xs"></span>
                  </div>
                  <div class="flex-1 flex flex-wrap gap-2">
                    <div v-for="(item,index) in guarantee" :key="index" class="text-sm text-gray-700">
                      <span class="iconfont icon-duoshanghupc-baozhang text-[#E93323] text-xs mr-1"></span>{{item.guarantee_name}}
                    </div>
                  </div>
                  <div class="hidden group-hover:block absolute top-8 left-0 bg-white shadow-lg rounded-lg p-4 z-10 w-96">
                    <div v-for="(item,index) in guarantee" :key="index" class="mb-3 last:mb-0">
                      <div class="font-medium text-sm mb-1">{{item.guarantee_name}}</div>
                      <div class="text-xs text-gray-500 whitespace-pre-line">{{item.guarantee_info}}</div>
                    </div>
                  </div>
                </div>

                <!-- -->
                <div class="flex items-center order-9">
                  <div class="w-20 text-sm text-gray-600 flex-shrink-0">{{$t('goods.number')}}</div>
                  <div class="flex items-center border border-gray-300 rounded overflow-hidden">
                    <button @click="minus" :disabled="((count <= 1 || !stock) && buy_type) || (!buy_type && count == moq)" class="w-11 h-9 text-gray-600 hover:bg-gray-50 disabled:text-gray-300 disabled:cursor-not-allowed">
                      <span class="iconfont icon-shangpinshuliang-jian"></span>
                    </button>
                    <input v-model="count" @input="inputNum" @blur="blurNum" class="w-16 h-9 text-center border-x border-gray-300 text-lg focus:outline-none"/>
                    <button @click="plus" :disabled="(count === stock || !stock) && buy_type" class="w-11 h-9 text-gray-600 hover:bg-gray-50 disabled:text-gray-300 disabled:cursor-not-allowed">
                      <span class="iconfont icon-shangpinshuliang-jia"></span>
                    </button>
                  </div>
                </div>

                <!-- -->
                <div v-if="storeInfo.demo_num!=0 && stock == 0" class="flex text-sm order-10">
                  <div class="w-20 text-gray-600 flex-shrink-0">{{$t('other.sample')}}</div>
                  <div class="flex-1 space-y-1 text-gray-700">
                    <div>{{$t('goods.number')}}: {{storeInfo.demo_num}}</div>
                    <div>{{$t('user.address_detail')}}: {{storeInfo.demo_address}}</div>
                  </div>
                </div>

                <!-- -->
                <div v-if="stock || !buy_type" class="hidden md:flex gap-4 pt-2 order-11">
                  <nuxt-link to="/shopping_cart" class="flex items-center justify-center w-12 h-12 border-2 border-gray-300 rounded hover:border-[#FF6B35] hover:bg-orange-50 transition-colors relative">
                    <svg class="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
                    </svg>
                    <span v-if="$store.state.cartnumber > 0" class="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{{$store.state.cartnumber}}</span>
                  </nuxt-link>
                  <button @click="buy(0, $event)" :disabled="!stock && buy_type" class="flex-1 h-12 border-2 border-gray-300 text-black rounded hover:bg-gray-50 disabled:border-gray-300 disabled:text-gray-400 disabled:cursor-not-allowed font-bold">
                    {{$t('goods.add_cart')}}
                  </button>
                  <button @click="buy(1, $event)" :disabled="!stock && buy_type" class="flex-1 h-12 bg-[#FF6B35] text-white rounded hover:bg-[#E85A2B] disabled:bg-gray-300 disabled:cursor-not-allowed font-medium">
                    {{$t('goods.buy_now')}}
                  </button>
                </div>

                <!-- -->
                <div v-if="!stock && buy_type" class="hidden md:flex gap-4 pt-2 order-11">
                  <nuxt-link to="/shopping_cart" class="flex items-center justify-center w-12 h-12 border-2 border-gray-300 rounded hover:border-[#FF6B35] hover:bg-orange-50 transition-colors relative">
                    <svg class="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
                    </svg>
                    <span v-if="$store.state.cartnumber > 0" class="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{{$store.state.cartnumber}}</span>
                  </nuxt-link>
                  <button disabled class="flex-1 h-12 bg-gray-300 text-white rounded cursor-not-allowed">{{$t('goods.sold_out')}}</button>
                  <button @click="arrivalNotice" class="flex-1 h-12 border-2 border-[#FF6B35] text-[#FF6B35] rounded hover:bg-orange-50">
                    <span class="iconfont icon-duoshanghupc-daohuotongzhi mr-1"></span>
                    {{$t('goods.arrival_notice')}}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <section
            v-if="reviewCount > 0"
            ref="reviewPreview"
            class="product-review-preview"
            :aria-label="$t('goods.review_preview_title')"
          >
            <div class="product-review-preview__header">
              <h2>{{ $t('goods.review_preview_title') }}</h2>
              <span>{{ $t('goods.review_count', { count: reviewCount }) }}</span>
            </div>
            <p v-if="reviewPreviewLoading" class="product-review-preview__loading" aria-live="polite">
              {{ $t('goods.review_preview_loading') }}
            </p>
            <p v-else-if="reviewPreviewFailed" class="product-review-preview__empty" role="status">
              {{ $t('goods.review_preview_unavailable') }}
            </p>
            <ul v-else-if="reviewPreviewList.length" class="product-review-preview__list">
              <li v-for="(item, index) in visibleReviewPreview" :key="item.reply_id || item.id || index" class="product-review-preview__item">
                <div class="product-review-preview__meta">
                  <img :src="item.avatar || require('~/assets/images/f.png')" :alt="maskedReviewNickname(item.nickname)" class="product-review-preview__avatar" loading="lazy" decoding="async">
                  <div class="product-review-preview__author">
                    <span class="product-review-preview__name">{{ maskedReviewNickname(item.nickname) }}</span>
                    <span class="product-review-preview__stars" :aria-label="$t('goods.review_rating_aria', { rating: item.rate })">
                      <span v-for="star in 5" :key="star" :class="star <= Number(item.rate) ? 'is-filled' : ''" aria-hidden="true">★</span>
                    </span>
                    <time v-if="reviewDate(item)" class="product-review-preview__date">{{ reviewDate(item) }}</time>
                  </div>
                </div>
                <p class="product-review-preview__comment">{{ item.comment }}</p>
                <div v-if="item.pics && item.pics.length" class="product-review-preview__photos">
                  <el-image
                    v-for="(photo, index) in item.pics"
                    :key="index"
                    :src="photo"
                    :preview-src-list="item.pics"
                    fit="cover"
                    class="product-review-preview__photo"
                  />
                </div>
              </li>
            </ul>
            <div v-else class="product-review-preview__empty">{{ $t('goods.review_preview_empty') }}</div>
            <div v-if="reviewCount > 0" class="product-review-preview__actions">
              <button
                v-if="reviewPreviewList.length > 3"
                type="button"
                class="product-review-preview__action"
                @click="reviewPreviewExpanded = !reviewPreviewExpanded"
              >
                {{ reviewPreviewExpanded ? $t('goods.review_show_less') : $t('goods.review_show_more') }}
              </button>
              <button type="button" class="product-review-preview__action" @click="scrollToAllReviews">
                {{ $t('goods.review_show_all', { count: reviewCount }) }}
              </button>
            </div>
          </section>

          <!-- -->
          <div ref="reviewSection" class="mt-8 bg-white rounded-lg overflow-hidden border border-gray-200 product-review-section">
            <!-- -->
            <div class="flex border-b border-gray-200 bg-gray-50">
              <button
                @click="tab(2)"
                :class="['flex-1 py-4 text-sm font-medium transition-colors relative', tabIndex === 2 ? 'text-[#FF6B35] bg-white' : 'text-gray-600 hover:text-[#FF6B35]']"
              >
                <span v-if="tabIndex === 2" class="absolute top-0 left-0 right-0 h-1 bg-[#FF6B35]"></span>
                {{$t('other.product_info')}}
              </button>
              <button
                @click="tab(1)"
                :class="['flex-1 py-4 text-sm font-medium transition-colors relative border-l border-gray-200', tabIndex === 1 ? 'text-[#FF6B35] bg-white' : 'text-gray-600 hover:text-[#FF6B35]']"
              >
                <span v-if="tabIndex === 1" class="absolute top-0 left-0 right-0 h-1 bg-[#FF6B35]"></span>
                {{$t('goods.all_comment')}}({{ reviewCount }})
              </button>
            </div>

            <!-- -->
            <div class="p-6">
              <!-- -->
              <div v-if="tabIndex === 1">
                <div class="flex flex-col md:flex-row gap-6">
                  <!-- -->
                  <div class="md:w-56 flex-shrink-0">
                    <div class="flex items-center gap-2 mb-4">
                      <span
                        v-for="(v, i) in 5"
                        :key="i"
                        :class="['iconfont icon-pingjia text-xl', i + 1 <= replyInfo.stat.rate ? 'text-[#FF6B35]' : 'text-gray-300']"
                      ></span>
                    </div>
                    <div class="space-y-3">
                      <div class="flex items-center gap-2">
                        <div class="flex-1 h-1 bg-gray-200 rounded-full overflow-hidden">
                          <div class="h-full bg-gray-800 rounded-full transition-all" :style="{ width: replyInfo.stat.star5 }"></div>
                        </div>
                        <div class="text-sm text-gray-600 w-12 text-right">5 <span class="iconfont icon-pingjia text-xs"></span></div>
                      </div>
                      <div class="flex items-center gap-2">
                        <div class="flex-1 h-1 bg-gray-200 rounded-full overflow-hidden">
                          <div class="h-full bg-gray-800 rounded-full transition-all" :style="{ width: replyInfo.stat.star4 }"></div>
                        </div>
                        <div class="text-sm text-gray-600 w-12 text-right">4 <span class="iconfont icon-pingjia text-xs"></span></div>
                      </div>
                      <div class="flex items-center gap-2">
                        <div class="flex-1 h-1 bg-gray-200 rounded-full overflow-hidden">
                          <div class="h-full bg-gray-800 rounded-full transition-all" :style="{ width: replyInfo.stat.star3 }"></div>
                        </div>
                        <div class="text-sm text-gray-600 w-12 text-right">3 <span class="iconfont icon-pingjia text-xs"></span></div>
                      </div>
                      <div class="flex items-center gap-2">
                        <div class="flex-1 h-1 bg-gray-200 rounded-full overflow-hidden">
                          <div class="h-full bg-gray-800 rounded-full transition-all" :style="{ width: replyInfo.stat.star2 }"></div>
                        </div>
                        <div class="text-sm text-gray-600 w-12 text-right">2 <span class="iconfont icon-pingjia text-xs"></span></div>
                      </div>
                      <div class="flex items-center gap-2">
                        <div class="flex-1 h-1 bg-gray-200 rounded-full overflow-hidden">
                          <div class="h-full bg-gray-800 rounded-full transition-all" :style="{ width: replyInfo.stat.star1 }"></div>
                        </div>
                        <div class="text-sm text-gray-600 w-12 text-right">1 <span class="iconfont icon-pingjia text-xs"></span></div>
                      </div>
                    </div>
                  </div>

                  <!-- -->
                  <div class="flex-1 min-w-0">
                    <template v-if="replyList.length">
                      <div v-for="item in replyList" :key="item.reply_id" class="pb-5 mb-5 border-b border-gray-200 last:border-0">
                        <div class="flex items-start gap-3 mb-3">
                          <img :src="item.avatar || require('~/assets/images/f.png')" class="w-10 h-10 rounded-full flex-shrink-0"/>
                          <div class="flex-1 min-w-0">
                            <div class="flex items-center gap-2 mb-1">
                              <span class="font-medium text-gray-900">{{ maskedReviewNickname(item.nickname) }}</span>
                              <div class="flex gap-1">
                                <span
                                  v-for="(v, i) in 5"
                                  :key="i"
                                  :class="['iconfont icon-pingjia text-xs', i + 1 <= item.rate ? 'text-[#FF6B35]' : 'text-gray-300']"
                                ></span>
                              </div>
                            </div>
                            <div class="text-sm text-gray-500">{{ item.create_times }}</div>
                          </div>
                        </div>
                        <div class="ml-13">
                          <p class="text-gray-900 mb-3">{{ item.comment }}</p>
                          <div v-if="item.pics && item.pics.length" class="flex flex-wrap gap-2 mb-3">
                            <el-image
                              v-for="(itm, idx) in item.pics"
                              :key="idx"
                              class="w-14 h-14 rounded cursor-pointer"
                              :src="itm"
                              :preview-src-list="item.pics"
                              fit="cover"
                            ></el-image>
                          </div>
                          <div v-if="item.merchant_reply_content" class="bg-gray-50 rounded p-3 text-sm">
                            <span class="text-[#E93323] font-medium">{{$t('goods.waiter')}}:</span>
                            <span class="text-gray-700">{{ item.merchant_reply_content }}</span>
                          </div>
                        </div>
                      </div>
                    </template>
                    <div v-else-if="!reply.loading" class="flex justify-center py-16">
                      <img src="@/assets/images/noEvaluate.png" class="w-48" loading="lazy" decoding="async"/>
                    </div>
                  </div>
                </div>
                <div v-if="replyList.length" class="flex justify-end mt-6">
                  <el-pagination
                    layout="prev, pager, next"
                    :prev-text="$t('goods.prev')"
                    :next-text="$t('goods.next')"
                    :page-size="reply.limit"
                    :current-page.sync="reply.page"
                    :total="replyCount"
                    @current-change="pageChange"
                  ></el-pagination>
                </div>
              </div>

              <!-- -->
              <div v-show="tabIndex === 2">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 class="text-base font-semibold text-gray-900 mb-4">{{ $t('other.zy_model') }}</h3>
                    <div class="border border-gray-200 rounded-lg overflow-hidden">
                      <div v-for="(sku, index) in displayProductInfo" :key="index" :class="['flex', index%2==0 ? 'bg-gray-50' : 'bg-white']">
                        <div class="w-1/2 px-4 py-3 text-sm font-medium text-gray-700 border-r border-gray-200 break-words">{{ sku.label }}</div>
                        <div class="w-1/2 px-4 py-3 text-sm text-gray-900 break-words">{{ sku.val}}{{ sku.unit }}</div>
                      </div>
                      <div v-for="(sku, index) in normalizedOtherParams" :key="sku.key || ('other-' + index)" :class="['flex', (displayProductInfo.length+index)%2==0 ? 'bg-gray-50' : 'bg-white']">
                        <div class="w-1/2 px-4 py-3 text-sm font-medium text-gray-700 border-r border-gray-200 break-words">
                          {{ sku.label }}
                        </div>
                        <div class="w-1/2 px-4 py-3 text-sm text-gray-900 break-words">{{ sku && sku.value != null ? sku.value : '' }}</div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 class="text-base font-semibold text-gray-900 mb-4">{{ $t('other.cy_model') }}</h3>
                    <div class="border border-gray-200 rounded-lg overflow-hidden">
                      <div v-for="(sku, index) in normalizedOtherParamsOr" :key="sku.key || index" :class="['flex', index%2==0 ? 'bg-gray-50' : 'bg-white']">
                        <div class="w-1/2 px-4 py-3 text-sm font-medium text-gray-700 border-r border-gray-200 break-words">
                          {{ sku.label }}
                        </div>
                        <div class="w-1/2 px-4 py-3 text-sm text-gray-900 break-words">{{ sku && sku.value != null ? sku.value : '' }}</div>
                      </div>
                    </div>
                  </div>
                </div>
                <div ref="detailSection" class="mt-8 pt-8 border-t border-gray-200">
                  <div class="flex items-center justify-between gap-3 mb-4">
                    <h3 class="text-base font-semibold text-gray-900">{{ $t('goods.details') }}</h3>
                  </div>
                  <div v-if="hasNormalizedDetailContent" class="relative">
                    <div :class="['detail-rich-text prose prose-sm md:prose-base max-w-none [&_*]:max-w-full [&_*]:break-words [&_img]:w-full [&_img]:h-auto', isMobileDevice && !detailExpanded ? 'max-h-[460px] overflow-hidden' : '']">
                      <div v-if="normalizedDetailContent.type === 0" v-html="normalizedDetailContent.body" class="detail-rich-text__content [&_img]:w-full [&_img]:h-auto [&_*]:max-w-full [&_*]:break-words"></div>
                      <div v-if="normalizedDetailContent.type === 1">
                        <div v-if="normalizedDetailContent.title" class="text-center text-lg font-medium mb-4">{{ normalizedDetailContent.title }}</div>
                        <div v-if="normalizedDetailContent.images.length" class="space-y-4">
                          <img v-for="(item,index) in normalizedDetailContent.images" :key="index" :src="item" class="w-full h-auto" loading="lazy" decoding="async"/>
                        </div>
                      </div>
                    </div>
                    <div v-if="isMobileDevice && !detailExpanded" class="absolute inset-x-0 bottom-0 pt-12 pb-4 bg-gradient-to-t from-white via-white/95 to-transparent">
                      <div class="flex justify-center">
                        <button
                          type="button"
                          class="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/95 px-5 py-2.5 text-sm font-medium text-gray-800 shadow-lg backdrop-blur"
                          @click="setDetailExpanded(true)"
                        >
                          <span>{{ $i18n.locale === 'es-ES' ? 'Ver mas' : 'Show more' }}</span>
                          <span class="iconfont text-xs icon-xiangxia"></span>
                        </button>
                      </div>
                    </div>
                    <div v-if="isMobileDevice && detailExpanded" class="mt-4 flex justify-center">
                      <button
                        type="button"
                        class="inline-flex items-center gap-2 rounded-full border border-gray-300 px-5 py-2 text-sm text-gray-700"
                        @click="setDetailExpanded(false)"
                      >
                        <span>{{ $i18n.locale === 'es-ES' ? 'Ver menos' : 'Show less' }}</span>
                        <span class="iconfont text-xs icon-xiangshang"></span>
                      </button>
                    </div>
                  </div>
                  <div v-else class="flex flex-col items-center justify-center py-16 text-gray-400">
                    <img src="@/assets/images/noDetail.png" class="w-48 mb-4"/>
                    <div>{{$t('goods.no_details')}}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- -->
        <div class="lg:hidden mt-6 space-y-4">
          <div class="bg-white rounded-lg border border-gray-200 p-5">
            <h3 class="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <IconCredit theme="outline" :size="24" fill="#10b981" />
              <span v-if="$i18n.locale === 'zh-CN'">&#25903;&#20184;&#26041;&#24335;</span>
              <span v-else-if="$i18n.locale === 'es-ES'">Medios de Pago</span>
              <span v-else>Payment Methods</span>
            </h3>
            <div class="grid grid-cols-4 gap-2 mb-4">
              <div class="col-span-2 flex items-center justify-center py-2 px-3 bg-gray-50 rounded border border-gray-200">
                <img src="~/assets/svg/footer/mercado.svg" alt="Mercado Pago" class="h-8 w-auto">
              </div>
              <div class="flex items-center justify-center p-2 bg-gray-50 rounded border border-gray-200">
                <img src="~/assets/svg/footer/visa.svg" alt="VISA" class="h-4 w-auto">
              </div>
              <div class="flex items-center justify-center p-2 bg-gray-50 rounded border border-gray-200">
                <img src="~/assets/svg/footer/master.svg" alt="MASTER" class="h-6 w-auto">
              </div>
              <div class="flex items-center justify-center p-2 bg-gray-50 rounded border border-gray-200">
                <img src="~/assets/svg/footer/oxxo.svg" alt="OXXO" class="h-5 w-auto">
              </div>
              <div class="flex items-center justify-center p-2 bg-gray-50 rounded border border-gray-200">
                <img src="~/assets/svg/footer/paypal.svg" alt="PayPal" class="h-5 w-auto">
              </div>
              <div class="flex items-center justify-center p-2 bg-gray-50 rounded border border-gray-200">
                <img src="~/assets/svg/footer/paypal.svg" alt="PayPal" class="h-5 w-auto">
              </div>
              <div class="flex items-center justify-center p-2 bg-gray-50 rounded border border-gray-200">
                <img src="~/assets/svg/footer/spei.svg" alt="SPEI" class="h-8 w-auto">
              </div>
              <div class="flex items-center justify-center p-2 bg-gray-50 rounded border border-gray-200">
                <img src="~/assets/svg/footer/googlepay.svg" alt="Google Pay" class="h-5 w-auto">
              </div>
            </div>
            <div class="text-xs text-gray-600 text-left">
              <p class="mb-1">
                <span v-if="$i18n.locale === 'zh-CN'">100% &#23433;&#20840;&#19988;&#32463;&#36807;&#39564;&#35777;&#30340;&#25903;&#20184;&#12290;</span>
                <span v-else-if="$i18n.locale === 'es-ES'">Pagos 100% seguros y verificados.</span>
                <span v-else>100% secure and verified payments.</span>
              </p>
              <a href="https://www.leiej.com/news_detail/6" target="_blank" class="text-green-600 hover:text-green-700 transition-colors">
                <span v-if="$i18n.locale === 'zh-CN'">&#28857;&#20987;&#26597;&#30475;&#26356;&#22810;</span>
                <span v-else-if="$i18n.locale === 'es-ES'">Haz clic para saber mas</span>
                <span v-else>Click to learn more</span>
              </a>
            </div>
          </div>
          <div v-if="false" class="bg-white rounded-lg border border-gray-200 p-5">
            <h3 class="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <IconCredit theme="outline" :size="24" fill="#10b981" />
              <span v-if="$i18n.locale === 'zh-CN'">&#25903;&#20184;&#26041;&#24335;</span>
              <span v-else-if="$i18n.locale === 'es-ES'">Medios de Pago</span>
              <span v-else>Payment Methods</span>
            </h3>
            <div class="grid grid-cols-4 gap-2 mb-4">
              <div class="col-span-2 flex items-center justify-center py-2 px-3 bg-gray-50 rounded border border-gray-200">
                <img src="~/assets/svg/footer/mercado.svg" alt="Mercado Pago" class="h-8 w-auto">
              </div>
              <div class="flex items-center justify-center p-2 bg-gray-50 rounded border border-gray-200">
                <img src="~/assets/svg/footer/visa.svg" alt="VISA" class="h-4 w-auto">
              </div>
              <div class="flex items-center justify-center p-2 bg-gray-50 rounded border border-gray-200">
                <img src="~/assets/svg/footer/master.svg" alt="MASTER" class="h-6 w-auto">
              </div>
              <div class="flex items-center justify-center p-2 bg-gray-50 rounded border border-gray-200">
                <img src="~/assets/svg/footer/oxxo.svg" alt="OXXO" class="h-5 w-auto">
              </div>
              <div class="flex items-center justify-center p-2 bg-gray-50 rounded border border-gray-200">
                <img src="~/assets/svg/footer/paypal.svg" alt="PayPal" class="h-5 w-auto">
              </div>
              <div class="flex items-center justify-center p-2 bg-gray-50 rounded border border-gray-200">
                <img src="~/assets/svg/footer/spei.svg" alt="SPEI" class="h-8 w-auto">
              </div>
              <div class="flex items-center justify-center p-2 bg-gray-50 rounded border border-gray-200">
                <img src="~/assets/svg/footer/googlepay.svg" alt="Google Pay" class="h-5 w-auto">
              </div>
            </div>
            <div class="text-xs text-gray-600 text-left">
              <p class="mb-1">
                <span v-if="$i18n.locale === 'zh-CN'">100% &#23433;&#20840;&#19988;&#32463;&#36807;&#39564;&#35777;&#30340;&#25903;&#20184;&#12290;</span>
                <span v-else-if="$i18n.locale === 'es-ES'">Pagos 100% seguros y verificados.</span>
                <span v-else>100% secure and verified payments.</span>
              </p>
              <a href="https://www.leiej.com/news_detail/6" target="_blank" class="text-green-600 hover:text-green-700 transition-colors">
                <span v-if="$i18n.locale === 'zh-CN'">&#28857;&#20987;&#26597;&#30475;&#26356;&#22810;</span>
                <span v-else-if="$i18n.locale === 'es-ES'">Clic para saber mas</span>
                <span v-else>Click to learn more</span>
              </a>
            </div>
          </div>

          <div class="bg-white rounded-xl border border-gray-200 p-4">
            <div class="flex items-center gap-3">
              <img :src="storeDetail.mer_avatar" class="w-14 h-14 rounded-lg flex-shrink-0"/>
              <div class="min-w-0 flex-1">
                <h3 class="font-medium text-gray-900 line-clamp-1">{{storeDetail.mer_name}}</h3>
                <div class="mt-1 flex items-center gap-1">
                  <span
                    v-for="(v, i) in 5"
                    :key="i"
                    :class="['iconfont icon-pingjia text-sm', i + 1 <= score.number.toFixed(1) ? 'text-[#FF6B35]' : 'text-gray-300']"
                  ></span>
                </div>
                <div class="mt-1 text-xs text-gray-500">
                  {{$t('goods.collect_num')}}: <span class="text-gray-900 font-medium">{{storeDetail.care_count < 10000 ? storeDetail.care_count : (storeDetail.care_count/10000).toFixed(1)+'w'}}</span>
                </div>
              </div>
            </div>
            <div class="mt-3 grid grid-cols-2 gap-2">
              <button @click="goStore" class="h-9 bg-white border border-[#FF6B35] text-[#FF6B35] rounded-lg transition-colors text-sm">
                {{$t('goods.go_shopping')}}
              </button>
              <button @click="followToggle(mer_id)" :class="['h-9 rounded-lg transition-colors text-sm', storeDetail.care ? 'bg-[#FF6B35] text-white hover:bg-[#E85A2B]' : 'border border-[#FF6B35] text-[#FF6B35] hover:bg-orange-50']">
                {{storeDetail.care ? $t('goods.collected') : $t('goods.store_collect')}}
              </button>
            </div>
          </div>

          <div v-if="recommendationsReady && randomGoodsList && randomGoodsList.length" class="bg-white rounded-lg border border-gray-200 p-4">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-semibold text-gray-900">{{$t('goods.store_recommend')}}</h3>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <nuxt-link
                v-for="(item, index) in mobileRecommendations"
                :key="`mobile-${index}`"
                :to="getRecommendationLink(item)"
                class="recommend-card block"
              >
                <div class="aspect-[3/4] w-full bg-gray-50 rounded-lg overflow-hidden mb-2 border border-gray-200">
                  <img :src="item.image" class="w-full h-full object-cover" loading="lazy" decoding="async"/>
                </div>
                <h4 class="text-sm text-[#666] line-clamp-2 min-h-[40px]">{{ item.store_name }}</h4>
                <div class="mt-1 text-[#333] font-semibold text-base">{{ $t('other.currency_symbol') }}{{ item.price }}</div>
              </nuxt-link>
            </div>
          </div>
        </div>

        <div class="hidden lg:block lg:col-span-3">
          <div class="sticky top-4 space-y-4">
            <!-- -->
            <div class="bg-white rounded-lg border border-gray-200 p-5">
              <div class="flex flex-col items-center pb-4 border-b border-gray-200">
                <img :src="storeDetail.mer_avatar" class="w-20 h-20 rounded mb-3"/>
                <h3 class="text-center font-medium text-gray-900 line-clamp-1">{{storeDetail.mer_name}}</h3>
              </div>

              <div class="py-4 space-y-3 border-b border-gray-200">
                <div class="flex items-center justify-center gap-1">
                  <span
                    v-for="(v, i) in 5"
                    :key="i"
                    :class="['iconfont icon-pingjia text-sm', i + 1 <= score.number.toFixed(1) ? 'text-[#FF6B35]' : 'text-gray-300']"
                  ></span>
                </div>
                <div class="flex items-center justify-between text-sm">
                  <span class="text-gray-600">{{$t('goods.collect_num')}}</span>
                  <span class="text-gray-900 font-medium">{{storeDetail.care_count < 10000 ? storeDetail.care_count : (storeDetail.care_count/10000).toFixed(1)+'w'}}</span>
                </div>
              </div>

              <div class="pt-4 space-y-2">
                <button @click="goStore" class="w-full h-9 bg-white border-2 border-[#FF6B35] text-[#FF6B35] rounded hover:bg-orange-50 transition-colors text-sm">
                  {{$t('goods.go_shopping')}}
                </button>
                <button @click="followToggle(mer_id)" :class="['w-full h-9 rounded transition-colors text-sm', storeDetail.care ? 'bg-[#FF6B35] text-white hover:bg-[#E85A2B]' : 'border-2 border-[#FF6B35] text-[#FF6B35] hover:bg-orange-50']">
                  {{storeDetail.care ? $t('goods.collected') : $t('goods.store_collect')}}
                </button>
              </div>
            </div>

            <!-- -->
            <div class="bg-white rounded-lg border border-gray-200 p-5">
              <h3 class="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <IconCredit theme="outline" :size="24" fill="#10b981" />
                <span v-if="$i18n.locale === 'zh-CN'">&#25903;&#20184;&#26041;&#24335;</span>
                <span v-else-if="$i18n.locale === 'es-ES'">Medios de Pago</span>
                <span v-else>Payment Methods</span>
              </h3>
              <div class="grid grid-cols-4 gap-2 mb-4">
                <div class="col-span-2 flex items-center justify-center py-2 px-3 bg-gray-50 rounded border border-gray-200">
                  <img src="~/assets/svg/footer/mercado.svg" alt="Mercado Pago" class="h-8 w-auto">
                </div>
                <div class="flex items-center justify-center p-2 bg-gray-50 rounded border border-gray-200">
                  <img src="~/assets/svg/footer/visa.svg" alt="VISA" class="h-4 w-auto">
                </div>
                <div class="flex items-center justify-center p-2 bg-gray-50 rounded border border-gray-200">
                  <img src="~/assets/svg/footer/master.svg" alt="MASTER" class="h-6 w-auto">
                </div>
                <div class="flex items-center justify-center p-2 bg-gray-50 rounded border border-gray-200">
                  <img src="~/assets/svg/footer/oxxo.svg" alt="OXXO" class="h-5 w-auto">
                </div>
                <div class="flex items-center justify-center p-2 bg-gray-50 rounded border border-gray-200">
                  <img src="~/assets/svg/footer/spei.svg" alt="SPEI" class="h-8 w-auto">
                </div>
                <div class="flex items-center justify-center p-2 bg-gray-50 rounded border border-gray-200">
                  <img src="~/assets/svg/footer/googlepay.svg" alt="Google Pay" class="h-5 w-auto">
                </div>
              </div>
              <div class="text-xs text-gray-600 text-left">
                <p class="mb-1">
                  <span v-if="$i18n.locale === 'zh-CN'">100% &#23433;&#20840;&#19988;&#32463;&#36807;&#39564;&#35777;&#30340;&#25903;&#20184;&#12290;</span>
                  <span v-else-if="$i18n.locale === 'es-ES'">Pagos 100% seguros y verificados.</span>
                  <span v-else>100% secure and verified payments.</span>
                </p>
                <a href="https://www.leiej.com/news_detail/6" target="_blank" class="text-green-600 hover:text-green-700 transition-colors">
                  <span v-if="$i18n.locale === 'zh-CN'">&#28857;&#20987;&#26597;&#30475;&#26356;&#22810;</span>
                  <span v-else-if="$i18n.locale === 'es-ES'">Haz clic para saber mas</span>
                  <span v-else>Click to learn more</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- -->
    <div v-if="recommendationsReady && randomGoodsList && randomGoodsList.length" class="hidden lg:block max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 pb-10">
      <div class="flex items-center justify-center gap-4 mb-6">
        <div class="h-px bg-gray-300 w-24"></div>
        <span class="text-lg text-gray-700">{{$t('goods.store_recommend')}}</span>
        <div class="h-px bg-gray-300 w-24"></div>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        <nuxt-link
          v-for="(item, index) in desktopRecommendations"
          :key="`desktop-${index}`"
          :to="getRecommendationLink(item)"
          class="bg-white rounded-lg overflow-hidden shadow-sm border border-gray-200 hover:shadow-md transition group"
        >
          <div class="aspect-square overflow-hidden bg-gray-50">
            <img :src="item.image" class="w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" decoding="async"/>
          </div>
          <div class="p-3">
            <h4 class="text-sm text-gray-700 line-clamp-2 mb-2 group-hover:text-[#FF6B35] transition-colors">{{ item.store_name }}</h4>
            <span class="text-[#FF6B35] font-semibold">{{ $t('other.currency_symbol') }}{{ item.price }}</span>
          </div>
        </nuxt-link>
      </div>
    </div>

    <transition name="modal-fade">
      <div
        v-if="onckShow"
        class="fixed top-0 bottom-0 left-0 right-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto"
        style="width: calc(100% - var(--scrollbar-width, 0px));"
        @click="closePop"
      >
        <div
          v-for="(item,index) in siteConfig"
          v-if="index === currentPopIndex"
          :key="item.id"
          class="bg-white rounded-2xl max-w-2xl w-full shadow-2xl transform transition-all"
          @click.stop
        >
          <div class="flex items-center justify-between p-6 border-b border-gray-100">
            <h3 class="text-xl font-semibold text-gray-900">{{ item.title }}</h3>
            <button @click="closePop" class="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">
              <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
          <div v-if="item.content" class="p-4 md:p-6 max-h-[60vh] overflow-y-auto prose prose-sm max-w-none [&_*]:break-words [&_*]:max-w-full [&_img]:w-full [&_img]:h-auto" v-html="item.content"></div>
        </div>
      </div>
    </transition>

    <!-- -->
    <div v-if="false" class="fixed right-4 bottom-24 z-40">
      <!-- -->
      <div class="hidden lg:block">
        <transition name="float-menu">
          <div v-show="floatMenuOpen" class="flex flex-col gap-3 mb-3">
            <button @click="$message.info($t('other.feature_developing'))" class="w-14 h-14 bg-white rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110 flex items-center justify-center group">
              <span class="iconfont icon-kefu2 text-2xl text-[#FF6B35] group-hover:scale-110 transition-transform"></span>
            </button>
            <a v-for="item in $store.state.footerSocialLinks" :key="item.name" :href="item.url" target="_blank" class="w-14 h-14 bg-white rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110 flex items-center justify-center">
              <img :src="item.img" :alt="item.name" class="w-7 h-7 object-contain"/>
            </a>
            <button @click="dialogVisible = true" class="w-14 h-14 bg-white rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110 flex items-center justify-center group">
              <svg class="w-6 h-6 text-gray-700 group-hover:text-[#FF6B35] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
              </svg>
            </button>
          </div>
        </transition>
        <button @click="floatMenuOpen = !floatMenuOpen" class="w-14 h-14 bg-gradient-to-br from-[#FF6B35] to-[#E85A2B] rounded-full shadow-lg hover:shadow-xl flex items-center justify-center transition-all hover:scale-110">
          <svg class="w-6 h-6 text-white transition-transform duration-300" :class="floatMenuOpen ? 'rotate-45' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"/>
          </svg>
        </button>
      </div>

      <!-- -->
      <div class="lg:hidden">
        <transition name="float-menu">
          <div v-show="floatMenuOpen" class="flex flex-col gap-2 mb-3">
            <button @click="$message.info($t('other.feature_developing'))" class="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center active:scale-95 transition-transform">
              <span class="iconfont icon-kefu2 text-xl text-[#FF6B35]"></span>
            </button>
            <a v-for="item in $store.state.footerSocialLinks" :key="item.name" :href="item.url" target="_blank" class="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center active:scale-95 transition-transform">
              <img :src="item.img" :alt="item.name" class="w-6 h-6 object-contain"/>
            </a>
            <button @click="dialogVisible = true" class="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center active:scale-95 transition-transform">
              <svg class="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
              </svg>
            </button>
          </div>
        </transition>
        <button @click="floatMenuOpen = !floatMenuOpen" class="w-12 h-12 bg-gradient-to-br from-[#FF6B35] to-[#E85A2B] rounded-full shadow-lg flex items-center justify-center active:scale-95 transition-transform">
          <svg class="w-6 h-6 text-white transition-transform duration-300" :class="floatMenuOpen ? 'rotate-45' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- -->
    <!-- <div class="hidden lg:block fixed right-0 bottom-20 bg-white shadow-lg rounded-l-lg overflow-hidden z-40">
      <button @click="goChat" class="flex flex-col items-center justify-center w-24 h-20 hover:bg-gray-50 transition-colors border-b border-gray-200">
        <span class="iconfont icon-kefu2 text-2xl text-[#FF6B35] mb-1"></span>
        <span class="text-xs text-gray-600">{{$t('index.service')}}</span>
      </button>

      <div class="px-3 py-2 border-b border-gray-200">
        <div class="flex items-center gap-2">
          <div class="h-px flex-1 bg-gray-200"></div>
          <span class="text-xs text-gray-500">{{$t('other.share')}}</span>
          <div class="h-px flex-1 bg-gray-200"></div>
        </div>
      </div>

      <div class="flex flex-col items-center py-3 space-y-2">
        <button @click="share(0)" class="w-10 h-10 flex items-center justify-center hover:bg-gray-50 rounded transition-colors">
          <img src="~assets/images/icon_img/email.png" class="w-6 h-6"/>
        </button>
        <button @click="share(1)" class="w-10 h-10 flex items-center justify-center hover:bg-gray-50 rounded transition-colors">
          <img src="~assets/images/icon_img/facebook.png" class="w-6 h-6"/>
        </button>
        <button @click="share(2)" class="w-10 h-10 flex items-center justify-center hover:bg-gray-50 rounded transition-colors">
          <img src="~assets/images/icon_img/twitter.png" class="w-6 h-6"/>
        </button>
        <button @click="share(3)" class="w-10 h-10 flex items-center justify-center hover:bg-gray-50 rounded transition-colors">
          <img src="~assets/images/icon_img/linkedin.png" class="w-6 h-6"/>
        </button>
      </div>
    </div> -->

    <!-- -->
    <CustomDialog
      :title="$t('other.share_email')"
      :visible.sync="dialogVisible"
      width="90%"
      max-width="500px"
      >
      <div class="flex items-center justify-center py-4">
        <input v-model="send_email" maxlength="50" :placeholder="$t('inquiry.email')" class="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-[#FF6B35]" />
      </div>
      <template v-slot:footer>
        <button @click="dialogVisible = false" class="dialog-btn dialog-btn-cancel">{{$t('user.cancel')}}</button>
        <button @click="bindSubmit" class="dialog-btn dialog-btn-primary">{{$t('user.confirm')}}</button>
      </template>
    </CustomDialog>

    <transition name="cart-added-fade">
      <div v-if="cartAddedDialogVisible" class="cart-added-overlay" @click.self="closeCartAddedDialog">
        <section class="cart-added-dialog" role="dialog" aria-modal="true" :aria-labelledby="'cart-added-title'">
          <button type="button" class="cart-added-dialog__close" :aria-label="$t('goods.cart_added_close')" @click="closeCartAddedDialog">
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
          <div class="cart-added-dialog__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6" /></svg>
          </div>
          <h2 id="cart-added-title" class="cart-added-dialog__title">{{ $t('goods.cart_added') }}</h2>
          <p class="cart-added-dialog__message">{{ $t('goods.cart_added_prompt') }}</p>
          <div class="cart-added-dialog__actions">
            <button type="button" class="cart-added-dialog__button cart-added-dialog__button--close" @click="closeCartAddedDialog">
              {{ $t('goods.cart_added_close') }}
            </button>
            <button type="button" class="cart-added-dialog__button cart-added-dialog__button--cart" @click="goToCartAfterAdd">
              {{ $t('goods.view_cart') }}
            </button>
            <button type="button" class="cart-added-dialog__button cart-added-dialog__button--checkout" @click="continuePaymentAfterAdd">
              {{ $t('goods.continue_payment') }}
            </button>
          </div>
        </section>
      </div>
    </transition>

    <!-- -->
    <div v-if="emailSending" class="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center">
      <div class="bg-white rounded-lg p-6 flex flex-col items-center gap-3">
        <svg class="email-spinner h-10 w-10 text-[#FF6B35]" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span class="text-gray-700">{{$t('other.sending')}}</span>
      </div>
    </div>

    <!-- -->
    <div class="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 shadow-2xl safe-area-bottom">
      <div class="px-4 py-3">
        <!-- -->
        <div v-if="stock || !buy_type" class="flex gap-2 sm:gap-3">
          <nuxt-link to="/shopping_cart" class="flex items-center justify-center w-12 h-12 border-2 border-gray-300 rounded-lg active:bg-orange-50 transition-colors relative">
            <svg class="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
            <span v-if="$store.state.cartnumber > 0" class="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{{$store.state.cartnumber}}</span>
          </nuxt-link>
          <button @click="showSkuPanel(0)" :disabled="!stock && buy_type" class="flex-1 min-w-0 h-12 px-2 inline-flex items-center justify-center whitespace-nowrap overflow-hidden text-ellipsis border-2 border-gray-300 text-black rounded-lg hover:bg-gray-50 disabled:border-gray-300 disabled:text-gray-400 disabled:cursor-not-allowed font-bold text-[13px] sm:text-sm leading-none">
            {{$t('goods.add_cart')}}
          </button>
          <button @click="showSkuPanel(1)" :disabled="!stock && buy_type" class="flex-1 min-w-0 h-12 px-2 inline-flex items-center justify-center whitespace-nowrap overflow-hidden text-ellipsis bg-[#FF6B35] text-white rounded-lg hover:bg-[#E85A2B] disabled:bg-gray-300 disabled:cursor-not-allowed font-medium text-[13px] sm:text-sm leading-none shadow-lg">
            {{$t('goods.buy_now')}}
          </button>
        </div>

        <!-- -->
        <div v-if="!stock && buy_type" class="flex gap-2 sm:gap-3">
          <nuxt-link to="/shopping_cart" class="flex items-center justify-center w-12 h-12 border-2 border-gray-300 rounded-lg active:bg-orange-50 transition-colors relative">
            <svg class="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
            <span v-if="$store.state.cartnumber > 0" class="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{{$store.state.cartnumber}}</span>
          </nuxt-link>
          <button disabled class="flex-1 min-w-0 h-12 px-2 inline-flex items-center justify-center whitespace-nowrap overflow-hidden text-ellipsis bg-gray-300 text-white rounded-lg cursor-not-allowed font-medium text-[13px] sm:text-sm leading-none">{{$t('goods.sold_out')}}</button>
          <button @click="arrivalNotice" class="flex-1 min-w-0 h-12 px-2 inline-flex items-center justify-center whitespace-nowrap overflow-hidden text-ellipsis border-2 border-[#FF6B35] text-[#FF6B35] rounded-lg hover:bg-orange-50 font-medium text-[13px] sm:text-sm leading-none">
            {{$t('goods.arrival_notice')}}
          </button>
        </div>
      </div>
    </div>

    <!-- -->
    <transition name="sku-slide">
      <div v-if="skuPanelVisible" class="md:hidden fixed inset-0 z-[100]" @click.self="closeSkuPanel">
        <!-- -->
        <div class="absolute inset-0 bg-black/50" @click="closeSkuPanel"></div>

        <!-- -->
        <div class="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl max-h-[85vh] overflow-hidden flex flex-col safe-area-bottom">
          <!-- -->
          <div class="flex gap-3 p-4 border-b border-gray-100">
            <img :src="attrValueSelected && attrValueSelected.image ? attrValueSelected.image : storeInfo.image" class="w-20 h-20 rounded-lg object-cover flex-shrink-0"/>
            <div class="flex-1 min-w-0">
              <div class="text-2xl font-bold text-[#FF6B35] mb-1">
                {{ $t('other.currency_symbol') }}{{!buy_type ? parseFloat(i_price) : attrValueSelected ? attrValueSelected.price : storeInfo.price}}
              </div>
              <div class="text-sm text-gray-500">
                {{$t('goods.stock')}}: {{ stock }}
              </div>
              <div v-if="attrSelected.length" class="text-sm text-gray-600 mt-1 truncate">
                {{$t('goods.selected')}}: {{ attrSelected.join(', ') }}
              </div>
            </div>
            <button @click="closeSkuPanel" class="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 flex-shrink-0">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>

          <!-- -->
          <div class="flex-1 overflow-y-auto p-4 space-y-4">
            <!-- -->
            <div v-if="productAttr.length" class="space-y-3">
              <div v-for="(item, index) in displayProductAttr" :key="index" class="flex">
                <div class="w-20 text-sm text-gray-600 flex-shrink-0 pt-1">{{ item.attr_name }}</div>
                <div class="flex-1 flex flex-wrap gap-2">
                    <label v-for="(itm, idx) in item.attr_values" :key="idx" :class="isSpecValueAvailable(item, itm) ? 'cursor-pointer' : 'cursor-not-allowed'">
                      <input v-model="attrSelected[index]" type="radio" :name="'sku-'+index" :value="itm" :disabled="!isSpecValueAvailable(item, itm)" class="hidden"/>
                      <div :class="['px-4 py-2 border rounded text-sm transition-colors', attrSelected[index] === itm ? 'border-[#FF6B35] text-[#FF6B35] bg-orange-50' : isSpecValueAvailable(item, itm) ? 'border-gray-300 hover:border-[#FF6B35]' : 'border-gray-200 text-gray-300 bg-gray-50 cursor-not-allowed']">
                      {{ itm }}
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <!-- -->
            <div class="flex items-center">
              <div class="w-20 text-sm text-gray-600 flex-shrink-0">{{$t('goods.number')}}</div>
              <div class="flex items-center border border-gray-300 rounded overflow-hidden">
                <button @click="minus" :disabled="((count <= 1 || !stock) && buy_type) || (!buy_type && count == moq)" class="w-11 h-9 text-gray-600 hover:bg-gray-50 disabled:text-gray-300 disabled:cursor-not-allowed">
                  <span class="iconfont icon-shangpinshuliang-jian"></span>
                </button>
                <input v-model="count" @input="inputNum" @blur="blurNum" class="w-16 h-9 text-center border-x border-gray-300 text-lg focus:outline-none"/>
                <button @click="plus" :disabled="(count === stock || !stock) && buy_type" class="w-11 h-9 text-gray-600 hover:bg-gray-50 disabled:text-gray-300 disabled:cursor-not-allowed">
                  <span class="iconfont icon-shangpinshuliang-jia"></span>
                </button>
              </div>
            </div>
          </div>

          <!-- -->
          <div class="p-4 border-t border-gray-100">
            <button @click="confirmSkuAndBuy" :disabled="!stock && buy_type" class="w-full h-12 rounded-lg text-base" :class="skuBuyType === 0 ? 'border-2 border-gray-300 text-black font-bold hover:bg-gray-50' : 'bg-[#FF6B35] text-white font-medium hover:bg-[#E85A2B] shadow-lg'">
              {{ skuBuyType === 0 ? $t('goods.add_cart') : $t('goods.buy_now') }}
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>

</template>
<script>
import { buildProductTitle } from '@/utils/seo-title'
import { buildProductCanonicalUrl, buildProductSchema, cleanSeoText, getOpenGraphLocale, serializeJsonLd, toAbsoluteSeoUrl } from '@/utils/seo-metadata'
import { maskReviewNickname as maskProductReviewNickname, prioritizePhotoReviews } from '@/utils/product-reviews'

import countDown from "@/components/countDown";
import CustomDialog from '@/components/CustomDialog.vue';
import ProductDiscountBadge from '@/components/ProductDiscountBadge.vue';
import { buildStorePath, getStoreNameByLocale } from '~/utils/store-url'
import { getAffiliatePayload } from '@/utils/influencer'
import { productPricePresentation } from '@/utils/product-price'
export default {
  components: {
    countDown,
    SkeletonCard: () => import('~/components/SkeletonCard.vue'),
    CustomDialog,
    ProductDiscountBadge
  },
  auth: false,
  data() {
    return {
      isLoading: false,
      ttViewTracked: false,
      currentSlide: 0,
      thumbAtStart: true,
      thumbAtEnd: false,
      recommendAtStart: true,
      recommendAtEnd: false,
      isMobileDevice: false,
      touchStartX: 0,
      touchStartY: 0,
      isDragging: false,
      freight: 0,
      onckShow:false,
      currentPopIndex: 0,
      clearance: 0,
      i_price: 0,
      moq: 0,
      send_email: '',
      dialogVisible: false,
      cartAddedDialogVisible: false,
      cartAddedCartId: null,
      moneyLevel: -1,
      showCode: false,
      serviceCode: false,
      search: '',
      show_guaranee: false,
      skuPanelVisible: false, // SKU panel visibility
      skuBuyType: 0, // 0 add to cart, 1 buy now
      floatMenuOpen: false,
      emailSending: false,
      secondaryLoadTimer: null,
      recommendationLoadTimer: null,
      couponLoadTimer: null,
      guestSessionPromise: null,
      secondaryDataRequested: false,
      couponsRequested: false,
      reviewsRequested: false,
      reviewSummaryLoaded: false,
      reviewSummaryCount: null,
      reviewSummaryRating: null,
      reviewPreviewRequested: false,
      reviewPreviewLoading: true,
      reviewPreviewFailed: false,
      reviewPreviewExpanded: false,
      reviewPreviewList: [],
      recommendationsReady: false,
      detailExpanded: false,
      shuffledGoodsList: [],
      userMenu:[
        {
          key:0,
          link:'/store',
          childPath: '',
          title:this.$t('goods.store_home'),
        },
        {
          key:4,
          title:this.$t('goods.all_class'),
          link:'/store/category',
          childPath: 'category'
        },
        {
          key:1,
          title:this.$t('goods.get_coupon'),
          link:'/store/storeCoupon',
          childPath: 'storeCoupon'
        }
      ],
      categoryList: [],
      category: [],
      seen: false,
      menuCur: '',
      swiperOption: {
        navigation: {
          nextEl: ".swiper-button-next",
          prevEl: ".swiper-button-prev"
        },
        slidesPerView: "auto",
        observer: true,
        observeParents: true
      },
      slideIndex: 0,
      tabIndex: 2,
      showZoom: false,
      zoomX: 0,
      zoomY: 0,
      autoPlayTimer: null,
      reply: {
        type: 'count',
        page: 1,
        limit: 20,
        loading: false,
        finished: false,
        summaryRequested: false
      },
      coupon: {
        page: 1,
        limit: 3,
        finished: false
      },
      buy_type: true,
      buy_val: 1,
      attrSelected: [],
      attrValueSelected: null,
      count: 1,
      stock: 1,
      unique: "",
      couponHide: false,
      codeUrl: "",
      qrcodeShow: false,
      isDialog: false,
      replyCount: 0,
      replyList: [],
      replyInfo: {
        count: 0,
        stat: {}
      },
      siteConfig: [],
      detailContent: [],
      couponList: [],
      QRcode: {},
      guaranteeTitle: false,
      guaranteeInfo: false,
      tempTitle: false,
      tempInfo: false,
      product_info: {
        bar_code: '',
        volume: '',
        weight: '',
        product_long: '',
        product_wide: '',
        product_high: '',
        box_long: '',
        box_wide: '',
        box_high: '',
        num_cases: '',
        gross_weight: ''
      },
      pdt_info: [{
        key: 'bar_code',
        label: this.$t('other.product_code'),
        val: '',
        unit: ''
      }, {
        key: 'volume',
        label: this.$t('other.volume'),
        val: '',
        unit: 'm3/' + this.$t('other.piece')
      }, {
        key: 'weight',
        label: this.$t('other.weight'),
        val: '',
        unit: 'KG' + this.$t('other.piece')
      }, {
        key: 'product_long',
        label: this.$t('other.product')+ '-' + this.$t('other.long'),
        val: '',
        unit: 'cm'
      }, {
        key: 'product_wide',
        label: this.$t('other.product')+ '-' + this.$t('other.wide'),
        val: '',
        unit: 'cm'
      }, {
        key: 'product_high',
        label: this.$t('other.product')+ '-' + this.$t('other.high'),
        val: '',
        unit: 'cm'
      }, {
        key: 'box_long',
        label: this.$t('other.outer_box')+ '-' + this.$t('other.long'),
        val: '',
        unit: 'cm'
      }, {
        key: 'box_wide',
        label: this.$t('other.outer_box')+ '-' + this.$t('other.wide'),
        val: '',
        unit: 'cm'
      }, {
        key: 'box_high',
        label: this.$t('other.outer_box')+ '-' + this.$t('other.high'),
        val: '',
        unit: 'cm'
      }, {
        key: 'num_cases',
        label: this.$t('other.box_gauge') + '-' + this.$t('goods.number'),
        val: '',
        unit: this.$t('other.piece')
      }, {
        key: 'gross_weight',
        label: this.$t('other.box_gauge') + '-' + this.$t('other.weight'),
        val: '',
        unit: 'KG'
      }],
      atrInfo: {
        other_param: {}
      }
    };
  },
  filters: {
    timeYMD: function (value) {
      if (value) {
        var newDate = /\d{4}-\d{1,2}-\d{1,2}/g.exec(value)
        return newDate[0]
      }
    }
  },
  computed: {
    total_freight(){
      return (parseFloat(this.freight) + parseFloat(this.clearance)).toFixed(2)
    },
    makeCouponList() {
      return this.couponList.map(value => {
        switch (value.type) {
          case 0:
            value.type = this.$t('goods.store_coupon');
            break;
          case 1:
            value.type = this.$t('goods.goods_coupon');
            break;
        }
        return value;
      });
    },
    hasMoreCoupons() {
      return this.makeCouponList.length > 2;
    },
    visibleCouponList() {
      return this.couponHide ? this.makeCouponList : this.makeCouponList.slice(0, 2);
    },
    reviewCount() {
      if (this.reviewSummaryCount !== null) {
        const summaryCount = Number(this.reviewSummaryCount);
        return Number.isFinite(summaryCount) ? summaryCount : 0;
      }
      const product = this.storeInfo || {};
      const candidates = [
        product.reply_count,
        product.replyCount,
        product.comment_count,
        product.commentCount,
        product.comments_count,
        product.reply_num,
        product.comment_num,
        this.replyCount,
        this.replyInfo && this.replyInfo.count
      ];
      const value = candidates.find(item => item !== undefined && item !== null && item !== '');
      const count = Number(value);
      return Number.isFinite(count) ? count : 0;
    },
    reviewRatingText() {
      const rating = Number(this.reviewSummaryRating);
      return Number.isFinite(rating) && rating > 0 ? rating.toFixed(1) : '';
    },
    visibleReviewPreview() {
      return this.reviewPreviewExpanded ? this.reviewPreviewList : this.reviewPreviewList.slice(0, 3);
    },
    score: function() {
      let store = this.storeDetail,
        score = {
          star: 0,
          number: 0
        };
      if ('postage_score' in store) {
        score.number = (parseFloat(store.postage_score) + parseFloat(store.product_score) + parseFloat(store.service_score)) / 3;
        score.star = score.number / 5 * 100;
      }
      return score;
    },
    normalizedOtherParams() {
      return this.normalizeDetailParams(this.atrInfo && this.atrInfo.other_param);
    },
    normalizedOtherParamsOr() {
      return this.normalizeDetailParams(this.atrInfo && this.atrInfo.other_param_or);
    },
    normalizedDetailContent() {
      const content = this.storeInfo && this.storeInfo.content ? this.storeInfo.content : {};
      const payload = content && typeof content.content === 'object' && content.content !== null
        ? content.content
        : {};

      return {
        type: Number(content.type || 0),
        body: typeof content.content === 'string' ? content.content : '',
        title: payload.title || '',
        images: Array.isArray(payload.image) ? payload.image.filter(Boolean) : []
      };
    },
    hasNormalizedDetailContent() {
      const detail = this.normalizedDetailContent || {};
      const images = Array.isArray(detail.images) ? detail.images : [];
      return Boolean(detail.body || detail.title || images.length);
    },
    defaultProductValue() {
      const skuMap = this.productValue && typeof this.productValue === 'object' ? this.productValue : {};
      const keys = Object.keys(skuMap);
      if (!keys.length) {
        return null;
      }
      const firstKey = keys[0];
      return Object.prototype.hasOwnProperty.call(skuMap, firstKey) ? (skuMap[firstKey] || null) : null;
    },
    selectedProductValue() {
      const selectedValue = this.getSkuValueByKey(this.buildSelectedSkuKey());
      return selectedValue || this.defaultProductValue || null;
    },
    displayProductInfo() {
      return this.pdt_info.filter(item => item && !this.isHiddenDetailValue(item.val));
    },
    displayProductAttr() {
      const attributes = Array.isArray(this.productAttr) ? this.productAttr : [];
      const hasSkuData = Object.keys(this.productValue || {}).length > 0;
      return attributes.map((item, index) => {
        const attrValues = Array.isArray(item && item.attr_values) ? item.attr_values : [];
        return {
          ...item,
          attr_values: attrValues,
          available_values: hasSkuData
            ? this.getAvailableSpecValues(index, this.attrSelected)
            : attrValues
        };
      });
    },
    displaySliderImages() {
      const images = Array.isArray(this.storeInfo.slider_image)
        ? this.storeInfo.slider_image.filter(Boolean)
        : [];
      const skuImage = this.attrValueSelected && this.attrValueSelected.image;
      if (!skuImage) return images;

      return [skuImage, ...images.filter(image => image !== skuImage)];
    },
    detailPriceSource() {
      const selected = this.attrValueSelected;
      return {
        price: selected ? selected.price : this.storeInfo.price,
        ot_price: selected ? selected.ot_price : this.storeInfo.ot_price
      };
    },
    detailPricePresentation() {
      return productPricePresentation(this.detailPriceSource, this.$i18n && this.$i18n.locale);
    },
    randomGoodsList() {
      return this.shuffledGoodsList;
    },
    mobileRecommendations() {
      return this.randomGoodsList.slice(0, 6);
    },
    desktopRecommendations() {
      return this.randomGoodsList.slice(0, 12);
    }
  },
  watch: {
    videoData(val, oldVal) {
      const { currentTime, duration } = val;
      if (currentTime && duration && currentTime < duration) {
        this.hintOperate();
      }
    },
    productAttr: {
      immediate: true,
      handler(attr) {
        if (attr.length) {
          attr.forEach((value, index) => {
            const attrValues = Array.isArray(value && value.attr_values) ? value.attr_values : [];
            const availableValues = this.getAvailableSpecValues(index, this.attrSelected);
            const initialValue = attrValues[0] == null ? '' : attrValues[0];
            const selectedValue = availableValues.includes(initialValue)
              ? initialValue
              : (availableValues[0] == null ? initialValue : availableValues[0]);
            this.$set(this.attrSelected, index, selectedValue);
          });
          if (this.attrSelected.length > attr.length) {
            this.attrSelected.splice(attr.length);
          }
        } else {
          this.attrSelected = [];
          const defaultValue = this.resolveCurrentSkuValue() || this.defaultProductValue;
          if (defaultValue) {
            this.applySkuState(defaultValue);
          } else {
            this.unique = '';
          }
        }
      }
    },
    attrValueSelected() {
      this.slideIndex = 0;
      this.showZoom = false;
      this.startAutoPlay();
    },
    buy_type(val){
//
      // console.log(this.productValue);
      const unique = this.selectedProductValue
      if (!unique) return
//
      this.clearance = unique.clearance
      this.i_price = unique.i_price
      this.moq = unique.moq
//
      this.freight = this.buy_type ? unique.local_freight : unique.freight

      this.count = val ? 1 : this.moq
    },
    attrSelected: {
      immediate: true,
      handler(attr) {
        // console.log(1);
        if (attr.length) {
//
          for (let index = 1; index < this.productAttr.length; index += 1) {
            const availableValues = this.getAvailableSpecValues(index, attr);
            if (availableValues.length && !availableValues.includes(attr[index])) {
              this.$set(this.attrSelected, index, availableValues[0]);
            }
          }

          const value = this.resolveCurrentSkuValue();

          if (value) {
            this.applySkuState(value);
          }
        }else {
          const defaultValue = this.resolveCurrentSkuValue() || this.defaultProductValue;
          if (defaultValue) {
            this.applySkuState(defaultValue);
          } else {
            this.stock = this.storeInfo.stock;
            this.unique = '';
            this.freight = '';
            this.product_info = {};
          }
        }

        this.product_info = this.selectedProductValue || {}

        this.pdt_info.forEach(x => { x.val = this.product_info && this.product_info[x.key] != null ? this.product_info[x.key] : '' })
        // console.log('****************');
        // console.log(this.pdt_info)
      }
    }
  },
  async asyncData({error, app, params, query}) {
    try {
//
      let goods = await app.$axios.get(`/api/store/product/detail/${params.id}`);
      const goodsData = goods && goods.data ? goods.data : {};
      const normalizedStoreInfo = {
        ...goodsData,
        attr: Array.isArray(goodsData.attr) ? goodsData.attr : [],
        sku: goodsData.sku && typeof goodsData.sku === 'object' ? goodsData.sku : {},
        merchant: goodsData.merchant && typeof goodsData.merchant === 'object' ? goodsData.merchant : {},
        categorylist: Array.isArray(goodsData.categorylist) ? goodsData.categorylist : [],
        slider_image: Array.isArray(goodsData.slider_image) ? goodsData.slider_image.filter(Boolean) : [],
        guaranteeTemplate: Array.isArray(goodsData.guaranteeTemplate) ? goodsData.guaranteeTemplate : [],
        content: goodsData.content && typeof goodsData.content === 'object' ? goodsData.content : {}
      };

      return {
        storeInfo: normalizedStoreInfo,
        productAttr: normalizedStoreInfo.attr,
        productValue: normalizedStoreInfo.sku,
        storeDetail: normalizedStoreInfo.merchant,
        datatime: Number(query.time),
        id: params.id,
        mer_id: normalizedStoreInfo.mer_id,
        shippingValue: normalizedStoreInfo.temp ? normalizedStoreInfo.temp.name : '',
        guaranteeValue: normalizedStoreInfo.guarantee ? normalizedStoreInfo.guarantee.template_name : '',
        guarantee: normalizedStoreInfo.guaranteeTemplate,
        shipping: normalizedStoreInfo.temp ? normalizedStoreInfo.temp.info : '',
        siteConfig: []   // client side load
      };
    } catch (e) {
      error({statusCode: 500, msg: typeof e === 'string' ? e : 'Busy System'});
    }
  },

  head() {
    const product = this.storeInfo || {}
    const productId = product.product_id || this.id || this.$route.params.id
    const productTitle = product.store_name || this.$route.params.store_name || ''
    const canonical = buildProductCanonicalUrl(productId, productTitle)
    const title = buildProductTitle(
      productTitle,
      this.$store && this.$store.state && this.$store.state.titleCon
    )
    const description = cleanSeoText(product.store_info || product.description || productTitle).slice(0, 300)
    const image = toAbsoluteSeoUrl((product.slider_image || [])[0] || product.image)
    const schema = buildProductSchema(product, canonical)

    return {
      title,
      meta: [
        { hid: 'description', name: 'description', content: description },
        { hid: 'og:type', property: 'og:type', content: 'product' },
        { hid: 'og:site_name', property: 'og:site_name', content: 'LEIEJ' },
        { hid: 'og:title', property: 'og:title', content: title },
        { hid: 'og:description', property: 'og:description', content: description },
        { hid: 'og:url', property: 'og:url', content: canonical },
        { hid: 'og:locale', property: 'og:locale', content: getOpenGraphLocale(this.$i18n.locale) },
        ...(image ? [{ hid: 'og:image', property: 'og:image', content: image }] : [])
      ],
      link: [{ hid: 'canonical', rel: 'canonical', href: canonical }],
      script: schema ? [{
        hid: 'product-jsonld',
        type: 'application/ld+json',
        innerHTML: serializeJsonLd(schema)
      }] : []
    }
  },
  fetch({store}) {
    store.commit("isHeader", true);
    store.commit("isFooter", true);
  },
  created(){
//
    if(this.storeInfo.video_link){
      this.slideIndex = -1
    }
//
  },
  mounted() {
//
//

//
    if (process.client) {
      const { saveInfluencerFromUrl } = require('@/utils/influencer');
      saveInfluencerFromUrl(this.$route, this.$cookies);
    }

//
    this.scheduleSecondaryDataLoad();
    this.scheduleRecommendationLoad();
    this.loadReplySummary();
    this.trackViewContent();

//
    var ua = window.navigator.userAgent,
    agents = ['Android', 'iPhone', 'SymbianOS', 'Windows Phone', 'iPod'],
    isPC = true
    if (/\sVR\s/g.test(ua)) return
    for (var i = 0, len = agents.length; i < len; i++) {
      if (ua.indexOf(agents[i]) > 0) {
        isPC = false
        break
      }
    }

//
    this.floatMenuOpen = isPC
    this.isMobileDevice = !isPC



//
    this.scheduleCouponLoad();


//
    if(!this.$cookies.get('notice_yes')){
      this.$cookies.set('notice_yes',1,'12h');
      this.$store.commit("isNotice", true);
    }

//
    if (this.$auth.loggedIn) {
      this.moneyLevel = this.$auth.user.is_money_level
      this.loadCareStatus();
    } else {
      this.moneyLevel = -1
    }
    this.$nextTick(() => {
      document.body.setAttribute("style", "background:#ffffff");
      this.initImageLazyLoad();
      this.checkThumbScroll();
      if (!this.isMobileDevice) {
        this.checkRecommendScroll();
      }
      this.initDragScroll();
    });

    this.atrInfo = this.resolveCurrentSkuValue() || this.attrValueSelected || { other_param: {} }

    this.startAutoPlay();
  },
  beforeDestroy() {
    document.body.removeAttribute("style");
    if (this.secondaryLoadTimer) {
      clearTimeout(this.secondaryLoadTimer);
      this.secondaryLoadTimer = null;
    }
    if (this.recommendationLoadTimer) {
      clearTimeout(this.recommendationLoadTimer);
      this.recommendationLoadTimer = null;
    }
    if (this.couponLoadTimer) {
      clearTimeout(this.couponLoadTimer);
      this.couponLoadTimer = null;
    }
    if (this._imageObserver) {
      this._imageObserver.disconnect();
      this._imageObserver = null;
    }
    this.stopAutoPlay();
  },
  methods: {
    setDetailExpanded(expanded) {
      if (this.detailExpanded === expanded) return;

      this.detailExpanded = expanded;
      if (expanded || typeof window === 'undefined') return;

      this.$nextTick(() => {
        const detailSection = this.$refs.detailSection;
        if (!detailSection || typeof detailSection.getBoundingClientRect !== 'function') return;

        const top = Math.max(window.pageYOffset + detailSection.getBoundingClientRect().top - 88, 0);
        window.scrollTo({
          top,
          behavior: 'smooth'
        });
      });
    },
    scheduleRecommendationLoad() {
      if (this.recommendationsReady || this.recommendationLoadTimer) return;
      this.recommendationLoadTimer = window.setTimeout(() => {
        this.recommendationLoadTimer = null;
        this.prepareRecommendationList();
      }, 450);
    },
    getRecommendationLink(item = {}) {
      const productId = item.product_id || item.id || '';
      const slug = (item.store_name || '').replace(/\s+/g, '-');
      if (Number(item.product_type) === 1) {
        return {
          path: `/goods_seckill_detail/${productId}`,
          query: {
            time: item.stop_time,
            status: item.seckill_status
          }
        };
      }
      return `/goods_detail/${productId}/${slug}`;
    },
    getRecommendationCategoryId() {
      const categoryTrail = Array.isArray(this.storeInfo && this.storeInfo.categorylist)
        ? this.storeInfo.categorylist
        : [];
      const deepestCategory = [...categoryTrail].reverse().find(item => item && item.cate_id);
      return Number((deepestCategory && deepestCategory.cate_id) || (this.storeInfo && this.storeInfo.cate_id) || 0);
    },
    tokenizeRecommendationText(...values) {
      const rawText = values
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      const normalized = typeof rawText.normalize === 'function'
        ? rawText.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        : rawText;

      return normalized
        .replace(/[^a-z0-9]+/g, ' ')
        .split(/\s+/)
        .filter(token => token && token.length > 2);
    },
    getRecommendationContext() {
      return {
        currentProductId: Number((this.storeInfo && this.storeInfo.product_id) || this.id || this.$route.params.id || 0),
        currentMerchantId: Number((this.storeInfo && this.storeInfo.mer_id) || this.mer_id || 0),
        currentCategoryId: this.getRecommendationCategoryId(),
        currentTokens: new Set(this.tokenizeRecommendationText(
          this.storeInfo && this.storeInfo.store_name,
          this.storeInfo && this.storeInfo.keyword,
          this.storeInfo && this.storeInfo.store_info,
          this.storeDetail && this.storeDetail.mer_name
        ))
      };
    },
    scoreRecommendationItem(item, context) {
      let score = 0;
      const itemCategoryId = Number(item && item.cate_id);
      const itemMerchantId = Number(item && item.mer_id);
      const itemTokens = this.tokenizeRecommendationText(
        item && item.store_name,
        item && item.keyword,
        item && item.store_info,
        item && item.merchant && item.merchant.mer_name
      );

      if (context.currentCategoryId && itemCategoryId === context.currentCategoryId) score += 140;
      if (context.currentMerchantId && itemMerchantId === context.currentMerchantId) score += 40;

      const overlapCount = itemTokens.reduce((total, token) => {
        return total + (context.currentTokens.has(token) ? 1 : 0);
      }, 0);

      score += overlapCount * 18;
      score += Math.min(Number(item && item.sales) || 0, 5000) / 1000;
      score += Math.min(Number(item && item.rate) || 0, 5);

      return score;
    },
    rankRecommendationItems(items, context) {
      if (!Array.isArray(items) || !items.length) return [];

      return items
        .filter(item => item && Number(item.product_id) !== context.currentProductId)
        .map((item, index) => ({
          item,
          index,
          score: this.scoreRecommendationItem(item, context)
        }))
        .sort((left, right) => {
          if (right.score !== left.score) return right.score - left.score;
          return left.index - right.index;
        })
        .map(entry => entry.item);
    },
    mergeRecommendationLists(primaryList, fallbackList, limit = Number.POSITIVE_INFINITY) {
      const merged = [];
      const seenIds = new Set();
      const maxItems = Number.isFinite(limit) ? limit : Number.MAX_SAFE_INTEGER;

      [primaryList, fallbackList].forEach(list => {
        (Array.isArray(list) ? list : []).forEach(item => {
          const productId = Number(item && item.product_id);
          if (!productId || seenIds.has(productId) || merged.length >= maxItems) return;
          seenIds.add(productId);
          merged.push(item);
        });
      });

      return merged;
    },
    async fetchCategoryRecommendations(limit = 60) {
      const cateId = this.getRecommendationCategoryId();
      if (!cateId) return [];

      try {
        const res = await this.$axios.get('/api/product/spu/lst', {
          params: {
            cate_pid: cateId,
            page: 1,
            limit,
            common: 1
          }
        });
        return Array.isArray(res.data && res.data.list) ? res.data.list : [];
      } catch (error) {
        return [];
      }
    },
    async prepareRecommendationList() {
      const merchantSource = this.storeInfo && this.storeInfo.merchant && Array.isArray(this.storeInfo.merchant.recommend)
        ? this.storeInfo.merchant.recommend
        : [];
      const context = this.getRecommendationContext();
      const categorySource = await this.fetchCategoryRecommendations();
      const relatedRecommendations = this.rankRecommendationItems(categorySource, context);
      const merchantRecommendations = this.rankRecommendationItems(merchantSource, context);

      this.shuffledGoodsList = this.mergeRecommendationLists(relatedRecommendations, merchantRecommendations, 12);
      this.recommendationsReady = true;
      this.$nextTick(() => {
        this.initImageLazyLoad();
        if (!this.isMobileDevice) {
          this.checkRecommendScroll();
        }
      });
    },
    ensureGuestSession() {
      if (this.$auth.loggedIn) return Promise.resolve(true);
      if (this.guestSessionPromise) return this.guestSessionPromise;

      const facebookData = new URLSearchParams(this.$route.query).toString();
      this.guestSessionPromise = this.$axios.post('/api/auth/registerlogin', {
        phone: '',
        facebook_pixel: facebookData
      }).then(res => {
        if (res.status === 200 && res.data && res.data.token && res.data.user) {
          this.$auth.setUserToken(res.data.token);
          this.$auth.setUser(res.data.user);
          this.moneyLevel = res.data.user.is_money_level || -1;
          this.loadCareStatus();
          return true;
        }
        return false;
      }).catch(() => false)
        .finally(() => {
          this.guestSessionPromise = null;
        });

      return this.guestSessionPromise;
    },
    loadCareStatus() {
      this.$axios.get(`/api/pc/care`, {
        params: {
          type: 10,
          id: this.mer_id
        }
      }).then(res => {
        this.storeDetail.care = res.data.care
      }).catch(() => {});
    },
    trackViewContent() {
      if (this.ttViewTracked) return;
      if (!this.storeInfo || !this.storeInfo.store_name) return;
      this.ttViewTracked = true;
      this.$ttEvent('ViewContent', {
        content_id: this.storeInfo.product_id || this.id || this.$route.params.id,
        content_type: 'product',
        content_name: this.storeInfo.store_name,
        value: this.storeInfo.price || this.storeInfo.ot_price || 0,
        currency: 'MXN'
      });
      this.$fbEvent('ViewContent', {
        content_ids: [this.storeInfo.product_id || this.id || this.$route.params.id].filter(Boolean),
        content_type: 'product',
        content_name: this.storeInfo.store_name,
        value: Number(this.storeInfo.price || this.storeInfo.ot_price || 0),
        currency: 'MXN'
      });
    },
    trackAddToCart() {
      const productId = this.storeInfo.product_id || this.id || this.$route.params.id
      if (!productId) return
      const unitPrice = Number(this.storeInfo.price || this.storeInfo.ot_price || 0)
      const requestedQuantity = Number(this.count)
      const quantity = Number.isFinite(requestedQuantity) && requestedQuantity > 0 ? Math.floor(requestedQuantity) : 1
      const productName = this.storeInfo.store_name || this.$route.params.store_name || ''
      const item = {
        id: String(productId),
        name: productName,
        item_price: Number.isFinite(unitPrice) && unitPrice >= 0 ? unitPrice : 0,
        quantity
      }
      const event = {
        content_id: String(productId),
        content_ids: [String(productId)],
        contents: [item],
        content_type: 'product',
        content_name: productName,
        num_items: quantity,
        value: item.item_price * quantity,
        currency: 'MXN'
      }

      if (typeof this.$ttEvent === 'function') this.$ttEvent('AddToCart', event)
      if (typeof this.$fbEvent === 'function') this.$fbEvent('AddToCart', event)
    },
    normalizeDetailParams(rawParams) {
      const list = Array.isArray(rawParams)
        ? rawParams
        : Object.values(rawParams || {});

      return list
        .filter(item => item && typeof item === 'object')
        .map((item, index) => ({
          key: item.id || item.title || item.title_english || item.title_spanish || index,
          label: this.$i18n.locale === 'zh-CN'
            ? (item.title || '')
            : this.$i18n.locale === 'en-US'
              ? (item.title_english || item.title || '')
              : (item.title_spanish || item.title_english || item.title || ''),
          value: item.value == null ? '' : item.value
        }))
        .filter(item => item.label && !this.isHiddenDetailValue(item.value));
    },
    isHiddenDetailValue(value) {
      if (value == null) return true;

      if (typeof value === 'number') {
        return !Number.isFinite(value) || value === 0;
      }

      const normalized = String(value).trim();
      if (!normalized) return true;

      const compactNumericValue = normalized.replace(/,/g, '');
      return /^-?0+(\.0+)?$/.test(compactNumericValue);
    },
    buildSelectedSkuKey() {
      return this.productAttr.length === 0 ? '' : this.attrSelected.join();
    },
    getAvailableSpecValues(attributeIndex, selectedValues = this.attrSelected) {
      const attribute = this.productAttr && this.productAttr[attributeIndex];
      const declaredValues = Array.isArray(attribute && attribute.attr_values)
        ? [...new Set(attribute.attr_values)]
        : [];
      const selectedPrefix = Array.isArray(selectedValues)
        ? selectedValues.slice(0, attributeIndex)
        : [];
      if (selectedPrefix.length !== attributeIndex || selectedPrefix.some(value => value == null || value === '')) {
        return declaredValues;
      }

      const selectedPrefixStrings = selectedPrefix.map(String);
      const optionLists = this.productAttr.map((item, index) => {
        if (index < attributeIndex) return [selectedPrefixStrings[index]];
        const values = Array.isArray(item && item.attr_values) ? item.attr_values : [];
        return [...new Set(values.map(String))];
      });
      const parseSkuKey = key => {
        const parseAt = (index, offset, values) => {
          if (index >= optionLists.length) return offset === key.length ? values : null;

          for (const option of optionLists[index]) {
            if (index === optionLists.length - 1) {
              if (key.slice(offset) === option) return values.concat(option);
            } else if (key.startsWith(option, offset) && key[offset + option.length] === ',') {
              const parsed = parseAt(index + 1, offset + option.length + 1, values.concat(option));
              if (parsed) return parsed;
            }
          }

          return null;
        };

        return parseAt(0, 0, []);
      };
      const availableValues = new Set();
      Object.keys(this.productValue || {}).forEach(key => {
        const parsedValues = parseSkuKey(key);
        if (parsedValues) availableValues.add(parsedValues[attributeIndex]);
      });

      return declaredValues.filter(value => availableValues.has(String(value)));
    },
    isSpecValueAvailable(attribute, value) {
      const availableValues = Array.isArray(attribute && attribute.available_values)
        ? attribute.available_values
        : [];
      return availableValues.some(option => String(option) === String(value));
    },
    getSkuValueByKey(key) {
      const skuMap = this.productValue && typeof this.productValue === 'object' ? this.productValue : {};
      return Object.prototype.hasOwnProperty.call(skuMap, key) ? (skuMap[key] || null) : null;
    },
    applySkuState(skuValue) {
      if (!skuValue) return null;

      this.attrValueSelected = skuValue;
      this.atrInfo = skuValue;
      this.unique = skuValue.unique || '';
      this.stock = skuValue.stock != null ? skuValue.stock : this.stock;
      this.clearance = skuValue.clearance;
      this.i_price = skuValue.i_price;
      this.moq = skuValue.moq;
      this.freight = this.buy_type ? skuValue.local_freight : skuValue.freight;
      this.product_info = skuValue;
      return skuValue;
    },
    resolveCurrentSkuValue() {
      const selectedValue = this.getSkuValueByKey(this.buildSelectedSkuKey());
      return selectedValue || this.defaultProductValue || null;
    },
    syncCurrentSkuState() {
      const skuValue = this.resolveCurrentSkuValue();
      return this.applySkuState(skuValue);
    },
    ensureValidProductSpecLegacy() {
      const skuValue = this.syncCurrentSkuState();
      const unique = skuValue && skuValue.unique ? skuValue.unique : this.unique;

      if (unique) {
        this.unique = unique;
        return true;
      }

      const message = this.$i18n.locale === 'zh-CN'
        ? '该商品规格异常，请重新选择规格后再试'
        : (this.$i18n.locale === 'es-ES'
          ? 'Selecciona una especificacion valida del producto antes de continuar.'
          : 'Please select a valid product specification before continuing.');

      this.$message.error(message);
      return false;
    },
//
    ensureValidProductSpec() {
      const skuValue = this.syncCurrentSkuState();
      const unique = skuValue && skuValue.unique ? skuValue.unique : this.unique;

      if (unique) {
        this.unique = unique;
        return true;
      }

      let message = 'Please select a valid product specification before continuing.';
      if (this.$i18n.locale === 'zh-CN') {
        message = '该商品规格异常，请重新选择规格后再试。';
      } else if (this.$i18n.locale === 'es-ES') {
        message = 'Selecciona una especificacion valida del producto antes de continuar.';
      }

      this.$message.error(message);
      return false;
    },
    showSkuPanel(type) {
      this.skuBuyType = type;
      this.skuPanelVisible = true;
//
      document.body.style.overflow = 'hidden';
    },
//
    closeSkuPanel() {
      this.skuPanelVisible = false;
//
      document.body.style.overflow = '';
    },
//
    async confirmSkuAndBuy() {
//
      const mockEvent = {
        currentTarget: { disabled: false },
        target: { disabled: false }
      };
      const success = await this.buy(this.skuBuyType, mockEvent);
      if (success) {
        this.closeSkuPanel();
      }
    },
//
    scheduleSecondaryDataLoad() {
      if (this.secondaryDataRequested || this.secondaryLoadTimer) return;
      this.secondaryLoadTimer = window.setTimeout(() => {
        this.secondaryLoadTimer = null;
        this.loadSecondaryData();
      }, 250);
    },
    scheduleCouponLoad() {
      if (this.couponsRequested || this.couponLoadTimer) return;
      this.couponLoadTimer = window.setTimeout(() => {
        this.couponLoadTimer = null;
        this.getCoupons();
      }, 400);
    },
    async loadSecondaryData() {
      if (this.secondaryDataRequested) return;
      this.secondaryDataRequested = true;
      try {
        const configList = await this.$axios.get(`/api/common/siteconfig`).catch(() => ({data: []}));
        this.siteConfig = Array.isArray(configList.data) ? configList.data : [];
      } catch (e) {
        // silent fail
      }
    },
    startAutoPlay() {
      this.stopAutoPlay();
      this.autoPlayTimer = setInterval(() => {
        if (this.displaySliderImages.length <= 1) return;
        this.slideIndex = (this.slideIndex + 1) % this.displaySliderImages.length;
      }, 5000);
    },
    stopAutoPlay() {
      if (this.autoPlayTimer) {
        clearInterval(this.autoPlayTimer);
        this.autoPlayTimer = null;
      }
    },
    selectSlide(index) {
      this.slideIndex = index;
      this.stopAutoPlay();
      this.startAutoPlay();
    },
    handleZoom(e) {
      if (this.slideIndex === -1) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      this.zoomX = x;
      this.zoomY = y;
      this.showZoom = true;
    },
    tapCate(item, index) {
      const info = Array.isArray(this.storeInfo.categorylist) ? this.storeInfo.categorylist : [];
      let name = item && item.title ? item.title : '';
      if(index == 1 && info[0] && info[1]){
        name = `${info[0].title}_${info[0].cate_id},${info[1].title}`
      } else if (index !== 1 && info[0] && info[1] && info[2]) {
        name = `${info[0].title}_${info[0].cate_id},${info[1].title}_${info[1].cate_id},${info[2].title}`
      }

      this.$router.push({
        path: '/goods_cate',
        query: {
          sid: item.cate_id,
          name: name
        }
      });
    },
    bindSubmit(){
      if(!this.send_email){
        return this.$message.error(this.$t('inquiry.input_email'));
      }
      this.emailSending = true;
      this.$axios
        .post(`/api/store/product/shareProduct/${this.$route.params.id}`, {
          toEmail: this.send_email
        })
        .then(res => {
          this.$message.success(this.$t('other.send_success') || 'Email sent successfully!');
          this.dialogVisible = false;
          this.send_email = '';
        })
        .catch(error => {
          this.$message.error(error.message || 'Failed to send email');
        })
        .finally(() => {
          this.emailSending = false;
        });
    },
    share(type){
      var sharePic = this.displaySliderImages[this.slideIndex];
      var shareTxt = this.storeInfo.store_info;
      var shareTitle = this.storeInfo.store_name;

//
      var url = `https://www.leiej.com/goods_detail/${this.storeInfo.product_id}/${this.storeInfo.store_name.replace(/\s+/g, '-')}`;
      if(type == 2){
        window.open("http://twitter.com/share?url=" + encodeURIComponent(url) +
          "&text=" + encodeURIComponent(shareTitle +'\n'+ shareTxt) +
          "&display=popup&ref=plugin&src=share_button", "twitter", "height=500, width=750, top=" + (document.body.clientHeight / 2 - 250) + ", left=" + (document.body.offsetWidth / 2 - 375) + ", toolbar=no, menubar=no, scrollbars=no, resizable=no,location=no, status=no");
      }else if(type==1){
        window.open("https://m.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url) +
          "&description=" + encodeURIComponent(shareTxt) + "&title=" + encodeURIComponent(shareTitle) + "&display=popup&ref=plugin&src=share_button", "facebook",
          "height=500, width=750, top=" + (document.body.clientHeight / 2 - 250) + ", left=" + (document.body.offsetWidth /
              2 - 375) + ", toolbar=no, menubar=no, scrollbars=no, resizable=no,location=no, status=no");
      }else if(type == 3){
        window.open(`https://www.linkedin.com/shareArticle?mini=true&title=${shareTxt}&url=${encodeURIComponent(url)}`);
      }else{
        this.dialogVisible = true
      }
    },
//
    getCategory(){
      if (this.category.length) return;
      this.$axios
        .get(`/api/store/merchant/category/lst/${this.mer_id}`)
        .then(res => {
          this.category = res.data
        })
        .catch(() => {});
    },
    showCategory(index){
      if(index == 1){
        this.getCategory()
        this.seen = true
      }else{
        return
      }
    },
    goChat(){
      this.$ttEvent('Contact', {
        content_id: this.storeInfo.product_id || this.id || this.$route.params.id,
        content_type: 'product',
        content_name: this.storeInfo.store_name
      });
      var that = this
      this.ws = this.$socketjs.connect()
      this.ws.onopen = function(e){
        setTimeout(function() {
        	if (that.$auth.user&&that.$auth.user.uid) {
            var msn = '09@*!'
        		var data = {
        			data: {
        				msn,
        				msn_type:9,
        				mer_id: that.mer_id
        			},
        			type: "send_chat",
        		}
        	} else {
        		var data = {
        			data: {
        				msn,
        				msn_type:9,
        				uid: that.$auth.user.uid,
        				mer_id: that.mer_id
        			},
        			type: "service_chat",
        		}
        	}
          that.ws.send(JSON.stringify(data))
          that.$router.push({
            path: '/chat',
            query: {
              mer_id: that.mer_id,
              productId:that.id,
              uid:that.$auth.user&&that.$auth.user.uid?that.$auth.user.uid:0
            }
          });
        }, 500);
      }
    },
    goPage(menu, index) {
      this.menuCur = menu.key
      this.$router.push({
        path: this.getStorePath(menu.childPath)
      });
    },
//
    goStore(){
      this.$router.push({ path: this.getStorePath() });
    },
    getStorePath(childPath = '') {
      return buildStorePath(getStoreNameByLocale(this.storeDetail, this.$i18n.locale), this.mer_id, childPath);
    },
    followToggle(id){
      if (!this.$auth.loggedIn) {
        this.$store.commit("isLogin", true);
      }
      this.storeDetail.care ? this.unfollow(id) : this.follow(id);
    },
    unfollow(id){
      let that = this;
      that.$axios.post('/api/user/relation/delete',{
        type: 10,
        type_id: id
      }).then(res => {
        if (res.status === 200) {
          that.storeDetail.care = false;
          this.$message.success(res.message);
        }
      })
    },
    follow(id){
      let that = this;
      that.$axios.post('/api/user/relation/create',{
        type: 10,
        type_id: id
      }).then(res => {
        if (res.status === 200) {
          that.storeDetail.care = true;
          this.$message.success(res.message);
        }
      })
    },
    leave() {
      this.seen = false;
    },
    submit() {
      const keyword = (this.search || '').trim();
      if (keyword !== '') {
        this.$router.push({ path: this.getStorePath('category'), query: { search: keyword } });
        this.search = '';
      } else {
        this.$message.error(this.$t('goods.input_content'));
      }
    },
    goCategoryGoods(cateId) {
      this.$router.replace({ path: this.getStorePath('category'), query: { cateId } });
    },
    inputNum() {
      const parsedCount = parseInt(this.count, 10);
      if (Number.isNaN(parsedCount)) {
        this.count = this.buy_type ? 1 : this.moq;
        return;
      }
      if (this.buy_type) {
        this.count = parsedCount <= 1 ? 1 : parsedCount;
        this.count = parsedCount >= this.stock ? this.stock : this.count;
      } else {
        this.count = parsedCount < parseInt(this.moq, 10) ? this.moq : parsedCount;
      }
    },
    blurNum(){
      if(!this.buy_type){
        this.count = parseInt(this.count) < parseInt(this.moq) ? this.moq : this.count;
      }
    },
    swiperMouseover(index) {
      this.slideIndex = index;
    },
    callPaginate(num) {
      this.reply.page = num;
      this.getReply(num);
    },
    tab(type) {
      this.tabIndex = type;
      if (type === 1 && !this.reviewsRequested) {
        this.getReply(1);
      }
    },
    scrollToReviewPreview() {
      this.$nextTick(() => {
        const target = this.$refs.reviewPreview;
        if (target && typeof target.scrollIntoView === 'function') {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    },
    scrollToAllReviews() {
      this.tab(1);
      this.$nextTick(() => {
        const target = this.$refs.reviewSection;
        if (target && typeof target.scrollIntoView === 'function') {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    },
    maskedReviewNickname(value) {
      return maskProductReviewNickname(value);
    },
    reviewDate(item) {
      return item && (item.create_times || item.create_time || item.created_at) || '';
    },
    detailpop(index){
      this.currentPopIndex = index;
      this.onckShow = true;
    },
    closePop() {
      this.onckShow = false;
    },
    pageChange(page) {
      this.reply.page = page;
      this.getReply(page);
    },
    replyTypeChange(type, count) {
      this.replyCount = count;
      this.reply.type = type;
      this.reply.page = 1;
      this.replyList = [];
      this.getReply(1);
    },
    getCoupons() {
      if (this.couponsRequested) return;
      this.couponsRequested = true;
      let that = this;
      let goodsArr = []
      let couponList = [];
      let activeList = []
      that.$axios.get(`/api/coupon/product`, {params: {ids: that.id}}).then(res => {
        goodsArr = res.data
        that.$axios.get(`/api/coupon/store/${that.storeInfo.mer_id}`).then(res => {
          couponList = goodsArr.concat(res.data)
          for (let i = 0; i < couponList.length; i++) {
            activeList.push(couponList[i]);
          }
          that.couponList = activeList
        })
          .catch(() => {});
      })
        .catch(() => {});
    },
    getCouponList() {
      this.couponHide = !this.couponHide;
    },
//
    async buy(type, event) {
      if (typeof this.count === "string") {
        if (this.count.trim() === '') {
          this.$message.error(this.$t('goods.input_num'));
          return false;
        }
      }

      if(!this.buy_type && parseInt(this.count) < parseInt(this.moq)){
        this.$message.error(`${this.$t('other.buy_warn')}${this.moq}`);
        return false;
      }

      if (!this.ensureValidProductSpec()) {
        return false;
      }

      if (!this.$auth.loggedIn) {
        const sessionReady = await this.ensureGuestSession();
        if (!sessionReady) {
          this.$store.commit("isLogin", true);
          return false;
        }
      }

      let btn = (event && (event.currentTarget || event.target)) || { disabled: false };
      btn.disabled = true;
      const cartPayload = {
        product_id: this.$route.params.id,
        cart_num: this.count,
        order_class: this.buy_type ? 1 : 2,
        is_new: type,
        product_attr_unique: this.unique,
        product_type: 0,
        ...getAffiliatePayload(this.$cookies)
      };
      if (this.$recordVisit) {
        this.$recordVisit.trackAction({
          type: 'click',
          type_id: this.$route.params.id,
          event_name: type ? '立即购买' : '添加购物车',
          target_name: type ? this.$t('goods.buy_now') : this.$t('goods.add_cart'),
          request_method: 'POST',
          request_params: cartPayload
        }, event);
      }
      try {
        const res = await this.$axios.post("/api/user/cart/create", cartPayload);
        btn.disabled = false;
        this.$cookies.remove('cart_checked');
        if (type === 0) this.trackAddToCart();
        if (type) {
          await this.$router.push({
            path: `/order_confirm?new=1&cartId=${res.data.cart_id}`
          });
        } else {
          this.gainCount();
          this.$message.success(this.$t('goods.cart_added'));
          this.showCartAddedDialog(res.data && res.data.cart_id);
        }
        return true;
      } catch (err) {
        btn.disabled = false;
        const message = err && err.response && err.response.data && err.response.data.message
          ? err.response.data.message
          : (err && err.message ? err.message : err);
        this.$message.error(message);
        if (err && err.response && err.response.status === 401) {
          this.$store.commit("isLogin", true);
        }
        return false;
      }
    },
    gainCount: function() {
      let that = this;
      that.$axios.get('/api/user/cart/count').then(res=>{
        that.$store.commit('cartNum', res.data[0].count || 0);
      }).catch(() => {});
    },
    showCartAddedDialog(cartId) {
      this.cartAddedCartId = cartId || null;
      this.cartAddedDialogVisible = true;
    },
    closeCartAddedDialog() {
      this.cartAddedDialogVisible = false;
    },
    goToCartAfterAdd() {
      this.closeCartAddedDialog();
      this.$router.push('/shopping_cart');
    },
    continuePaymentAfterAdd() {
      const path = this.cartAddedCartId
        ? `/order_confirm?cartId=${encodeURIComponent(this.cartAddedCartId)}`
        : '/shopping_cart';
      this.closeCartAddedDialog();
      this.$router.push(path);
    },
    minus() {
      this.count--;
    },
    plus() {
      this.count++;
    },
//
    arrivalNotice(){
      let that = this;
      that.$axios.post('/api/store/product/increase_take',{
        unique: that.unique,type:1,product_id: that.$route.params.id
      }).then(res=>{
        this.$message.success(res.message)
      }).catch(err => {
        this.$message.error(err);
      })
    },
//
    getCoupon(index, item) {
      let that = this;
      if (!that.$auth.loggedIn) {
        that.$store.commit("isLogin", true);
      }
      that.$axios
        .post("/api/coupon/receive/" + item.coupon_id).then(res => {
        item.issue = true
        this.$message.success("Success");
      })
        .catch(err => {
          this.$message.error(err);
        });
    },
//
    getReply(num = 1) {
      this.reviewsRequested = true;
      this.reply.page = num;
      this.reply.loading = true;
      this.$axios
        .get(`/api/store/product/reply/lst/${this.$route.params.id}`, {
          params: {
            page: num,
            limit: this.reply.limit,
            type: this.reply.type
          }
        })
        .then(res => {
          this.replyList = prioritizePhotoReviews(res.data.list);
          this.replyCount = res.data.count
          this.replyInfo = res.data

        })
        .catch(err => {
          this.$message.error(err);
        })
        .finally(() => {
          this.reply.loading = false;
        });
    },
    async loadReplySummary() {
      if (this.reply.summaryRequested) return;
      this.reply.summaryRequested = true;
      try {
        const response = await this.$axios.get(`/api/store/product/reply/lst/${this.$route.params.id}`, {
          params: {
            page: 1,
            limit: 1,
            type: 'count'
          }
        });
        const data = response && response.data || {};
        this.replyCount = Number(data.count || 0);
        this.reviewSummaryCount = this.replyCount;
        this.reviewSummaryRating = data.stat && data.stat.rate;
        this.replyInfo = {
          ...this.replyInfo,
          ...data,
          count: this.replyCount,
          stat: data.stat || this.replyInfo.stat || {}
        };
      } catch (error) {
        // Keep product detail metadata as the fallback when review stats are unavailable.
      } finally {
        this.reviewSummaryLoaded = true;
      }

      if (this.reviewCount > 0) await this.loadReviewPreview();
    },
    async loadReviewPreview() {
      if (this.reviewPreviewRequested) return;
      this.reviewPreviewRequested = true;
      this.reviewPreviewLoading = true;
      this.reviewPreviewFailed = false;
      try {
        const response = await this.$axios.get(`/api/store/product/reply/lst/${this.$route.params.id}`, {
          params: { page: 1, limit: 20, type: 'count' }
        });
        this.reviewPreviewList = prioritizePhotoReviews(response && response.data && response.data.list);
      } catch (error) {
        this.reviewPreviewList = [];
        this.reviewPreviewFailed = true;
      } finally {
        this.reviewPreviewLoading = false;
      }
    },
    // collect / uncollect
    collect() {
      if (this.storeInfo.isRelation) {
        this.$axios
          .post("/api/user/relation/delete", {
            type_id: this.$route.params.id,
            type: 0
          })
          .then(res => {
            this.$message.success("Success");
          })
          .catch(err => {
            this.$message.error(err);
          });
      } else {
        this.$axios
          .post("/api/user/relation/create", {
            type_id: this.$route.params.id,
            type: 0
          })
          .then(res => {
            this.$ttEvent('AddToWishlist', {
              content_id: this.storeInfo.product_id || this.id || this.$route.params.id,
              content_type: 'product',
              content_name: this.storeInfo.store_name,
              value: this.storeInfo.price || this.storeInfo.ot_price || 0,
              currency: 'MXN'
            });
            this.$message.success("Success");
          })
          .catch(err => {
            this.$message.error(err);
          });
      }
      this.storeInfo.isRelation = !this.storeInfo.isRelation;
    },
    checkThumbScroll() {
      const slider = this.$refs.thumbSlider;
      if (!slider) return;
      this.thumbAtStart = slider.scrollLeft <= 0;
      this.thumbAtEnd = slider.scrollLeft + slider.clientWidth >= slider.scrollWidth - 1;
    },
    checkRecommendScroll() {
      const slider = this.$refs.recommendSlider;
      if (!slider) return;
      this.recommendAtStart = slider.scrollLeft <= 0;
      this.recommendAtEnd = slider.scrollLeft + slider.clientWidth >= slider.scrollWidth - 1;
    },
    scrollThumbs(direction) {
      const slider = this.$refs.thumbSlider;
      if (!slider) return;
      const scrollAmount = 300;
      slider.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    },
    scrollRecommend(direction) {
      const slider = this.$refs.recommendSlider;
      if (!slider) return;
      const scrollAmount = 400;
      slider.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    },
    initDragScroll() {
      const sliders = [this.$refs.thumbSlider, this.$refs.recommendSlider];
      sliders.forEach(slider => {
        if (!slider) return;
        let isDown = false;
        let startX;
        let scrollLeft;
        let hasMoved = false;

        slider.addEventListener('mousedown', (e) => {
          isDown = true;
          hasMoved = false;
          slider.style.cursor = 'grabbing';
          startX = e.pageX - slider.offsetLeft;
          scrollLeft = slider.scrollLeft;
        });

        slider.addEventListener('mouseleave', () => {
          isDown = false;
          slider.style.cursor = 'grab';
        });

        slider.addEventListener('mouseup', () => {
          isDown = false;
          slider.style.cursor = 'grab';
        });

        slider.addEventListener('mousemove', (e) => {
          if (!isDown) return;
          e.preventDefault();
          hasMoved = true;
          const x = e.pageX - slider.offsetLeft;
          const walk = x - startX;
          slider.scrollLeft = scrollLeft - walk;
        });

//
        slider.addEventListener('click', (e) => {
          if (hasMoved) {
            e.preventDefault();
            e.stopPropagation();
          }
        }, true);

//
        const imgs = slider.querySelectorAll('img');
        imgs.forEach(img => {
          img.addEventListener('dragstart', (e) => e.preventDefault());
        });
      });
    },
    initImageLazyLoad() {
      if (process.client && 'IntersectionObserver' in window) {
        this.$nextTick(() => {
          const lazyImages = document.querySelectorAll('.recommend-card img');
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
    }
  }
};
</script>

<style lang="scss" scoped>
  .product-trust-row {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 18px;
    padding: 12px 0;
    border-top: 1px solid #e5e7eb;
    border-bottom: 1px solid #e5e7eb;
    color: #4b5563;
    font-size: 12px;
  }

  .product-trust-row li {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }

  .product-trust-row svg {
    width: 17px;
    height: 17px;
    flex: 0 0 auto;
    fill: none;
    stroke: #17804b;
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .product-review-summary {
    min-height: 32px;
    display: flex;
    align-items: center;
    color: #555;
    font-size: 13px;
  }

  .product-review-summary__link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 32px;
    color: inherit;
    text-align: left;
  }

  .product-review-summary__link:hover,
  .product-review-preview__action:hover {
    color: #e85a2b;
  }

  .product-review-summary__rating {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: #b45309;
    font-weight: 600;
  }

  .product-review-summary__arrow {
    color: #888;
  }

  .product-review-preview {
    scroll-margin-top: 24px;
    margin-top: 24px;
    padding: 20px 24px;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    background: #fff;
  }

  .product-review-preview__header,
  .product-review-preview__meta,
  .product-review-preview__actions {
    display: flex;
    align-items: center;
  }

  .product-review-preview__header {
    justify-content: space-between;
    gap: 12px;
    padding-bottom: 14px;
    border-bottom: 1px solid #e5e7eb;
    color: #333;
    font-size: 14px;
  }

  .product-review-preview__header h2 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
  }

  .product-review-preview__header span,
  .product-review-preview__date {
    color: #777;
    font-size: 12px;
  }

  .product-review-preview__list {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .product-review-preview__item {
    padding: 16px 0;
    border-bottom: 1px solid #eee;
  }

  .product-review-preview__item:last-child {
    border-bottom: 0;
  }

  .product-review-preview__meta {
    gap: 10px;
  }

  .product-review-preview__avatar {
    width: 36px;
    height: 36px;
    flex: 0 0 36px;
    border-radius: 50%;
    object-fit: cover;
    background: #f3f4f6;
  }

  .product-review-preview__author {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 10px;
    min-width: 0;
  }

  .product-review-preview__name {
    color: #333;
    font-size: 13px;
    font-weight: 500;
  }

  .product-review-preview__stars {
    display: inline-flex;
    gap: 2px;
    color: #d1d5db;
    font-size: 13px;
  }

  .product-review-preview__stars .is-filled {
    color: #f59e0b;
  }

  .product-review-preview__comment {
    margin: 10px 0 0 46px;
    color: #444;
    font-size: 14px;
    line-height: 1.55;
    overflow-wrap: anywhere;
  }

  .product-review-preview__photos {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 10px 0 0 46px;
  }

  .product-review-preview__photo {
    width: 72px;
    height: 72px;
    border-radius: 4px;
    background: #f3f4f6;
  }

  .product-review-preview__loading,
  .product-review-preview__empty {
    padding: 22px 0;
    color: #777;
    font-size: 13px;
    text-align: center;
  }

  .product-review-preview__actions {
    justify-content: center;
    flex-wrap: wrap;
    gap: 12px 24px;
    padding-top: 14px;
    border-top: 1px solid #eee;
  }

  .product-review-preview__action {
    min-height: 36px;
    color: #555;
    font-size: 13px;
    font-weight: 500;
    transition: color 0.2s;
  }

  .product-review-section {
    scroll-margin-top: 24px;
  }

  @media (max-width: 640px) {
    .product-review-preview {
      margin-top: 16px;
      padding: 16px;
    }

    .product-review-preview__comment,
    .product-review-preview__photos {
      margin-left: 0;
    }
  }

  /* */
  .float-menu-enter-active, .float-menu-leave-active {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .float-menu-enter, .float-menu-leave-to {
    transform: translateY(20px);
    opacity: 0;
  }

  /* */
  .email-spinner {
    animation: email-spin 1s linear infinite;
  }
  @keyframes email-spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  /* */
  .sku-slide-enter-active, .sku-slide-leave-active {
    transition: opacity 0.3s ease;
  }
  .sku-slide-enter-active > div:last-child,
  .sku-slide-leave-active > div:last-child {
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .sku-slide-enter > div:last-child {
    transform: translateY(100%);
  }
  .sku-slide-enter-to > div:last-child {
    transform: translateY(0);
  }
  .sku-slide-leave > div:last-child {
    transform: translateY(0);
  }
  .sku-slide-leave-to > div:last-child {
    transform: translateY(100%);
  }
  .sku-slide-enter, .sku-slide-leave-to {
    opacity: 0;
  }

  /* */
  .safe-area-bottom {
    padding-bottom: env(safe-area-inset-bottom);
  }

  /* */
  .fade-enter-active, .fade-leave-active {
    transition: opacity 0.8s ease;
  }
  .fade-enter, .fade-leave-to {
    opacity: 0;
  }

  /* */
  .modal-fade-enter-active, .modal-fade-leave-active {
    transition: opacity 0.3s ease;
  }
  .modal-fade-enter-active > div, .modal-fade-leave-active > div {
    transition: transform 0.3s ease, opacity 0.3s ease;
  }
  .modal-fade-enter, .modal-fade-leave-to {
    opacity: 0;
  }
  .modal-fade-enter > div, .modal-fade-leave-to > div {
    transform: scale(0.9);
    opacity: 0;
  }

  /* */
  .scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }

  /* */
  .skeleton-wrapper {
    width: 100%;
    padding: 30px 0;

    .skeleton-carousel {
      width: 420px;
      margin-right: 30px;

      .skeleton-preview {
        width: 420px;
        height: 420px;
        background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
        background-size: 200% 100%;
        animation: skeleton-loading 1.5s ease-in-out infinite;
        border-radius: 4px;
        margin-bottom: 10px;
      }

      .skeleton-thumbs {
        justify-content: space-between;

        .skeleton-thumb {
          width: 76px;
          height: 76px;
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: skeleton-loading 1.5s ease-in-out infinite;
          border-radius: 4px;
        }
      }
    }

    .skeleton-info {
      flex: 1;

      .skeleton-text {
        background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
        background-size: 200% 100%;
        animation: skeleton-loading 1.5s ease-in-out infinite;
        border-radius: 4px;
      }
    }
  }

  @keyframes skeleton-loading {
    0% {
      background-position: 200% 0;
    }
    100% {
      background-position: -200% 0;
    }
  }

  .trader{
    color: #fff;
    background-color: #e93323;
    display: inline-block;
    width: 32px;
    height: 18px;
    line-height: 18px;
    text-align: center;
    border-radius: 2px;
    margin-right: 5px;
    font-size: 12px;
  }
  .popContent{
    width: 50%;
    //border: 1px solid black;
    //text-align: center;
    padding: 5px 1%;
    margin-left: 25%;
    position: fixed;
    top: 30%;
    //min-height: 400px;
    background-color: beige;
    z-index: 999;
  }
  .closeBtn2 {
    color: black;
    position: absolute;
    top: 0;
    right: 0;
    text-align: center;
    font-size: 40px;
    cursor: pointer;
    position: fixed;
    top: 24%;
    right: 23%;
  }
  .mkd-label{
    font-size: 16px;
    font-family: Proxima Nova,-apple-system,Roboto,Arial,sans-serif;
    font-weight: 600;
    color: rgba(0,0,0,.9);
    margin-bottom: 16px;
    word-break: break-word;
  }

  .detail-rich-text {
    ::v-deep * {
      max-width: 100% !important;
      overflow-wrap: anywhere !important;
      word-break: break-word !important;
    }

    ::v-deep p,
    ::v-deep span,
    ::v-deep div {
      white-space: normal !important;
      text-wrap-mode: wrap !important;
    }

    ::v-deep img {
      display: block;
      width: 100% !important;
      height: auto !important;
    }
  }

  .el-descriptions{
    ::v-deep  .is-bordered {
      border: 1px solid #f5f5f5;
      border-radius: 5px;
    }

    ::v-deep  .el-descriptions-item__cell{
      border-width: 0px !important;
    }
    ::v-deep  .el-descriptions-item__label{
      font-weight: 550;
    }
    ::v-deep  .my-label0, ::v-deep  .my-content0 {
      color: rgba(0,0,0,.9);
      font-size: 12px;
      font-family: Proxima Nova,-apple-system,Roboto,Arial,sans-serif;
      background: rgba(0,0,0,0.06); //rgba(0,0,0,0.04) #ebebeb
      word-break: break-word;
      padding: 15px 24px 15px 16px;
    }

    ::v-deep  .my-label1, ::v-deep  .my-content1 {
      color: rgba(0,0,0,.9);
      font-size: 12px;
      font-family: Proxima Nova,-apple-system,Roboto,Arial,sans-serif;
      background: #fff;
      word-break: break-word;
      padding: 15px 24px 15px 16px;
    }
  }

  .progress-container {
    width: calc(100% - 42px);
    background-color: rgba(0,0,0,.1);
    border-radius: 4px;
    overflow: hidden;
    margin-top: 17px;
  }

  .progress-bar {
    height: 4px;
    background-color: rgba(0,0,0,.55);
    transition: width 1s ease-in-out;
    border-radius: 4px;
    width: 0; /* */
  }

  .progress-rate {
    font-size: 14px;
    color: rgba(0,0,0,.55);

    .iconfont {
      font-size: 12px;
    }
  }

.tip-val{
  color: #E93323;
  font-size: 16px;
  font-weight: 600;
}
.floatWindow{
  position: fixed;
  right: 0;
  bottom: 15%;
  width: 100px;
  z-index: 99;
  cursor: pointer;
  background-color: #fff;
  box-shadow: 0 0 15px 9px #f5f5f5;
  font-size: 14px;

  .list {
      .itemq {
        position: relative;
        width: 100%;
        height: 50px;
        text-align: center;
        font-size: 12px;
        color: #5C5C5C;
        padding: 10px 0;
        line-height: 18px;
        &:hover {
          color: #E93323;
        }
      }
    }

  .box-itm{
    height: 74px;
  }

  .item{
    width: 100%;
    text-align: center;
    font-size: 12px;
    color: #5c5c5c;
    padding: 23px 0;
    line-height: 18px;

    .iconfont{
      font-size: 25px;
      color: #e93323;
    }
  }
}
.store-banner{
  width: 100%;
  height: 130px;
  img{
    object-fit: none;
    width: 100%;
    height: 100%;
  }
}
.menu-count{
  width: 100%;
  height: 40px;
  background: #DFDFDF;
}
.store-name{
  display: inline-block;
  width: 150px;
  position: relative;
  top: 4px;
  text-align:center;
}
.user-menu{
  position: relative;
  -webkit-justify-content: space-between;
  justify-content: space-between;
  width: 1200px;
  margin: 0 auto;
  .category{
    position: absolute;
    top: 40px;
    left: 0;
    background-color: rgba(254,248,248,.96);
    width: 100%;
    padding: 40px 20px 20px;
    z-index: 10;

    .name{
      width: 130px;
      position: relative;
      padding-right: 20px;
      margin-right: 30px;
      cursor: pointer;
      .iconfont{
        font-size: 10px;
        position: absolute;
        right: 0;
        top: 3px;
        color: #282828;
      }
    }
    .sortCon{
      width: 1000px;
      .sub-item{
        margin: 0 15px 15px;
        color: #666666;
        cursor: pointer;
      }
    }
    .erSort{
      align-items: center;
    }
    .item{
      margin-bottom: 20px;
      align-items: baseline;
    }
    .moreBtn{
      color: #282828;
      font-size: 12px;
      width: 100px;
      height: 26px;
      line-height: 26px;
      text-align: center;
      border-radius: 13px;
      border: 1px solid #666666;
    }

  }
  .menu-main{
    // width: 300px;
    height: 40px;
    -webkit-justify-content: space-between;
    justify-content: space-between;
    .menu-item{
      display: inline-block;
      height: 26px;
      line-height: 26px;
      color: #282828;
      padding: 0 10px;
      cursor: pointer;
      &.active{
        color: #fff;
        background: #282828;
        color: #fff;
        border-radius: 15px;
      }
    }
  }
  .menu-search{
    width: 220px;
    height: 24px;
    background-color: #fff;
    border-radius: 17px;
    .text{
      width: 175px;
    }
    input{
      border: none;
      height: 24px;
      line-height: 24px;
      color: #999999;
      padding: 0 15px;
      border-radius: 17px 0 0 17px;
      &:focus{
        border: none;
        outline: none;;
      }
    }
    .bnt{
      width: 44px;
      background-color: #282828;
      color: #fff;
      border-radius: 0 17px 17px 0;
      line-height: 24px;
      text-align: center;
      cursor: pointer;

    }

  }
}
.product_content .title{
  text-align: center;
  font-size: 18px;
  margin: 5px 0;
}
.goods-detail {
  padding-top: 40px;
  border-top: 1px solid #efefef;
  .goods-main {
    flex: 1;
    min-width: 0;
  }
  .carousel {
    width: 380px;

    .preview {
      display: block;
      width: 380px;
      height: 380px;
    }

    .swiper-container {
      padding-right: 25px;
      padding-left: 25px;
      margin-top: 10px;
      margin-bottom: 20px;

      .swiper-button-prev,
      .swiper-button-next {
        top: 0;
        width: 25px;
        height: 100%;
        margin-top: 0;
        background-color: rgba(0, 0, 0, 0.3);
        background-size: 12px 22px;
      }

      .swiper-button-prev {
        left: 0;
      }

      .swiper-button-next {
        right: 0;
      }

      .swiper-slide {
        width: 70px;
        height: 70px;
        border: 2px solid transparent;
        box-sizing: border-box;
        overflow: hidden;
        cursor: pointer;

        &.on {
          border-color: #e93323;
        }

        ~ .swiper-slide {
          margin-left: 10px;
        }

        img {
          display: block;
          width: 70px;
          height: 70px;
        }
      }
    }

    .btn {
      margin-right: 30px;
      font-size: 13px;
      color: #4b4b4b;
      cursor: pointer;
      position: relative;

      .qrcode1 {
        display: none;
        box-shadow: 0px 3px 16px rgba(0, 0, 0, 0.08);
        background: #fff;
        padding: 6px;
        position: relative;
        width: 100px;
        img{
          width: 100%;
        }

        &.contactService {
          position: absolute;
          left: 50%;
          top: 25px;
          z-index: 10;
          width: 100px;
          height: 100px;
          margin-left: -50px;
        }
      }
    }

    .contactBtn:hover {
      .qrcode1 {
        display: inline;
      }
    }

    .iconfont {
      margin-right: 6px;
      font-size: 22px;
      color: #e93323;
    }
  }

  .text-wrapper {
    flex: 1;
    min-width: 0;
    margin-left: 40px;

    .title {
      font-size: 20px;
      line-height: 26px;
      color: #333333;
    }
    .integral_count{
      display: inline-block;
      margin-top: 18px;
      color: #FF6200;
      line-height: 27px;
      background: #FFF4E6;
      padding: 0 15px;
      border-radius: 2px;
    }
    .money-wrapper {
      height: 78px;
      margin-top: 18px;
      background: url("~assets/images/money-back.png") center/cover no-repeat;
      color: #ffffff;

      .money-wrap {
        flex: 1;
        min-width: 0;
        padding-left: 32px;
      }

      del {
        margin-bottom: 10px;
        font-size: 14px;
      }

      .price {
        font-size: 22px;

        span {
          font-weight: bold;
          font-size: 30px;
        }
      }

      .vip {
        width: 100px;
        height: 25px;
        border-radius: 2px;
        margin-left: 14px;
        background: linear-gradient(205deg, #fdcaa4 0%, #fce3c3 100%);
        overflow: hidden;
        font-size: 12px;
        color: #0f0f0f;

        .iconfont {
          width: 32px;
          background: url("~assets/images/svip.png") center/cover no-repeat;
          height: 25px;
        }

        .iconfontVip {
          width: 32px;
          background: url("~assets/images/vip.png") center/cover no-repeat;
          height: 25px;
        }

        .money {
          flex: 1;
          min-width: 0;

          span {
            font-size: 14px;
          }
        }
      }

      .sales {
        position: relative;
        height: 100%;
        padding-right: 20px;
        padding-left: 20px;
        font-size: 12px;

        &::before {
          content: "";
          position: absolute;
          top: 14px;
          bottom: 12px;
          left: 0;
          width: 1px;
          border-left: 1px solid rgba(255, 255, 255, 0.24);
        }

        .num {
          margin-bottom: 3px;
          font-weight: bold;
          font-size: 18px;
        }
      }

      .timer-wrapper {
        width: 180px;
        margin-right: 15px;
        font-size: 12px;
        color: #ffffff;

        ::v-deep  .styleAll {
          width: 24px;
          height: 24px;
          margin-right: 3px;
          margin-left: 3px;
          background-color: #ffffff;
          font-size: 16px;
          line-height: 24px;
          text-align: center;
          color: #e93323;

          &:first-child {
            margin-left: 0;
          }

          &:last-child {
            margin-right: 0;
          }
        }

        .progress-group {
          margin-top: 10px;
        }

        .progress {
          width: 120px;
          height: 8px;
          border: 1px solid #ffffff;
          border-radius: 4px;
          font-size: 0;

          span {
            display: inline-block;
            width: 50%;
            height: 100%;
            border-radius: 4px;
            background-color: #ffffff;
          }
        }
      }
    }

    .coupon-wrapper {
      background-color: #f7f7f7;

      .coupon-bd {
        padding-top: 18px;
        padding-bottom: 18px;
        font-size: 12px;
        color: #5a5a5a;

        .label {
          width: 80px;
          padding-left: 20px;
        }

        .list {
          flex: 1;
          min-width: 0;
          padding-right: 24px;
          max-height: 240px;
          overflow-y: auto;
          overflow-x: hidden;

          &.on {
            max-height: 100px;
            overflow: hidden;
          }
        }

        .item {
          margin-top: 11px;

          &:first-child {
            margin-top: 0;
          }
        }

        .cell-left {
          width: 65px;
        }

        .cell-right {
          flex: 1;
          min-width: 0;
          color: #e93323;
          max-width: 94px;
          justify-content: left;
          padding: 0 3px;
          word-break: break-all;
          text-align: center;
        }

        .cell {
          width: 165px;
          // height: 24px;
          // background: url("~assets/images/coupon-back.png") left top/100% 100% no-repeat;
          font-size: 13px;
          color: red;

          &.svip {
            background-image: url("~assets/images/vipCou.png");
            color: #FDD7B4;

            .cell-right {
              color: #333333;
            }
          }
        }

        .time {
          flex: 1;
          min-width: 0;
          padding-right: 8px;
          padding-left: 8px;
          font-size: 12px;
          color: #727272;
        }

        button {
          border: none;
          border-bottom: 1px solid #e93323;
          background: none;
          font-size: 12px;
          color: #e93323;

          &:disabled {
            border-color: #c0c4cc;
            color: #c0c4cc;
            cursor: not-allowed;
          }
        }
      }

      .coupon-ft {
        height: 36px;
        padding-right: 24px;
        background-color: #f2f2f2;

        .button {
          font-size: 12px;
          color: #666666;
          cursor: pointer;

          .iconfont {
            margin-left: 7px;
            font-size: 10px;
            color: #666666;
          }
        }
      }
    }

    .attribute {
      margin-top: 30px;

      .size-wrapper {
        .label {
          width: 78px;
          padding-left: 20px;
          font-size: 12px;
          color: #5a5a5a;
          margin-right: 2px;
          word-break: break-all;
          padding-top: 2px;
        }

        .list {
          flex: 1;
          min-width: 0;
        }

        .item {
          margin-right: 12px;
          margin-bottom: 16px;
          box-sizing: border-box;
          cursor: pointer;

          .cont {
            position: relative;
            height: 32px;
            border: 1px solid #d3d3d3;
          }

          &:hover {
            .cont {
              border-color: #e93323;
              color: #e93323;
            }
          }

          input:checked {
            + .cont {
              border-color: #e93323;
              color: #e93323;

              .iconfont {
                display: block;
              }
            }
          }
        }

        .image {
          width: 34px;
          height: 34px;
        }

        img {
          display: block;
          width: 100%;
          height: 100%;
        }

        .name {
          padding-right: 20px;
          padding-left: 20px;
          font-size: 12px;
        }

        .iconfont {
          position: absolute;
          right: -3px;
          bottom: -4px;
          display: none;
          font-size: 22px;
        }
      }
    }
    .number-wrapper {
      margin-top: 18px;
      position: relative;
      .guaranee_tel{
        position: absolute;
        top: 20px;
        left: 0;
        background: #ffffff;
        z-index: 10;
        padding: 0 24px 24px;
        display: none;
        box-shadow: 0px 3px 16px rgba(0, 0, 0, 0.08);
        .item{
          margin-top: 24px;
          .name{
            font-size: 16px;
            color: #000000;
          }
          .info{
            font-size: 12px;
            color: #969696;
            margin-top: 6px;
          }
        }
      }
      .icon-duoshanghupc-shuomingdanchuang{
        color: #E93323;
        font-size: 12px;
        position: relative;

      }
      .label{
        cursor: pointer;
      }
      .guaranteeAttr{
        display: inline-block;
        width: 445px;

      }
      .atterTxt1{
        display: inline-block;
        margin: 0 20px 11px 0;
        .icon-duoshanghupc-baozhang{
          display: inline-block;
          font-size: 14px;
          color: #E93323;
          margin-right: 2px;
        }
      }

      .label {
        width: 78px;
        padding-left: 20px;
        font-size: 12px;
        color: #5a5a5a;
        margin-right: 2px;
        word-break: break-all;
        padding-top: 2px;
      }

      .counter-wrap {
        flex: 1;
        min-width: 0;

        span {
          vertical-align: bottom;
          font-size: 14px;
          color: #5a5a5a;
        }
      }

      .counter {
        display: inline-block;
        border: 1px solid #d3d3d3;
        font-size: 0;

        button {
          width: 44px;
          height: 36px;
          border: none;
          background: none;
          outline: none;
          font-weight: inherit;
          font-size: 12px;
          font-family: inherit;
          color: #707070;
          vertical-align: middle;

          &:disabled {
            color: #d0d0d0;
            cursor: not-allowed;
          }
        }

        input {
          width: 64px;
          height: 36px;
          border: none;
          border-right: 1px solid #d3d3d3;
          border-left: 1px solid #d3d3d3;
          outline: none;
          font-weight: inherit;
          font-size: 18px;
          font-family: inherit;
          text-align: center;
          color: #5a5a5a;
          vertical-align: middle;
        }
      }
    }

    .button-wrapper {
      margin-top: 46px;
      font-size: 0;

      .btn {
        width: 158px;
        height: 50px;
        border: 1px solid #e93323;
        border-radius: 4px;
        font-size: 16px;
        color: #e93323;
        &.btn-out{
          width: 120px;
          color: #ffffff;
          background: #D0D0D0;
        }
        &.btn-notify{
          width: 120px;
          border-color: #E93323;
          color: #E93323;
        }

        ~ .btn {
          margin-left: 18px;
        }
      }


      button {
        background: none;
        outline: none;
        vertical-align: middle;

        &:disabled {
          border-color: #ebeef5;
          color: #c0c4cc;
          cursor: not-allowed;
        }

        &.cart {
          background-color: #e93323;
          color: #ffffff;

          &:disabled {
            border-color: #fab6b6;
            background-color: #fab6b6;
          }
        }

        ~ button {
          margin-left: 18px;
        }
      }

      a {
        display: inline-block;
        background-color: #e93323;
        vertical-align: middle;
        line-height: 50px;
        text-align: center;

        &.btn {
          color: #ffffff;
        }
      }
    }
  }

  .detail-wrapper {
    margin-top: 70px;

    .detail-hd {
      background-color: #f7f7f7;

      .tab {
        flex: 1;
        min-width: 0;
      }

      .item {
        position: relative;
        height: 56px;
        padding-right: 30px;
        padding-left: 30px;
        font-size: 14px;
        color: #333333;
        cursor: pointer;

        &.on {
          background: url("~assets/images/checked.png") center top/100% 7px no-repeat;
          color: #e93323;
        }

        &::before {
          content: "";
          position: absolute;
          top: 18px;
          bottom: 18px;
          left: 0;
          width: 1px;
          border-left: 1px solid #d9d9d9;
        }

        &:first-child::before {
          display: none;
        }

        &:hover {
          color: #e93323;
        }
      }

      .qrcode-button {
        position: relative;
        width: 160px;
        height: 56px;
        background-color: #ededed;
        font-size: 14px;
        color: #333333;
        cursor: pointer;

        &:hover {
          .qrcode {
            display: block;
          }
        }

        .icon-saoma {
          margin-right: 6px;
          font-size: 13px;
          line-height: 1;
          color: #000000;
        }

        .icon-xiangxia2,
        .icon-xiangshang1 {
          margin-left: 10px;
          font-size: 10px;
          line-height: 12px;
          color: #d0d0d0;
        }

        .qrcode {
          position: absolute;
          z-index: 99;
          display: none;
          padding: 6px;
          background-color: #ffffff;
          border: 1px solid #ededed;
          margin-top: 6px;
          width: 160px;
          height: 160px;
          top: 50px;
          left: 0px;
          box-sizing: border-box;

          ::v-deep  img {
            display: block;
            width: 100%;
            height: 100%;
          }
        }
      }
    }

    .detail-bd {
      .detail-html {
        ::v-deep  div {
          width: 100% !important;

          p {
             white-space: break-spaces !important;

             span {
               white-space: break-spaces !important;
             }
          }
        }

        ::v-deep  img {
          display: block;
          width: 100% !important;
        }
      }
    }

    .comment {
      .comment-hd {
        width: 220px;
        padding-top: 20px;
        padding-bottom: 30px;

        .rate {
          font-size: 0;

          span {
            font-size: 14px;
            color: #e93323;

            ~ span {
              margin-left: 5px;
            }
          }
        }

        .score {
          font-size: 3px;
          color: #7e7e7e;

          .cont {
            // margin-left: 8px;
          }

          .iconfont {
            font-size: 12px;
            color: #e6e6e6;

            ~ .iconfont {
              margin-left: 5px;
            }

            &.on {
              color: #e93323;
            }
          }
        }

        .menu {
          margin-top: 20px;
          font-size: 0;

          .item {
            display: inline-block;
            width: 86px;
            height: 34px;
            border-radius: 2px;
            background-color: #f7f7f7;
            font-size: 14px;
            line-height: 34px;
            text-align: center;
            color: #282828;
            cursor: pointer;

            &:hover {
              color: #e93323;
            }

            &.on {
              background-color: #e93323;
              color: #ffffff;
            }

            ~ .item {
              margin-left: 14px;
            }
          }
        }
      }

      .comment-bd {
        > img {
          width: 200px;
          margin: 50px auto;
        }

        .item {
          padding-top: 20px;
          padding-bottom: 20px;

          .item-hd {
            .image {
              width: 40px;
              height: 40px;
              border-radius: 50%;
              overflow: hidden;
            }

            img {
              display: block;
              width: 100%;
              height: 100%;
            }

            .text {
              flex: 1;
              margin-left: 12px;
              font-size: 14px;
              color: #868686;
            }

            .name {
              margin-bottom: 4px;
              font-size: 16px;
              color: #282828;
            }

            .star {
              margin-left: 12px;
              font-size: 0;
            }

            .iconfont {
              font-size: 12px;
              color: #e6e6e6;

              &.on {
                color: #e93323;
              }

              ~ .iconfont {
                margin-left: 5px;
              }
            }
          }

          .item-bd {
            padding-bottom: 20px;
            border-bottom: 1px solid #e3e3e3;
            margin-left: 52px;
            font-size: 14px;
            color: #282828;

            > div {
              margin-top: 15px;
            }

            .image-wrapper {
              font-size: 0;
            }

            .image {
              display: inline-block;
              width: 54px;
              height: 54px;
              margin-right: 8px;
              margin-bottom: 10px;

              img {
                display: block;
                width: 100%;
                height: 100%;
              }
            }

            .reply {
              background-color: #f7f7f7;

              .item {
                padding: 7px 12px;
                font-size: 14px;
                color: #282828;

                span {
                  color: #e93323;
                }
              }
            }
          }
        }
      }
    }
  }
  .user-info{
    width: 252px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 350px;
    background: #fff;
    color: #282828;
    font-size: 14px;
    border: 1px solid #efefef;
    border-radius: 4px;
    padding: 0 20px;
    .store-basis{
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      border-bottom: 1px dashed #ECECEC;
      height: 130px;
      .trader{
        display: inline-block;
        width: 32px;
        height: 18px;
        line-height: 18px;
        text-align: center;
        color: #E93323;
        color: #fff;
        background: #E93323;
        border-radius: 2px;
        margin-right: 3px;
        font-size: 12px;
        font-family: 'PingFang SC';
      }
    }
    .store-logo{
      width: 80px;
      // height: 61px;
      margin-bottom: 15px;
      img{
        width: 80px;
        // height: 61px;
        // border-radius: 50%;
      }
    }
    .name{
      margin-top: 10px;
      padding: 0 15px;
    }
  }
  .store-info{
    padding: 15px 0 0;
    position: relative;
    border-bottom: 1px dashed #ECECEC;
    .service{
      right:210px;
      position:absolute;
      top:0;
      .ewm{
        width:140px;
        border:1px solid #eeeeee;
        background-color:#fff;
        padding: 10px 15px;
        -webkit-justify-content: space-between;
        justify-content: space-between;
        align-items: center;
        color: #282828;
        // font-family: 'Microsoft YaHei';
        .tip{
          font-size: 14px;
          color: #666666;
          margin-top: 10px;
        }

      }
    }
    .items {
      font-size: 12px;
      color: #7e7e7e;
      margin-bottom: 15px;
      .iconfont{
        cursor: pointer;
      }
      .cont {
        // margin-left: 8px;
      }

      .star {
        font-size: 12px;
        color: #e6e6e6;
        ~ .star {
          margin-left: 5px;
        }
        &.on {
          color: #e93323;
        }
      }
      .titles{
        color: #999999;
        font-size: 12px;
        margin-right: 15px;
      }
      .desc{
        color:#333333;
        position: relative;
        .store_qualify{
          width: 16px;
          height: 16px;
          &:hover + .license{
            display: inline-block;
          }
        }
      }
      .license{
        width: 90px;
        line-height: 26px;
        color: #fff;
        text-align: center;
        background: #282828;
        border-radius: 5px;
        position: absolute;
        top: 26px;
        left: -10px;
        display: none;
        &:before{
          content: '';
          display: inline-block;
          border: 3px solid transparent;
          border-bottom-color: #282828;
          position: absolute;
          top: -6px;
          left: 15px;
        }
      }
    }
  }
  .recom-section {
    align-self: flex-start;
    min-width: 210px;
    margin-left: 40px;
    .store-recommend{
      .image{
        padding: 32px 16px 24px;
      }

      margin-top: 10px;
      padding: 0 20px;
      border: 1px solid #efefef;
      border-radius: 4px;
    }
    .title {
      height: 60px;
      font-size: 16px;
      line-height: 60px;
      text-align: center;
      color: #5a5a5a;

      span {
        position: relative;

        &::before {
          content: "";
          position: absolute;
          top: 50%;
          right: 100%;
          margin-right: 18px;
          width: 35px;
          height: 1px;
          border-top: 1px solid #efefef;
          transform: translateY(-50%);
        }

        &::after {
          content: "";
          position: absolute;
          top: 50%;
          left: 100%;
          margin-left: 18px;
          width: 35px;
          height: 1px;
          border-top: 1px solid #efefef;
          transform: translateY(-50%);
        }
      }
    }

    .item {
      display: block;
      width: 194px;
      margin-bottom: 20px;

      .image {
        width: 194px;
        height: 194px;

        img {
          display: block;
          width: 100%;
          height: 100%;
        }
      }

      .text {
        .name {
          margin-top: 10px;
          margin-bottom: 10px;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
          font-size: 13px;
          color: #666666;
        }

        .money {
          font-weight: bold;
          font-size: 14px;
          color: #e93323;

          span {
            font-size: 18px;
          }
        }

        .sales {
          font-size: 12px;
          color: #888888;
        }
      }
    }
  }

  .el-pagination {
    padding: 0;
    border: 1px solid #cccccc;

    ::v-deep  button {
      /* width: 78px; */
      height: 38px;
      padding: 0 10px;
      font-size: 15px;
      color: #707070;

      &.btn-prev {
        border-right: 1px solid #cccccc;
      }

      &.btn-next {
        border-left: 1px solid #cccccc;
      }
    }

    ::v-deep  li {
      width: 38px;
      height: 38px;
      padding: 0;
      font-weight: normal;
      font-size: 15px;
      line-height: 38px;
      color: #707070;

      ~ li {
        border-left: 1px solid #cccccc;
      }

      &.active {
        background-color: #e93323;
        color: #ffffff;
      }
    }
  }

  .nothing {
    margin-top: 100px;
    font-size: 16px;
    text-align: center;
    color: #999999;

    img {
      margin: 0 auto;
    }
  }
}
.store-favorites{
  margin-top: 14px;
  .collection{
    width: 80px;
    height: 30px;
    line-height: 30px;
    text-align: center;
    color: #fff;
    border: 1px solid #E93323;
    border-radius: 2px;
    background: #E93323;
    &.care{
      color: #fff;
      background-color: #e93323;
      border-color: #e93323;
    }
  }
}

.dialog-btn {
  min-width: 100px;
  padding: 10px 24px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
  outline: none;
}

.dialog-btn-cancel {
  background: #fff;
  color: #606266;
  border: 1px solid #dcdfe6;

  &:hover {
    color: #fc780e;
    border-color: #fc780e;
  }
}

.dialog-btn-primary {
  background: #fc780e;
  color: #fff;
  border: 1px solid #fc780e;

  &:hover {
    background: #e36700;
    border-color: #e36700;
  }
}

.cart-added-fade-enter-active,
.cart-added-fade-leave-active {
  transition: opacity 0.2s ease;
}

.cart-added-fade-enter,
.cart-added-fade-leave-to {
  opacity: 0;
}

.cart-added-overlay {
  position: fixed;
  inset: 0;
  z-index: 3000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.5);
}

.cart-added-dialog {
  position: relative;
  width: 100%;
  max-width: 440px;
  padding: 32px 24px 24px;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.18);
  text-align: center;
}

.cart-added-dialog__close {
  position: absolute;
  top: 12px;
  right: 12px;
  display: flex;
  width: 36px;
  height: 36px;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #6b7280;
}

.cart-added-dialog__close:hover {
  background: #f3f4f6;
  color: #111827;
}

.cart-added-dialog__close svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-width: 2;
}

.cart-added-dialog__icon {
  display: flex;
  width: 48px;
  height: 48px;
  align-items: center;
  justify-content: center;
  margin: 0 auto 14px;
  border-radius: 50%;
  background: #ecfdf5;
  color: #16834a;
}

.cart-added-dialog__icon svg {
  width: 26px;
  height: 26px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 2;
}

.cart-added-dialog__title {
  margin: 0;
  color: #111827;
  font-size: 20px;
  font-weight: 600;
}

.cart-added-dialog__message {
  margin: 8px 0 24px;
  color: #6b7280;
  font-size: 14px;
}

.cart-added-dialog__actions {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.cart-added-dialog__button {
  min-height: 42px;
  padding: 0 14px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.cart-added-dialog__button--close,
.cart-added-dialog__button--cart {
  background: #fff;
  color: #374151;
}

.cart-added-dialog__button--close:hover,
.cart-added-dialog__button--cart:hover {
  background: #f9fafb;
  border-color: #9ca3af;
}

.cart-added-dialog__button--checkout {
  border-color: #fc780e;
  background: #fc780e;
  color: #fff;
}

.cart-added-dialog__button--checkout:hover {
  border-color: #e36700;
  background: #e36700;
}

@media (max-width: 520px) {
  .cart-added-dialog {
    padding: 32px 20px 20px;
  }

  .cart-added-dialog__actions {
    flex-direction: column-reverse;
  }

  .cart-added-dialog__button {
    width: 100%;
  }
}
</style>
