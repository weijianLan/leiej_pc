<template>
  <div class="min-h-screen py-8 bg-white">
    <div class="max-w-5xl mx-auto px-4">

      <!-- 个人资料卡片 -->
      <div class="bg-white rounded-lg border border-gray-300 mb-4 p-6">
        <h2 class="text-lg font-semibold text-gray-800 mb-6">{{ $t('user.profile') }}</h2>

        <!-- 头像区域 -->
        <div class="flex items-center pb-6 mb-6 border-b border-gray-200">
          <div class="mr-6">
            <img
              v-if="userInfo.avatar"
              :src="userInfo.avatar"
              alt="avatar"
              class="w-20 h-20 rounded-full object-cover"
            />
            <img
              v-else-if="fileList.length > 0"
              :src="fileList[fileList.length - 1]"
              alt="avatar"
              class="w-20 h-20 rounded-full object-cover"
            />
            <img
              v-else
              src="~/assets/svg/DefaultAvatar.svg"
              alt="avatar"
              class="w-20 h-20 rounded-full"
            />
          </div>
          <el-upload
            class="upload-demo"
            :action="upLoadUrl"
            :on-success="handleSuccess"
            :show-file-list="false"
          >
            <button type="button" class="text-sm text-orange-600 hover:text-orange-700 font-medium">
              {{ $t('user.change_avatar') }}
            </button>
          </el-upload>
        </div>

        <!-- Icon卡片信息列表 -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- 昵称卡片 -->
          <div class="flex items-start border border-gray-300 rounded-lg p-4">
            <div class="w-12 h-12 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-center mr-4 flex-shrink-0">
              <svg width="24" height="24" viewBox="0 0 48 48" fill="none">
                <circle cx="24" cy="24" r="20" stroke="#333" stroke-width="3"/>
                <circle cx="24" cy="18" r="6" stroke="#333" stroke-width="3"/>
                <path d="M10 35c2-6 6-9 14-9s12 3 14 9" stroke="#333" stroke-width="3" stroke-linecap="round"/>
              </svg>
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-xs text-gray-500 mb-2">{{ $t('user.nickname') }}</div>
              <div class="text-sm text-gray-900 truncate">{{ userInfo.nickname || $t('other.not_set') }}</div>
            </div>
            <button
              type="button"
              @click="isNickname = true"
              class="text-sm text-orange-600 hover:text-orange-700 font-medium ml-4"
            >
              {{ $t('user.modify') }}
            </button>
          </div>

          <!-- 手机号卡片 -->
          <div class="flex items-start border border-gray-300 rounded-lg p-4">
            <div class="w-12 h-12 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-center mr-4 flex-shrink-0">
              <svg width="24" height="24" viewBox="0 0 48 48" fill="none">
                <rect x="10" y="4" width="28" height="40" rx="2" stroke="#333" stroke-width="3"/>
                <path d="M10 36h28M22 40h4" stroke="#333" stroke-width="3" stroke-linecap="round"/>
              </svg>
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-xs text-gray-500 mb-2">{{ $t('user.mine_phone') }}</div>
              <div class="text-sm text-gray-900 truncate">{{ userInfo.phone || $t('other.not_set') }}</div>
            </div>
            <button
              type="button"
              disabled
              class="text-sm text-gray-400 font-medium ml-4 cursor-not-allowed"
            >
              {{ $t('user.modify') }}
            </button>
          </div>

          <!-- ID卡片 -->
          <div class="flex items-start border border-gray-300 rounded-lg p-4">
            <div class="w-12 h-12 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-center mr-4 flex-shrink-0">
              <svg width="24" height="24" viewBox="0 0 48 48" fill="none">
                <rect x="4" y="10" width="40" height="28" rx="2" stroke="#333" stroke-width="3"/>
                <path d="M4 18h40M12 26h8M12 32h12" stroke="#333" stroke-width="3" stroke-linecap="round"/>
              </svg>
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-xs text-gray-500 mb-2">{{ $t('user.user_id') }}</div>
              <div class="text-sm text-gray-900">{{ userInfo.uid !== undefined && userInfo.uid !== null && userInfo.uid !== '' ? userInfo.uid : $t('other.not_set') }}</div>
            </div>
          </div>

          <!-- 邮箱卡片 -->
          <div class="flex items-start border border-gray-300 rounded-lg p-4">
            <div class="w-12 h-12 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-center mr-4 flex-shrink-0">
              <svg width="24" height="24" viewBox="0 0 48 48" fill="none">
                <path d="M4 12L24 24L44 12V12C44 9.79086 42.2091 8 40 8H8C5.79086 8 4 9.79086 4 12V12Z" stroke="#333" stroke-width="3" stroke-linejoin="round"/>
                <path d="M44 12V36C44 38.2091 42.2091 40 40 40H8C5.79086 40 4 38.2091 4 36V12" stroke="#333" stroke-width="3" stroke-linejoin="round"/>
                <path d="M24 24L4 12" stroke="#333" stroke-width="3" stroke-linejoin="round"/>
                <path d="M44 12L24 24" stroke="#333" stroke-width="3" stroke-linejoin="round"/>
              </svg>
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-xs text-gray-500 mb-2">{{ $t('user.email') }}</div>
              <div class="text-sm text-gray-900 truncate">{{ userInfo.email || $t('other.not_set') }}</div>
            </div>
            <button
              type="button"
              disabled
              class="text-sm text-gray-400 font-medium ml-4 cursor-not-allowed"
            >
              {{ $t('user.modify') }}
            </button>
          </div>
        </div>
      </div>

      <!-- 账户安全卡片 -->
      <div class="bg-white rounded-lg border border-gray-300 mb-6 p-6">
        <h2 class="text-lg font-semibold text-gray-800 mb-6">{{ $t('user.account_security') }}</h2>

        <div class="flex items-start border border-gray-300 rounded-lg p-4">
          <div class="w-12 h-12 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-center mr-4 flex-shrink-0">
            <svg width="24" height="24" viewBox="0 0 48 48" fill="none">
              <path d="M14 20V14a10 10 0 0120 0v6" stroke="#333" stroke-width="3" stroke-linecap="round"/>
              <rect x="6" y="20" width="36" height="22" rx="2" stroke="#333" stroke-width="3"/>
              <circle cx="24" cy="31" r="2" fill="#333"/>
            </svg>
          </div>
          <div class="flex-1">
            <div class="text-xs text-gray-500 mb-2">{{ $t('user.login_password') }}</div>
            <div class="text-sm text-gray-900">******</div>
          </div>
          <button
            type="button"
            disabled
            class="text-sm text-gray-400 font-medium ml-4 cursor-not-allowed"
          >
            {{ $t('user.modify') }}
          </button>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="flex gap-3 justify-center lg:justify-end">
        <button
          type="button"
          @click="longOut"
          class="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-sm rounded transition-colors"
        >
          {{ $t('user.log_out') }}
        </button>
      </div>
      </div>

      <!-- 修改密码弹窗等其他内容保留原样 -->

      <!-- 修改密码弹窗 -->
      <CustomDialog
        :title="$t('user.change_pwd')"
        :visible.sync="isPassword"
        width="90%"
        max-width="500px"
      >
        <div class="space-y-4">
          <div class="flex items-center gap-3">
            <div class="flex-1 flex border border-gray-300 rounded overflow-hidden">
              <span class="px-3 py-2 bg-gray-50 text-gray-600 border-r border-gray-300">{{ userInfo.area_code }}</span>
              <input disabled :placeholder="$t('login.phone')" v-model="userInfo.phone" class="flex-1 px-3 py-2 outline-none bg-gray-50" />
            </div>
          </div>
          <div class="flex items-center gap-3">
            <input :placeholder="$t('login.input_code')" v-model="passwordData.code" class="flex-1 px-3 py-2 border border-gray-300 rounded outline-none focus:border-orange-500" />
            <button @click="getCode(0)" :disabled="disabled" class="px-4 py-2 border border-gray-300 rounded hover:border-orange-500 hover:text-orange-500 transition-colors whitespace-nowrap">{{ text }}</button>
          </div>
          <div v-if="isShowCode" class="flex items-center gap-3">
            <input v-model="codeVal" :placeholder="$t('login.input_code')" class="flex-1 px-3 py-2 border border-gray-300 rounded outline-none focus:border-orange-500" />
            <img :src="codeUrl" alt="" @click="again" class="h-10 cursor-pointer border border-gray-300 rounded" />
          </div>
          <div>
            <input :placeholder="$t('login.news_pwd')" type="password" v-model="passwordData.newPassword" class="w-full px-3 py-2 border border-gray-300 rounded outline-none focus:border-orange-500" />
          </div>
        </div>
        <template v-slot:footer>
          <button @click="handleClose" class="dialog-btn dialog-btn-cancel">{{ $t("user.cancel") }}</button>
          <button @click="bindPassword" class="dialog-btn dialog-btn-primary">{{ $t("user.confirm") }}</button>
        </template>
      </CustomDialog>

      <!-- 修改手机号弹窗 -->
      <CustomDialog
        :title="$t('user.change_phone')"
        :visible.sync="isPhone"
        width="90%"
        max-width="500px"
      >
        <div class="space-y-4">
          <div>
            <input :placeholder="$t('user.input_phone')" v-model="phoneData.newPhone" class="w-full px-3 py-2 border border-gray-300 rounded outline-none focus:border-orange-500" />
          </div>
          <div class="flex items-center gap-3">
            <input :placeholder="$t('login.input_code')" v-model="phoneData.code" class="flex-1 px-3 py-2 border border-gray-300 rounded outline-none focus:border-orange-500" />
            <button @click="getCode(1)" :disabled="disabled" class="px-4 py-2 border border-gray-300 rounded hover:border-orange-500 hover:text-orange-500 transition-colors whitespace-nowrap">{{ text }}</button>
          </div>
        </div>
        <template v-slot:footer>
          <button @click="handleClose" class="dialog-btn dialog-btn-cancel">{{ $t("user.cancel") }}</button>
          <button @click="bindNewPhone" class="dialog-btn dialog-btn-primary">{{ $t("user.confirm") }}</button>
        </template>
      </CustomDialog>

      <!-- 修改邮箱弹窗 -->
      <CustomDialog
        :title="$t('user.change_email')"
        :visible.sync="isEmail"
        width="90%"
        max-width="500px"
      >
        <div class="space-y-4">
          <div>
            <input :placeholder="$t('user.input_email')" v-model="emailData.newEmail" type="email" class="w-full px-3 py-2 border border-gray-300 rounded outline-none focus:border-orange-500" />
          </div>
          <div class="flex items-center gap-3">
            <input :placeholder="$t('login.input_code')" v-model="emailData.code" class="flex-1 px-3 py-2 border border-gray-300 rounded outline-none focus:border-orange-500" />
            <button @click="getCode(2)" :disabled="disabled" class="px-4 py-2 border border-gray-300 rounded hover:border-orange-500 hover:text-orange-500 transition-colors whitespace-nowrap">{{ text }}</button>
          </div>
        </div>
        <template v-slot:footer>
          <button @click="handleClose" class="dialog-btn dialog-btn-cancel">{{ $t("user.cancel") }}</button>
          <button @click="bindNewEmail" class="dialog-btn dialog-btn-primary">{{ $t("user.confirm") }}</button>
        </template>
      </CustomDialog>

      <!-- 修改昵称弹窗 -->
      <CustomDialog
        :title="$t('user.change_nickname')"
        :visible.sync="isNickname"
        width="95%"
        max-width="700px"
      >
        <div class="space-y-4">
          <div>
            <input :placeholder="$t('user.input_mine_nickname')" v-model="nicknameData.newNickname" class="w-full px-3 py-2 border border-gray-300 rounded outline-none focus:border-orange-500" />
          </div>
        </div>
        <template v-slot:footer>
          <button @click="handleClose" class="dialog-btn dialog-btn-cancel">{{ $t("user.cancel") }}</button>
          <button @click="bindNewNickname" class="dialog-btn dialog-btn-primary">{{ $t("user.confirm") }}</button>
        </template>
      </CustomDialog>
    </div>
  </div>
</template>
<script>
import sendVerifyCode from "@/mixins/SendVerifyCode";
import country from '@/plugins/country'
import { Message, MessageBox } from "element-ui";
import CustomDialog from '@/components/CustomDialog.vue';
export default {
  name: "index",
  auth: "guest",
  components: {
    CustomDialog
  },
  mixins: [sendVerifyCode],
  data() {
    return {
      dialogVisible: false,
      userInfo: {},
      upLoadUrl: process.env.BASE_URL + "/api/upload/image/file",
      upLoadUrl2: process.env.BASE_URL + "/api/upload/certificate",
      fileLoading: false,
      fileList: [],
      fileList2: [],
      myHeaders: {},
      isPassword: false, //修改密码号码弹窗
      passwordData: {
        phone: "",
        code: "",
        newPassword: "",
      },
      isPhone: false, //修改手机号码弹窗
      phoneData: {
        code: "",
        newPhone: "",
      },
      isEmail: false, //修改邮箱弹窗
      emailData: {
        code: "",
        newEmail: "",
      },
      isNickname: false, //修改昵称弹窗
      nicknameData: {
        newNickname: "",
      },
      keyCode: "",
      isShowCode: false,
      codeUrl: "",
      codeVal: "",
      codeKey: "",
      nickname: '',
      formData: {
        account_type: 1,
        account_name: "",
        id_card: "",
        TFN: "",
        CURP: "",
        company_address: "",
        contacts: "",
        contacts_area: "",
        contacts_phone: "",
        contacts_email: ""
      },
      options: [],
      areaCode:country[0].area_code,
      country:country,
      showCountry: false,
    };
  },
  fetch({ store }) {
    store.commit("isHeader", true);
    store.commit("isFooter", true);
  },
  head() {
    return {
      title: this.$t("user.account_admin") + "-" + this.$store.state.titleCon,
    };
  },
  beforeMount() {
  },
  mounted() {
    let local = this.$cookies.get("auth.strategy");
    this.myHeaders = {
      Authorization: this.$cookies.get(`auth._token.${local}`),
    };

    // 直接调用接口获取用户信息
    this.$axios.get('/api/user').then(res => {
      if (res.data && res.data.user) {
        this.userInfo = res.data.user;
        this.nickname = res.data.user.nickname || '';
      } else {
        this.userInfo = this.$auth.user || {};
        this.nickname = this.userInfo.nickname || '';
      }
    }).catch(err => {
      this.userInfo = this.$auth.user || {};
      this.nickname = this.userInfo.nickname || '';
    });

    this.options = [{
      value: 1,
      label: this.$t('other.personal')
    }, {
      value: 2,
      label: this.$t('other.company')
    }]
  },
  methods: {
    beforeUpload(file) {
      this.fileLoading = true
      const fileSuffix = file.name.substring(file.name.lastIndexOf(".") + 1);

      const whiteList = ["pdf", "docx"];

      if (whiteList.indexOf(fileSuffix) === -1) {
        this.$message.error(this.$t('user.unload_more_msg2'));
        return false;
      }

      const isLt2M = file.size / 1024 / 1024 < 50;

      if (!isLt2M) {
        this.$message.error(this.$t('user.unload_more_msg2'));
        return false;
      }
    },
    handleSuccess2(response, file, fileList) {
        this.fileList2 = []
        console.log(fileList);
        fileList.forEach(item => {
            this.fileList2.push({
              url: item.response.data.src,
              name: item.name
            });
        });

        this.fileLoading = false
    },
    handleRemove(file, fileList) {
        this.fileList2 = [];
        fileList.forEach(item => {
            this.fileList2.push({
              url: item.response.data.src,
              name: item.name
            });
        });
    },
    choseCountry(item){
      this.areaCode = item.area_code
      this.showCountry = false
    },
    handleSuccess(response, file, fileList) {
      this.fileList = [];
      fileList.forEach((item) => {
        this.fileList.push(item.response.data.path);
      });
      console.log(this.fileList);
      this.save();
    },
    bindSubmit(){
      // console.log(this.areaCode);
      // console.log(this.formData);
      console.log(this.fileList2);
      if(!this.formData.account_name){
        return Message.error(this.formData.account_type == 1 ? this.$t('user.name_msg') : this.$t('other.input_au_name'))
      }
      if(!this.formData.TFN){
        return Message.error(this.$t('other.au_msg3'))
      }
      if(!this.formData.contacts){
        return Message.error(this.$t('inquiry.input_name'))
      }
      if(!this.formData.contacts_phone){
        return Message.error(this.$t('other.au_msg6'))
      }
      // 邮箱
      // if(!this.formData.contacts_email){
      //   return Message.error(this.$t('other.au_msg7'))
      // }
      if(this.formData.account_type == 1){
        if(!this.formData.id_card){
          return Message.error(this.$t('other.au_msg2'))
        }
        if(!this.formData.CURP){
          return Message.error(this.$t('other.au_msg4'))
        }
      }else{
        if(!this.formData.company_address){
          return Message.error(this.$t('other.au_msg5'))
        }

        //上传用户认证文件处理
        this.formData.file_url = this.fileList2[0].url
      }
      this.formData.contacts_area = this.areaCode
      this.$axios.post('/api/user/editAccount', this.formData).then(res=>{
        this.handleClose2()
        return Message.success('Success')
      }).catch(err=>{
        return Message.error(err);
      })
    },
    au(){
      this.$axios.get("/api/user").then(res=>{
        if(res.data.audit_status === 3){
          Message.error(this.$t('other.au_result'));
        }else{
          this.dialogVisible = true
        }
      })
    },
    save() {
      let data = {
        'avatar': this.fileList[this.fileList.length - 1],
        'nickname': this.nickname,
        'uid': this.userInfo.uid
      }
      console.log(data)
      this.$axios
        .post("/api/user/edit", data)
        .then((res) => {
          if (res.status === 200) {
            this.$message({
              message: res.message,
              type: 'success'
            });
            this.$auth.fetchUser();
          }
        });
    },
    again() {
      this.getcaptcha();
    },
    // 获取验证码的key
    getcaptcha() {
      let that = this;
      that.$axios
        .post("/api/captcha")
        .then((res) => {
          that.codeUrl = data.data.captcha; //图片路径
          that.codeVal = data.data.code; //图片验证码
          that.codeKey = data.data.key; //图片验证码key
          that.isShowCode = true;
        })
        .catch((err) => {
          that.$message.error(err);
        });
    },
    // 退出登录
    async longOut() {
      let val = this.$cookies.get("auth.strategy");
      // 重置登录状态
      window.localStorage.setItem('status', '0')
      await this.$auth.logout(val).then((res) => {
        this.$store.commit("cartNum", 0);
        this.$router.replace({
          path: "/",
        });
      });
    },
    // 修改密码
    bindPassword() {
      let that = this;
      if (!that.passwordData.code) return Message.error(that.$t("login.code"));
      if (!that.passwordData.newPassword)
        return Message.error(that.$t("login.news_pwd"));
      if (that.isShowCode && !that.codeVal)
        return Message.error(that.$t("user.picture_code"));
      this.$axios
        .post("/api/user/change_pwd", {
          phone: that.userInfo.phone,
          sms_code: that.passwordData.code,
          pwd: that.passwordData.newPassword,
        })
        .then((res) => {
          Message.success(res.message);
          this.isPassword = false;
          this.passwordData.phone = "";
          this.passwordData.code = "";
          this.passwordData.newPassword = "";
        })
        .catch((res) => {
          if (res.status == 402) {
            that.getcaptcha();
          }
          return Message.error(res);
        });
    },
    handleClose2(){
      this.formData = {
        account_type: 1,
        account_name: "",
        id_card: "",
        TFN: "",
        CURP: "",
        company_address: "",
        contacts: "",
        contacts_area: "",
        contacts_phone: "",
        contacts_email: ""
      },
      this.dialogVisible = false
    },
    handleClose() {
      this.isPassword = false;
      this.isPhone = false;
      this.isEmail = false;
      this.isNickname = false;
      this.passwordData.phone = "";
      this.passwordData.code = "";
      this.passwordData.newPassword = "";
      this.phoneData.code = "";
      this.phoneData.newPhone = "";
      this.emailData.code = "";
      this.emailData.newEmail = "";
      this.nicknameData.newNickname = "";
    },
    // 发送验证码
    async getCode(type) {
      let that = this;
      if (type == 0) {
        await this.$axios
          .post("/api/auth/verify", {
            phone: that.userInfo.phone,
            type: "change_pwd",
            code: that.codeVal,
            area_code: that.userInfo.area_code
          })
          .then((res) => {
            Message.success(res.message);
            that.sendCode();
          })
          .catch((res) => {
            Message.error(res);
          });
      } else if (type == 1) {
        await this.$axios
          .post("/api/auth/verify", {
            phone: that.phoneData.newPhone,
            type: "mobile",
            key: that.keyCode,
          })
          .then((res) => {
            Message.success(res.message);
            that.sendCode();
          })
          .catch((res) => {
            Message.error(res);
          });
      } else if (type == 2) {
        await this.$axios
          .post("/api/auth/verify", {
            email: that.emailData.newEmail,
            type: "email",
            key: that.keyCode,
          })
          .then((res) => {
            Message.success(res.message);
            that.sendCode();
          })
          .catch((res) => {
            Message.error(res);
          });
      }
    },
    // 绑定新手机号码
    async bindNewPhone() {
      let that = this;
      if (!that.phoneData.newPhone)
        return Message.error(that.$t("user.input_phone"));
      if (!/^\d+$/.test(that.phoneData.newPhone))
        return Message.error(that.$t("user.input_true_phone"));
      if (!that.phoneData.code) return Message.error(that.$t("login.code"));
      this.$axios
        .post("/api/user/updatePhone", {
          phone: that.phoneData.newPhone,
          captcha: that.phoneData.code,
          key: that.keyCode,
        })
        .then((res) => {
          Message.success(res.message);
          this.isPhone = false;
          this.phoneData.newPhone = "";
          this.phoneData.code = "";
          // 更新用户信息
          this.$auth.fetchUser();
        })
        .catch((err) => {
          return Message.error(err);
        });
    },
    // 绑定新邮箱
    async bindNewEmail() {
      let that = this;
      if (!that.emailData.newEmail)
        return Message.error(that.$t("user.input_email"));
      // 简单的邮箱验证
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(that.emailData.newEmail))
        return Message.error(that.$t("user.input_true_email"));
      if (!that.emailData.code) return Message.error(that.$t("login.code"));
      this.$axios
        .post("/api/user/updateEmail", {
          email: that.emailData.newEmail,
          captcha: that.emailData.code,
          key: that.keyCode,
        })
        .then((res) => {
          Message.success(res.message);
          this.isEmail = false;
          this.emailData.newEmail = "";
          this.emailData.code = "";
          // 更新用户信息
          this.$auth.fetchUser();
        })
        .catch((err) => {
          return Message.error(err);
        });
    },
    // 修改昵称
    async bindNewNickname() {
      let that = this;
      if (!that.nicknameData.newNickname)
        return Message.error(that.$t("user.input_mine_nickname"));
      this.$axios
        .post("/api/user/edit", {
          nickname: that.nicknameData.newNickname,
          uid: that.userInfo.uid
        })
        .then(async (res) => {
          Message.success(res.message);
          this.isNickname = false;
          this.nicknameData.newNickname = "";
          // 更新用户信息
          await this.$auth.fetchUser();
          this.userInfo = this.$auth.user;
        })
        .catch((err) => {
          return Message.error(err);
        });
    },
  },
};
</script>

<style lang="scss">
.file .el-upload-dragger{
  width: 316px;
  height: 128px;
}
.authentication{
  .el-input__inner, el-input{
    border-radius: 0 4px 4px 0;
  }
}

.dialog-btn {
  min-width: 100px;
  padding: 10px 24px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
  outline: none;
}

.dialog-btn-cancel {
  background: #fff;
  color: #606266;
  border: 1px solid #dcdfe6;

  &:hover {
    color: #fc780e;
    border-color: #fc780e;
  }
}

.dialog-btn-primary {
  background: #fc780e;
  color: #fff;
  border: 1px solid #fc780e;

  &:hover {
    background: #e66d0d;
  }
}
</style>
<style lang="scss" scoped>
.country_box{
  position: absolute;
  top: 60px;
  left: 0;
  width: 300px;
  height: 400px;
  overflow-y: scroll;
  background-color: #FFFFFF;
  border: 1px solid gray;
  z-index: 99;
  .country_item{
    padding: 5px 0;
    padding-left: 15px;
    text-align: left;
    cursor: default;
    line-height: 20px;
  }
  .item_text{
    color:#000;
  }
  .cur_chose{
    color:#008dfd;
  }
}
.user-index {
  .user-content {
    padding: 34px 0;
    .item {
      padding-left: 16px;
      position: relative;
      font-size: 14px;
      border-bottom: 1px dashed #dddddd;
      margin-right: 54px;
      .edit-txt {
        position: absolute;
        right: 0;
        bottom: 16px;
        color: #e93323;
        cursor: pointer;
      }
      .label {
        display: inline-block;
        width: 155px;
        color: #777777;
      }
      &.user-info {
        padding-bottom: 20px;
        .title {
          color: #282828;
          font-size: 18px;
        }
        .info {
          margin-top: 20px;
          color: #777777;
          font-size: 14px;
          img {
            width: 80px;
            height: 80px;
            border-radius: 50%;
            vertical-align: -44px;
            display: inline-block;
          }
        }
      }
      &.text-info {
        height: 70px;
        line-height: 70px;
        .edit-txt {
          top: 0;
        }
        .txt {
          color: #282828;
          width: 700px;
        }
      }
    }
    .header-btn {
      background-color: #e93323;
      color: white;
      width: fit-content;
      border-radius: 4px;
      padding: 6px 14px;
      cursor: pointer;
      margin-left: 35px;
    }
    .out-btn {
      text-align: right;
      margin-right: 54px;
      span {
        display: inline-block;
        width: 130px;
        height: 40px;
        margin-top: 38px;
        line-height: 40px;
        text-align: center;
        border-radius: 4px;
        cursor: pointer;
      }
      span:first-child, span:nth-child(1) {
        background: #e93323;
        color: #fff;
      }
      span:nth-child(1), span:last-child {
        margin-left: 15px;
      }
      span:last-child {
        color: #e93323;
        border: 1px solid #e93323;
      }
    }
  }
}
</style>
