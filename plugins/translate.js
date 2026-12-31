// +----------------------------------------------------------------------
// | CRMEB [ CRMEB赋能开发者，助力企业发展 ]
// +----------------------------------------------------------------------
// | Copyright (c) 2016~2021 https://www.crmeb.com All rights reserved.
// +----------------------------------------------------------------------
// | Licensed CRMEB并不是自由软件，未经许可不能去掉CRMEB相关版权
// +----------------------------------------------------------------------
// | Author: CRMEB Team <admin@crmeb.com>

// import translate from 'google-translate-open-api'
import Vue from 'vue'

export default ({ app, store }) => {
  Vue.prototype.$translate = {
    async trans(name){
      // console.log("666")
      // let trans_data = await translate(`fine`,{
      //   tld:'cn',
      //   to:'zh-CN',
      //   browers: true
      // })
      // .then(function(res){
      //   console.log(666)
      //   console.log(res)
      // })
      // .catch(
      //   console.log("qwd22")
      // );
      // console.log("669988")
      // console.log(trans_data)
      // return  trans_data.data[0]

      // console.log( `${VUE_APP_WS_URL}&token=${token}`)
      // let socket = new SockJS( `${VUE_APP_WS_URL}&token=${token}`)
      // let stompClient = Stomp.over(socket)
      // let headers = {
      //   'content-type': 'application/json'
      // }
      // stompClient.connect(headers, () => {
      //   console.log("成功")
      // })
    },

  }
}
