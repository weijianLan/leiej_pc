<template>
  <div class="skeleton-goods-detail">
    <div class="skeleton-detail-main">
      <!-- 左侧：图片画廊骨架 -->
      <div class="skeleton-gallery">
        <!-- 主图 -->
        <div class="skeleton-main-image"></div>

        <!-- 缩略图 -->
        <div class="skeleton-thumbnails">
          <div
            v-for="i in 5"
            :key="'thumb-' + i"
            class="skeleton-thumbnail"
          ></div>
        </div>
      </div>

      <!-- 右侧：商品信息骨架 -->
      <div class="skeleton-info">
        <!-- 标题 -->
        <div class="skeleton-title"></div>
        <div class="skeleton-title-short"></div>

        <!-- 价格 -->
        <div class="skeleton-price-section">
          <div class="skeleton-price-label"></div>
          <div class="skeleton-price-value"></div>
        </div>

        <!-- 规格选择 -->
        <div class="skeleton-specs">
          <div class="skeleton-spec-label"></div>
          <div class="skeleton-spec-options">
            <div
              v-for="i in 6"
              :key="'spec-' + i"
              class="skeleton-spec-option"
            ></div>
          </div>
        </div>

        <!-- 数量选择 -->
        <div class="skeleton-quantity">
          <div class="skeleton-quantity-label"></div>
          <div class="skeleton-quantity-input"></div>
        </div>

        <!-- 操作按钮 -->
        <div class="skeleton-actions">
          <div class="skeleton-action-btn"></div>
          <div class="skeleton-action-btn"></div>
        </div>
      </div>
    </div>

    <!-- 详情tabs骨架 -->
    <div class="skeleton-tabs">
      <div class="skeleton-tab" v-for="i in 3" :key="'tab-' + i"></div>
    </div>

    <!-- 详情内容骨架 -->
    <div class="skeleton-detail-content">
      <div class="skeleton-content-line" v-for="i in 8" :key="'line-' + i"></div>
    </div>
  </div>
</template>

<script>
/**
 * 商品详情骨架屏
 * 包含图片画廊、商品信息、规格选择、详情等
 */
export default {
  name: 'SkeletonGoodsDetail'
}
</script>

<style scoped>
.skeleton-goods-detail {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

/* 主区域 */
.skeleton-detail-main {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
  margin-bottom: 40px;
}

/* 图片画廊 */
.skeleton-gallery {
  position: sticky;
  top: 20px;
}

.skeleton-main-image {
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
  border-radius: 12px;
  margin-bottom: 15px;
}

.skeleton-thumbnails {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
}

.skeleton-thumbnail {
  padding-top: 100%;
  background: linear-gradient(
    90deg,
    #f0f0f0 25%,
    #e0e0e0 50%,
    #f0f0f0 75%
  );
  background-size: 400% 100%;
  animation: skeleton-loading 1.8s ease-in-out infinite;
  border-radius: 8px;
}

/* 商品信息 */
.skeleton-info {
  padding: 10px 0;
}

.skeleton-title,
.skeleton-title-short {
  height: 24px;
  background: linear-gradient(
    90deg,
    #f0f0f0 25%,
    #e0e0e0 50%,
    #f0f0f0 75%
  );
  background-size: 400% 100%;
  animation: skeleton-loading 1.8s ease-in-out infinite;
  border-radius: 6px;
  margin-bottom: 12px;
}

.skeleton-title {
  width: 95%;
}

.skeleton-title-short {
  width: 70%;
}

/* 价格区域 */
.skeleton-price-section {
  padding: 20px 0;
  border-top: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
  margin: 20px 0;
}

.skeleton-price-label,
.skeleton-price-value {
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

.skeleton-price-label {
  width: 80px;
  height: 18px;
  margin-bottom: 10px;
}

.skeleton-price-value {
  width: 150px;
  height: 32px;
}

/* 规格选择 */
.skeleton-specs {
  margin-bottom: 25px;
}

.skeleton-spec-label {
  width: 100px;
  height: 18px;
  background: linear-gradient(
    90deg,
    #f0f0f0 25%,
    #e0e0e0 50%,
    #f0f0f0 75%
  );
  background-size: 400% 100%;
  animation: skeleton-loading 1.8s ease-in-out infinite;
  border-radius: 4px;
  margin-bottom: 12px;
}

.skeleton-spec-options {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.skeleton-spec-option {
  width: 80px;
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

/* 数量选择 */
.skeleton-quantity {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 30px;
}

.skeleton-quantity-label,
.skeleton-quantity-input {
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

.skeleton-quantity-label {
  width: 60px;
  height: 18px;
}

.skeleton-quantity-input {
  width: 120px;
  height: 36px;
}

/* 操作按钮 */
.skeleton-actions {
  display: flex;
  gap: 15px;
}

.skeleton-action-btn {
  flex: 1;
  height: 48px;
  background: linear-gradient(
    90deg,
    #f0f0f0 25%,
    #e0e0e0 50%,
    #f0f0f0 75%
  );
  background-size: 400% 100%;
  animation: skeleton-loading 1.8s ease-in-out infinite;
  border-radius: 8px;
}

/* Tabs 骨架 */
.skeleton-tabs {
  display: flex;
  gap: 20px;
  border-bottom: 2px solid #f0f0f0;
  margin-bottom: 30px;
}

.skeleton-tab {
  width: 100px;
  height: 40px;
  background: linear-gradient(
    90deg,
    #f0f0f0 25%,
    #e0e0e0 50%,
    #f0f0f0 75%
  );
  background-size: 400% 100%;
  animation: skeleton-loading 1.8s ease-in-out infinite;
  border-radius: 6px 6px 0 0;
}

/* 详情内容 */
.skeleton-detail-content {
  max-width: 800px;
  margin: 0 auto;
}

.skeleton-content-line {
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
  margin-bottom: 12px;
}

.skeleton-content-line:nth-child(odd) {
  width: 100%;
}

.skeleton-content-line:nth-child(even) {
  width: 85%;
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
@media (max-width: 1024px) {
  .skeleton-detail-main {
    grid-template-columns: 1fr;
    gap: 30px;
  }

  .skeleton-gallery {
    position: static;
  }
}

@media (max-width: 768px) {
  .skeleton-goods-detail {
    padding: 15px;
  }

  .skeleton-detail-main {
    gap: 20px;
  }

  .skeleton-thumbnails {
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }

  .skeleton-spec-options {
    gap: 8px;
  }

  .skeleton-spec-option {
    width: 70px;
    height: 32px;
  }

  .skeleton-actions {
    flex-direction: column;
  }

  .skeleton-action-btn {
    height: 44px;
  }
}

@media (max-width: 480px) {
  .skeleton-goods-detail {
    padding: 10px;
  }

  .skeleton-main-image {
    border-radius: 8px;
  }

  .skeleton-thumbnails {
    gap: 6px;
  }
}
</style>
