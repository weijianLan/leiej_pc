<template>
  <div class="skeleton-card">
    <div class="skeleton-image"></div>
    <div class="skeleton-text"></div>
    <div class="skeleton-text short"></div>
    <div class="skeleton-price"></div>
  </div>
</template>

<script>
export default {
  name: 'SkeletonCard'
}
</script>

<style scoped lang="scss">
.skeleton-card {
  background: #fff;
  border-radius: 4px;
  padding: 10px;

  .skeleton-image,
  .skeleton-text,
  .skeleton-price {
    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
    background-size: 200% 100%;
    animation: skeleton-loading 1.5s ease-in-out infinite;
    border-radius: 4px;
  }

  .skeleton-image {
    width: 100%;
    height: 200px;
    margin-bottom: 10px;
  }

  .skeleton-text {
    height: 16px;
    margin-bottom: 8px;

    &.short {
      width: 60%;
    }
  }

  .skeleton-price {
    height: 20px;
    width: 40%;
    margin-top: 10px;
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
