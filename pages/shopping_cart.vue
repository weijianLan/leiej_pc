<template>
  <div class="cart-page min-h-screen bg-[#F9F9F9]" :class="{ 'cart-page--with-settlement': hasCartItems }">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <!-- Breadcrumb -->
      <div class="flex items-center gap-1 text-sm text-[#666] mb-4">
        <nuxt-link class="cursor-pointer hover:text-[#FF6B35] transition-colors" to="/">{{$t('goods.index')}}</nuxt-link>
        <i class="el-icon-arrow-right text-xs mx-1.5 text-gray-400"></i>
        <span>{{$t('home.cart')}}</span>
      </div>

      <!-- Cart Items -->
      <div v-if="cartValid.length" class="space-y-4">
        <section class="cart-shipping" aria-live="polite">
          <div class="cart-shipping__title">
            <i class="el-icon-truck" aria-hidden="true"></i>
            <span>{{ $t('checkout.free_shipping_title', { amount: formatFreeShippingAmount(cartShippingProgress.threshold) }) }}</span>
          </div>
          <div
            class="cart-shipping__track"
            role="progressbar"
            :aria-label="$t('checkout.free_shipping_title', { amount: formatFreeShippingAmount(cartShippingProgress.threshold) })"
            :aria-valuenow="cartShippingProgress.percent"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <span :style="{ width: cartShippingProgress.percent + '%' }"></span>
          </div>
          <p>
            {{ cartShippingProgress.qualified
              ? $t('checkout.free_shipping_qualified')
              : $t('checkout.free_shipping_remaining', { amount: formatFreeShippingAmount(cartShippingProgress.remaining) }) }}
          </p>
        </section>

        <!-- Header -->
        <div class="hidden lg:grid lg:grid-cols-12 bg-white rounded-lg px-6 py-3 text-sm text-gray-600 font-medium border border-gray-200">
          <div class="col-span-1 flex items-center">
            <label class="flex items-center cursor-pointer" @click="allChecked">
              <input type="checkbox" :checked="isAllSelect" class="w-4 h-4 text-[#FF6B35] rounded border-gray-300 focus:ring-[#FF6B35]" @click.stop="allChecked" />
              <span class="ml-2">{{$t('order.check_all')}}</span>
            </label>
          </div>
          <div class="col-span-5 pl-4">{{$t('order.goods_detail')}}</div>
          <div class="col-span-2 text-center">{{$t('order.unit_price')}}</div>
          <div class="col-span-2 text-center">{{$t('goods.number')}}</div>
          <div class="col-span-2 text-center">{{$t('order.operation')}}</div>
        </div>

        <!-- Store Groups -->
        <div v-for="(item, index) in cartValid" :key="index" class="bg-white rounded-lg overflow-hidden shadow-sm border border-gray-200">
          <!-- Store Header -->
          <div class="border-b border-gray-200 px-6 py-3 flex items-center">
            <label class="flex items-center cursor-pointer" @click.stop="storeChecked(item,index)">
              <input type="checkbox" :checked="item.checked" class="w-4 h-4 text-[#FF6B35] rounded border-gray-300 focus:ring-[#FF6B35]" @click.stop="storeChecked(item,index)" />
              <span class="ml-2 font-medium text-gray-900">{{ item.mer_name }}</span>
              <span v-if="item.is_trader" class="ml-2 px-2 py-0.5 bg-[#FF6B35] text-white text-xs rounded">{{$t('index.self_support')}}</span>
            </label>
          </div>

          <!-- Cart Items -->
          <div class="divide-y divide-gray-100">
            <div v-for="(itemn, indexn) in item.list" :key="indexn" class="px-6 py-4 hover:bg-gray-50 transition">
              <!-- Desktop -->
              <div class="hidden lg:grid lg:grid-cols-12 gap-4 items-center">
                <!-- Checkbox + Image + Info -->
                <div class="col-span-6 flex items-center gap-4">
                  <label class="flex-shrink-0 cursor-pointer">
                    <input type="checkbox" :checked="itemn.checked" class="w-4 h-4 text-[#FF6B35] rounded border-gray-300 focus:ring-[#FF6B35]" @click="switchSelect(index,indexn)" />
                  </label>
                  <nuxt-link :to="getProductLink(itemn)" class="flex-shrink-0 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FF6B35]" :aria-label="itemn.product.store_name">
                    <img :src="itemn.productAttr && itemn.productAttr.image ? itemn.productAttr.image : itemn.product.image" :alt="itemn.product.store_name" class="w-24 h-24 object-cover rounded" style="border: 1px solid #d1d5db;" />
                  </nuxt-link>
                  <div class="flex-1 min-w-0">
                    <h3 class="text-base text-gray-900 line-clamp-2 mb-1">{{ itemn.product.store_name }}</h3>
                    <p v-if="(itemn.productAttr && itemn.productAttr.sku) || itemn.product_sku" class="text-xs text-gray-500">{{$t('order.attribute')}}：{{ (itemn.productAttr && itemn.productAttr.sku) || itemn.product_sku }}</p>
                    <button v-if="itemn.productAttr" type="button" class="mt-1 text-xs font-medium text-[#E85A2B] hover:underline" @click.stop.prevent="openSkuEditor(itemn)">
                      {{ $t('goods.change_spec') }}
                    </button>
                  </div>
                </div>
                <div class="col-span-2 flex justify-center">
                  <div class="flex flex-col items-center">
                    <span class="text-base font-medium text-gray-900">{{ formatCartPrice(itemn.productAttr.price) }}</span>
                    <del v-if="getOriginalCartPrice(itemn) !== null" class="text-sm text-gray-400">{{ formatCartPrice(getOriginalCartPrice(itemn)) }}</del>
                  </div>
                </div>
                <div class="col-span-2 flex justify-center">
                  <div class="flex items-center border border-gray-300 rounded">
                    <button @click.prevent="reduce(itemn)" :class="itemn.numSub ? 'text-gray-300 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-100'" class="w-8 h-8 flex items-center justify-center text-lg">-</button>
                    <input v-model="itemn.cart_num" @input="inputNum(itemn)" @change="changeNum(itemn)" class="w-12 h-8 text-center border-x border-gray-300 text-sm focus:outline-none" />
                    <button @click.prevent="plus(itemn)" :disabled="itemn.numAdd" :class="itemn.numAdd ? 'text-gray-300 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-100'" class="w-8 h-8 flex items-center justify-center text-lg">+</button>
                  </div>
                </div>
                <div class="col-span-2 flex items-center justify-center gap-4">
                  <span class="text-lg font-semibold text-[#FF6B35]">{{ formatCartPrice(itemn.productAttr.price * itemn.cart_num) }}</span>
                  <button @click="delgoods(itemn)" class="text-gray-400 hover:text-red-500 transition">
                    <span class="iconfont icon-shanchu text-xl"></span>
                  </button>
                </div>
              </div>

              <!-- Mobile -->
              <div class="lg:hidden">
                <div class="flex items-center gap-3 mb-3">
                  <label class="flex-shrink-0 cursor-pointer">
                    <input type="checkbox" :checked="itemn.checked" class="w-4 h-4 text-[#FF6B35] rounded border-gray-300 focus:ring-[#FF6B35]" @click="switchSelect(index,indexn)" />
                  </label>
                  <nuxt-link :to="getProductLink(itemn)" class="flex-shrink-0 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FF6B35]" :aria-label="itemn.product.store_name">
                    <img :src="itemn.productAttr && itemn.productAttr.image ? itemn.productAttr.image : itemn.product.image" :alt="itemn.product.store_name" class="w-20 h-20 object-cover rounded" style="border: 1px solid #d1d5db;" />
                  </nuxt-link>
                  <div class="flex-1 min-w-0">
                    <h3 class="text-sm text-gray-900 line-clamp-2 mb-1">{{ itemn.product.store_name }}</h3>
                    <p v-if="(itemn.productAttr && itemn.productAttr.sku) || itemn.product_sku" class="text-xs text-gray-500">{{$t('order.attribute')}}：{{ (itemn.productAttr && itemn.productAttr.sku) || itemn.product_sku }}</p>
                    <button v-if="itemn.productAttr" type="button" class="mt-1 text-xs font-medium text-[#E85A2B] hover:underline" @click.stop.prevent="openSkuEditor(itemn)">
                      {{ $t('goods.change_spec') }}
                    </button>
                  </div>
                  <button @click="delgoods(itemn)" class="text-gray-400 hover:text-red-500 transition flex-shrink-0">
                    <span class="iconfont icon-shanchu text-xl"></span>
                  </button>
                </div>
                <div class="flex items-center justify-between gap-4 pl-7">
                  <div class="flex items-center gap-2">
                    <span class="text-lg font-semibold text-[#FF6B35]">{{ formatCartPrice(itemn.productAttr.price * itemn.cart_num) }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-xs text-gray-500">
                    <del v-if="getOriginalCartPrice(itemn) !== null" class="text-gray-400">{{ formatCartPrice(getOriginalCartPrice(itemn)) }}</del>
                    <div class="flex items-center border border-gray-300 rounded">
                      <button @click.prevent="reduce(itemn)" :class="itemn.numSub ? 'text-gray-300 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-100'" class="w-7 h-7 flex items-center justify-center text-base">-</button>
                      <input v-model="itemn.cart_num" @input="inputNum(itemn)" @change="changeNum(itemn)" class="w-10 h-7 text-center border-x border-gray-300 text-xs focus:outline-none" />
                      <button @click.prevent="plus(itemn)" :disabled="itemn.numAdd" :class="itemn.numAdd ? 'text-gray-300 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-100'" class="w-7 h-7 flex items-center justify-center text-base">+</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <el-dialog
        :visible.sync="skuEditorVisible"
        :title="$t('goods.change_spec')"
        width="min(480px, 94vw)"
        :append-to-body="true"
        :close-on-click-modal="!skuEditorSaving"
      >
        <div v-if="skuEditorLoading" class="py-10 text-center text-gray-500">
          <i class="el-icon-loading mr-2"></i>{{ $t('other.processing') }}
        </div>
        <div v-else-if="skuEditAttributes.length" class="space-y-5">
          <div class="flex items-center gap-3 rounded-lg bg-gray-50 p-3">
            <img
              :src="(skuEditSelectedSku && skuEditSelectedSku.image) || (skuEditItem && skuEditItem.product.image)"
              :alt="skuEditProductName"
              class="h-16 w-16 flex-shrink-0 rounded object-cover"
            >
            <div class="min-w-0">
              <p class="line-clamp-2 text-sm font-medium text-gray-900">{{ skuEditProductName }}</p>
              <p v-if="skuEditSelectedSku" class="mt-1 text-base font-semibold text-[#FF6B35]">
                {{ formatCartPrice(skuEditItem && skuEditItem.order_class == 2 ? skuEditSelectedSku.i_price : skuEditSelectedSku.price) }}
              </p>
              <p v-if="skuEditSelectedSku" class="text-xs text-gray-500">
                {{ $t('goods.stock') }}: {{ skuEditSelectedSku.stock }} · {{ $t('goods.number') }}: {{ skuEditItem.cart_num }}
              </p>
            </div>
          </div>

          <div v-for="(attribute, index) in skuEditAttributes" :key="index" class="space-y-2">
            <h4 class="text-sm font-medium text-gray-700">{{ attribute.attr_name }}</h4>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="value in attribute.attr_values"
                :key="value"
                type="button"
                :disabled="!isCartSkuOptionAvailable(index, value) || skuEditorSaving"
                :class="[
                  'rounded border px-3 py-2 text-sm transition-colors',
                  skuEditSelection[index] === value
                    ? 'border-[#FF6B35] bg-orange-50 text-[#FF6B35]'
                    : isCartSkuOptionAvailable(index, value)
                      ? 'border-gray-300 text-gray-700 hover:border-[#FF6B35]'
                      : 'cursor-not-allowed border-gray-200 bg-gray-50 text-gray-300'
                ]"
                @click="selectCartSkuOption(index, value)"
              >
                {{ value }}
              </button>
            </div>
          </div>
        </div>
        <div v-else-if="!skuEditorLoading" class="py-6 text-center text-sm text-gray-500">
          {{ $t('goods.no_details') }}
        </div>

        <template slot="footer">
          <el-button :disabled="skuEditorSaving" @click="skuEditorVisible = false">{{ $t('user.cancel') }}</el-button>
          <el-button type="primary" :loading="skuEditorSaving" :disabled="!skuEditSelectedSku || !skuEditSelectedSku.unique" @click="saveCartSku">
            {{ $t('user.confirm') }}
          </el-button>
        </template>
      </el-dialog>

      <!-- Invalid Items -->
      <div v-if="cartInvalid.length" class="mt-6 bg-white rounded-lg overflow-hidden shadow-sm">
        <div class="px-6 py-3 bg-gray-50 border-b border-gray-200">
          <span class="text-sm text-gray-500">{{$t('chat.invalid')}}</span>
        </div>
        <div class="divide-y divide-gray-100">
          <div v-for="(item, index) in cartInvalid" :key="index" class="px-6 py-4 opacity-50">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div class="col-span-1 lg:col-span-6 flex items-center gap-4">
                <div class="w-4 h-4 flex-shrink-0"></div>
                <nuxt-link :to="getProductLink(item)" class="flex-shrink-0 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FF6B35]" :aria-label="item.product.store_name">
                  <img :src="item.productAttr ? item.productAttr.image : item.product.image" :alt="item.product.store_name" class="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded" style="border: 1px solid #d1d5db;" />
                </nuxt-link>
                <div class="flex-1 min-w-0">
                  <h3 class="text-sm sm:text-base text-gray-500 line-clamp-2 mb-1">{{ item.product.store_name }}</h3>
                  <p v-if="(item.productAttr && item.productAttr.sku) || item.product_sku" class="text-xs text-gray-400">{{$t('order.attribute')}}：{{ (item.productAttr && item.productAttr.sku) || item.product_sku }}</p>
                </div>
              </div>
              <div class="col-span-1 lg:col-span-2 flex lg:justify-center">
                <div v-if="item.productAttr" class="flex flex-col lg:items-center">
                  <span class="text-sm text-gray-400">{{ formatCartPrice(item.productAttr.price) }}</span>
                  <del v-if="getOriginalCartPrice(item) !== null" class="text-xs text-gray-400">{{ formatCartPrice(getOriginalCartPrice(item)) }}</del>
                </div>
              </div>
              <div class="col-span-1 lg:col-span-2 flex lg:justify-center">
                <span class="text-sm text-gray-400">{{ item.cart_num }}</span>
              </div>
              <div class="col-span-1 lg:col-span-2 flex items-center justify-between lg:justify-center gap-4">
                <span class="text-sm text-gray-400">{{ formatCartPrice(item.productAttr.price * item.cart_num) }}</span>
                <button @click="delgoods(item)" class="text-gray-400 hover:text-red-500 transition">
                  <span class="iconfont icon-shanchu text-xl"></span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div v-if="hasCartItems" class="cart-settlement-bar">
        <div class="cart-settlement-bar__inner">
          <div class="cart-settlement-bar__select">
            <label class="flex items-center cursor-pointer" @click="allChecked">
              <input type="checkbox" :checked="isAllSelect" class="w-4 h-4 text-[#FF6B35] rounded border-gray-300 focus:ring-[#FF6B35]" @click.stop="allChecked" />
              <span class="ml-2 text-sm">{{$t('order.check_all')}}</span>
            </label>
            <span class="cart-settlement-bar__count">{{$t('order.checked')}} {{ cartCount }} {{$t('chat.goods_num')}}</span>
          </div>
          <div class="cart-settlement-bar__action">
            <div class="cart-settlement-bar__total">
              <span class="cart-settlement-bar__label">{{$t('order.total')}}</span>
              <span class="cart-settlement-bar__price">{{ formatCartPrice(countmoney) }}</span>
            </div>
            <button @click="subOrder($event)" class="cart-settlement-bar__pay">
              <span>{{$t('order.go_pay')}}</span>
              <i class="el-icon-arrow-right" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Empty Cart -->
      <div v-if="!cartValid.length && !cartInvalid.length" class="bg-white rounded-lg shadow-sm py-16 text-center">
        <img src="../assets/images/noCart1.png" class="w-64 h-40 mx-auto mb-6" />
        <p class="text-gray-500 mb-6">{{$t('order.no_goods')}}~</p>
        <nuxt-link to="/" class="inline-block px-8 py-2 border-2 border-gray-900 text-gray-900 rounded-lg hover:bg-gray-900 hover:text-white transition">{{$t('order.keep_going')}}</nuxt-link>
      </div>

      <!-- Recommended Products -->
      <div v-if="recommendList.length" class="mt-8">
        <div class="flex items-center justify-center gap-4 mb-6">
          <div class="h-px bg-gray-300 w-24"></div>
          <span class="text-lg text-gray-700">{{$t('home.recommend_you')}}</span>
          <div class="h-px bg-gray-300 w-24"></div>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div
            v-for="(item, index) in recommendList"
            :key="index"
            role="link"
            tabindex="0"
            @click="goDetail(item)"
            @keydown.enter="goDetail(item)"
            class="bg-white rounded-lg overflow-hidden shadow-sm border border-gray-200 hover:shadow-md transition group cursor-pointer"
          >
            <div class="aspect-square overflow-hidden relative">
              <img :src="item.image" class="w-full h-full object-cover group-hover:scale-105 transition-transform" />
              <ProductQuickAdd :item="item" />
            </div>
            <div class="p-3">
              <h4 class="text-sm text-gray-700 line-clamp-2 mb-2 group-hover:text-[#FF6B35] transition-colors">{{item.store_name}}</h4>
              <span class="text-[#FF6B35] font-semibold">{{ formatCartPrice(item.price) }}</span>
              <del v-if="Number(item.ot_price) > Number(item.price)" class="text-xs text-gray-400 ml-1">{{ formatCartPrice(item.ot_price) }}</del>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import ProductQuickAdd from '@/components/ProductQuickAdd';
import { cartShippingProgress, formatFreeShippingAmount as formatFreeShippingAmountValue } from '@/utils/checkout-experience'
import { productPricePresentation } from '@/utils/product-price'

const CHECKED_IDS = "cart_checked";
export default {
  name: "shoppingCart",
  auth: "guest",
  components: {
    ProductQuickAdd
  },
  data() {
    return {
      cartValid: [],
      cartInvalid: [],
      isAllSelect: false,
      countmoney: 0,//购物车产品总价；
      cartNum: 0,
      cartCount: '',
      recommendList: []
      ,skuEditorVisible: false
      ,skuEditorLoading: false
      ,skuEditorSaving: false
      ,skuEditItem: null
      ,skuEditProductName: ''
      ,skuEditAttributes: []
      ,skuEditSkuMap: {}
      ,skuEditSelection: []
      ,skuEditSelectedSku: null
    }
  },
  fetch({store}) {
    store.commit('isHeader', true);
    store.commit('isFooter', true);
  },
  head() {
    return {
      title: this.$t('home.cart')+"-" + this.$store.state.titleCon
    }
  },
  computed: {
    hasCartItems() {
      return Boolean(this.cartValid.length || this.cartInvalid.length)
    },
    cartMerchandiseTotal() {
      return this.cartValid.reduce((total, merchant) => {
        const rows = Array.isArray(merchant && merchant.list) ? merchant.list : []
        return total + rows.reduce((subtotal, item) => {
          const price = Number(item && item.productAttr && item.productAttr.price)
          const quantity = Number(item && item.cart_num)
          return subtotal + (Number.isFinite(price) && Number.isFinite(quantity) && quantity > 0 ? price * quantity : 0)
        }, 0)
      }, 0)
    },
    cartShippingProgress() {
      return cartShippingProgress(this.cartMerchandiseTotal)
    }
  },
  mounted() {
    document.body.setAttribute("style", "background:#ffffff");
    this.getCartList();
  },
  beforeDestroy() {
    document.body.removeAttribute("style");
  },
  methods: {
    formatFreeShippingAmount(cents) {
      return formatFreeShippingAmountValue(cents)
    },
    formatCartPrice(value) {
      if (value === null || value === undefined || value === '') return ''
      const amount = Number(value)
      if (!Number.isFinite(amount)) return ''

      const formattedAmount = amount.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })
      if (this.$i18n.locale === 'zh-CN') return `￥${formattedAmount}`
      if (this.$i18n.locale === 'es-ES') return `$${formattedAmount} MXN`
      return `$${formattedAmount}`
    },
    getOriginalCartPrice(item) {
      const presentation = productPricePresentation({
        productAttr: item && item.productAttr
      }, this.$i18n.locale)
      return presentation.original
    },
    normalizeCartSkuAttributes(attributes) {
      if (!Array.isArray(attributes)) return []

      return attributes.map(attribute => {
        const values = Array.isArray(attribute && attribute.attr_values)
          ? attribute.attr_values
          : Array.isArray(attribute && attribute.attr_value)
            ? attribute.attr_value
            : []
        return {
          ...attribute,
          attr_values: [...new Set(values.map(value => {
            if (value && typeof value === 'object') return value.attr || value.value || value.name || ''
            return value
          }).filter(value => value != null && String(value).trim() !== '').map(String))]
        }
      }).filter(attribute => attribute.attr_values.length)
    },
    parseCartSkuKey(key) {
      const options = this.skuEditAttributes.map(attribute => attribute.attr_values)
      if (!options.length) return key === '' ? [] : null

      const parseAt = (index, offset, selected) => {
        if (index >= options.length) return offset === key.length ? selected : null

        for (const option of options[index]) {
          if (index === options.length - 1) {
            if (key.slice(offset) === option) return selected.concat(option)
          } else if (key.startsWith(option, offset) && key[offset + option.length] === ',') {
            const parsed = parseAt(index + 1, offset + option.length + 1, selected.concat(option))
            if (parsed) return parsed
          }
        }

        return null
      }

      return parseAt(0, 0, [])
    },
    cartSkuForSelection(selection) {
      const key = Object.keys(this.skuEditSkuMap).find(candidate => {
        const values = this.parseCartSkuKey(candidate)
        return values && values.every((value, index) => String(value) === String(selection[index]))
      })
      return key ? this.skuEditSkuMap[key] : null
    },
    isCartSkuOptionAvailable(index, value) {
      const keys = Object.keys(this.skuEditSkuMap || {})
      if (!keys.length) return true

      const prefix = this.skuEditSelection.slice(0, index)
      return keys.some(key => {
        const values = this.parseCartSkuKey(key)
        return values && String(values[index]) === String(value) && prefix.every((selected, prefixIndex) => {
          return !selected || String(values[prefixIndex]) === String(selected)
        })
      })
    },
    syncCartSkuSelection() {
      this.skuEditSelectedSku = this.cartSkuForSelection(this.skuEditSelection)
    },
    selectCartSkuOption(index, value) {
      if (!this.isCartSkuOptionAvailable(index, value)) return

      this.$set(this.skuEditSelection, index, value)
      for (let nextIndex = index + 1; nextIndex < this.skuEditAttributes.length; nextIndex += 1) {
        const available = this.skuEditAttributes[nextIndex].attr_values.filter(option => {
          return this.isCartSkuOptionAvailable(nextIndex, option)
        })
        if (!available.includes(this.skuEditSelection[nextIndex])) {
          this.$set(this.skuEditSelection, nextIndex, available[0] || '')
        }
      }
      this.syncCartSkuSelection()
    },
    async openSkuEditor(item) {
      this.skuEditItem = item
      this.skuEditProductName = item && item.product ? item.product.store_name : ''
      this.skuEditAttributes = []
      this.skuEditSkuMap = {}
      this.skuEditSelection = []
      this.skuEditSelectedSku = null
      this.skuEditorVisible = true
      this.skuEditorLoading = true

      try {
        const productId = item.product_id || (item.product && item.product.product_id)
        const response = await this.$axios.get(`/api/store/product/detail/${productId}`)
        const detail = response && response.data ? response.data : {}
        this.skuEditAttributes = this.normalizeCartSkuAttributes(detail.attr)
        this.skuEditSkuMap = detail.sku && typeof detail.sku === 'object' ? detail.sku : {}

        const skuKeys = Object.keys(this.skuEditSkuMap || {})
        const hasMultipleSpecs = this.skuEditAttributes.length > 1 ||
          skuKeys.length > 1 ||
          this.skuEditAttributes.some(attribute => attribute.attr_values.length > 1)

        if (!hasMultipleSpecs) {
          this.$message.info(this.$t('goods.no_more_specs'))
          this.skuEditorVisible = false
          return
        }

        if (!this.skuEditAttributes.length) {
          this.$message.error(this.$t('goods.no_more_specs'))
          this.skuEditorVisible = false
          return
        }

        const currentUnique = item.product_attr_unique || item.product_sku || (item.productAttr && item.productAttr.unique)
        const matchingKey = Object.keys(this.skuEditSkuMap).find(key => {
          const sku = this.skuEditSkuMap[key]
          return sku && String(sku.unique) === String(currentUnique)
        })
        const initialSelection = matchingKey
          ? this.parseCartSkuKey(matchingKey)
          : null
        this.skuEditSelection = initialSelection || this.skuEditAttributes.map(attribute => attribute.attr_values[0] || '')

        for (let index = 0; index < this.skuEditAttributes.length; index += 1) {
          const available = this.skuEditAttributes[index].attr_values.filter(value => this.isCartSkuOptionAvailable(index, value))
          if (available.length && !available.includes(this.skuEditSelection[index])) {
            this.$set(this.skuEditSelection, index, available[0])
          }
        }
        this.syncCartSkuSelection()
      } catch (error) {
        const message = error && error.response && error.response.data && (error.response.data.message || error.response.data.msg)
          ? (error.response.data.message || error.response.data.msg)
          : (error && error.message ? error.message : this.$t('goods.no_details'))
        this.$message.error(message)
        this.skuEditorVisible = false
      } finally {
        this.skuEditorLoading = false
      }
    },
    async saveCartSku() {
      const item = this.skuEditItem
      const sku = this.skuEditSelectedSku
      if (!item || !sku || !sku.unique || this.skuEditorSaving) return

      this.skuEditorSaving = true
      try {
        await this.$axios.post('/api/user/cart/StoreCart/changeSku', {
          cart_id: item.cart_id,
          product_attr_unique: sku.unique
        })
        this.skuEditorVisible = false
        await this.getCartList()
        this.$message.success(this.$t('goods.spec_updated'))
      } catch (error) {
        const message = error && error.response && error.response.data && (error.response.data.message || error.response.data.msg)
          ? (error.response.data.message || error.response.data.msg)
          : (error && error.message ? error.message : '')
        this.$message.error(message || this.$t('goods.no_details'))
      } finally {
        this.skuEditorSaving = false
      }
    },
    // 购物车本地采购限制购买数不能超过库存数
    changeNum(goods){
      if(goods.order_class == 1 && goods.cart_num > goods.ActiveSku.stock){
        setTimeout(() => {
          goods.cart_num = goods.ActiveSku.stock
        }, 10);
      }
      console.log(goods);
    },
    inputNum(item) {
      let that = this;
      item.cart_num = parseInt(item.cart_num) >= item.trueStock ? item.trueStock : item.cart_num;
      item.cart_num = parseInt(item.cart_num) <= 1 || isNaN(parseInt(item.cart_num)) ? 1 : item.cart_num;
      that.countMoney();
      let conNum = 0;
      that.cartValid.forEach(item => {
        item.list.forEach(i => {
            conNum += parseInt(i.cart_num)
        });
      });
      that.cartInvalid.forEach(item => {
        item.list.forEach(i => {
          conNum += parseInt(i.cart_num)
        });
      });
      if(item.order_class == 1 && item.cart_num > item.ActiveSku.stock){ return }
      that.$store.commit('cartNum', conNum);
      that.syncCartNum(item);
    },
    //立即下单；
    subOrder: function (event) {
      let that = this,
        list = that.cartValid,
        id = [];
      list.forEach(function (val) {
        val.list.forEach(function (val) {
          if (val.checked === true) {
            id.push(val.cart_id);
          }
        })
      });
      if (id.length === 0) {
        that.$message.error(that.$t('order.chose_product'));
        return;
      }
      if (this.$recordVisit) {
        this.$recordVisit.trackAction({
          type: 'click',
          event_name: '去支付',
          target_name: this.$t('order.go_pay'),
          request_method: 'GET',
          request_params: {
            cartId: id.join(',')
          }
        }, event);
      }
      this.$router.push({path: '/order_confirm?cartId=' + id.join(',')});
    },
    //删除商品；
    delgoods: function (item) {
      let that = this;
      let checkedIds = that.$cookies.get(CHECKED_IDS) || [];
      let index = checkedIds.indexOf(item.id);
      if(index>-1){
        checkedIds.splice(index, 1);
      }
      that.$axios.post('/api/user/cart/delete', {cart_id: [item.cart_id.toString()]}).then(res => {
        that.$message.success("Success");
        that.gainCount();
        that.getCartList();
        that.countMoney();
      })
    },
    gainCount: function() {
      let that = this;
      that.$axios.get('/api/user/cart/count').then(res=>{
        that.$store.commit('cartNum', res.data[0].count || 0);
      });
    },
    // 国际采购数量下限限制moq
    getCartList() {
      let that = this;
      that.$axios.get('/api/user/cart/lst').then(res => {
        that.cartValid = res.data.list;
        that.cartInvalid = res.data.fail;
        let checked = this.$cookies.get(CHECKED_IDS) || [];
        that.cartValid.forEach(cart => {
          cart.list.forEach(cartItem => {
            if (checked.length) {
              cartItem.checked = checked.indexOf(cartItem.cart_id) > -1;
            } else {
              cartItem.checked = true;
            }
            if (cartItem.cart_num == 1) {
              cartItem.numSub = true;
            } else {
              cartItem.numSub = false;
            }
            if(cartItem.order_class == 2 && parseInt(cartItem.cart_num) <= parseInt(cartItem.attrValue[0].moq)){
              cartItem.numSub = true;
            }
            if (cartItem.cart_num == cartItem.productAttr.stock) {
              cartItem.numAdd = true;
            } else {
              cartItem.numAdd = false;
            }
          })
        });
        that.storeAllChceked();
        that.countMoney();
        that.getRecommend();
      }).catch(() => {
        that.getRecommend();
      })
    },
    //加 国际采购不设上限
    plus: function (goods, index) {
      let that = this;
      goods.cart_num++;
      // console.log(goods);
      if (goods.hasOwnProperty('productAttr') && goods.cart_num > goods.productAttr.stock && goods.order_class == 1) {
        goods.cart_num = goods.productAttr.stock;
        goods.numAdd = true;
        goods.numSub = false;
        return
      } else {
        goods.numAdd = false;
        goods.numSub = false;
      }
      if(goods.hasOwnProperty('productAttr') && goods.cart_num == goods.productAttr.stock && goods.order_class == 1){
        goods.numAdd = true;
      }
      that.$store.commit('cartNum', that.$store.state.cartnumber + 1);
      that.countMoney();
      that.syncCartNum(goods);
    },
    //减 国际采购限制moq
    reduce: function (goods) {
      let that = this;
      let status = false;
      if (goods.cart_num <= 1) {
        goods.cart_num = 1;
        goods.numSub = true;
        status = true;
      } else if( goods.order_class == 2 && parseInt(goods.cart_num) <= parseInt(goods.attrValue[0].moq)){
        goods.cart_num = goods.attrValue[0].moq;
				goods.numSub = true;
				status = true;
      } else {
        goods.cart_num = Number(goods.cart_num) - 1
        this.cartTotalCount = Number(that.cartTotalCount) - 1;
        goods.numSub = false;
        goods.numAdd = false;
        that.$store.commit('cartNum', that.$store.state.cartnumber - 1);
        if (goods.cart_num <= 1) {
          goods.numSub = true;
        }
        if (goods.cart_num - 1 <= goods.attrValue[0].moq) {
          goods.numSub = true;
          status = true;
        }
      }
      that.countMoney();
      that.syncCartNum(goods);
    },
    syncCartNum(cart) {
      if (!cart.sync)
        cart.sync = window.debounce(() => {
          this.$axios.post('/api/user/cart/change/' + cart.cart_id, {
            order_class: cart.order_class,
            cart_num: Math.max(cart.cart_num, 1) || 1
          }).then(res => {
          }).catch(err =>{
            cart.cart_num--;
            if (cart.cart_num <= cart.attrValue[0].moq) {
              goods.numSub = true;
            }
            this.$store.commit('cartNum', this.$store.state.cartnumber - 1);
            this.$message.error(err);
          })
        }, 500);
      cart.sync();
    },
    //单选
    switchSelect: function (index, indexn) {
      let that = this,
        cart = that.cartValid[index]['list'][indexn];
      cart.checked = !cart.checked;

      let len = 0;
      let selectnum = [];
      for (let j = 0; j < that.cartValid.length; j++) {
        for (let k = 0; k < that.cartValid[j]['list'].length; k++) {
          len++;
          if (that.cartValid[j]['list'][k].checked === true) {
            selectnum.push(true);
          }
        }
      }
      that.isAllSelect = selectnum.length === len;
      that.$set(that, "cartValid", that.cartValid);
      that.storeAllChceked();
      that.$set(that, "isAllSelect", that.isAllSelect);
      that.countMoney();
    },
    /**判断单个店铺是不是全选 */
    storeAllChceked: function () {
      let selectnum, selectAllnum = [], checknum = 0;
      let that = this;
      for (let j = 0; j < that.cartValid.length; j++) {
        selectnum = [];
        for (let k = 0; k < that.cartValid[j]['list'].length; k++) {
          checknum++;
          if (that.cartValid[j]['list'][k].checked) {
            selectnum.push(true);
            selectAllnum.push(true);
          } else {
            selectnum.length - 1;
            selectAllnum.length - 1;
          }
          that.cartValid[j]['checked'] = selectnum.length === that.cartValid[j]['list'].length;
          that.isAllSelect = selectAllnum.length === checknum;
          that.$set(that, "cartValid", that.cartValid);
        }
      }
    },
    //单个店铺商品全选
    storeChecked: function (item, index) {
      let that = this;
      item.checked = !item.checked;
      that.cartValid[index]['list'].forEach(cart => {
        cart.checked = item.checked;
      });
      that.$set(that, "cartValid", that.cartValid);
      that.storeAllChceked();
      that.countMoney();
    },
    //全选
    allChecked: function () {
      let that = this;
      let selectAllStatus = that.isAllSelect;
      selectAllStatus = !selectAllStatus;
      that.cartValid.forEach(cart => {
        cart.checked = selectAllStatus;
        cart.list.forEach(cartItem => {
          cartItem.checked = selectAllStatus;
        });
      });
      that.$set(that, "cartValid", that.cartValid);
      that.$set(that, "isAllSelect", selectAllStatus);
      that.countMoney();
    },
    //总共价钱；
    countMoney: function () {
      let that = this;
      let carmoney = 0, totalNum = 0;
      let array = that.cartValid;
      for (let i = 0; i < array.length; i++) {
        for (let j = 0; j < array[i]['list'].length; j++) {
          if (array[i]['list'][j].checked === true) {
            carmoney = this.comsys.Add(carmoney, this.comsys.Mul(array[i]['list'][j].cart_num, array[i]['list'][j]['productAttr']['price']));
            totalNum += array[i]['list'][j].cart_num
          }
        }
      }
      this.cartCount = totalNum
      that.countmoney = carmoney;
      this.countNum();
    },
    countNum() {
      let num = 0;
      let checkedList = []
      this.cartValid.forEach(item => {
        item.list.forEach(cart => {
          if (cart.checked) {
            checkedList.push(cart.cart_id);
            num++;
          }
        })
      })
      setTimeout(() => {
        this.$cookies.set(CHECKED_IDS, checkedList);
      }, 300);
      this.cartNum = num;
    },
    getRecommend() {
      this.$axios.get('/api/product/spu/recommend', {
        params: { page: 1, limit: 20 }
      }).then(res => {
        let list = res.data.list || [];
        // Exclude products already in cart
        const cartIds = [];
        this.cartValid.forEach(store => {
          store.list.forEach(item => { cartIds.push(item.product_id); });
        });
        if (cartIds.length) {
          list = list.filter(item => !cartIds.includes(item.product_id));
        }
        // Shuffle
        this.recommendList = list.sort(() => Math.random() - 0.5).slice(0, 10);
      });
    },
    getProductLink(item) {
      const product = item && item.product ? item.product : item || {};
      const productId = item.product_id || product.product_id || item.id;
      const productType = Number(item.product_type || product.product_type);
      if (productType === 1) {
        return {
          path: '/goods_seckill_detail/' + productId,
          query: {
            time: item.stop_time || product.stop_time,
            status: item.seckill_status || product.seckill_status
          }
        };
      }
      const productName = product.store_name || item.store_name || '';
      return '/goods_detail/' + productId + '/' + productName.replace(/\s+/g, '-');
    },
    goDetail(item) {
      this.$router.push(this.getProductLink(item));
    }
  }
}
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.cart-shipping {
  padding: 14px 18px;
  border: 1px solid #fed7aa;
  border-radius: 10px;
  background: #fff7ed;
  color: #7c2d12;
}

.cart-shipping__title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
}

.cart-shipping__track {
  height: 6px;
  margin: 10px 0 7px;
  overflow: hidden;
  border-radius: 999px;
  background: #fed7aa;
}

.cart-shipping__track span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: #f97316;
  transition: width 0.25s ease;
}

.cart-shipping p {
  margin: 0;
  color: #9a3412;
  font-size: 12px;
}

.cart-page--with-settlement {
  padding-bottom: 116px;
}

.cart-settlement-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
  background: rgba(249, 249, 249, 0.88);
  border-top: 1px solid rgba(229, 231, 235, 0.9);
  box-shadow: 0 -12px 34px rgba(17, 24, 39, 0.12);
  backdrop-filter: blur(12px);
}

.cart-settlement-bar__inner {
  width: 100%;
  max-width: 80rem;
  min-height: 68px;
  margin: 0 auto;
  padding: 12px 16px;
  border: 1px solid #f1d8ca;
  border-radius: 8px;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
}

.cart-settlement-bar__select,
.cart-settlement-bar__action {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
}

.cart-settlement-bar__count,
.cart-settlement-bar__label {
  color: #6b7280;
  font-size: 13px;
  line-height: 1.35;
  white-space: nowrap;
}

.cart-settlement-bar__total {
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
}

.cart-settlement-bar__price {
  color: #ff6b35;
  font-size: 26px;
  font-weight: 800;
  line-height: 1;
  white-space: nowrap;
}

.cart-settlement-bar__pay {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 168px;
  min-height: 46px;
  padding: 0 24px;
  border: none;
  border-radius: 8px;
  background: #ff6b35;
  color: #ffffff;
  font-size: 15px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  box-shadow: 0 12px 24px rgba(255, 107, 53, 0.28);
  transition: background-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}

.cart-settlement-bar__pay:hover {
  background: #e85a2b;
  box-shadow: 0 14px 28px rgba(255, 107, 53, 0.34);
  transform: translateY(-1px);
}

@media (max-width: 767px) {
  .cart-page--with-settlement {
    padding-bottom: calc(188px + env(safe-area-inset-bottom));
  }

  .cart-settlement-bar {
    bottom: calc(72px + env(safe-area-inset-bottom));
    padding: 6px 12px;
    background: transparent;
    border-top: 0;
    box-shadow: none;
    backdrop-filter: none;
  }

  .cart-settlement-bar__inner {
    min-height: 96px;
    padding: 10px 10px 11px;
    flex-direction: column;
    align-items: stretch;
    gap: 9px;
    box-shadow: 0 10px 28px rgba(17, 24, 39, 0.16);
  }

  .cart-settlement-bar__select {
    width: 100%;
    justify-content: space-between;
    gap: 8px;
  }

  .cart-settlement-bar__select label {
    flex: 0 0 auto;
  }

  .cart-settlement-bar__count {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    font-size: 12px;
    text-align: right;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .cart-settlement-bar__action {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    width: 100%;
    align-items: center;
    gap: 10px;
  }

  .cart-settlement-bar__total {
    display: grid;
    flex: 1 1 auto;
    align-items: center;
    justify-content: flex-start;
    gap: 2px;
    min-width: 0;
    overflow: hidden;
    text-align: left;
  }

  .cart-settlement-bar__label {
    display: block;
    margin-bottom: 0;
    font-size: 12px;
    line-height: 1.1;
  }

  .cart-settlement-bar__price {
    display: block;
    max-width: 100%;
    min-width: 0;
    overflow: hidden;
    font-size: 22px;
    line-height: 1.05;
    text-overflow: ellipsis;
  }

  .cart-settlement-bar__pay {
    flex: 0 0 auto;
    min-width: 128px;
    min-height: 44px;
    padding: 0 16px;
    font-size: 14px;
  }
}

@media (max-width: 360px) {
  .cart-settlement-bar {
    padding-inline: 10px;
  }

  .cart-settlement-bar__inner {
    padding-inline: 9px;
  }

  .cart-settlement-bar__price {
    font-size: 20px;
  }

  .cart-settlement-bar__pay {
    min-width: 116px;
    padding: 0 12px;
  }
}
</style>
