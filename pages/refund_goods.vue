<template>
  <div>
    <!-- <div class="header wrapper_1200">
      <span class="home">首页 > 订单详情 > </span>退回商品
    </div> -->
    <div class="router-tips wrapper_1200">
      <nuxt-link to="/">{{$t('goods.index')}}></nuxt-link>
      <nuxt-link :to="{path:'/user',query:{type:0}}">{{$t('order.user_info')}}></nuxt-link>
      <nuxt-link :to="{path:'/user/refund_list'}">{{$t('order.post_sale')}}</nuxt-link>
    </div>
    <div class="refund wrapper_1200">
      <table class="table">
        <thead>
          <tr>
            <td>{{ $t('order.goods_detail') }}：</td>
            <td>{{ $t('goods.number') }}</td>
            <td>{{ $t('user.total_money') }}</td>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in orderData" :key="index">
            <td class="td">
              <table border="0">
                <tr>
                  <td>
                    <img :src="item.product.cart_info.product.image" />
                    <div>
                      <div class="name">
                        {{ item.product.cart_info.product.store_name }}<template v-if="item.product.cart_info.productAttr">
                          {{ item.product.cart_info.productAttr.sku }}</template>
                      </div>
                      <div v-if="item.product.cart_info.productAttr">
                        ${{ item.product.cart_info.productAttr.price }}<span>x{{ item.refund_num }}</span>
                      </div>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
            <td class="td">{{ item.refund_num }}</td>
            <td v-if="item.product.cart_info.productAttr" class="td">${{ item.product.cart_info.productAttr.price * item.refund_num }}</td>
          </tr>
        </tbody>
      </table>
      <client-only>
        <el-form ref="form" :model="form" label-width="auto">
          <div class="cont" style="margin-bottom: 10px;color: #606266;">
            <div>{{ $t('order.receiver') }}：{{detail.mer_delivery_user}}</div>
            <div>{{ $t('order.receiver_phone') }}：{{detail.phone}}</div>
            <div>{{ $t('order.address') }}：{{detail.mer_delivery_address}}</div>
          </div>

          <div class="cont">
              <el-form-item :label="$t('refunded.company')">
                  <el-input
                      :placeholder="$t('refunded.company_input')"
                      v-model="form.express"
                      class="item-price"
                      style="width: 400px;"
                  ></el-input>
                  <!-- <el-select v-model="form.express" placeholder="请选择物流公司">
                      <el-option
                      :label="item.label"
                      :value="item.label"
                      v-for="(item, index) in numArray"
                      :key="index"
                      ></el-option>
                  </el-select> -->
              </el-form-item>
              <el-form-item :label="$t('refunded.track')">
                  <el-input
                      :placeholder="$t('refunded.track_input')"
                      v-model="form.number"
                      class="item-price"
                      style="width: 400px;"
                  ></el-input>
              </el-form-item>
              <el-form-item :label="$t('order.receiver_phone')">
                  <el-input
                      :placeholder="$t('other.au_msg6')"
                      v-model="form.phone"
                      class="item-price"
                      style="width: 400px;"
                  ></el-input>
              </el-form-item>
              <el-form-item :label="$t('other.Upload_pictures')">
                <el-upload
                    v-if="disable"
                    multiple
                    ref="upload"
                    :action="upLoadUrl"
                    :show-file-list="true"
                    :limit="1"
                    :file-list="fileList"
                    :disabled="disable"
                    list-type="picture-card"
                    :on-success="handleSuccess"
                    :on-preview="handlePictureCardPreview"
                    :on-remove="handleRemove">
                    <div class="unload_box">
                        <i class="el-icon-upload" style="font-size: 24px;margin-right:5px;"></i>
                    </div>
                </el-upload>

                <el-upload
                    v-if="!disable"
                    multiple
                    ref="upload"
                    :action="upLoadUrl"
                    :show-file-list="true"
                    :limit="1"
                    :disabled="disable"
                    list-type="picture-card"
                    :on-success="handleSuccess"
                    :on-preview="handlePictureCardPreview"
                    :on-remove="handleRemove">
                    <div class="unload_box">
                        <i class="el-icon-upload" style="font-size: 24px;margin-right:5px;"></i>
                    </div>
                </el-upload>
              </el-form-item>
              <el-form-item :label="$t('other.remark_information')">
                  <el-input
                      type="textarea"
                      :rows="4"
                      v-model="form.remark"
                      class="item-price"
                      style="width: 400px;"
                  ></el-input>
              </el-form-item>
          </div>
        </el-form>
      </client-only>
      <div class="refundOrder">
          <el-button type="primary" @click="onSubmit">{{ $t('inquiry.submit') }}</el-button>
      </div>
    </div>
    <!-- 弹窗 -->
    <client-only>
      <CustomDialog
        :visible.sync="isDialog"
        max-width="370px"
        :show-close="false"
      >
        <div class="refund-box">
          <img src="~assets/images/refund.png" alt="" />
          <p class="title">{{msg}}</p>
          <button type="button" @click="subBtn" class="custom-btn-primary">{{ $t('login.confirm') }}</button>
        </div>
      </CustomDialog>
    </client-only>

    <CustomDialog
      :visible.sync="show_img"
      max-width="600px"
      :show-header="false"
      @close="handleCloseImg"
    >
      <div class="big_img">
        <img :src="img_url" style="width: 100%;height: auto;">
      </div>
    </CustomDialog>
  </div>
</template>
<script>
// +----------------------------------------------------------------------
// | CRMEB [ CRMEB赋能开发者，助力企业发展 ]
// +----------------------------------------------------------------------
// | Copyright (c) 2016~2021 https://www.crmeb.com All rights reserved.
// +----------------------------------------------------------------------
// | Licensed CRMEB并不是自由软件，未经许可不能去掉CRMEB相关版权
// +----------------------------------------------------------------------
// | Author: CRMEB Team <admin@crmeb.com>
// +----------------------------------------------------------------------
import {Message} from "element-ui";
import CustomDialog from '@/components/CustomDialog.vue';
export default {
  auth: "guest",
  components: { CustomDialog },
  data() {
    return {
      detail: {},
      orderData: {},
      myHeaders: {},
      id: '',
      type: 1,
      numArray: [],
      isDialog: false,
      form: {
        express: '',
        number: '',
        phone: '',
        remark: ''
      },
      msg: '',

      disable: false,
      upLoadUrl: process.env.BASE_URL + "/api/upload/image/file",
      fileList:[],
      img_url:'',
      show_img:false,
    };
  },
  async asyncData({ app, query }) {
    return {
      id: query.id
    };
  },
  fetch({ store }) {
    store.commit("isHeader", true);
    store.commit("isFooter", true);
  },
  head() {
    return {
      title: this.$t('refunded.refund15') + "-"+this.$store.state.titleCon
    }
  },
  beforeMount() {
    let local = this.$cookies.get("auth.strategy");
    this.myHeaders = {
      Authorization: this.$cookies.get(`auth._token.${local}`)
    };
    this.getOrderInfo();
    this.expressList();
    this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);
  },
  methods: {
    handleSuccess(response, file, fileList) {
        this.fileList = []
        fileList.forEach(item => {
            this.fileList.push(item.response.data.path);
        });
    },
    handleRemove(file, fileList) {
        this.fileList = [];
        fileList.forEach(item => {
            this.fileList.push(item.response.data.path);
        });
    },
    handlePictureCardPreview(file){
        this.img_url = file.url;
        this.show_img = true;
    },
    handleCloseImg() {
        this.show_img = false
    },
    getOrderInfo(){
        let that = this;
        that.$axios.get("/api/refund/detail/"+that.id).then(res => {
          that.detail = res.data
          that.orderData = res.data.refundProduct;
        }).catch(err => {
          return Message.error(err);
        });
    },
    // 获取物流公司信息
    expressList(){
        let that = this;
        that.$axios.get("/api/common/express").then(res => {
          that.numArray = res.data;
        }).catch(err => {
          return Message.error(err);
        });
    },
    onSubmit() {
      let that = this;
      if(!that.form.express){
        return Message.error(that.$t('refunded.company_input'));
      } else if (!that.form.number) {
        return Message.error(that.$t('refunded.track_input'));
      } else if (!that.form.phone) {
        return Message.error(that.$t('other.au_msg6'));
      } else if (!that.img_url) {
        return Message.error(that.$t('refunded.upload_msg'));
      } else{
        that.$axios.post("/api/refund/back_goods/"+that.id,{
        delivery_mark: that.form.remark,
        delivery_pics: that.img_url,
        delivery_type:that.form.express,
        delivery_id:that.form.number,
        delivery_phone:that.form.phone,
      }).then(res => {
        that.$router.replace({
          path: "/user/refund_list",
          query: { type: 2 }
        });
              // that.msg = res.message
              // Message.success(res.message);
              // that.isDialog = true;
          }).catch(err => {
              return Message.error(err);
          });
        }
    },
    subBtn() {
      this.isDialog = false;
      return this.$router.replace({
        path: "/user/refund_list",
        query: { type: 2 }
      });
    },
  }
};
</script>
<style lang="scss" scoped>
.header {
  height: 60px;
  line-height: 60px;
  color: #999999;
  .home {
    color: #282828;
  }
}
.router-tips{
  height: 60px;
  line-height: 60px;
}
.refund {
  padding: 40px 20px 46px;
  background: #ffffff;
  .el-icon-plus {
    margin-top: 20px;
  }
  .table {
    width: 100%;
    border: 1px solid #efefef;
    border-collapse: collapse;
    thead {
      background: #efefef;
      td {
        height: 40px;
        font-size: 14px;
        text-align: center;
        color: #282828;
      }
    }
    tbody {
      .td {
        width: 219px;
        border: 1px solid #efefef;
        font-size: 14px;
        text-align: center;
        color: #282828;
        &:first-child {
          width: auto;
          padding: 20px 50px;
          text-align: left;
          span {
            margin-left: 10px;
            font-size: 12px;
            color: #b1b1b1;
          }
        }
      }
    }
    img {
      float: left;
      width: 70px;
      height: 70px;
      + div {
        margin-left: 80px;
      }
    }
    .name {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      margin-bottom: 13px;
      overflow: hidden;
    }
  }
}
.el-form {
    margin-top: 20px;
    .cont {
      border: 1px solid #efefef;
      padding: 25px 20px;
    }
    .item-price{
        ::v-deep input{
            padding-right: 0;
        }
    }
    .item-desc{
        color: #B5B5B5;
    }
    .item-border{
        padding-bottom: 25px;
        border-bottom: 1px dashed #EFEFEF;
    }
    > .el-form-item {
      margin-top: 25px;
      margin-bottom: 0;
      text-align: right;
    }
    .el-textarea {
      width: 820px;
    }
    ::v-deep .el-form-item__label{
        color: #282828;
    }
    ::v-deep .el-textarea__inner {
      border: none;
      background: #f7f7f7;
    }
    ::v-deep .el-upload--picture-card {
      width: 70px;
      height: 70px;
      border-style: solid;
      line-height: 68px;
    }
    ::v-deep .el-upload-list--picture-card .el-upload-list__item {
      width: 70px;
      height: 70px;
    }
  }
.refundOrder{
    margin-top: 20px;
    text-align: right;
}
.refund-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  .title {
    color: #e93323;
    font-size: 20px;
    margin-top: 20px;
  }
  span {
    margin: 10px 0 40px;
    color: #939393;
    font-size: 14px;
  }
  button {
    width: 150px;
    margin-top: 10px;
  }
}

.custom-btn-primary {
  min-width: 120px;
  padding: 10px 32px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid transparent;
  outline: none;
  background: #fc780e;
  color: white;
  border-color: #fc780e;
}

.custom-btn-primary:hover {
  background: #e36700;
  border-color: #e36700;
}

.custom-btn-primary:active {
  background: #d45f00;
}

.big_img {
  text-align: center;
}
</style>
