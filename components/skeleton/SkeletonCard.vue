<template>
  <div class="skeleton-product-card">
    <!-- 商品图片骨架 -->
    <div class="skeleton-image"></div>

    <!-- 商品信息骨架 -->
    <div class="skeleton-info">
      <!-- 商品标题 -->
      <div class="skeleton-title"></div>
      <div class="skeleton-title-short"></div>

      <!-- 价格和销量 -->
      <div class="skeleton-meta">
        <div class="skeleton-price"></div>
        <div class="skeleton-sales"></div>
      </div>
    </div>
  </div>
</template>

<script>
/**
 * 商品卡片骨架屏
 * 用于商品列表、首页推荐等场景
 */
export default {
  name: 'SkeletonCard'
}
</script>

<style scoped>
.skeleton-product-card {
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.skeleton-product-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* 图片骨架 */
.skeleton-image {
  width: 100%;
  padding-top: 100%; /* 1:1 比例 */
  background: linear-gradient(
    90deg,
    #f0f0f0 25%,
    #e0e0e0 50%,
    #f0f0f0 75%
  );
  background-size: 400% 100%;
  animation: skeleton-loading 1.8s ease-in-out infinite;
  position: relative;
}

/* 信息区域 */
.skeleton-info {
  padding: 12px;
}

/* 标题骨架 */
.skeleton-title,
.skeleton-title-short {
  height: 16px;
  background: linear-gradient(
    90deg,
    #f0f0f0 25%,
    #e0e0e0 50%,
    #f0f0f0 75%
  );
  background-size: 400% 100%;
  animation: skeleton-loading 1.8s ease-in-out infinite;
  border-radius: 4px;
  margin-bottom: 8px;
}

.skeleton-title {
  width: 90%;
}

.skeleton-title-short {
  width: 70%;
}

/* 元数据区域 */
.skeleton-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.skeleton-price,
.skeleton-sales {
  height: 20px;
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

.skeleton-price {
  width: 80px;
}

.skeleton-sales {
  width: 60px;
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
@media (max-width: 768px) {
  .skeleton-info {
    padding: 10px;
  }

  .skeleton-title,
  .skeleton-title-short {
    height: 14px;
  }
}
</style>
