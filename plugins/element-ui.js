// +----------------------------------------------------------------------
// | CRMEB [ CRMEB赋能开发者，助力企业发展 ]
// +----------------------------------------------------------------------
// | Copyright (c) 2016~2021 https://www.crmeb.com All rights reserved.
// +----------------------------------------------------------------------
// | Licensed CRMEB并不是自由软件，未经许可不能去掉CRMEB相关版权
// +----------------------------------------------------------------------
// | Author: CRMEB Team <admin@crmeb.com>
// +----------------------------------------------------------------------
import Vue from 'vue'
import {
  Button,
  Checkbox,
  CheckboxGroup,
  Col,
  Collapse,
  CollapseItem,
  Descriptions,
  DescriptionsItem,
  Dialog,
  Form,
  FormItem,
  Radio,
  RadioGroup,
  Image,
  Input,
  Message,
  MessageBox,
  Option,
  Pagination,
  Row,
  Select,
  TabPane,
  Tabs,
  InputNumber,
  Loading
} from 'element-ui'
import locale from 'element-ui/lib/locale/lang/en'
// Apply the storefront's orange theme after the component defaults.
import '@/assets/theme/element-variables.scss'

const components = [
  Button,
  Form,
  FormItem,
  Radio,
  RadioGroup,
  Input,
  Dialog,
  Pagination,
  Checkbox,
  MessageBox,
  Message,
  Select,
  Option,
  Image,CheckboxGroup,
  Row,
  Col,
  Collapse,
  CollapseItem,
  Descriptions,
  DescriptionsItem,
  Tabs,
  TabPane,
  InputNumber,
];

const Element = {
  install (Vue) {
    components.forEach(component => {
      Vue.component(component.name, component)
    })
  }
}
Vue.use(Element, { locale })
// These widgets are used on account/detail screens, not the storefront's first view.
// Register factories so SSR and client navigation still load them when rendered.
Vue.component('ElDatePicker', () => import('element-ui/lib/date-picker'))
Vue.component('ElCascader', () => import('element-ui/lib/cascader'))
Vue.component('ElTable', () => import('element-ui/lib/table'))
Vue.component('ElTableColumn', () => import('element-ui/lib/table-column'))
Vue.component('ElUpload', () => import('element-ui/lib/upload'))
Vue.component('ElSlider', () => import('element-ui/lib/slider'))
Vue.component('ElRate', () => import('element-ui/lib/rate'))
Vue.component('ElCarousel', () => import('element-ui/lib/carousel'))
Vue.component('ElCarouselItem', () => import('element-ui/lib/carousel-item'))
Vue.use(Loading.directive)
Vue.prototype.$loading = Loading.service
Vue.prototype.$message = Message
Vue.prototype.$msgbox = MessageBox
Vue.prototype.$alert = MessageBox.alert

// 自定义确认弹窗
let confirmInstance = null
Vue.prototype.$confirm = function(message, title, options = {}) {
  if (typeof window === 'undefined') return Promise.reject()

  if (!confirmInstance) {
    const ConfirmDialog = require('@/components/ConfirmDialog.vue').default
    const ConfirmConstructor = Vue.extend(ConfirmDialog)
    confirmInstance = new ConfirmConstructor({
      i18n: this.$i18n,
      parent: this
    })
    confirmInstance.$mount()
    document.body.appendChild(confirmInstance.$el)
  }

  return confirmInstance.show(message, title, options)
}

