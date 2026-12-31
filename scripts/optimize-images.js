/**
 * 图片优化脚本 - 自动将 JPG/PNG 转换为 WebP
 * 使用方法: npm run optimize:images
 */

const imagemin = require('imagemin');
const imageminWebp = require('imagemin-webp');
const imageminMozjpeg = require('imagemin-mozjpeg');
const imageminPngquant = require('imagemin-pngquant');
const fs = require('fs');
const path = require('path');

// 配置
const config = {
  // 源图片目录（你现在图片存放的位置）
  input: [
    'static/**/*.{jpg,jpeg,png}',
    'assets/images/**/*.{jpg,jpeg,png}'
  ],

  // 输出目录（转换后的图片存放位置，与原图在同一目录）
  output: 'static/',

  // 质量设置
  quality: {
    webp: 80,      // WebP 质量 (0-100)，80 是最佳平衡点
    jpeg: 80,      // JPEG 质量
    png: [0.6, 0.8] // PNG 质量范围
  }
};

console.log('🚀 开始图片优化...\n');

(async () => {
  try {
    // 1. 压缩原图并生成 WebP
    const files = await imagemin(config.input, {
      destination: config.output,
      plugins: [
        // 压缩 JPEG
        imageminMozjpeg({
          quality: config.quality.jpeg,
          progressive: true
        }),

        // 压缩 PNG
        imageminPngquant({
          quality: config.quality.png,
          speed: 1
        }),

        // 转换为 WebP
        imageminWebp({
          quality: config.quality.webp
        })
      ]
    });

    console.log('✅ 图片优化完成！\n');
    console.log(`📊 处理统计:`);
    console.log(`   - 处理文件数: ${files.length} 个`);

    // 计算总节省空间
    let totalOriginalSize = 0;
    let totalOptimizedSize = 0;

    files.forEach(file => {
      const originalPath = file.sourcePath;
      const optimizedPath = file.destinationPath;

      if (fs.existsSync(originalPath)) {
        const originalSize = fs.statSync(originalPath).size;
        const optimizedSize = fs.statSync(optimizedPath).size;

        totalOriginalSize += originalSize;
        totalOptimizedSize += optimizedSize;
      }
    });

    const savedSize = totalOriginalSize - totalOptimizedSize;
    const savedPercent = ((savedSize / totalOriginalSize) * 100).toFixed(1);

    console.log(`   - 原始大小: ${(totalOriginalSize / 1024 / 1024).toFixed(2)} MB`);
    console.log(`   - 优化后大小: ${(totalOptimizedSize / 1024 / 1024).toFixed(2)} MB`);
    console.log(`   - 节省空间: ${(savedSize / 1024 / 1024).toFixed(2)} MB (${savedPercent}%)`);
    console.log('\n💡 提示: WebP 图片已生成在原图同一目录下');
    console.log('   例如: product.jpg → product.webp\n');

  } catch (error) {
    console.error('❌ 优化失败:', error.message);
    process.exit(1);
  }
})();
