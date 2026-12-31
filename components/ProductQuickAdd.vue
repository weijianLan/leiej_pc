<template>
  <div v-if="canQuickAdd" class="product-quick-add" @click.stop.prevent>
    <button
      type="button"
      class="product-quick-add__trigger"
      :class="{ 'is-loading': loading || adding }"
      :aria-label="$t('goods.add_cart')"
      :title="$t('goods.add_cart')"
      :disabled="loading || adding"
      @click.stop.prevent="handleQuickAdd"
    >
      <span v-if="loading || adding" class="product-quick-add__spinner"></span>
      <svg v-else class="product-quick-add__icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M3 4h2l2.2 10.3a2 2 0 0 0 2 1.7h7.9a2 2 0 0 0 1.9-1.4L21 7H6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M10 20h.01M18 20h.01" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
        <path d="M13 9v4M11 11h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>
    </button>

    <el-dialog
      :visible.sync="dialogVisible"
      :append-to-body="true"
      :lock-scroll="true"
      :show-close="false"
      width="480px"
      custom-class="product-quick-add-dialog"
    >
      <div class="product-quick-add-dialog__header">
        <div class="product-quick-add-dialog__title">{{ $t('goods.add_cart') }}</div>
        <button type="button" class="product-quick-add-dialog__close" aria-label="Close" @click="closeDialog">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>
      </div>

      <div class="product-quick-add-dialog__body">
        <div class="product-quick-add-dialog__summary">
          <img :src="currentImage" :alt="displayName" class="product-quick-add-dialog__image">
          <div class="product-quick-add-dialog__info">
            <div class="product-quick-add-dialog__name">{{ displayName }}</div>
            <div class="product-quick-add-dialog__price">
              {{ $t('other.currency_symbol') }}{{ currentPrice }}
            </div>
            <div class="product-quick-add-dialog__stock">
              {{ $t('goods.stock') }}: {{ stock }}
            </div>
          </div>
        </div>

        <div v-if="productAttr.length" class="product-quick-add-dialog__attrs">
          <div v-for="(attr, attrIndex) in productAttr" :key="attrIndex" class="product-quick-add-dialog__attr">
            <div class="product-quick-add-dialog__attr-name">{{ attr.attr_name }}</div>
            <div class="product-quick-add-dialog__options">
              <button
                v-for="value in attr.attr_values"
                :key="value"
                type="button"
                class="product-quick-add-dialog__option"
                :class="{
                  'is-active': attrSelected[attrIndex] === value,
                  'is-disabled': !isAttrOptionAvailable(attrIndex, value)
                }"
                :disabled="!isAttrOptionAvailable(attrIndex, value)"
                @click="selectAttr(attrIndex, value)"
              >
                {{ value }}
              </button>
            </div>
          </div>
        </div>

        <div class="product-quick-add-dialog__quantity">
          <span>{{ $t('goods.number') }}</span>
          <div class="product-quick-add-dialog__counter">
            <button type="button" :disabled="count <= 1" @click="minus">-</button>
            <input v-model="count" type="text" inputmode="numeric" @input="inputNum" @blur="inputNum">
            <button type="button" :disabled="stock > 0 && count >= stock" @click="plus">+</button>
          </div>
        </div>
      </div>

      <div class="product-quick-add-dialog__footer">
        <button
          type="button"
          class="product-quick-add-dialog__submit"
          :disabled="adding || !stock"
          @click="addToCart"
        >
          <span v-if="adding" class="product-quick-add__spinner product-quick-add__spinner--light"></span>
          <span v-else>{{ stock ? $t('goods.add_cart') : $t('goods.sold_out') }}</span>
        </button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getAffiliatePayload } from '@/utils/influencer';

export default {
  name: 'ProductQuickAdd',
  props: {
    item: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      loading: false,
      adding: false,
      detailLoaded: false,
      dialogVisible: false,
      storeInfo: {},
      productAttr: [],
      productValue: {},
      attrSelected: [],
      attrValueSelected: null,
      count: 1,
      stock: 0,
      unique: '',
      guestSessionPromise: null
    };
  },
  computed: {
    productId() {
      return this.item.product_id || this.item.id || '';
    },
    canQuickAdd() {
      return this.productId && String(this.item.product_type) !== '1';
    },
    displayName() {
      return this.storeInfo.store_name || this.item.store_name || '';
    },
    currentImage() {
      return (this.attrValueSelected && this.attrValueSelected.image) || this.storeInfo.image || this.item.image || '';
    },
    currentPrice() {
      return (this.attrValueSelected && this.attrValueSelected.price) || this.storeInfo.price || this.item.price || '';
    },
    skuKeys() {
      return Object.keys(this.productValue || {});
    },
    hasMultipleSku() {
      if (!this.productAttr.length) return false;
      if (this.skuKeys.length === 1 && this.skuKeys[0] === '') return false;
      if (this.skuKeys.length > 1) return true;
      return this.productAttr.some(attr => Array.isArray(attr.attr_values) && attr.attr_values.length > 1);
    },
    defaultSkuValue() {
      const skuMap = this.productValue && typeof this.productValue === 'object' ? this.productValue : {};
      if (Object.prototype.hasOwnProperty.call(skuMap, '')) return skuMap[''];
      const firstKey = Object.keys(skuMap)[0];
      return firstKey != null ? skuMap[firstKey] : null;
    }
  },
  methods: {
    async handleQuickAdd() {
      if (this.loading || this.adding) return;
      const loaded = await this.loadProductDetail();
      if (!loaded) return;

      if (this.hasMultipleSku) {
        this.dialogVisible = true;
        return;
      }

      await this.addToCart();
    },
    async loadProductDetail() {
      if (this.detailLoaded) return true;
      if (!this.productId) return false;

      this.loading = true;
      try {
        const res = await this.$axios.get(`/api/store/product/detail/${this.productId}`);
        const data = res && res.data ? res.data : {};
        this.storeInfo = data;
        this.productAttr = this.normalizeProductAttr(data.attr);
        this.productValue = data.sku && typeof data.sku === 'object' ? data.sku : {};
        this.attrSelected = this.productAttr.map(attr => attr.attr_values[0] || '');
        this.syncSkuState();
        this.detailLoaded = true;
        return true;
      } catch (err) {
        this.$message.error(this.$t('goods.no_details'));
        return false;
      } finally {
        this.loading = false;
      }
    },
    normalizeProductAttr(attrList) {
      if (!Array.isArray(attrList)) return [];
      return attrList.map(attr => {
        const sourceValues = Array.isArray(attr.attr_values)
          ? attr.attr_values
          : (Array.isArray(attr.attr_value) ? attr.attr_value : []);
        const attrValues = sourceValues
          .map(value => {
            if (value && typeof value === 'object') return value.attr || value.value || value.name || '';
            return value;
          })
          .filter(value => value !== undefined && value !== null && String(value).trim() !== '')
          .map(value => String(value));

        return {
          ...attr,
          attr_values: Array.from(new Set(attrValues))
        };
      }).filter(attr => attr.attr_values.length);
    },
    selectAttr(index, value) {
      if (!this.isAttrOptionAvailable(index, value)) return;
      this.$set(this.attrSelected, index, value);
      this.syncSkuState();
    },
    getSkuByKey(key) {
      const skuMap = this.productValue && typeof this.productValue === 'object' ? this.productValue : {};
      return Object.prototype.hasOwnProperty.call(skuMap, key) ? skuMap[key] : null;
    },
    buildSelectedKey(selection = this.attrSelected) {
      return this.productAttr.length ? selection.join() : '';
    },
    syncSkuState() {
      let sku = this.getSkuByKey(this.buildSelectedKey());
      if (!sku && this.skuKeys.length) {
        const candidateKey = this.skuKeys.find(key => {
          const parts = key.split(',');
          return this.attrSelected.every((value, index) => !value || parts[index] === value);
        }) || this.skuKeys[0];
        if (candidateKey) {
          this.attrSelected = candidateKey.split(',');
          sku = this.getSkuByKey(candidateKey);
        }
      }
      if (!sku) sku = this.defaultSkuValue;
      this.applySkuState(sku);
    },
    applySkuState(sku) {
      this.attrValueSelected = sku || null;
      this.unique = sku && sku.unique ? sku.unique : '';
      const stock = sku && sku.stock != null ? sku.stock : this.storeInfo.stock;
      this.stock = Number(stock) || 0;
      this.inputNum();
    },
    isAttrOptionAvailable(index, value) {
      if (!this.skuKeys.length) return true;
      if (this.skuKeys.length === 1 && this.skuKeys[0] === '') return true;
      return this.skuKeys.some(key => {
        const parts = key.split(',');
        if (parts[index] !== value) return false;
        return this.attrSelected.every((selected, selectedIndex) => {
          return selectedIndex === index || !selected || parts[selectedIndex] === selected;
        });
      });
    },
    inputNum() {
      let nextCount = parseInt(this.count, 10);
      if (Number.isNaN(nextCount) || nextCount < 1) nextCount = 1;
      if (this.stock > 0 && nextCount > this.stock) nextCount = this.stock;
      this.count = nextCount;
    },
    minus() {
      if (this.count <= 1) return;
      this.count -= 1;
    },
    plus() {
      if (this.stock > 0 && this.count >= this.stock) return;
      this.count += 1;
    },
    async addToCart() {
      this.inputNum();
      if (!this.stock) {
        this.$message.error(this.$t('goods.sold_out'));
        return false;
      }
      if (!this.unique) {
        this.syncSkuState();
      }
      if (!this.unique) {
        this.$message.error(this.$t('goods.input_num'));
        return false;
      }

      const sessionReady = await this.ensureGuestSession();
      if (!sessionReady) {
        this.$store.commit('isLogin', true);
        return false;
      }

      this.adding = true;
      const payload = {
        product_id: this.productId,
        cart_num: this.count,
        order_class: 1,
        is_new: 0,
        product_attr_unique: this.unique,
        product_type: 0,
        ...getAffiliatePayload(this.$cookies)
      };

      try {
        await this.$axios.post('/api/user/cart/create', payload);
        if (typeof this.$ttEvent === 'function') {
          this.$ttEvent('AddToCart', {
            content_id: this.productId,
            content_type: 'product',
            content_name: this.displayName,
            value: Number(this.currentPrice || 0),
            currency: 'MXN'
          });
        }
        if (typeof this.$fbEvent === 'function') {
          this.$fbEvent('AddToCart', {
            content_type: 'product',
            content_ids: [this.productId].filter(Boolean),
            content_name: this.displayName,
            currency: 'MXN',
            value: Number(this.currentPrice || 0)
          });
        }
        this.$cookies.remove('cart_checked');
        await this.refreshCartCount();
        this.$message.success('Success');
        this.dialogVisible = false;
        this.$emit('added', { productId: this.productId, count: this.count });
        return true;
      } catch (err) {
        const message = err && err.response && err.response.data && err.response.data.message
          ? err.response.data.message
          : (err && err.message ? err.message : err);
        this.$message.error(message);
        if (err && err.response && err.response.status === 401) {
          this.$store.commit('isLogin', true);
        }
        return false;
      } finally {
        this.adding = false;
      }
    },
    refreshCartCount() {
      return this.$axios.get('/api/user/cart/count')
        .then(res => {
          const count = res && res.data && res.data[0] ? res.data[0].count : 0;
          this.$store.commit('cartNum', count || 0);
        })
        .catch(() => {
          this.$store.commit('cartNum', Number(this.$store.state.cartnumber || 0) + Number(this.count || 0));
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
          return true;
        }
        return false;
      }).catch(() => false)
        .finally(() => {
          this.guestSessionPromise = null;
        });

      return this.guestSessionPromise;
    },
    closeDialog() {
      this.dialogVisible = false;
    }
  }
};
</script>

<style lang="scss">
.product-quick-add {
  position: absolute;
  right: 8px;
  bottom: 8px;
  z-index: 5;
}

.product-quick-add__trigger {
  width: 38px;
  height: 38px;
  border: 0;
  border-radius: 999px;
  background: #ff6b35;
  color: #fff;
  box-shadow: 0 8px 20px rgba(255, 107, 53, 0.32);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.18s ease, background 0.18s ease, box-shadow 0.18s ease;
}

.product-quick-add__trigger:hover {
  background: #e85a2b;
  transform: translateY(-1px) scale(1.04);
  box-shadow: 0 10px 24px rgba(255, 107, 53, 0.4);
}

.product-quick-add__trigger:disabled {
  cursor: not-allowed;
  opacity: 0.78;
}

.product-quick-add__icon {
  width: 21px;
  height: 21px;
}

.product-quick-add__spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.48);
  border-top-color: #fff;
  border-radius: 999px;
  animation: productQuickAddSpin 0.72s linear infinite;
}

.product-quick-add__spinner--light {
  margin-right: 0;
}

@keyframes productQuickAddSpin {
  to {
    transform: rotate(360deg);
  }
}

.product-quick-add-dialog {
  border-radius: 12px;
  overflow: hidden;
}

.product-quick-add-dialog .el-dialog__header {
  display: none;
}

.product-quick-add-dialog .el-dialog__body {
  padding: 0;
}

.product-quick-add-dialog__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 20px 14px;
  border-bottom: 1px solid #f0f0f0;
}

.product-quick-add-dialog__title {
  font-size: 18px;
  font-weight: 600;
  color: #222;
}

.product-quick-add-dialog__close {
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 999px;
  background: #f5f5f5;
  color: #666;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.product-quick-add-dialog__close svg {
  width: 18px;
  height: 18px;
}

.product-quick-add-dialog__body {
  padding: 20px;
}

.product-quick-add-dialog__summary {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}

.product-quick-add-dialog__image {
  width: 88px;
  height: 88px;
  border-radius: 8px;
  object-fit: cover;
  border: 1px solid #eee;
  flex-shrink: 0;
}

.product-quick-add-dialog__info {
  min-width: 0;
  flex: 1;
}

.product-quick-add-dialog__name {
  color: #333;
  font-size: 14px;
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-quick-add-dialog__price {
  margin-top: 8px;
  color: #ff6b35;
  font-size: 22px;
  font-weight: 700;
}

.product-quick-add-dialog__stock {
  margin-top: 4px;
  color: #777;
  font-size: 13px;
}

.product-quick-add-dialog__attrs {
  margin-top: 18px;
  display: grid;
  gap: 16px;
}

.product-quick-add-dialog__attr-name {
  color: #555;
  font-size: 14px;
  margin-bottom: 8px;
}

.product-quick-add-dialog__options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.product-quick-add-dialog__option {
  min-height: 34px;
  padding: 7px 12px;
  border-radius: 6px;
  border: 1px solid #ddd;
  background: #fff;
  color: #444;
  font-size: 13px;
  cursor: pointer;
  transition: border 0.18s ease, color 0.18s ease, background 0.18s ease;
}

.product-quick-add-dialog__option.is-active {
  border-color: #ff6b35;
  color: #ff6b35;
  background: #fff4ef;
}

.product-quick-add-dialog__option.is-disabled {
  color: #bbb;
  border-color: #eee;
  background: #fafafa;
  cursor: not-allowed;
}

.product-quick-add-dialog__quantity {
  margin-top: 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  color: #555;
  font-size: 14px;
}

.product-quick-add-dialog__counter {
  display: inline-flex;
  border: 1px solid #ddd;
  border-radius: 6px;
  overflow: hidden;
}

.product-quick-add-dialog__counter button,
.product-quick-add-dialog__counter input {
  width: 38px;
  height: 34px;
  border: 0;
  background: #fff;
  text-align: center;
  color: #333;
  font-size: 15px;
}

.product-quick-add-dialog__counter button {
  cursor: pointer;
}

.product-quick-add-dialog__counter button:disabled {
  color: #ccc;
  cursor: not-allowed;
}

.product-quick-add-dialog__counter input {
  border-left: 1px solid #ddd;
  border-right: 1px solid #ddd;
  outline: none;
}

.product-quick-add-dialog__footer {
  padding: 0 20px 20px;
}

.product-quick-add-dialog__submit {
  width: 100%;
  height: 44px;
  border: 0;
  border-radius: 8px;
  background: #ff6b35;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.product-quick-add-dialog__submit:disabled {
  background: #d1d5db;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .product-quick-add {
    right: 6px;
    bottom: 6px;
  }

  .product-quick-add__trigger {
    width: 34px;
    height: 34px;
  }

  .product-quick-add__icon {
    width: 19px;
    height: 19px;
  }

  .product-quick-add-dialog {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100% !important;
    margin: 0 !important;
    border-radius: 16px 16px 0 0;
  }

  .product-quick-add-dialog__body {
    max-height: min(68vh, 520px);
    overflow-y: auto;
    padding: 16px;
  }

  .product-quick-add-dialog__footer {
    padding: 0 16px calc(16px + env(safe-area-inset-bottom));
  }
}
</style>
