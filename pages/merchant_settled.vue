<template>
  <div class="min-h-screen bg-gray-50 py-6 px-4 sm:px-6 lg:px-8">
    <div class="max-w-4xl mx-auto mb-6">
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sm:p-8 lg:p-10">
        <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 mb-8 text-center">{{$t('user.settled_apply')}}</h1>
        <div class="settled-main">
          <el-form :model="ruleForm" :rules="rules" ref="ruleForm" class="space-y-6"
                   @submit.native.prevent>
            <el-form-item :label="$t('user.shop_name')+'：'" prop="name" label-width="auto">
              <el-input v-model="ruleForm.name" :placeholder="$t('user.input_shop_name')" class="w-full sm:w-96"></el-input>
            </el-form-item>
            <el-form-item :label="$t('user.shop_name')+'('+$t('home.lang_en')+')：'" prop="name_en" label-width="auto">
              <el-input v-model="ruleForm.name_en" :placeholder="$t('user.input_shop_name')" class="w-full sm:w-96"></el-input>
            </el-form-item>
            <el-form-item :label="$t('user.shop_name')+'('+$t('home.lang_es')+')：'" prop="name_es" label-width="auto">
              <el-input v-model="ruleForm.name_es" :placeholder="$t('user.input_shop_name')" class="w-full sm:w-96"></el-input>
            </el-form-item>
            <el-form-item :label="$t('other.merchant_1')+'：'" prop="commercial_tenant" label-width="auto">
              <el-input v-model="ruleForm.commercial_tenant" :placeholder="$t('other.merchant_input_1')" class="w-full sm:w-96"></el-input>
            </el-form-item>
            <el-form-item :label="$t('other.merchant_2')+'：'" prop="username" label-width="auto">
              <el-input v-model="ruleForm.username" :placeholder="$t('user.Legal_name')" class="w-full sm:w-96"></el-input>
            </el-form-item>
            <el-form-item :label="$t('user.phone')+'：'" prop="phone" label-width="auto">
              <el-input v-model="ruleForm.phone" :placeholder="$t('login.phone')" class="w-full sm:w-96"></el-input>
            </el-form-item>
            <el-form-item :label="$t('login.code_text')+'：'" prop="yanzhengma" label-width="auto">
              <div class="flex flex-col sm:flex-row gap-2">
                <el-input v-model="ruleForm.yanzhengma" :placeholder="$t('login.code')" class="flex-1 sm:max-w-[200px]"></el-input>
                <button type="button" class="code-btn" :disabled="disabled" :class="disabled === true ? 'on' : ''" @click="code">
                  {{ text }}
                </button>
              </div>
            </el-form-item>
            <el-form-item :label="$t('user.store_type')+'：'" prop="classification" label-width="auto">
              <el-select v-model="ruleForm.classification" :placeholder="$t('user.store_type_msg')" class="w-full sm:w-96">
                <el-option
                  :label="item.category_name"
                  :value="item.merchant_category_id"
                  v-for="(item, index) in array"
                  :key="index"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('user.license')+'：'" required label-width="auto">
              <div class="space-y-3">
                <div class="text-sm text-gray-600">
                  {{$t('user.unload_msg')}}
                  <span class="text-xs text-gray-400">({{$t('user.unload_more_msg')}})</span>
                </div>
                <div class="imageUrl">
                  <!-- 图片回填 -->
                  <ul v-for="(item,index) in imgUrl" :key="index" class="el-upload-list el-upload-list--picture-card">
                    <li tabindex="0" class="el-upload-list__item is-success">
                      <img :src="item" alt="" class="el-upload-list__item-thumbnail">
                      <a class="el-upload-list__item-name"><i class="el-icon-document"></i></a>
                      <label class="el-upload-list__item-status-label"><i
                        class="el-icon-upload-success el-icon-check"></i></label>
                      <i class="el-icon-close"></i><i class="el-icon-close-tip">{{$t('login.delete_keyword')}}</i><span
                      class="el-upload-list__item-actions">
                        <span class="el-upload-list__item-delete" @click="handleRemove1(index)"><i
                          class="el-icon-delete"></i></span></span>
                    </li>
                  </ul>
                </div>
                <el-upload
                  :action="upLoadUrl"
                  list-type="picture-card"
                  :limit="currentLimit"
                  accept="image/*"
                  :before-upload="beforeAvatarUpload"
                  :on-success="handleSuccess"
                  :on-remove="handleRemove"
                  :on-exceed="handleExceed"
                >
                  <i class="el-icon-plus"></i>
                </el-upload>
                <CustomDialog :visible.sync="dialogVisible" :show-header="false">
                  <img width="100%" :src="dialogImageUrl" alt="">
                </CustomDialog>
              </div>
            </el-form-item>
            <div class="flex items-start gap-2">
              <el-checkbox v-model="checked">{{$t('login.read_agree')}}</el-checkbox>
              <span class="text-orange-600 cursor-pointer hover:underline" @click="showProtocal=true">《{{$t('user.settled_protocol')}}》</span>
            </div>
            <div class="pt-6 flex justify-center">
              <button type="button" @click="onSubmit" class="btn-primary" :disabled="submitting">
                <span v-if="!submitting">{{$t('user.apply_submit')}}</span>
                <span v-else>{{$t('user.submitting') || 'Enviando...'}}</span>
              </button>
            </div>
          </el-form>
        </div>
      </div>
    </div>
    <!--入驻协议-->
    <div v-if="showProtocal" class="protocolModal">
      <div class="protocolCount">
        <div class="protocolMain">
          <div class="title">{{$t('user.settled_protocol')}}</div>
          <div class="content">
            <div class="content-main" v-html="agreement"></div>
          </div>
          <div class="sureBbtn">
            <button type="button" @click="showProtocal=false;checked=true;" class="btn-primary">{{$t('user.agree_protocol')}}</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import {Message} from 'element-ui';
import sendVerifyCode from "@/mixins/SendVerifyCode";
import CustomDialog from '@/components/CustomDialog.vue'
export default {
  name: "merchantSettled",
  auth: "guest",
  mixins: [sendVerifyCode],
  components: { CustomDialog },
  data() {
    var checkphone = (rule, value, callback) => {
      // let phoneReg = /(^1[3|4|5|6|7|8|9]\d{9}$)|(^09\d{8}$)/;

      if (value == "") {
        callback(new Error(this.$t('login.phone')));
      } else if (!/^1[23456789]\d{9}$/.test(value)) {//引入methods中封装的检查手机格式的方法
        callback(new Error(this.$t('login.phone_verify')));
      } else {
        callback();
      }
    };
    return {
      upLoadUrl: process.env.BASE_URL + "/api/upload/image/file",
      imgUrl: [],
      pics: [],
      tables: {
        /*表格数据*/
        tableData: [],
        /*默认显示页码*/
        currentPage: 1,
        /*总数*/
        total: 0,
        /*当前页*/
        page: 1,
        /*分页*/
        limit: 10,
        /*加载框*/
        tableLoading: false
      },
      ruleForm: {
        name: '',
        name_en: '',
        name_es: '',
        commercial_tenant: '',
        username: '',
        phone: '',
        yanzhengma: '',
        classification: '',
        images: []
      },
      dialogImageUrl: '',
      dialogVisible: false,
      hideUpload: false,
      checked: false,
      showProtocal: false,
      isShowCode: false,
      codeVal: '',
      codeUrl: '',
      keyCode: '',
      codeKey: '',
      validate: false,
      array: [],
      intention_id: '',
      agreement: '',
      submitting: false,
      rules: {
        name: [
          {required: true, message: this.$t('user.input_shop_name'), trigger: 'blur'},
          // {min: 3, max: 15, message: '长度在 3 到 15 个字符', trigger: 'blur'}
        ],
        name_en: [
          {required: true, message: this.$t('user.input_shop_name'), trigger: 'blur'},
          // {min: 3, max: 15, message: '长度在 3 到 15 个字符', trigger: 'blur'}
        ],
        name_es: [
          {required: true, message: this.$t('user.input_shop_name'), trigger: 'blur'},
          // {min: 3, max: 15, message: '长度在 3 到 15 个字符', trigger: 'blur'}
        ],
        commercial_tenant: [
          {required: true, message: this.$t('other.merchant_input_1'), trigger: 'blur'},
          // {min: 3, max: 15, message: '长度在 3 到 15 个字符', trigger: 'blur'}
        ],
        username: [
          {required: true, message: this.$t('user.Legal_name'), trigger: 'blur'},
          // {min: 2, max: 5, message: '长度在 2 到 5 个字符', trigger: 'blur'}
        ],
        yanzhengma: [
          {required: true, message: this.$t('login.code'), trigger: 'blur'}
        ],
        phone: [
          {required: true, validator: checkphone, trigger: ['blur', 'change']}
        ],
        classification: [
          {required: true, message: this.$t('user.store_type_msg'), trigger: 'change'}
        ]
      },
      uploadLimit: 10,
      currentLimit: 10
    };
  },
  fetch({store}) {
    store.commit("isHeader", true);
    store.commit("isFooter", true);
  },
  head() {
    return {
      title: this.$t('user.settled_apply')+"-" + this.$store.state.titleCon
    }
  },
  beforeMount() {
    if(!this.$auth.loggedIn){
      this.$store.commit("isLogin", true);
    }
    this.intention_id = this.$route.query.intention_id;
    this.getClassfication();
    this.getAgreement();
    if (this.intention_id) this.getDetails(this.intention_id)
    this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);
  },
  mounted() {
  },
  methods: {
    //编辑时候进来获取历史提交数据
    getDetails(id) {
      let that = this;
      that.$axios.get("/api/intention/detail/" + id).then(res => {
        let data = res.data;
        this.ruleForm = {
          name: data.mer_name,
          name_en: data.mer_name_english,
          name_es: data.mer_name_spanish,
          commercial_tenant: data.commercial_tenant,
          username: data.name,
          phone: data.phone,
          yanzhengma: '',
          classification: data.merchant_category_id,
        };
        this.imgUrl = data.images
        this.currentLimit = this.uploadLimit - this.imgUrl.length || -1;
        // this.pics = data.images
        this.checked = true;
      }).catch(err => {
        that.$message.error(err);
      });
    },
    //获取商户分类
    getClassfication() {
      let that = this;
      that.$axios.get("/api/intention/cate").then(res => {
        that.array = res.data
      }).catch(err => {
        that.$message.error(err);
      });
    },
    //获取入驻协议内容
    getAgreement() {
      let that = this;
      that.$axios.get("/api/config").then(res => {
        that.agreement = res.data.sys_intention_agree
      }).catch(err => {
        that.$message.error(err);
      });
    },
    resetForm(formName) {
      this.$refs[formName].resetFields();
    },
    again() {
      this.getcaptcha()
    },
    getcaptcha() {
      let that = this;
      that.$axios.get("/api/captcha").then(res => {
        that.codeUrl = data.data.captcha; //图片路径
        that.codeVal = data.data.code; //图片验证码
        that.codeKey = data.data.key //图片验证码key
        that.isShowCode = true;
      }).catch(err => {
        that.$message.error(err);
      });
    },
    async code() {
      let that = this;
      if (!that.ruleForm.phone) return that.$message.error(that.$t('home.phone_msg'));
      if (!/^1[23456789]\d{9}$/.test(that.ruleForm.phone)) return that.$message.error(that.$t('login.phone_verify'));
      this.$axios.post("/api/auth/verify", {
        phone: that.ruleForm.phone,
        type: 'intention',
        key: that.keyCode
      }).then(res => {
        that.$message.success(res.message);
        that.sendCode();
      }).catch(err => {
        that.$message.error(err);
      });
    },
    onSubmit() {
      let that = this;
      if(!this.$auth.loggedIn){
        return Message.warning(that.$t('user.login_msg'));
      }
      if (that.submitting) return; // 防止重复提交

      if (that.validateForm() && that.validate) {
        that.submitting = true;

        let requestData = {
          phone: that.ruleForm.phone,
          mer_name: that.ruleForm.name,
          mer_name_english: that.ruleForm.name_en,
          mer_name_spanish: that.ruleForm.name_es,
          commercial_tenant: that.ruleForm.commercial_tenant,
          name: that.ruleForm.username,
          code: that.ruleForm.yanzhengma,
          merchant_category_id: that.ruleForm.classification,
          images: that.imgUrl.concat(that.pics)
        }
        if (!requestData.images.length) {
          that.submitting = false;
          return Message.error(that.$t('user.unload_msg'));
        }
        if (that.intention_id) {
          that.$axios.post("/api/intention/update/" + that.intention_id, requestData).then(res => {
            that.$message.success(res.message);
            that.$router.push({
              path: `/user/settle_record`,
              query: {
                type: 1
              }
            })
          }).catch(err => {
            that.submitting = false;
            that.$message.error(err);
          });
        } else {
          that.$axios.post("/api/intention/create", requestData).then(res => {
            that.$message.success(res.message);
            that.$router.push({
              path: `/user/settle_record`,
              query: {
                type: 1
              }
            })
          }).catch(err => {
            that.submitting = false;
            that.$message.error(err);
          });
        }
      }
    },
    validateForm: function () {
      let that = this,
        value = that.ruleForm;
      if (!value.name) return Message.error(that.$t('user.input_shop_name'));
      if (!value.name_en) return Message.error(that.$t('user.input_shop_name'));
      if (!value.name_es) return Message.error(that.$t('user.input_shop_name'));
      if (!value.commercial_tenant) return Message.error(that.$t('other.merchant_input_1'));
      if (!value.username) return Message.error(that.$t('user.Legal_name'));
      if (!value.phone) return Message.error(that.$t('login.phone'));
      if (!/^1[23456789]\d{9}$/.test(value.phone)) return Message.error(that.$t('login.phone_verify'));
      if (!value.yanzhengma) return Message.error(that.$t('login.input_code'));
      if (!value.classification) return Message.error(that.$t('user.store_type_msg'));
      if (!that.checked) return Message.error(that.$t('user.settled_protocol_agree'));
      if (that.isShowCode && !that.codeVal) return Message.error(that.$t('user.picture_code'));
      that.validate = true;
      return true;
    },
    //上传图片前的图片验证回调
    beforeAvatarUpload(file) {
      //图片格式
      const isJPG = file.type === 'image/jpg' || file.type === 'image/png' || file.type === 'image/jpeg';
      //图片大小
      const isLt2M = file.size / 1024 / 1024 <= 2;
      if (!isJPG) {
        this.$message.error(this.$t('user.picture_format'));
      }
      if (!isLt2M) {
        this.$message.error(this.$t('user.max_picture_size'));
      }
      const _this = this;
      return isJPG && isLt2M;
    },
    handleExceed() {
      this.$message.warning(this.$t('user.max_picture_num'));
    },

    handleRemove(file, fileList) {
      this.pics = [];
      fileList.forEach(item => {
        this.pics.push(item.response.data.url);
      });
      this.currentLimit = this.uploadLimit - this.pics.length - this.imgUrl.length || -1;
    },
    handleRemove1(index) {
      this.imgUrl.splice(index, 1)
      this.currentLimit = this.uploadLimit - this.imgUrl.length || -1;
    },
    // 文件上传失败时的钩子
    handleError(err, file, fileList) {
    },
    handleSuccess(response) {
      if (response.status === 200) {
        this.pics.push(response.data.path);
      } else if (response.status === 400) {
        this.$message.error(response.msg);
      }
    }

  }
}
</script>

<style lang="scss" scoped>
.settled-main {
  ::v-deep .el-form-item {
    margin-bottom: 0;
  }

  ::v-deep .el-form-item__label {
    color: #666666;
    padding-bottom: 8px;
  }

  ::v-deep .el-input__inner {
    height: 40px;
  }

  ::v-deep .el-checkbox__input.is-checked + .el-checkbox__label {
    color: #666666;
  }

  .code-btn {
    min-width: 96px;
    height: 40px;
    padding: 0 16px;
    text-align: center;
    color: #E93323;
    border: 1px solid #E93323;
    border-radius: 4px;
    background: #fff;
    cursor: pointer;
    font-size: 14px;
    transition: all 0.3s;
    white-space: nowrap;

    &:hover:not(:disabled) {
      background: #fff5f5;
    }

    &:disabled,
    &.on {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }
}

.btn-primary {
  min-width: 140px;
  padding: 12px 48px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid transparent;
  background: #FF6B00;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #FF8534;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.hide .el-upload--picture-card {
  display: none;
}

.protocolModal {
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, .5);
  position: fixed;
  top: 0;
  left: 0;
  z-index: 10;
  padding: 20px;
  overflow-y: auto;

  .protocolCount {
    max-width: 900px;
    width: 100%;
    margin: 0 auto;
    min-height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;

    .protocolMain {
      width: 100%;
      max-height: 90vh;
      background: #fff;
      border-radius: 6px;
      padding: 20px;
      display: flex;
      flex-direction: column;

      @media (min-width: 640px) {
        padding: 32px;
      }

      .title {
        padding: 20px 0;
        text-align: center;
        color: #333333;
        font-size: 18px;
        font-weight: bold;

        @media (min-width: 640px) {
          font-size: 20px;
        }
      }

      .content-main {
        color: #333;
        line-height: 20px;
        overflow-y: auto;
        flex: 1;
        max-height: 50vh;

        @media (min-width: 640px) {
          max-height: 500px;
        }
      }
    }
  }

  .sureBbtn {
    text-align: center;
    margin-top: 30px;

    @media (min-width: 640px) {
      margin-top: 60px;
    }
  }
}
</style>
