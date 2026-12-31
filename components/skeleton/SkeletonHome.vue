<template>
  <div class="skeleton-home">
    <!-- Banner 骨架 -->
    <div class="skeleton-banner"></div>

    <!-- 分类导航骨架 -->
    <div class="skeleton-categories">
      <div
        v-for="i in 8"
        :key="'cat-' + i"
        class="skeleton-category-item"
      ></div>
    </div>

    <!-- 商品列表骨架 -->
    <div class="skeleton-goods-section">
      <div class="skeleton-section-title"></div>

      <!-- 商品网格 -->
      <div class="skeleton-goods-grid">
        <SkeletonCard v-for="i in count" :key="'good-' + i" />
      </div>
    </div>
  </div>
</template>

<script>
import SkeletonCard from './SkeletonCard.vue'

/**
 * 首页骨架屏
 * 包含 Banner、分类、商品列表等
 */
export default {
  name: 'SkeletonHome',
  components: {
    SkeletonCard
  },
  props: {
    // 显示的商品卡片数量
    count: {
      type: Number,
      default: 12
    }
  }
}
</script>

<style scoped>
.skeleton-home {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

/* Banner 骨架 */
.skeleton-banner {
  width: 100%;
  height: 400px;
  background: linear-gradient(
    90deg,
    #f0f0f0 25%,
    #e0e0e0 50%,
    #f0f0f0 75%
  );
  background-size: 400% 100%;
  animation: skeleton-loading 1.8s ease-in-out infinite;
  border-radius: 12px;
  margin-bottom: 30px;
}

/* 分类导航骨架 */
.skeleton-categories {
  display: flex;
  gap: 15px;
  margin-bottom: 40px;
  overflow-x: auto;
  padding: 10px 0;
}

.skeleton-category-item {
  flex-shrink: 0;
  width: 100px;
  height: 100px;
  background: linear-gradient(
    90deg,
    #f0f0f0 25%,
    #e0e0e0 50%,
    #f0f0f0 75%
  );
  background-size: 400% 100%;
  animation: skeleton-loading 1.8s ease-in-out infinite;
  border-radius: 12px;
}

/* 商品区域 */
.skeleton-goods-section {
  margin-bottom: 40px;
}

/* 区域标题骨架 */
.skeleton-section-title {
  width: 200px;
  height: 28px;
  background: linear-gradient(
    90deg,
    #f0f0f0 25%,
    #e0e0e0 50%,
    #f0f0f0 75%
  );
  background-size: 400% 100%;
  animation: skeleton-loading 1.8s ease-in-out infinite;
  border-radius: 6px;
  margin-bottom: 20px;
}

/* 商品网格 */
.skeleton-goods-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 20px;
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
  .skeleton-home {
    padding: 15px;
  }

  .skeleton-banner {
    height: 250px;
    margin-bottom: 20px;
  }

  .skeleton-categories {
    gap: 10px;
    margin-bottom: 30px;
  }

  .skeleton-category-item {
    width: 80px;
    height: 80px;
  }

  .skeleton-goods-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 15px;
  }
}

@media (max-width: 480px) {
  .skeleton-home {
    padding: 10px;
  }

  .skeleton-banner {
    height: 180px;
    border-radius: 8px;
  }

  .skeleton-category-item {
    width: 70px;
    height: 70px;
  }

  .skeleton-goods-grid {
    gap: 10px;
  }
}
</style>
