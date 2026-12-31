<template>
  <div class="min-h-screen bg-[#F9F9F9]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <!-- Breadcrumb -->
      <div class="flex items-center gap-1 text-sm text-[#666] mb-4">
        <nuxt-link class="cursor-pointer hover:text-[#FF6B35] transition-colors" to="/">
          {{$t('goods.index')}}
        </nuxt-link>
        <i class="el-icon-arrow-right text-xs mx-1.5 text-gray-400"></i>
        <nuxt-link class="cursor-pointer hover:text-[#FF6B35] transition-colors" :to="{path:'/user/order_list',query:{type:5}}">
          {{$t('home.my_order')}}
        </nuxt-link>
        <i class="el-icon-arrow-right text-xs mx-1.5 text-gray-400"></i>
        <span>{{$t('user.go_evaluate')}}</span>
      </div>

      <!-- 主内容卡片 -->
      <div class="bg-white rounded-lg border border-gray-300 overflow-hidden">
        <!-- 商品信息 -->
        <div class="p-4 md:p-6 border-b border-gray-200 bg-gray-50">
          <div class="flex items-center gap-3 md:gap-4">
            <div class="flex-shrink-0 w-20 h-20 md:w-24 md:h-24 rounded overflow-hidden bg-gray-100">
              <img
                :src="info.productAttr && info.productAttr.image ? info.productAttr.image : (info.product && info.product.image ? info.product.image : '')"
                class="w-full h-full object-cover"
                alt=""
              />
            </div>
            <div class="flex-1 min-w-0">
              <div v-if="info.product" class="text-sm md:text-base font-medium text-gray-800 line-clamp-2 mb-2">
                {{info.product.store_name}}
              </div>
              <div v-if="info.productAttr" class="text-primary font-semibold text-base md:text-lg">
                MXN${{info.productAttr.price}}
                <span class="text-gray-500 text-sm ml-2">x{{cart_num}}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 评价表单 -->
        <client-only>
          <div class="p-4 md:p-6">
            <el-form ref="form" :model="form" label-position="top">
              <!-- 评分区域 -->
              <div class="mb-6 md:mb-8">
                <h3 class="text-base md:text-lg font-semibold text-gray-800 mb-4 md:mb-6">{{$t('other.product_score')}}</h3>

                <div class="space-y-5 md:space-y-6">
                  <!-- 商品质量 -->
                  <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-2 md:gap-4">
                    <label class="text-sm md:text-base text-gray-700 font-medium">
                      {{$t('other.Commodity_quality')}}
                    </label>
                    <el-rate v-model="value1" class="custom-rate"></el-rate>
                  </div>

                  <!-- 服务态度 -->
                  <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-2 md:gap-4">
                    <label class="text-sm md:text-base text-gray-700 font-medium">
                      {{$t('other.Service_attitude')}}
                    </label>
                    <el-rate
                      v-model="value2"
                      :colors="['#fc780e', '#fc780e', '#fc780e']"
                      :icon-classes="iconClasses"
                      void-icon-class="iconfont icon-fuwu"
                      class="custom-rate"
                    ></el-rate>
                  </div>

                  <!-- 物流服务 -->
                  <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-2 md:gap-4">
                    <label class="text-sm md:text-base text-gray-700 font-medium">
                      {{$t('other.Logistics_service')}}
                    </label>
                    <el-rate v-model="value3" class="custom-rate"></el-rate>
                  </div>
                </div>
              </div>

              <!-- 商品描述 -->
              <div class="mb-6">
                <label class="block text-sm md:text-base font-medium text-gray-700 mb-3">
                  {{$t('other.Product_description')}}
                </label>
                <el-input
                  type="textarea"
                  :placeholder="$t('other.Product_description_alert')"
                  :autosize="{ minRows: 4, maxRows: 8 }"
                  maxlength="100"
                  show-word-limit
                  v-model="form.desc"
                  class="custom-textarea"
                ></el-input>
              </div>

              <!-- 上传图片 -->
              <div class="mb-6">
                <label class="block text-sm md:text-base font-medium text-gray-700 mb-3">
                  {{$t('other.Upload_pictures')}}
                </label>
                <el-upload
                  class="custom-upload"
                  list-type="picture-card"
                  :action="upLoadUrl"
                  :headers="myHeaders"
                  :limit="6"
                  :on-remove="handleRemove"
                  :on-success="handleSuccess"
                  :on-exceed="handleExceed"
                  :before-upload="beforeUpload"
                >
                  <i class="el-icon-plus"></i>
                </el-upload>
                <p class="text-xs md:text-sm text-gray-500 mt-2">
                  {{$t('other.Upload_pictures_alert')}}
                </p>
              </div>

              <!-- 提交按钮 -->
              <div class="flex justify-center md:justify-end pt-4">
                <button
                  type="button"
                  @click="onSubmit"
                  :disabled="isLoading"
                  class="custom-btn-primary w-full sm:w-auto"
                >
                  <span v-if="!isLoading">{{$t('other.Immediate_evaluation')}}</span>
                  <span v-else>{{$t('inquiry.submitting') || 'Enviando...'}}</span>
                </button>
              </div>
            </el-form>
          </div>

          <!-- 成功弹窗 -->
          <CustomDialog
            :visible.sync="isDialog"
            width="90%"
            max-width="420px"
            :show-close="false"
          >
            <div class="text-center py-6">
              <img src="~assets/images/evaluation.png" alt="" class="w-20 h-20 mx-auto mb-4" />
              <p class="text-lg md:text-xl font-semibold text-primary mb-2">
                {{$t('other.Evaluation_success')}}
              </p>
              <p class="text-sm text-gray-500 mb-6">
                {{$t('other.Evaluation_success_alert')}}
              </p>
              <button type="button" @click="subBtn" class="custom-btn-primary">
                {{$t('login.confirm')}}
              </button>
            </div>
          </CustomDialog>
        </client-only>
      </div>
    </div>
  </div>
</template>

<script>
import {Message} from "element-ui";
import CustomDialog from '@/components/CustomDialog.vue';
export default {
  auth: "guest",
  components: {
    CustomDialog
  },
  data() {
    return {
      isDialog: false,
      isLoading: false,
      form: {
        desc: ""
      },
      value1: null,
      value2: null,
      value3: null,
      iconClasses: [
        "iconfont icon-fuwu",
        "iconfont icon-fuwu",
        "iconfont icon-fuwu"
      ],
      unique: "",
      pics: [],
      upLoadUrl: process.env.BASE_URL + "/api/upload/image/file",
      myHeaders: {},
      info: {},
      cart_num: 0
    };
  },
  fetch({ store }) {
    store.commit("isHeader", true);
    store.commit("isFooter", true);
  },
  head() {
    return {
      title: this.$t('user.go_evaluate')+"-"+this.$store.state.titleCon
    }
  },
  beforeMount() {
    this.unique = this.$route.query.unique;
    this.order_id = this.$route.query.order_id
    let local = this.$cookies.get("auth.strategy");
    this.myHeaders = {
      Authorization: this.$cookies.get(`auth._token.${local}`)
    };
    this.getOrderProduct();
  },
  mounted() {},
  methods: {
    //获取订单商品
    getOrderProduct() {
      this.$axios.get("/api/reply/product/"+this.unique)
        .then(res => {
          this.info = res.data.cart_info;
          this.cart_num = res.data.product_num
        }).catch(error => {
          Message.error(error);
          return this.$router.replace({
            path: "/order_detail",
            query: { orderId: this.order_id }
        });

        });
    },
    onSubmit() {
      if (!this.value1) {
        return Message.error(this.$t('other.Commodity_quality_alert'));
      }
      if (!this.value2) {
        return Message.error(this.$t('other.Service_attitude_alert'));
      }
      if (!this.value3) {
        return Message.error(this.$t('other.Logistics_service_alert'));
      }
      this.isLoading = true;
      this.$axios
        .post("/api/reply/"+this.unique, {
          comment: this.form.desc,
          pics: this.pics,
          product_score: this.value1,
          service_score: this.value2,
          postage_score: this.value3,
        })
        .then(res => {
          this.isDialog = true;
        })
        .catch(error => {
          this.isLoading = false;
          return Message.error(error);
        });
    },
    handleExceed() {
      this.$message.warning(this.$t('other.Upload_pictures_max'));
    },
    handleSuccess(response) {
      if (response.status === 200) {
        this.pics.push(response.data.path);
      } else if (response.status === 400) {
        this.$message.error(response.msg);
      }
    },
    beforeUpload(file) {
      const isImage = file.type === "image/jpeg" || file.type === "image/png";
      if (!isImage) {
        this.$message.error(this.$t('other.Upload_pictures_rule'));
      }
      return isImage;
    },
    handleRemove(file, fileList) {
      this.pics = [];
      fileList.forEach(item => {
        this.pics.push(item.response.data.path);
      });
    },
    subBtn() {
      this.isDialog = false;
      this.$router.go(-1);
    }
  }
};
</script>

<style lang="scss" scoped>
::v-deep .custom-rate {
  .el-rate__icon {
    font-size: 22px;
    margin-right: 6px;
  }

  /* 隐藏文字提示 */
  .el-rate__text {
    display: none;
  }
}

::v-deep .custom-textarea {
  .el-textarea__inner {
    background-color: #f7f7f7;
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    padding: 12px;
    font-size: 14px;
    line-height: 1.6;

    &:focus {
      border-color: #fc780e;
    }
  }
}

::v-deep .custom-upload {
  .el-upload--picture-card {
    width: 80px;
    height: 80px;
    border: 2px dashed #d0d0d0;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s;

    &:hover {
      border-color: #fc780e;
    }

    i {
      font-size: 24px;
      color: #8c939d;
    }
  }

  .el-upload-list--picture-card .el-upload-list__item {
    width: 80px;
    height: 80px;
    border-radius: 6px;
  }

  .el-upload-list__item.is-success .el-upload-list__item-status-label {
    display: none;
  }
}

@media (max-width: 640px) {
  ::v-deep .custom-upload {
    .el-upload--picture-card {
      width: 70px;
      height: 70px;
    }

    .el-upload-list--picture-card .el-upload-list__item {
      width: 70px;
      height: 70px;
    }
  }
}

.custom-btn-primary {
  min-width: 160px;
  padding: 12px 32px;
  background: #fc780e;
  color: white;
  border: 1px solid #fc780e;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  outline: none;

  &:hover:not(:disabled) {
    background: #e36700;
    border-color: #e36700;
  }

  &:active:not(:disabled) {
    background: #d45f00;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

@media (max-width: 640px) {
  .custom-btn-primary {
    height: 44px;
    padding: 12px 24px;
  }
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>

<style lang="scss">
/* 全局样式：成功弹窗 */
.success-dialog {
  max-width: 420px;
  border-radius: 8px;
}

@media (max-width: 640px) {
  .el-message-box__wrapper {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
  }

  .success-dialog {
    width: 85% !important;
    position: relative !important;
    top: auto !important;
    left: auto !important;
    transform: none !important;
    margin: 0 !important;
  }
}
</style>
