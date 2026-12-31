<template>
    <div class="address-wrapper">
      <!-- 页面标题 -->
      <div class="user-com-title mb-6 md:mb-8">
        {{$t('user.address_admin')}}
      </div>

      <!-- 地址列表区 -->
      <div class="address-content">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          <!-- 地址卡片 -->
          <div
            v-for="(item,index) in list"
            :key="item.address_id || index"
            class="address-card bg-white rounded-2xl border border-gray-200 overflow-hidden transition-all duration-300"
          >
            <!-- 卡片内容 -->
            <div class="address-card-content p-4">
              <!-- 默认标签（左下角） -->
              <div class="moren" v-if="item.is_default == 1">{{$t('user.default')}}</div>

              <!-- 顶部：姓名和电话 -->
              <div class="flex items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <div class="flex items-center gap-2 flex-1 min-w-0">
                  <i class="el-icon-user text-gray-400 text-base flex-shrink-0"></i>
                  <span class="text-base font-semibold text-gray-800 truncate">
                    {{item.real_name}} {{item.last_name || ''}}
                  </span>
                </div>
                <div class="flex items-center gap-1.5 text-sm text-gray-600 flex-shrink-0">
                  <i class="el-icon-mobile-phone text-gray-400"></i>
                  <span>{{item.phone}}</span>
                </div>
              </div>

              <!-- 中部：详细地址 -->
              <div class="mb-3">
                <div class="flex items-start gap-2">
                  <i class="el-icon-location-outline text-gray-400 text-base mt-0.5 flex-shrink-0"></i>
                  <div class="text-sm text-gray-600 leading-relaxed line-clamp-2">
                    {{item.city || ''}} {{item.state || ''}} {{item.district || ''}} {{item.street || ''}} {{item.external_number || ''}} {{item.detail || ''}} C.P. {{item.post_code || ''}}
                  </div>
                </div>
              </div>

              <!-- 底部：操作按钮 -->
              <div class="flex items-center justify-end gap-2">
                <button
                  v-if="item.is_default != 1"
                  @click="bindDefault(item)"
                  class="action-btn-sm action-btn-default"
                  :title="$t('user.set_default_address')"
                >
                  <i class="el-icon-star-off"></i>
                </button>
                <button @click="edit(item)" class="action-btn-sm action-btn-edit" :title="$t('user.change')">
                  <i class="el-icon-edit"></i>
                </button>
                <button @click="bingDelete(item,index)" class="action-btn-sm action-btn-delete" :title="$t('user.delete')">
                  <i class="el-icon-delete"></i>
                </button>
              </div>
            </div>
          </div>

          <!-- 添加新地址卡片 -->
          <div
            class="address-card addbox bg-white rounded-2xl border-2 border-dashed border-gray-300 overflow-hidden transition-all duration-300 hover:border-primary cursor-pointer"
            @click="addAddress"
          >
            <div class="add-content flex flex-col items-center justify-center h-full min-h-[150px]">
              <i class="el-icon-plus text-4xl text-gray-300 mb-2"></i>
              <p class="text-xs md:text-sm text-gray-400">{{$t('user.add_new_address')}}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 添加/编辑地址弹窗 -->
      <div v-if="dialogVisible" class="address-dialog-overlay" @click.self="handleClose">
        <div :class="['address-dialog-container', isMobile ? 'mobile' : 'desktop']">
          <!-- 标题栏 -->
          <div class="address-dialog-header">
            <span class="address-dialog-title">{{ editId ? $t('user.edit_address') : $t('user.add_address') }}</span>
            <i class="el-icon-close" @click="handleClose"></i>
          </div>

          <!-- 表单内容 -->
          <div class="address-dialog-body">
            <el-form ref="addressForm" :model="formData" :rules="formRules" class="form-box">
          <!-- 姓名 -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2">
            <el-form-item prop="name">
              <el-input v-model="formData.name" maxlength="50" :placeholder="$t('user.first_name')"></el-input>
            </el-form-item>
            <el-form-item prop="last_name">
              <el-input v-model="formData.last_name" maxlength="50" :placeholder="$t('user.last_name')"></el-input>
            </el-form-item>
          </div>

          <!-- 电话和邮箱 -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2">
            <el-form-item prop="phone">
              <div class="flex">
                <div class="number flex-shrink-0 w-16 border border-gray-300 border-r-0 flex items-center justify-center text-xs text-gray-600 rounded-l">
                  {{areaCode}}
                </div>
                <el-input
                  class="flex-1"
                  style="border-radius: 0 4px 4px 0;"
                  v-model="formData.phone"
                  :placeholder="$t('user.phone')"
                  @keypress.native="handlePhoneInput"
                  maxlength="15"
                ></el-input>
              </div>
            </el-form-item>
            <el-form-item prop="email">
              <el-input v-model="formData.email" type="email" :placeholder="$t('inquiry.input_email')"></el-input>
            </el-form-item>
          </div>

          <!-- 邮编（优先输入，自动填充地址） -->
          <div class="mb-2">
            <el-form-item prop="post_code">
              <div class="postcode-input-wrapper">
                <el-input
                  v-model="formData.post_code"
                  :placeholder="$t('user.postcode_msg')"
                  maxlength="5"
                  @input="handlePostCodeInput"
                  @keypress.native="handlePostCodeKeypress"
                  :class="{ 'is-loading': postCodeLoading }"
                >
                  <i v-if="postCodeLoading" slot="suffix" class="el-icon-loading"></i>
                  <i v-else-if="postCodeStatus === 'success'" slot="suffix" class="el-icon-success text-green-500"></i>
                  <i v-else-if="postCodeStatus === 'error'" slot="suffix" class="el-icon-warning text-orange-500"></i>
                </el-input>
                <div v-if="postCodeMessage" :class="['postcode-message', postCodeStatus === 'success' ? 'text-green-600' : 'text-orange-600']">
                  {{ postCodeMessage }}
                </div>
              </div>
            </el-form-item>
          </div>

          <!-- 州、城市、区 -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-2">
            <el-form-item prop="selectedState">
              <el-select
                ref="stateSelect"
                v-model="formData.selectedState"
                :placeholder="$t('user.state')"
                @change="handleStateChange"
                @focus="handleSelectFocus('state')"
                @visible-change="handleSelectVisibleChange($event, 'state')"
                filterable
                class="w-full"
              >
                <el-option
                  v-for="state in mexicoStates"
                  :key="state.id"
                  :label="state.name"
                  :value="state.id"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item prop="selectedCity">
              <el-select
                ref="citySelect"
                v-model="formData.selectedCity"
                :placeholder="$t('user.city_msg')"
                @change="handleCityChange"
                @focus="handleSelectFocus('city')"
                @visible-change="handleSelectVisibleChange($event, 'city')"
                filterable
                :disabled="!formData.selectedState"
                class="w-full"
              >
                <el-option
                  v-for="city in availableCities"
                  :key="city.id"
                  :label="city.name"
                  :value="city.id"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item prop="selectedStreet">
              <el-select
                v-model="formData.selectedStreet"
                :placeholder="$t('user.street_select') || 'Seleccionar Colonia'"
                @change="handleStreetChange"
                filterable
                :disabled="availableStreets.length === 0"
                class="w-full"
              >
                <el-option
                  v-for="street in availableStreets"
                  :key="street.id"
                  :label="street.name"
                  :value="street.id"
                ></el-option>
              </el-select>
            </el-form-item>
          </div>

          <!-- 街道、门牌号 -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2">
            <el-form-item prop="street">
              <el-input type="text" v-model="formData.street" :placeholder="$t('user.street_msg')"></el-input>
            </el-form-item>
            <el-form-item prop="external_number">
              <el-input type="text" v-model="formData.external_number" :placeholder="$t('user.external_number')"></el-input>
            </el-form-item>
          </div>

          <!-- 详细地址 -->
          <el-form-item prop="con">
            <el-input type="textarea" rows="2" v-model="formData.con" :placeholder="$t('user.address_detail')"></el-input>
          </el-form-item>

          <!-- 设为默认 -->
          <el-form-item>
            <el-checkbox v-model="formData.checked">{{$t('user.set_default')}}</el-checkbox>
          </el-form-item>
            </el-form>
          </div>

          <!-- 底部按钮 -->
          <div class="address-dialog-footer">
            <button type="button" @click="handleClose" class="custom-btn-secondary">{{$t('user.cancel')}}</button>
            <button type="button" @click="bindSubmit" class="custom-btn-primary">{{$t('user.confirm')}}</button>
          </div>
        </div>
      </div>
    </div>
</template>

<script>
import country from '@/plugins/country'
import mexicoAddressService from '@/plugins/mexico-address-service'
import {Message, MessageBox} from 'element-ui';

export default {
  name: "addressList",
  auth: "guest",
  data(){
    return{
      list:[],
      page:1,
      limit:20,
      dialogVisible:false,
      editId:0,
      isMobile: false, // 是否移动端
      mexicoStates: [], // 墨西哥所有州的数据（异步加载）
      availableCities: [], // 根据选中的州过滤的城市列表
      availableStreets: [], // 根据邮编匹配的街道列表
      selectClickedState: {
        state: false, // 州下拉框是否已被点击过
        city: false   // 城市下拉框是否已被点击过
      },
      postCodeLoading: false, // 邮编查询中
      postCodeStatus: '', // 邮编查询状态: success/error/''
      postCodeMessage: '', // 邮编查询提示信息
      formData:{
        name:'',
        last_name:'',
        phone:'',
        con:'',
        checked:false,
        province: 'México',
        post_code: '',
        district: '',
        external_number: '',
        street: '',
        email: '',
        selectedState: '', // 选中的州 ID
        selectedCity: '', // 选中的城市 ID
        selectedStreet: '', // 选中的街道 ID
        stateName: '', // 州名称
        cityName: '', // 城市名称
        streetName: '', // 街道名称（区）
      },
      country:country,
      areaCode:country[0].area_code,
    }
  },
  watch: {
    dialogVisible(val) {
      if (val && this.isMobile) {
        this.$nextTick(() => {
          this.disableBodyScroll()
        })
      } else {
        this.enableBodyScroll()
      }
    }
  },
  computed: {
    formRules() {
      // 手机号验证
      const validatePhone = (rule, value, callback) => {
        if (!value) {
          callback(new Error(this.$t('login.phone')))
        } else if (!/^\d+$/.test(value)) {
          callback(new Error(this.$t('home.phone_msg_err')))
        } else {
          callback()
        }
      }

      // 邮箱验证
      const validateEmail = (rule, value, callback) => {
        if (!value) {
          callback(new Error(this.$t('inquiry.input_email')))
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          callback(new Error(this.$t('user.email_format_error')))
        } else {
          callback()
        }
      }

      // 邮政编码验证
      const validatePostCode = (rule, value, callback) => {
        if (!value) {
          callback(new Error(this.$t('user.post_code_alert')))
        } else if (!/^\d{5}$/.test(value)) {
          callback(new Error(this.$t('user.post_code_format_error')))
        } else {
          callback()
        }
      }

      return {
        name: [
          { required: true, message: this.$t('user.name_msg'), trigger: 'blur' }
        ],
        phone: [
          { required: true, validator: validatePhone, trigger: 'blur' }
        ],
        email: [
          { required: true, validator: validateEmail, trigger: 'blur' }
        ],
        selectedState: [
          { required: true, message: this.$t('user.city_msg_alerter'), trigger: 'change' }
        ],
        selectedCity: [
          { required: true, message: this.$t('user.city_msg_alerter'), trigger: 'change' }
        ],
        street: [
          { required: true, message: this.$t('user.street_alert'), trigger: 'blur' }
        ],
        post_code: [
          { required: true, validator: validatePostCode, trigger: 'blur' }
        ],
        con: [
          { required: true, message: this.$t('user.address_detail_msg'), trigger: 'blur' }
        ],
      }
    }
  },
  fetch({ store }) {
    store.commit("isHeader", true);
    store.commit("isFooter", true);
  },
  head() {
    return {
      title: this.$t('user.address_admin')+"-"+this.$store.state.titleCon
    }
  },
  beforeMount(){
    this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);
  },
  mounted() {
    this.getList()
    this.loadMexicoStates()
    // 检测是否为移动端
    this.checkIsMobile()
    window.addEventListener('resize', this.checkIsMobile)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.checkIsMobile)
    // 确保离开页面时恢复 body 滚动
    this.enableBodyScroll()
  },
  methods:{
    // 检测是否为移动端
    checkIsMobile() {
      this.isMobile = window.innerWidth <= 768
    },

    // 禁用 body 滚动
    disableBodyScroll() {
      if (typeof document !== 'undefined') {
        document.body.style.overflow = 'hidden'
        document.body.style.position = 'fixed'
        document.body.style.width = '100%'
        document.body.style.top = `-${window.scrollY}px`
      }
    },

    // 恢复 body 滚动
    enableBodyScroll() {
      if (typeof document !== 'undefined') {
        const scrollY = document.body.style.top
        document.body.style.overflow = ''
        document.body.style.position = ''
        document.body.style.width = ''
        document.body.style.top = ''
        window.scrollTo(0, parseInt(scrollY || '0') * -1)
      }
    },

    // 处理下拉框显示/隐藏状态变化
    handleSelectVisibleChange(visible, type) {
      if (!this.isMobile) return

      if (visible) {
        // 下拉框打开时，如果是第一次点击，阻止键盘弹出
        if (!this.selectClickedState[type]) {
          this.$nextTick(() => {
            const selectRef = type === 'state' ? this.$refs.stateSelect : this.$refs.citySelect
            if (selectRef && selectRef.$el) {
              const input = selectRef.$el.querySelector('input')
              if (input) {
                input.setAttribute('readonly', 'readonly')
                // 设置已点击标记
                this.selectClickedState[type] = true
              }
            }
          })
        } else {
          // 第二次及以后点击，移除 readonly 允许搜索
          const selectRef = type === 'state' ? this.$refs.stateSelect : this.$refs.citySelect
          if (selectRef && selectRef.$el) {
            const input = selectRef.$el.querySelector('input')
            if (input) {
              input.removeAttribute('readonly')
            }
          }
        }
      } else {
        // 下拉框关闭时，重置点击状态
        this.selectClickedState[type] = false
        // 确保移除 readonly
        const selectRef = type === 'state' ? this.$refs.stateSelect : this.$refs.citySelect
        if (selectRef && selectRef.$el) {
          const input = selectRef.$el.querySelector('input')
          if (input) {
            input.removeAttribute('readonly')
          }
        }
      }
    },

    // 处理下拉框聚焦事件
    handleSelectFocus(type) {
      if (!this.isMobile) return

      // 如果是第一次点击，阻止键盘弹出
      if (!this.selectClickedState[type]) {
        const selectRef = type === 'state' ? this.$refs.stateSelect : this.$refs.citySelect
        if (selectRef && selectRef.$el) {
          const input = selectRef.$el.querySelector('input')
          if (input) {
            input.blur() // 立即失焦，阻止键盘弹出
            // 但保持下拉框打开状态
            this.$nextTick(() => {
              if (selectRef.visible === false) {
                selectRef.visible = true
              }
            })
          }
        }
      }
    },

    // 限制手机号只能输入数字
    handlePhoneInput(event) {
      const char = String.fromCharCode(event.keyCode)
      if (!/^\d+$/.test(char)) {
        event.preventDefault()
      }
    },

    // 限制邮编只能输入数字
    handlePostCodeKeypress(event) {
      const char = String.fromCharCode(event.keyCode)
      if (!/^\d+$/.test(char)) {
        event.preventDefault()
      }
    },

    // 邮编输入处理 - 自动查询并填充地址
    async handlePostCodeInput(value) {
      // 清除非数字字符
      this.formData.post_code = value.replace(/\D/g, '')

      // 重置状态
      this.postCodeStatus = ''
      this.postCodeMessage = ''
      this.availableStreets = []
      this.formData.selectedStreet = ''
      this.formData.streetName = ''

      // 只有输入5位数字时才查询
      if (this.formData.post_code.length !== 5) {
        return
      }

      this.postCodeLoading = true

      try {
        const result = await mexicoAddressService.findByPostCode(this.formData.post_code)

        if (!result.found) {
          // 未找到匹配
          this.postCodeStatus = 'error'
          this.postCodeMessage = this.$t('user.postcode_not_found') || 'No se encontró dirección para este código postal'
          return
        }

        // 保存街道列表
        this.availableStreets = result.streets || []

        if (result.exact && result.streets.length === 1) {
          // 精确匹配 - 只有一个州、一个城市、一个街道
          this.formData.selectedState = result.state.id
          this.formData.stateName = result.state.name
          this.availableCities = await mexicoAddressService.getCitiesByState(result.state.id)
          this.formData.selectedCity = result.city.id
          this.formData.cityName = result.city.name
          this.formData.selectedStreet = result.streets[0].id
          this.formData.streetName = result.streets[0].name
          this.postCodeStatus = 'success'
          this.postCodeMessage = this.$t('user.postcode_auto_filled') || 'Dirección autocompletada'
        } else if (result.state && result.cities.length === 1 && result.streets.length > 1) {
          // 同一州同一城市多个街道 - 自动填充州和城市，街道让用户选择
          this.formData.selectedState = result.state.id
          this.formData.stateName = result.state.name
          this.availableCities = await mexicoAddressService.getCitiesByState(result.state.id)
          this.formData.selectedCity = result.city.id
          this.formData.cityName = result.city.name
          this.formData.selectedStreet = ''
          this.formData.streetName = ''
          this.postCodeStatus = 'success'
          this.postCodeMessage = this.$t('user.postcode_select_street') || 'Por favor seleccione la colonia'
        } else if (result.state && result.cities.length > 1) {
          // 同一州多个城市 - 自动填充州，城市和街道让用户选择
          this.formData.selectedState = result.state.id
          this.formData.stateName = result.state.name
          this.availableCities = result.cities
          this.formData.selectedCity = ''
          this.formData.cityName = ''
          this.formData.selectedStreet = ''
          this.formData.streetName = ''
          this.postCodeStatus = 'success'
          this.postCodeMessage = this.$t('user.postcode_select_city') || 'Por favor seleccione la ciudad'
        } else {
          // 多个州匹配 - 提示用户手动选择
          this.postCodeStatus = 'error'
          this.postCodeMessage = this.$t('user.postcode_multiple_regions') || 'Múltiples regiones, seleccione manualmente'
        }
      } catch (error) {
        console.error('邮编查询失败:', error)
        this.postCodeStatus = 'error'
        this.postCodeMessage = this.$t('user.postcode_query_error') || 'Error al buscar código postal'
      } finally {
        this.postCodeLoading = false
      }
    },

    // 加载墨西哥州数据
    async loadMexicoStates() {
      try {
        this.mexicoStates = await mexicoAddressService.getStates()
      } catch (error) {
        console.error('加载州数据失败:', error)
      }
    },

    // 州选择改变 - 级联加载城市
    async handleStateChange(stateId) {
      const selectedState = this.mexicoStates.find(s => s.id === stateId)
      if (selectedState) {
        this.formData.stateName = selectedState.name
        // 异步加载城市列表
        this.availableCities = await mexicoAddressService.getCitiesByState(stateId)
        // 清空城市和街道选择
        this.formData.selectedCity = ''
        this.formData.cityName = ''
        this.formData.selectedStreet = ''
        this.formData.streetName = ''
        // 清空街道列表
        this.availableStreets = []
        // 清空邮编（因为地址改变了）
        if (this.formData.post_code) {
          this.formData.post_code = ''
          this.postCodeStatus = ''
          this.postCodeMessage = ''
        }
      }
    },

    // 城市选择改变 - 加载街道列表
    async handleCityChange(cityId) {
      const selectedCity = this.availableCities.find(c => c.id === cityId)
      if (selectedCity) {
        this.formData.cityName = selectedCity.name
      }
      // 清空街道选择
      this.formData.selectedStreet = ''
      this.formData.streetName = ''
      // 清空邮编
      if (this.formData.post_code) {
        this.formData.post_code = ''
        this.postCodeStatus = ''
        this.postCodeMessage = ''
      }

      // 加载该城市的街道列表
      if (cityId) {
        try {
          this.availableStreets = await mexicoAddressService.getStreetsByCity(cityId)
        } catch (error) {
          console.error('加载街道列表失败:', error)
          this.availableStreets = []
        }
      } else {
        this.availableStreets = []
      }
    },

    // 街道选择改变 - 自动填充邮编
    handleStreetChange(streetId) {
      const selectedStreet = this.availableStreets.find(s => s.id === streetId)
      if (selectedStreet) {
        this.formData.streetName = selectedStreet.name

        // 从街道数据中获取邮编并自动填充
        if (selectedStreet.post_code) {
          this.formData.post_code = selectedStreet.post_code
          this.postCodeStatus = 'success'
          this.postCodeMessage = this.$t('user.postcode_auto_filled_from_address') || 'Código postal autocompletado desde dirección'
        }
      }
    },

    // 获取地址列表
    getList(){
      this.$axios.get('/api/user/address/lst').then(res=>{
        this.list = res.data.list
      })
    },

    // 打开添加地址弹窗
    addAddress(){
      this.editId = 0
      this.dialogVisible = true
      // 重置下拉框点击状态
      this.selectClickedState = {
        state: false,
        city: false
      }
    },

    // 关闭弹窗
    handleClose(){
      this.formReset()
      this.$refs.addressForm && this.$refs.addressForm.clearValidate()
      this.dialogVisible = false
    },

    // 提交表单
    bindSubmit(){
      this.$refs.addressForm.validate((valid) => {
        if (!valid) {
          return false
        }

        // 提交数据
        this.$axios.post('/api/user/address/create',{
          is_default: this.formData.checked ? 1 : 0,
          real_name: this.formData.name,
          last_name: this.formData.last_name,
          phone: this.formData.phone,
          external_number: this.formData.external_number,
          street: this.formData.street,
          detail: this.formData.con,
          address_id: this.editId,
          area_code: this.areaCode,
          post_code: this.formData.post_code,
          email: this.formData.email,
          district: this.formData.district,
          state: this.formData.cityName, // 城市名称（保存到 state 字段）
          city_id: this.formData.selectedState, // 州ID
          city: this.formData.stateName, // 州名称
          province: 'México'
        }).then(res=>{
          this.dialogVisible = false
          this.getList()
          this.formReset()
          return Message.success('Success')
        }).catch(err=>{
          return Message.error(err);
        })
      })
    },

    // 设为默认地址
    bindDefault(item){
      this.$axios.post('/api/user/address/update/'+item.address_id).then(res=>{
        this.getList()
        return Message.success('Success')
      })
    },

    // 删除地址
    bingDelete(item,index){
      // 默认地址不允许删除
      if (item.is_default == 1) {
        return Message.warning(this.$t('user.delete_default_msg'));
      }

      this.$confirm(this.$t('user.delete_msg'), this.$t('user.tips'), {
        confirmButtonText: this.$t('goods.determine'),
        cancelButtonText: this.$t('goods.cancel'),
        type: 'warning'
      }).then(res=>{
        this.$axios.post('/api/user/address/delete/'+item.address_id).then(data=>{
          this.getList()
          return Message.success('Success')
        }).catch(err=>{
          return Message.error(err);
        })
      }).catch(() => {})
    },

    // 编辑地址
    async edit(item){
      this.dialogVisible = true
      this.editId = item.address_id

      // 重置下拉框点击状态
      this.selectClickedState = {
        state: false,
        city: false
      }

      try {
        const res = await this.$axios.get('/api/user/address/detail/'+item.address_id)
        let data = res.data
        this.formData.name = data.real_name || ''
        this.formData.last_name = data.last_name || ''
        this.formData.phone = data.phone || ''
        this.formData.external_number = data.external_number || ''
        this.formData.street = data.street || ''
        this.formData.con = data.detail || ''
        this.formData.checked = data.is_default ? true : false
        this.formData.province = data.province || 'México'
        this.formData.post_code = data.post_code || ''
        this.formData.district = data.district || ''
        this.formData.email = data.email || ''
        this.areaCode = data.area_code || this.country[0].area_code

        // 根据保存的州名称找到州信息
        const savedState = await mexicoAddressService.findStateByName(data.city)
        if (savedState) {
          this.formData.selectedState = savedState.id
          this.formData.stateName = savedState.name
          // 异步加载城市列表
          this.availableCities = await mexicoAddressService.getCitiesByState(savedState.id)

          // 根据保存的城市名称找到城市ID
          const savedCity = await mexicoAddressService.findCityByName(data.state, savedState.id)
          if (savedCity) {
            this.formData.selectedCity = savedCity.id
            this.formData.cityName = savedCity.name
          }
        }
      } catch (error) {
        console.error('获取地址详情失败:', error)
      }
    },

    // 表单重置
    formReset(){
      this.formData = {
        name: '',
        last_name: '',
        phone: '',
        con: '',
        checked: false,
        province: 'México',
        post_code: '',
        district: '',
        external_number: '',
        street: '',
        email: '',
        selectedState: '',
        selectedCity: '',
        selectedStreet: '',
        stateName: '',
        cityName: '',
        streetName: '',
      }
      this.availableCities = []
      this.availableStreets = []
      this.areaCode = this.country[0].area_code
      this.editId = 0
      // 重置下拉框点击状态
      this.selectClickedState = {
        state: false,
        city: false
      }
      // 重置邮编状态
      this.postCodeLoading = false
      this.postCodeStatus = ''
      this.postCodeMessage = ''
    }
  }
}
</script>

<style lang="scss" scoped>
/* ========== 地址卡片样式 ========== */
.address-card {
  position: relative;
  cursor: pointer;
  transition: box-shadow 0.3s ease;
  min-height: 150px;
  display: flex;
  flex-direction: column;

  .address-card-content {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  &:hover {
    box-shadow: 0 0 16px rgba(0, 0, 0, 0.1);
  }

  .moren {
    position: absolute;
    left: 0;
    bottom: 0;
    padding: 4px 12px;
    color: #fff;
    background: #fc780e;
    font-size: 11px;
    z-index: 1;
    border-radius: 0 8px 0 16px;
  }

  &.addbox {
    cursor: pointer;

    .add-content {
      i {
        transition: all 0.3s ease;
      }
    }

    &:hover {
      border-color: #fc780e;
      background-color: #fff7ed;
      box-shadow: 0 0 16px rgba(252, 120, 14, 0.15);

      .add-content i {
        color: #fc780e;
        transform: scale(1.1);
      }

      .add-content p {
        color: #fc780e;
      }
    }
  }
}

/* 文本截断 */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* ========== 小图标按钮样式 ========== */
.action-btn-sm {
  @apply flex items-center justify-center w-7 h-7 rounded-full transition-all cursor-pointer border-none;

  i {
    font-size: 14px;
  }

  &.action-btn-default {
    @apply bg-orange-50 text-orange-500;

    &:hover {
      @apply bg-orange-100 text-orange-600;
      transform: scale(1.05);
    }
  }

  &.action-btn-edit {
    @apply bg-blue-50 text-blue-500;

    &:hover {
      @apply bg-blue-100 text-blue-600;
      transform: scale(1.05);
    }
  }

  &.action-btn-delete {
    @apply bg-red-50 text-red-500;

    &:hover {
      @apply bg-red-100 text-red-600;
      transform: scale(1.05);
    }
  }
}

/* ========== Element UI 表单优化 ========== */
::v-deep .el-form-item {
  margin-bottom: 18px;
}

::v-deep .el-form-item__error {
  padding-top: 2px;
  font-size: 12px;
}

/* ========== 自定义弹窗样式 ========== */
.address-dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.address-dialog-container {
  background: #fff;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  &.desktop {
    width: 90%;
    max-width: 700px;
    max-height: 90vh;
    border-radius: 8px;
  }

  &.mobile {
    width: 100%;
    height: 100%;
  }
}

.address-dialog-header {
  flex-shrink: 0;
  padding: 16px 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  align-items: center;
  justify-content: space-between;

  .address-dialog-title {
    font-size: 18px;
    font-weight: 600;
    color: #303133;
  }

  .el-icon-close {
    font-size: 20px;
    color: #909399;
    cursor: pointer;
    transition: color 0.3s;

    &:hover {
      color: #fc780e;
    }
  }
}

.address-dialog-body {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
}

.address-dialog-footer {
  flex-shrink: 0;
  padding: 16px 20px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: center;
  gap: 12px;
}

@media (max-width: 768px) {
  .address-dialog-body {
    padding: 16px;
  }

  .address-dialog-footer {
    flex-direction: column;
    gap: 10px;
    padding-bottom: calc(16px + env(safe-area-inset-bottom));
  }

  .address-dialog-body ::v-deep .el-input__inner,
  .address-dialog-body ::v-deep .el-textarea__inner,
  .address-dialog-body ::v-deep .el-select .el-input__inner {
    font-size: 16px !important;
  }

  .address-dialog-body ::v-deep .el-select .el-input__inner[readonly] {
    cursor: pointer !important;
    background-color: #fff !important;
    color: #606266 !important;
  }
}

/* ========== 弹窗自定义按钮样式 ========== */
.custom-btn-primary,
.custom-btn-secondary {
  min-width: 120px;
  padding: 10px 32px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid transparent;
  outline: none;
}

.custom-btn-primary {
  background: #fc780e;
  color: white;
  border-color: #fc780e;

  &:hover {
    background: #e36700;
    border-color: #e36700;
  }

  &:active {
    background: #d45f00;
  }
}

.custom-btn-secondary {
  background: white;
  color: #606266;
  border-color: #DCDFE6;

  &:hover {
    color: #fc780e;
    border-color: #fc780e;
    background: #fff7ed;
  }

  &:active {
    color: #e36700;
    border-color: #e36700;
  }
}

@media (max-width: 768px) {
  .custom-btn-primary,
  .custom-btn-secondary {
    width: 100%;
    height: 44px;
    padding: 12px 24px;
  }
}

/* ========== Element UI Select 全局宽度 ========== */
::v-deep .el-select {
  width: 100%;
}

/* ========== 邮编输入框样式 ========== */
.postcode-input-wrapper {
  position: relative;

  .postcode-message {
    font-size: 12px;
    margin-top: 4px;
    line-height: 1.4;
  }

  ::v-deep .el-input__suffix {
    display: flex;
    align-items: center;

    i {
      font-size: 16px;
    }

    .el-icon-loading {
      color: #409EFF;
    }

    .el-icon-success {
      color: #67C23A;
    }

    .el-icon-warning {
      color: #E6A23C;
    }
  }
}
</style>
