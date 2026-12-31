<template>
  <div class="skeleton-list">
    <div v-for="i in count" :key="i" class="skeleton-item">
      <div class="skeleton-image"></div>
      <div class="skeleton-content">
        <div class="skeleton-text"></div>
        <div class="skeleton-text short"></div>
        <div class="skeleton-price"></div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SkeletonList',
  props: {
    count: {
      type: Number,
      default: 3
    }
  }
}
</script>

<style scoped lang="scss">
.skeleton-list {
  .skeleton-item {
    display: flex;
    padding: 20px 0;
    border-bottom: 1px solid #f0f0f0;

    .skeleton-image {
      width: 120px;
      height: 120px;
      flex-shrink: 0;
      background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
      background-size: 200% 100%;
      animation: skeleton-loading 1.5s ease-in-out infinite;
      border-radius: 4px;
      margin-right: 20px;
    }

    .skeleton-content {
      flex: 1;

      .skeleton-text,
      .skeleton-price {
        background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
        background-size: 200% 100%;
        animation: skeleton-loading 1.5s ease-in-out infinite;
        border-radius: 4px;
        height: 16px;
        margin-bottom: 10px;

        &.short {
          width: 60%;
        }
      }

      .skeleton-price {
        height: 20px;
        width: 30%;
        margin-top: 15px;
      }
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
</style>
