<template>
    <div class="collect">
      <!-- Tab导航区 - 极简设计 -->
      <div class="order-tabs mb-8">
        <div class="flex items-center gap-6 md:gap-8 border-b border-gray-200 overflow-x-auto">
          <div
            class="tab-item flex items-center gap-2 pb-4 cursor-pointer transition-all whitespace-nowrap"
            :class="tabCur === 0 ? 'tab-active' : 'tab-inactive'"
            @click="tabCur = 0"
          >
            <span class="tab-text">{{$t('user.collcet_goods')}}</span>
          </div>
          <div
            class="tab-item flex items-center gap-2 pb-4 cursor-pointer transition-all whitespace-nowrap"
            :class="tabCur === 1 ? 'tab-active' : 'tab-inactive'"
            @click="tabCur = 1"
          >
            <span class="tab-text">{{$t('user.collcet_store')}}</span>
          </div>
        </div>
      </div>

      <!-- 店铺收藏列表 -->
      <div v-if="tabCur == 1" class="store-list grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
        <div
          v-for="(item,index) in storeList"
          :key="index"
          class="store-card bg-white rounded-2xl border border-gray-200 overflow-hidden transition-all duration-300"
        >
          <!-- 上部：店铺信息 -->
          <div class="store-content flex items-center gap-3 md:gap-4 p-4">
            <!-- 左侧：店铺Logo -->
            <div class="store-logo flex-shrink-0">
              <img :src="item.merchant.mer_avatar" class="w-14 h-14 md:w-16 md:h-16 rounded-full object-cover border-2 border-gray-100" alt="">
            </div>

            <!-- 右侧：店铺信息 -->
            <div class="store-info flex-1 min-w-0">
              <!-- 店铺名称和标签 -->
              <div class="flex items-center gap-2 mb-1.5">
                <span v-if="item.merchant.is_trader" class="inline-block px-1.5 py-0.5 text-xs text-white bg-red-600 rounded flex-shrink-0">
                  {{$t('index.self_support')}}
                </span>
                <h3 class="text-sm md:text-base font-bold text-gray-900 truncate">
                  {{ item.merchant.mer_name }}
                </h3>
              </div>

              <!-- 店铺统计 -->
              <div class="text-xs md:text-sm text-gray-600">
                <span class="text-gray-500">{{$t('index.follow')}}:</span>
                <span class="font-semibold text-gray-900 ml-1">
                  {{ item.merchant.care_count < 10000 ? item.merchant.care_count : (item.merchant.care_count/10000).toFixed(1)+'w' }}
                </span>
              </div>
            </div>
          </div>

          <!-- 分割线 -->
          <div class="border-t border-gray-200"></div>

          <!-- 下部：操作按钮 -->
          <div class="store-actions flex items-center justify-center gap-2 p-3 bg-gray-50">
            <button
                @click="goStore(item.merchant)"
              class="px-4 py-1.5 text-xs md:text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:border-red-600 hover:text-red-600 transition-colors whitespace-nowrap"
            >
              {{$t('goods.go_shopping')}}
            </button>
            <button
              @click="bindDetele(item,index)"
              class="px-4 py-1.5 text-xs md:text-sm font-medium text-white bg-red-600 border border-red-600 rounded-lg hover:bg-red-700 transition-colors whitespace-nowrap"
            >
              {{$t('user.cancel_follow')}}
            </button>
          </div>
        </div>
      </div>

      <!-- 商品收藏列表 -->
      <div v-else class="collect-list space-y-4 md:space-y-5">
        <div
          v-for="(item,index) in list"
          :key="index"
          class="collect-card bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
        >
          <!-- 商品信息区 -->
          <div class="collect-header p-4 md:p-6 border-b border-dashed border-gray-200">
            <div class="flex gap-3 md:gap-4 cursor-pointer" @click="goPage(item.spu.product_id, item)">
              <!-- 商品图片 -->
              <div class="flex-shrink-0 w-20 h-20 md:w-28 md:h-28 lg:w-32 lg:h-32 rounded overflow-hidden bg-gray-100">
                <img :src="item.spu.image" class="w-full h-full object-cover" alt="">
              </div>

              <!-- 商品名称 -->
              <div class="flex-1 flex items-center min-w-0">
                <div class="text-sm md:text-base font-medium text-gray-800 line-clamp-2">
                  {{$i18n.locale=='en-US'?item.spu.store_name_english:($i18n.locale=='zh-CN'?item.spu.store_name:item.spu.store_name_spanish) }}
                </div>
              </div>
            </div>
          </div>

          <!-- 操作按钮区 -->
          <div class="collect-footer px-4 md:px-6 py-3 md:py-4">
            <div class="flex items-center justify-end gap-2 md:gap-3">
              <button
                @click="offCollect(item.type_id,index)"
                class="btn-secondary"
              >
                {{$t('user.cancel_collcet')}}
              </button>
              <button
                v-if="item.type < 2"
                @click="goPage(item.spu.product_id, item)"
                class="btn-primary"
              >
                {{$t('user.view_goods')}}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 分页区域 -->
      <div class="pages-box mt-6 md:mt-8 flex justify-center md:justify-end" v-if="total > 0">
        <el-pagination
          background
          layout="prev, pager, next"
          @current-change="bindPageCur"
          :pageSize="limit"
          :total="total">
        </el-pagination>
      </div>

      <!-- 空状态 -->
      <div class="empty-box flex flex-col items-center justify-center py-12 md:py-20" v-if="total <= 0">
        <img src="~assets/images/nocollect.png" class="w-32 h-32 md:w-48 md:h-48 mb-4 opacity-50" alt="">
        <p class="text-gray-400 text-sm md:text-base">{{$t('user.no_collect')}}~</p>
      </div>
    </div>
</template>
<script>
import {Message} from 'element-ui';
import { buildStorePath, getStoreNameByLocale } from '~/utils/store-url'
export default {
      name: "collect",
      auth: "guest",
      data(){
        return{
          tabCur: 0,
          list:[],
          storeList: [],
          page:1,
          limit:12,
          total:0
        }
      },
       watch:{
        tabCur(nVal,oVal){
          this.page = 1;
          if(nVal == 1){
            this.getStoreList()
          }else{
            this.getGoodsList()
          }
        }
      },
      fetch({ store }) {
        store.commit("isHeader", true);
        store.commit("isFooter", true);
      },
      head() {
        return {
          title: this.$t('user.mine_collcet')+"-"+this.$store.state.titleCon
        }
      },
      mounted() {
        this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);
        this.getGoodsList();
      },
      beforeDestroy() {
        if (this._imageObserver) {
          this._imageObserver.disconnect();
          this._imageObserver = null;
        }
      },
      methods:{
        //商品收藏
        getGoodsList(){
          return this.$axios.get('/api/user/relation/product/lst',{
            params:{
              page:this.page,
              limit:this.limit
            }
          }).then(res=>{
            this.list = res.data.list
            this.total = res.data.count
            this.$nextTick(() => this.initImageLazyLoad());
          })
        },
        // 店铺收藏
        getStoreList(){
          return this.$axios.get('/api/user/relation/merchant/lst',{
            params:{
              page:this.page,
              limit:this.limit
            }
          }).then(res=>{
            this.storeList = res.data.list
            this.total = res.data.count
            this.$nextTick(() => this.initImageLazyLoad());
          })
        },
        //取消收藏店铺
        bindDetele(item,index){
            this.$axios.post('/api/user/relation/delete',{
                type:10,
				        type_id:item.type_id
            }).then(res=>{
                Message.success(res.message)
                this.storeList.splice(index,1)
                this.getStoreList()
            }).catch(error=>{
                return Message.error(error)
            })
        },
        //取消收藏
        offCollect(id, index){
          this.$axios.post('/api/user/relation/lst/delete',{
            type:1,
            type_id:id
          }).then(res=>{
            Message.success(res.message)
            this.list.splice(index, 1);
            this.getGoodsList()
          }).catch(error=>{
            return Message.error(error)
          })
        },
        //去详情
        goPage(id, item) {
          if (item.spu.product_type) {
            this.$router.push({
              path: `/goods_seckill_detail/${id}?time=${item.spu.stop_time}`
            })
          } else {
            const storeName = this.$i18n.locale == 'en-US'
              ? item.spu.store_name_english
              : (this.$i18n.locale == 'zh-CN' ? item.spu.store_name : item.spu.store_name_spanish);
            this.$router.push({
              path: `/goods_detail/${id}/${storeName.replace(/\s+/g, '-')}`
            })
          }
        },
        //去店铺
        goStore(merchant){
            this.$router.push({
                path: buildStorePath(getStoreNameByLocale(merchant, this.$i18n.locale), merchant.mer_id)
          })
        },
        // 分页点击
        bindPageCur(data){
          this.page = data
          if(this.tabCur == 1){
            this.getStoreList().then(() => {
              this.$nextTick(() => this.initImageLazyLoad());
            });
          }else{
            this.getGoodsList().then(() => {
              this.$nextTick(() => this.initImageLazyLoad());
            });
          }
        },
        initImageLazyLoad() {
          if (process.client && 'IntersectionObserver' in window) {
            if (this._imageObserver) {
              this._imageObserver.disconnect();
            }
            this.$nextTick(() => {
              const lazyImages = document.querySelectorAll('.collect img');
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

/* ========== 店铺收藏横向卡片布局 ========== */
.store-card {
  transition: box-shadow 0.3s ease;

  &:hover {
    box-shadow: 0 0 16px rgba(0, 0, 0, 0.1);
  }
}

/* ========== 商品收藏卡片 ========== */
.collect-card {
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

/* ========== Pagination 样式优化 ========== */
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
</style>
