<template>
  <div class="fixed top-[50px] md:top-[70px] bottom-0 left-0 right-0 bg-gray-50 flex flex-col">
    <!-- 顶部导航栏 -->
    <div class="flex-shrink-0 bg-white border-b border-gray-200">
      <div class="flex items-center justify-between h-12 px-4">
        <div @click="$router.back()" class="flex items-center cursor-pointer">
          <i class="el-icon-arrow-left text-xl text-gray-700"></i>
        </div>
        <h1 class="text-base font-medium text-gray-900">{{$t('home.classify')}}</h1>
        <div class="w-6"></div>
      </div>
    </div>

    <!-- 主体内容：左右分栏 -->
    <div class="flex flex-1 overflow-hidden">
      <!-- 左侧一级分类 -->
      <div class="w-28 bg-white border-r border-gray-200 overflow-y-auto flex-shrink-0 custom-scrollbar">
        <!-- 加载状态 -->
        <div v-if="isLoading && !categoryList.length">
          <div v-for="i in 8" :key="i" class="flex flex-col items-center justify-center py-4">
            <div class="w-16 h-8 bg-gray-200 rounded animate-pulse"></div>
          </div>
        </div>
        <!-- 分类列表 -->
        <div v-else v-for="(cate, index) in categoryList"
             :key="cate.store_category_id"
             @click="currentIndex = index"
             class="flex flex-col items-center justify-center py-4 cursor-pointer transition-all relative"
             :class="currentIndex === index ? 'bg-gray-50' : ''">
          <!-- 选中指示条 -->
          <div v-if="currentIndex === index"
               class="absolute left-0 top-0 bottom-0 w-1 bg-[#FF6B35]"></div>

          <!-- 分类名称 -->
          <span class="text-xs text-center px-2 leading-tight transition-colors break-words"
                style="word-break: break-word; overflow-wrap: break-word;"
                :class="currentIndex === index ? 'text-[#FF6B35] font-medium' : 'text-gray-700'">
            {{ cate.cate_name }}
          </span>
        </div>
      </div>

      <!-- 右侧二级和三级分类 -->
      <div class="flex-1 overflow-y-auto bg-gray-50 custom-scrollbar">
        <!-- 加载状态 -->
        <div v-if="isLoading" class="p-4">
          <div v-for="i in 3" :key="i" class="mb-6">
            <div class="h-4 bg-gray-200 rounded w-24 mb-3 animate-pulse"></div>
            <div class="grid grid-cols-3 gap-3">
              <div v-for="j in 6" :key="j" class="bg-white rounded-lg p-3">
                <div class="flex flex-col items-center">
                  <div class="w-12 h-12 bg-gray-200 rounded-full mb-2 animate-pulse"></div>
                  <div class="h-3 bg-gray-200 rounded w-16 animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="categoryList[currentIndex] && categoryList[currentIndex].children && categoryList[currentIndex].children.length"
             class="p-4">
          <!-- 二级分类循环 -->
          <div v-for="subCate in categoryList[currentIndex].children"
               :key="subCate.store_category_id"
               class="mb-6 last:mb-0">
            <!-- 二级分类标题 -->
            <div @click="goCategory(subCate.store_category_id)"
                 class="flex items-center justify-between mb-3 cursor-pointer">
              <h3 class="text-sm font-medium text-gray-900">{{ subCate.cate_name }}</h3>
              <i class="el-icon-arrow-right text-gray-400 text-xs"></i>
            </div>

            <!-- 三级分类网格 -->
            <div v-if="subCate.children && subCate.children.length"
                 class="grid grid-cols-3 gap-3">
              <div v-for="item in subCate.children"
                   :key="item.store_category_id"
                   @click="goCategory(item.store_category_id)"
                   class="bg-white rounded-lg p-3 cursor-pointer active:bg-gray-100 transition-colors">
                <div class="flex flex-col items-center">
                  <!-- 分类图片/图标 -->
                  <div class="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mb-2 overflow-hidden border border-gray-200">
                    <img v-if="item.show_img || item.pic"
                         :src="item.show_img || item.pic"
                         :alt="item.cate_name"
                         class="w-full h-full object-cover"
                         @error="handleImageError">
                    <i v-else class="el-icon-goods text-2xl text-gray-400"></i>
                  </div>
                  <!-- 分类名称 -->
                  <span class="text-xs text-gray-700 text-center line-clamp-2 leading-tight">
                    {{ item.cate_name }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-else class="flex flex-col items-center justify-center h-full text-gray-400">
          <i class="el-icon-folder-opened text-5xl mb-2"></i>
          <span class="text-sm">{{ $t('chat.no_data') }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CategoryPage',
  data() {
    return {
      categoryList: [],
      currentIndex: 0,
      isLoading: true
    }
  },
  fetch({ store }) {
    store.commit('isHeader', true);
    store.commit('isFooter', false);
  },
  head() {
    return {
      title: this.$t('home.classify') + '-' + this.$store.state.titleCon
    }
  },
  mounted() {
    // 检查缓存
    const cached = this.$store.state.categoryCache;
    if (cached) {
      this.categoryList = cached;
      this.isLoading = false;
    }
    this.getCategoryList();
  },
  methods: {
    getCategoryList() {
      this.$axios.get("/api/store/product/category/lst").then(res => {
        this.categoryList = res.data || [];
        this.isLoading = false;
        // 缓存数据
        this.$store.commit('setCategoryCache', res.data);
      }).catch(err => {
        console.error(err);
        this.isLoading = false;
      });
    },
    goCategory(categoryId) {
      this.$router.push({
        path: '/goods_cate',
        query: { sid: categoryId }
      });
    },
    handleImageError(event) {
      // 图片加载失败时隐藏图片，显示默认图标
      event.target.style.display = 'none';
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

/* 自定义滚动条样式 - 仅在滚动时显示 */
.custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: transparent transparent;
  transition: scrollbar-color 0.3s ease;
}

.custom-scrollbar:hover,
.custom-scrollbar:active {
  scrollbar-color: rgba(0, 0, 0, 0.2) transparent;
}

.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: transparent;
  border-radius: 4px;
  transition: background-color 0.3s ease;
}

.custom-scrollbar:hover::-webkit-scrollbar-thumb,
.custom-scrollbar:active::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.2);
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background-color: rgba(0, 0, 0, 0.3);
}
</style>
