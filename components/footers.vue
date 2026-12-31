<template>
  <div class="hidden lg:block bg-gray-100">
    <!-- 主要内容区域 -->
    <div class="w-full max-w-7xl mx-auto px-4 py-8">
      <div class="flex justify-center">
        <div class="flex flex-col lg:flex-row gap-8 items-start">
          <!-- 左侧：四个链接区域 -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <h3 class="text-sm sm:text-base font-bold mb-2 text-gray-900">{{ $t('index.class') }}</h3>
              <div class="space-y-1.5">
                <template v-for="(item, index) in typeInfo">
                  <a :href="item.url" v-if="item.url !== '#'" target="_blank"
                    class="block text-xs sm:text-sm text-gray-600 hover:text-red-600 transition-colors">
                    {{ translateFooterText(item.name) }}
                  </a>
                  <span v-else class="block text-xs sm:text-sm text-gray-600">{{ translateFooterText(item.name) }}</span>
                </template>
              </div>
            </div>

            <div>
              <h3 class="text-sm sm:text-base font-bold mb-2 text-gray-900">{{ $t('home.news') }}</h3>
              <div class="space-y-1.5">
                <template v-for="(item, index) in helpInfo">
                  <a :href="item.url" v-if="item.url !== '#'" target="_blank"
                    class="block text-xs sm:text-sm text-gray-600 hover:text-red-600 transition-colors">
                    {{ translateFooterText(item.name) }}
                  </a>
                  <span v-else class="block text-xs sm:text-sm text-gray-600">{{ translateFooterText(item.name) }}</span>
                </template>
              </div>
            </div>

            <div>
              <h3 class="text-sm sm:text-base font-bold mb-2 text-gray-900">{{ $t('goods.contact_we') }}</h3>
              <div class="space-y-1.5">
                <template v-for="(item, index) in aboutInfo">
                  <a :href="item.url" v-if="item.url !== '#'" target="_blank"
                    class="block text-xs sm:text-sm text-gray-600 hover:text-red-600 transition-colors">
                    {{ translateFooterText(item.name) }}
                  </a>
                  <span v-else class="block text-xs sm:text-sm text-gray-600">{{ translateFooterText(item.name) }}</span>
                </template>
              </div>
            </div>

            <div>
              <div class="flex gap-2 flex-wrap">
                <template v-for="(item, index) in imageData">
                  <a :href="item.url" v-if="item.url !== '#'" target="_blank" class="sm:hover:bg-gray-200 rounded-lg sm:p-1 transition-all">
                    <img v-if="item.img" :src="imageUrl(item.img, 240)" loading="lazy" decoding="async" alt="" class="w-7 h-7 sm:w-9 sm:h-9">
                  </a>
                </template>
              </div>
            </div>
          </div>

          <!-- 右侧：促销信息 -->
          <div>
            <h3 class="text-sm sm:text-base font-bold mb-2 text-gray-900">{{ $t('index.trusted_store') }}</h3>
            <div class="flex gap-3 items-center">
              <div class="space-y-1.5">
                <p class="flex items-start gap-1.5 text-xs sm:text-sm text-gray-600">
                  <span class="flex-shrink-0">🛡️</span>
                  <span class="break-words">{{ $t('index.promo_secure') }}</span>
                </p>
                <p class="flex items-start gap-1.5 text-xs sm:text-sm text-gray-600">
                  <span class="flex-shrink-0">🏆</span>
                  <span class="break-words">{{ $t('index.promo_certified') }}</span>
                </p>
                <p class="flex items-start gap-1.5 text-xs sm:text-sm text-gray-600">
                  <span class="flex-shrink-0">📦</span>
                  <span class="break-words">{{ $t('index.promo_free_ship') }}</span>
                </p>
                <p class="flex items-start gap-1.5 text-xs sm:text-sm text-gray-600">
                  <span class="flex-shrink-0">🚚</span>
                  <span class="break-words">{{ $t('index.promo_local') }}</span>
                </p>
                <p class="flex items-start gap-1.5 text-xs sm:text-sm text-gray-600">
                  <span class="flex-shrink-0">🔁</span>
                  <span class="break-words">{{ $t('index.promo_returns') }}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 支付方式图片 -->
    <div class="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="flex flex-row gap-4 lg:gap-8 items-center justify-center">
        <!-- 左侧：网站logo -->
        <div class="flex items-center justify-center flex-shrink-0">
          <img :src="imageUrl('https://r2.leiej.com/ade47202209191642435406.webp', 240)" loading="lazy" decoding="async" alt="Logo" class="w-16 sm:w-20 lg:w-28 h-auto object-contain">
        </div>

        <!-- 右侧：合作logo，两排，每排4个 -->
        <div class="flex flex-col gap-2">
          <div class="flex gap-2 sm:gap-3 lg:gap-4 items-center">
            <img src="~/assets/svg/footer/visa.svg" alt="Visa" class="h-2.5 sm:h-3.5 lg:h-4">
            <img src="~/assets/svg/footer/master.svg" alt="Mastercard" class="h-4 sm:h-5 lg:h-6">
            <img src="~/assets/svg/footer/mercado.svg" alt="Mercado Pago" class="h-3 sm:h-4 lg:h-5">
            <img src="~/assets/svg/footer/oxxo.svg" alt="OXXO" class="h-3 sm:h-4 lg:h-5">
          </div>
          <div class="flex gap-2 sm:gap-3 lg:gap-4 items-center">
            <img src="~/assets/svg/footer/paypal.svg" alt="PayPal" class="h-2.5 sm:h-3.5 lg:h-4">
            <img src="~/assets/svg/footer/spei.svg" alt="SPEI" class="h-6 sm:h-7 lg:h-8">
            <img src="~/assets/svg/footer/googlepay.svg" alt="Google Pay" class="h-3 sm:h-4 lg:h-5">
            <img src="~/assets/svg/footer/applepay.svg" alt="Apple Pay" class="h-3 sm:h-4 lg:h-5">
          </div>
        </div>
      </div>
    </div>

    <!-- 底部公司信息 -->
    <div class="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 text-center">
      <div class="flex flex-wrap justify-center items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-gray-500">
        <template v-for="(item, index) in companyData">
          <a :href="item.url" v-if="item.url !== '#'" target="_blank"
            class="hover:text-red-600 transition-colors">
            {{ item.name }}
          </a>
          <span v-else>
            {{ item.name }}
          </span>
        </template>
      </div>
    </div>
  </div>
</template>
<script>
  import { imageUrl } from '@/utils/image-url';
  export default {
    name: "footers",
    components: {},
    mixins: [],
    data ()
    {
      return {
        companyInfo: {},
        typeInfo: {},
        helpInfo: {},
        aboutInfo: {},
        companyData: {},
        imageData: {},
        codeUrl: '',
        iScode: false
      }
    },
    head ()
    {
      return {
        meta: [
          {
            hid: 'keywords', name: 'keywords', content: this.companyInfo.site_keywords
          },
          {
            hid: 'description', name: 'description', content: this.companyInfo.site_description
          },
        ]
      }
    },
    beforeMount ()
    {
      this.getCompanyInfo();
    },
    mounted ()
    {

    },
    methods: {
      imageUrl,
      goTop ()
      {
        ( function n ()
        {
          var t = document.documentElement.scrollTop || document.body.scrollTop;
          if ( t > 0 )
          {
            window.requestAnimationFrame( n );
            window.scrollTo( 0, t - t / 5 )
          }
        } )()
      },
      goRecommend ()
      {

      },
      wxCode ()
      {
        this.iScode = true
      },
      wxCodeHide ()
      {
        this.iScode = false
      },
      goCart ()
      {
        this.$router.push( { path: '/shopping_cart' } );
      },
      getCompanyInfo ()
      {
        this.$axios.get( "/api/pc/config" ).then( res =>
        {
          this.companyInfo = res.data;
          var copyright = this.companyInfo.copyright;
          var aboutInfo = new Array();
          var companyData = new Array();
          var helpInfo = new Array();
          var typeInfo = new Array();
          var imageData = new Array();
          for ( var i = 0; i < copyright.length; i++ )
          {
            if ( copyright[ i ].show == '2' )
            {
              imageData.push( copyright[ i ] );
            } else
            {
              if ( copyright[ i ].type == '1' )
              {
                typeInfo.push( copyright[ i ] );
              } else if ( copyright[ i ].type == '2' )
              {
                helpInfo.push( copyright[ i ] );
              } else if ( copyright[ i ].type == '3' )
              {
                aboutInfo.push( copyright[ i ] );
              } else
              {
                const entry = { ...copyright[i] };
                if (/copyright|©/i.test(entry.name || '')) {
                  entry.name = entry.name.replace(/\b(20\d{2})(?:\s*[-–]\s*20\d{2})?\b/, (_, start) => {
                    const year = new Date().getFullYear();
                    return Number(start) < year ? `${start}-${year}` : String(year);
                  });
                }
                companyData.push(entry);
              }
            }
          }
          this.typeInfo = typeInfo;
          this.aboutInfo = aboutInfo;
          this.companyData = companyData;
          this.helpInfo = helpInfo;
          this.imageData = imageData;
          this.$store.commit( 'footerSocialLinks', imageData );
          this.$store.commit( 'logo', res.data.site_logo );
          this.$cookies.set( 'logo', res.data.site_logo );
          this.$store.commit( 'titles', res.data.site_name );
          this.$cookies.set( 'titles', res.data.site_name );
          this.$store.commit( 'qrCode', res.data.wechat_qrcode );
          this.$store.commit( 'consumerHotline', res.data.sys_phone );
          this.$cookies.set( 'consumerHotline', res.data.sys_phone );
          this.$store.commit( 'domainName', res.data.site_url );
          this.$cookies.set( 'domainName', res.data.site_url );
        } )
      },
      translateFooterText(text) {
        const translations = {
          'About us': {
            'zh-CN': '关于我们',
            'en-US': 'About us',
            'es-ES': 'Sobre nosotros'
          },
          'Terms-of-service': {
            'zh-CN': '服务条款',
            'en-US': 'Terms of service',
            'es-ES': 'Términos de servicio'
          },
          'Intercambio de información': {
            'zh-CN': '信息交流',
            'en-US': 'Information exchange',
            'es-ES': 'Intercambio de información'
          },
          'Sobre compras y devoluciones': {
            'zh-CN': '关于购买和退货',
            'en-US': 'About purchases and returns',
            'es-ES': 'Sobre compras y devoluciones'
          },
          'Transporte logístico': {
            'zh-CN': '物流运输',
            'en-US': 'Logistics transport',
            'es-ES': 'Transporte logístico'
          },
          'método de pago': {
            'zh-CN': '支付方式',
            'en-US': 'Payment method',
            'es-ES': 'Método de pago'
          },
          'Contact us': {
            'zh-CN': '联系我们',
            'en-US': 'Contact us',
            'es-ES': 'Contáctenos'
          }
        };

        const locale = this.$i18n.locale;
        return translations[text] && translations[text][locale] ? translations[text][locale] : text;
      }
    }
  }
</script>
<style>
  .contentInfo {

    display: flex;
    justify-content: flex-start;
    flex-wrap: wrap;
    align-content: flex-start;
    padding-top: 20px;
  }

  .content-one {
    width: 33%;
    display: inline;
    line-height: 25px;
    padding: 0 0 0 141px;
  }

  .content-two {
    width: 33%;
    display: inline;
    line-height: 25px;
    padding: 0 0 0 141px;
  }

  .content-three {
    width: 33%;
    display: inline;
    line-height: 25px;
    padding: 0 0 0 141px;
  }

  .titleInfo {
    font-size: 16px;
    font-weight: bold;
  }

  .titleImage {
    width: 50px;
    height: 50px;
  }

  .foot_icon {
    display: inline-block;
    position: relative;
    width: 63px;
  }

  .picture_icon {}

  .picture_text {
    align-items: center;
    width: 33%;
    word-wrap: break-word;
    word-break: break-all;
  }
</style>
<style scoped lang="scss">
  .footer {
    margin-top: 50px;
    background-color: #f2f2f2;
    padding-top: 20px;

    ul {
      border-bottom: 1px solid #E2E2E2;

      li {
        .picture {
          width: 40px;
          height: 40px;
          border: 1px solid #707070;
          border-radius: 50%;
          text-align: center;
          line-height: 40px;
          margin-right: 14px;

          .iconfont {
            font-size: 23px;
            color: #707070;
          }
        }
      }
    }

    .recordNum {
      text-align: center;
      padding: 13px 0 15px 0;

      img {
        width: 45px;
        display: inline-block;
        margin-right: 1px;
        position: relative;
        top: 16px;
        right: -8px;
      }

      .address {
        margin-left: 40px;
      }

      .record {
        margin-top: 6px;

        .num {
          margin-left: 10px;

          &:hover {
            color: #E93323
          }
        }
      }
    }

    span.copyright {
      cursor: default;
    }

    .copyright {
      color: #999;

      &:after {
        /* content: '|'; */
        display: inline-block;
        color: #ccc;
        font-size: 16px;
        margin: 0 10px;
      }

      &:last-child {
        &:after {
          display: none;
        }
      }
    }
  }

</style>
