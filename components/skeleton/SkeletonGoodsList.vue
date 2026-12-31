<template>
  <div class="skeleton-goods-list">
    <!-- 顶部过滤器骨架 -->
    <div class="skeleton-filters">
      <div class="skeleton-filter-item" v-for="i in 5" :key="'filter-' + i"></div>
    </div>

    <!-- 排序选项骨架 -->
    <div class="skeleton-sort">
      <div class="skeleton-sort-item" v-for="i in 4" :key="'sort-' + i"></div>
    </div>

    <!-- 商品网格骨架 -->
    <div class="skeleton-goods-grid">
      <SkeletonCard v-for="i in count" :key="'product-' + i" />
    </div>

    <!-- 分页骨架 -->
    <div class="skeleton-pagination">
      <div class="skeleton-page-item" v-for="i in 5" :key="'page-' + i"></div>
    </div>
  </div>
</template>

<script>
import SkeletonCard from './SkeletonCard.vue'

/**
 * 商品列表骨架屏
 * 包含过滤器、排序、商品网格、分页等
 */
export default {
  name: 'SkeletonGoodsList',
  components: {
    SkeletonCard
  },
  props: {
    // 显示的商品数量
    count: {
      type: Number,
      default: 20
    }
  }
}
</script>

<style scoped>
.skeleton-goods-list {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

/* 过滤器骨架 */
.skeleton-filters {
  display: flex;
  gap: 15px;
  margin-bottom: 25px;
  flex-wrap: wrap;
}

.skeleton-filter-item {
  width: 120px;
  height: 36px;
  background: linear-gradient(
    90deg,
    #f0f0f0 25%,
    #e0e0e0 50%,
    #f0f0f0 75%
  );
  background-size: 400% 100%;
  animation: skeleton-loading 1.8s ease-in-out infinite;
  border-radius: 6px;
}

/* 排序选项骨架 */
.skeleton-sort {
  display: flex;
  gap: 20px;
  margin-bottom: 25px;
  padding: 15px 0;
  border-top: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
}

.skeleton-sort-item {
  width: 80px;
  height: 28px;
  background: linear-gradient(
    90deg,
    #f0f0f0 25%,
    #e0e0e0 50%,
    #f0f0f0 75%
  );
  background-size: 400% 100%;
  animation: skeleton-loading 1.8s ease-in-out infinite;
  border-radius: 4px;
}

/* 商品网格 */
.skeleton-goods-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

/* 分页骨架 */
.skeleton-pagination {
  display: flex;
  justify-content: center;
  gap: 10px;
  padding: 20px 0;
}

.skeleton-page-item {
  width: 40px;
  height: 40px;
  background: linear-gradient(
    90deg,
    #f0f0f0 25%,
    #e0e0e0 50%,
    #f0f0f0 75%
  );
  background-size: 400% 100%;
  animation: skeleton-loading 1.8s ease-in-out infinite;
  border-radius: 6px;
}

/* 动画 */
@keyframes skeleton-loading {
  0% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

/* 响应式 */
@media (max-width: 1200px) {
  .skeleton-goods-grid {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  }
}

@media (max-width: 768px) {
  .skeleton-goods-list {
    padding: 15px;
  }

  .skeleton-filters {
    gap: 10px;
    margin-bottom: 20px;
  }

  .skeleton-filter-item {
    width: 100px;
    height: 32px;
  }

  .skeleton-sort {
    gap: 15px;
    padding: 10px 0;
    overflow-x: auto;
  }

  .skeleton-sort-item {
    flex-shrink: 0;
    width: 70px;
    height: 24px;
  }

  .skeleton-goods-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 15px;
  }

  .skeleton-page-item {
    width: 36px;
    height: 36px;
  }
}

@media (max-width: 480px) {
  .skeleton-goods-list {
    padding: 10px;
  }

  .skeleton-goods-grid {
    gap: 10px;
  }
}
</style>
