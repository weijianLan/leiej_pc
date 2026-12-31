/** @type {import('tailwindcss').Config} */
module.exports = {
  // ✅ 指定 Tailwind 扫描的文件路径
  content: [
    './components/**/*.{js,vue,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './plugins/**/*.{js,ts}',
    './nuxt.config.{js,ts}',
  ],

  theme: {
    extend: {
      // ✅ 自定义品牌颜色
      colors: {
        primary: {
          DEFAULT: '#fc780e', // 主品牌色（橙色）
          50: '#fff3e8',
          100: '#ffe7d1',
          200: '#ffd0a3',
          300: '#ffb875',
          400: '#ffa047',
          500: '#fc780e', // 主色
          600: '#e36700',
          700: '#b55200',
          800: '#873d00',
          900: '#592800',
        },
        // 订单红色主题
        danger: {
          DEFAULT: '#E93323', // 订单主题色（红色）
          light: '#FF4D4F',
          dark: '#C62828',
        },
        // 其他自定义颜色
        'cart-badge': '#ff4d4f',
      },

      // ✅ 自定义容器最大宽度
      maxWidth: {
        '1400': '1400px',
      },

      // ✅ 自定义圆角（匹配原有设计）
      borderRadius: {
        'xl-custom': '19px',
        'xxl-custom': '20px',
      },

      // ✅ 自定义阴影
      boxShadow: {
        'soft': '0 1px 4px rgba(0, 0, 0, 0.06)',
        'dropdown': '0 2px 8px 0 rgba(0, 0, 0, 0.08)',
        'category': '0 4px 20px rgba(0, 0, 0, 0.1)',
        'around': '0 0 16px rgba(0, 0, 0, 0.1)',
      },

      // ✅ 自定义字体大小（匹配原有设计）
      fontSize: {
        '13': '13px',
        '15': '15px',
      },

      // ✅ 自定义动画
      animation: {
        'dropdown-fade': 'dropdownFadeIn 0.15s ease-out',
      },

      keyframes: {
        dropdownFadeIn: {
          from: {
            opacity: '0',
            transform: 'translateY(-8px)',
          },
          to: {
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
      },
    },
  },

  plugins: [
    function({ addBase }) {
      addBase({
        '*': {
          'scrollbar-width': 'thin',
          'scrollbar-color': 'rgba(0,0,0,0.3) transparent',
        },
        '*::-webkit-scrollbar': {
          width: '6px',
          height: '6px',
        },
        '*::-webkit-scrollbar-track': {
          background: 'transparent',
        },
        '*::-webkit-scrollbar-thumb': {
          background: 'rgba(0,0,0,0.3)',
          'border-radius': '3px',
        },
        '*::-webkit-scrollbar-thumb:hover': {
          background: 'rgba(0,0,0,0.5)',
        },
      })
    }
  ],

  // ✅ 与现有 CSS 兼容
  corePlugins: {
    preflight: true, // 保留基础样式重置
  },
}
