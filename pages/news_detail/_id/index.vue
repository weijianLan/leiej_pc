<template>
  <div class="min-h-screen bg-[#F9F9F9]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <!-- Breadcrumb -->
      <div class="flex items-center gap-1 text-sm text-[#666] mb-4">
        <nuxt-link class="cursor-pointer hover:text-[#FF6B35] transition-colors" to="/">{{$t('goods.index')}}</nuxt-link>
        <i class="el-icon-arrow-right text-xs mx-1.5 text-gray-400"></i>
        <nuxt-link class="cursor-pointer hover:text-[#FF6B35] transition-colors" to="/news_list">{{$t('home.news')}}</nuxt-link>
        <i class="el-icon-arrow-right text-xs mx-1.5 text-gray-400"></i>
        <span>{{$t('other.help_detail')}}</span>
      </div>

      <!-- Article Content -->
      <div class="bg-white rounded-lg shadow-sm overflow-hidden">
        <div class="px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 py-6 sm:py-8 md:py-10">
          <!-- Title -->
          <h1 class="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 text-center mb-6 sm:mb-8 leading-tight">
            {{newsDetail.title}}
          </h1>

          <!-- Meta Info -->
          <div class="flex items-center justify-center gap-2 text-xs sm:text-sm text-gray-500 mb-8 sm:mb-12 pb-6 sm:pb-8 border-b border-gray-200">
            <span class="iconfont icon-shijian1"></span>
            <span>{{newsDetail.create_time}}</span>
          </div>

          <!-- Article Content -->
          <div class="prose prose-sm sm:prose lg:prose-lg max-w-none">
            <div
              v-if="newsDetail.content"
              class="detail-html text-gray-700 leading-relaxed"
              v-html="newsDetail.content.content"
            ></div>
          </div>
        </div>
      </div>
    </div>
  </div>

</template>
<script>
export default {
  auth: false,
  data() {
    return {
      newsDetail: {},
      id: ""
    };
  },
  async asyncData({error,app,params}){
    try {
      let [newsDetail] = await Promise.all([
        app.$axios.get(`/api/article/detail/${params.id}`)
      ]);
      return {
        id: params.id,
        newsDetail: newsDetail.data
      }
    } catch (e) {
      console.log(e)
      error({statusCode: 500, msg: typeof e === 'string' ? e : 'System Busy'});
    }
  },
  head() {
    return {
      title: this.$store.state.titleCon
    }
  },
  fetch({store}) {
    store.commit("isHeader", true);
    store.commit("isFooter", true);
  },
  mounted() {
  },
  methods: {
  }
};
</script>

<style lang="scss" scoped>
/* Custom styles for article content */
.detail-html {
  ::v-deep {
    p, div {
      margin-top: 1.5rem;
      line-height: 1.8;
      color: #374151;
    }

    img {
      display: block;
      margin: 2rem auto;
      max-width: 100%;
      height: auto;
      border-radius: 0.5rem;
      box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
    }

    h1, h2, h3, h4, h5, h6 {
      color: #111827;
      font-weight: 600;
      margin-top: 2rem;
      margin-bottom: 1rem;
    }

    h1 { font-size: 2rem; }
    h2 { font-size: 1.75rem; }
    h3 { font-size: 1.5rem; }
    h4 { font-size: 1.25rem; }

    a {
      color: #FF6B35;
      text-decoration: none;
      transition: color 0.2s;

      &:hover {
        color: #E85A2B;
        text-decoration: underline;
      }
    }

    ul, ol {
      margin-top: 1rem;
      margin-bottom: 1rem;
      padding-left: 2rem;
    }

    li {
      margin-top: 0.5rem;
      line-height: 1.8;
    }

    blockquote {
      border-left: 4px solid #FF6B35;
      padding-left: 1rem;
      margin: 1.5rem 0;
      color: #6B7280;
      font-style: italic;
    }

    code {
      background-color: #F3F4F6;
      padding: 0.125rem 0.375rem;
      border-radius: 0.25rem;
      font-size: 0.875rem;
      color: #FF6B35;
    }

    pre {
      background-color: #1F2937;
      color: #F9FAFB;
      padding: 1rem;
      border-radius: 0.5rem;
      overflow-x: auto;
      margin: 1.5rem 0;

      code {
        background-color: transparent;
        color: inherit;
        padding: 0;
      }
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin: 1.5rem 0;

      th, td {
        border: 1px solid #E5E7EB;
        padding: 0.75rem;
        text-align: left;
      }

      th {
        background-color: #F9FAFB;
        font-weight: 600;
        color: #111827;
      }

      tr:nth-child(even) {
        background-color: #F9FAFB;
      }
    }
  }
}

/* Mobile optimizations */
@media (max-width: 640px) {
  .detail-html ::v-deep {
    h1 { font-size: 1.5rem; }
    h2 { font-size: 1.375rem; }
    h3 { font-size: 1.25rem; }
    h4 { font-size: 1.125rem; }

    img {
      margin: 1.5rem auto;
    }

    table {
      font-size: 0.875rem;

      th, td {
        padding: 0.5rem;
      }
    }
  }
}
</style>
