
const VUE_APP_API_URL = process.env.API_BASE_URL || 'https://m.leiej.com';
const IS_DEV = process.env.NODE_ENV === 'development';

const MODE = 'universal';

module.exports = {
  env: {
    BASE_URL: VUE_APP_API_URL,
  },
  buildDir: 'nuxt-dist',
  ssr: MODE === 'universal',
  /*
  ** Headers of the page
  */
  head: {
    title: 'LEIEJ',
    __dangerouslyDisableSanitizersByTagID: {
      'tiktok-pixel': ['innerHTML'],
      'ms-clarity': ['innerHTML'],
      'organization-jsonld': ['innerHTML'],
      'product-jsonld': ['innerHTML']
    },
    meta: [
      { charset: 'utf-8' },
      { name: 'apple-mobile-web-app-capable', content: "yes" },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { hid: 'http-equiv', 'http-equiv': "X-UA-Compatible", content: "IE=edge" },
      {
        hid: 'keywords',
        name: 'keywords',
        content: ''
      },
      {
        hid: 'description',
        name: 'description',
        content: ''
      }
    ],
    link: [
      { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },

      { rel: 'dns-prefetch', href: 'https://r2.leiej.com' },
      { rel: 'preconnect', href: 'https://r2.leiej.com', crossorigin: true },

    ],
    script: [
      {
        hid: 'tiktok-pixel',
        innerHTML: `!function (w, d, t) {
  w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(
var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script")
;n.type="text/javascript",n.async=!0,n.crossOrigin="anonymous",n.src=r+"?sdkid="+e+"&lib="+t;
var insert=function(){e=d.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
var schedule=function(){if(w.requestIdleCallback)w.requestIdleCallback(insert,{timeout:2000});else w.setTimeout(insert,0)};
if(d.readyState==="complete")schedule();else w.addEventListener("load",schedule,{once:true})};

  var _ttOptOut = /(?:^|;\\s*)tt_pixel_opt_out=1/.test(d.cookie);
  if (!_ttOptOut) {
    // Queue the page event immediately, then fetch the SDK after the first render.
    // This keeps analytics intact without competing with the hero and product images.
    ttq.load('D5S3J0RC77U7EB9GRFC0');
    ttq.page();
  } else if (ttq.disableCookie) {
    ttq.disableCookie();
  }
}(window, document, 'ttq');`
      },
      {
        hid: 'ms-clarity',
        innerHTML: `(function(c,l,a,r,i,t,y){
  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
  var load=function(){
    t=l.createElement(r);t.async=1;t.crossOrigin="anonymous";t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
  };
  var schedule=function(){if(c.requestIdleCallback)c.requestIdleCallback(load,{timeout:2500});else c.setTimeout(load,0)};
  if(l.readyState==="complete")schedule();else c.addEventListener("load",schedule,{once:true});
})(window, document, "clarity", "script", "w3sc7r3x51");`,
        body: true
      }
    ],
  },
  /*
  ** Customize the progress-bar color
  */
  loading: {
    color: '#fc780e',
    height: '3px',
    continuous: true,
    duration: 2000,
    throttle: 0
  },

  /*
  ** 椤甸潰鍒囨崲杩囨浮鍔ㄧ敾閰嶇疆
  */
  pageTransition: {
    name: 'page',
    mode: 'out-in',
    appear: false,
  },

  /*
  ** 甯冨眬鍒囨崲杩囨浮鍔ㄧ敾閰嶇疆
  */
  layoutTransition: {
    name: 'layout',
    mode: 'out-in'
  },

  /*
  ** Plugins to load before mounting the App
  */
  plugins: [
    '~/plugins/axios',
    '~/plugins/router-loading.js',
    '~/plugins/i18n.js',
    '~/plugins/icon-park.js',
    '~/plugins/sockjs.js',
    '~/plugins/translate.js',
    { src: "~/plugins/twLogin.js", ssr: false },
    { src: "~/plugins/fbLogin.js", ssr: false },
    { src: "~/plugins/fb-auto-login.js", ssr: false }, // Facebook URL auto login
    { src: "~/plugins/account-switch.client.js", ssr: false },
    // {src: "./assets/iconfont/iconfont.js", ssr: false},
    { src: "~/plugins/vue-swiper.js", ssr: false },
    { src: '~/plugins/utils.js', ssr: false },
    { src: '~/plugins/debounce.js', ssr: false },
    { src: "~/plugins/element-ui", ssr: true },
    { src: "~/plugins/vueqr.js", ssr: false },
    { src: "~/plugins/vue-clipboard.js", ssr: false },
    { src: "~plugins/vue-infinite-scroll.js", ssr: false },
    { src: "~/plugins/runtime-guards.client.js", ssr: false },
    { src: "~/plugins/facebook.js", ssr: false },
    { src: "~/plugins/facebook-events.client.js", ssr: false },
    { src: "~/plugins/tiktok-pixel.client.js", ssr: false },
    { src: "~/plugins/tiktok-events.client.js", ssr: false },
    { src: "~/plugins/record-visit.client.js", ssr: false },
    { src: "~/plugins/capture-affiliate.client.js", ssr: false },
    { src: '~/plugins/loading-manager.js', ssr: false }
    // '~/plugins/main'
  ],
  serverMiddleware: [
    { path: '/tiktok', handler: '~/server-middleware/tiktok-events.js' },
    { path: '/facebook', handler: '~/server-middleware/facebook-events.js' }
  ],
  /*
  ** Nuxt.js modules
  */
  modules: [
    '@nuxtjs/axios',
    '@nuxtjs/auth',
    '@nuxtjs/proxy',
    'cookie-universal-nuxt',
    '@nuxtjs/tailwindcss'
  ],

  render: {
    http2: { push: false },
    resourceHints: true,
    // Keep only resources used to render the current page; do not fetch other routes on mobile.
    bundleRenderer: {
      shouldPreload: (file, type) => type === 'style',
      shouldPrefetch: () => false
    },
    etag: {
      weak: true
    },
    static: {
      maxAge: 1000 * 60 * 60 * 24 * 365
    },
    compressor: {
      threshold: 0
    }
  },
  /*
   ** Global CSS
   */
  css: [
    "~assets/iconfont/iconfont.css",
    "~assets/css/index.scss",
    "~assets/css/lazyload.scss",
    "~assets/css/page-transitions.css",
    "~assets/css/affiliate.scss",
    // "~theme/index.css",
    { src: "swiper/dist/css/swiper.css" }
  ],

  router: {
    // base: '/pc/',

    middleware: [ 'auth', 'i18n', 'affiliate-auth' ],
    prefetchLinks: false,
    linkPrefetchedClass: 'nuxt-link-prefetched',
    extendRoutes ( routes, resolve )
    {
      // Nuxt already generates the goods detail route from
      // pages/goods_detail/_id/index.vue. Extend that route in place so the
      // optional SEO slug does not create a second route with the same name.
      const goodsDetailRoute = routes.find(route => route.name === 'goods_detail-id')
      if (goodsDetailRoute) {
        goodsDetailRoute.path = '/goods_detail/:id/:slug*'
      } else {
        routes.push( {
          name: 'goods_detail-id',
          path: '/goods_detail/:id/:slug*',
          component: resolve( __dirname, 'pages/goods_detail/_id/index.vue' )
        } )
      }
      routes.push( {
        path: '/store/:slug/:id',
        component: resolve( __dirname, 'pages/store.vue' ),
        children: [
          {
            name: 'store-slug-id-index',
            path: '',
            component: resolve( __dirname, 'pages/store/index.vue' )
          },
          {
            name: 'store-slug-id-category',
            path: 'category',
            component: resolve( __dirname, 'pages/store/category.vue' )
          },
          {
            name: 'store-slug-id-coupon',
            path: 'storeCoupon',
            component: resolve( __dirname, 'pages/store/storeCoupon.vue' )
          }
        ]
      } )
    }
  },

  auth: {
    strategies: {
      local: {
        _scheme: 'local',
        endpoints: {
          logout: {
            url: '/api/logout',
            method: 'post'
          },
          user: {
            url: '/api/user',
            method: 'get',
            propertyName: false
          }
        }
      },
      local1: {
        _scheme: 'local',
        endpoints: {
          login: {
            url: '/api/auth/login',
            method: 'post',
            propertyName: 'token'
          },
          logout: {
            url: '/api/logout',
            method: 'post'
          },
          user: {
            url: '/api/user',
            method: 'get',
            propertyName: false
          }
        }
      },
      local2: {
        _scheme: 'local',
        endpoints: {
          login: {
            // url: '/login/mobile',
            url: '/api/auth/smslogin',
            method: 'post',
            propertyName: 'token'
          },
          logout: {
            url: '/api/logout',
            method: 'post'
          }
          , user: {
            url: '/api/user',
            method: 'get',
            propertyName: false
          }
        }
      }
    },
    redirect: {
      login: '/login',
      logout: '/',
      callback: '/login',
      home: false
    },
    cookie: {
      options: {
        maxAge: 60 * 60 * 24 * 7
      }
    },
    localStorage: false
  },

  axios: {
    baseURL: VUE_APP_API_URL,
    browserBaseURL: IS_DEV ? '/' : VUE_APP_API_URL,
    proxyHeaders: false,
    credentials: false,
    debug: false,
    proxy: IS_DEV
  },
  proxy: IS_DEV ? {
    '/api/': {
      target: VUE_APP_API_URL,
      changeOrigin: true
    }
  } : {},
  /*
  ** Build configuration
  */
  distDir: 'build',
  /*
  ** Build configuration
  */
  build: {
    publicPath: '/_nuxt/',
    publicPathFolder: MODE === 'spa' ? '/' : '',

    extractCSS: process.env.NODE_ENV === 'production',

    hardSource: false,

    filenames: {
      app: ( { isDev } ) => isDev ? '[name].js' : '[contenthash:7].js',
      chunk: ( { isDev } ) => isDev ? '[name].js' : '[contenthash:7].js',
      css: ( { isDev } ) => isDev ? '[name].css' : '[contenthash:7].css',
      img: ( { isDev } ) => isDev ? '[path][name].[ext]' : 'img/[contenthash:7].[ext]',
      font: ( { isDev } ) => isDev ? '[path][name].[ext]' : 'fonts/[contenthash:7].[ext]',
      video: ( { isDev } ) => isDev ? '[path][name].[ext]' : 'videos/[contenthash:7].[ext]'
    },

    optimization: {
      splitChunks: {
        chunks: 'all',
        automaticNameDelimiter: '.',
        maxSize: 244000,
        cacheGroups: {
          // A fixed vendor name merges async login/payment dependencies into the home entry.
          // Let webpack keep distinct groups according to the routes that actually use them.
        }
      },
      runtimeChunk: 'single'
    },

    terser: {
      terserOptions: {
        compress: {
          drop_console: process.env.NODE_ENV === 'production',
          drop_debugger: process.env.NODE_ENV === 'production',
          pure_funcs: process.env.NODE_ENV === 'production' ? [ 'console.log' ] : []
        }
      }
    },

    /*
    ** You can extend webpack config here
    */
    extend ( config, ctx )
    {
      const sassLoaderRule = config.module.rules.find(
        rule => rule.test && rule.test.toString().includes( 'scss' )
      );

      if ( sassLoaderRule && sassLoaderRule.oneOf )
      {
        sassLoaderRule.oneOf.forEach( oneOfRule =>
        {
          const sassLoader = oneOfRule.use && oneOfRule.use.find(
            loader => loader.loader && loader.loader.includes( 'sass-loader' )
          );

          if ( sassLoader && sassLoader.options )
          {
            sassLoader.options.sassOptions = {
              ...sassLoader.options.sassOptions,
              quietDeps: true,
              silenceDeprecations: [ 'legacy-js-api', 'import', 'global-builtin', 'slash-div' ]
            };
          }
        } );
      }
    },
    babel: {
      "plugins": [
        [
          "component",
          {
            "libraryName": "element-ui",
            // The custom full theme is loaded once by the Element UI plugin.
            "style": false
          }
        ]
      ]
    }
  },
  vendor: [ 'element-ui' ],

  server: {
    port: 10822,
    host: '0.0.0.0', // default: localhost'
  },

}
