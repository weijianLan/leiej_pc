<template>
    <div class="balance-wrapper">
      <div class="user-com-title">{{$t('home.my_balance')}}</div>
      <div class="balance-box">
        <div class="money-box" v-if="$auth.user">
          <div class="money-item">
            <span>{{$t('user.total_assets')}}($)</span>
            <p>{{userInfo.now_money || 0}}</p>
          </div>
          <div class="money-item">
            <span>{{$t('user.all_recharge')}}($)：</span>
            <p>{{userInfo.total_recharge || 0}}</p>
          </div>
          <div class="money-item">
            <span>{{$t('user.all_bill')}}($)：</span>
            <p>{{userInfo.total_consume || 0}}</p>
          </div>
          <div class="money-item">
            <el-button type="warning" @click="dialogVisible=true">{{$t('other.balance_recharge') }}</el-button>
          </div>
        </div>
        <div class="tab-box">
          <div class="hd clearfix">
            <div class="hd-item" :class="{on:tabCur == item.key}" v-for="(item,index) in tabList" :key="index" @click="bindTab(item)">{{item.title}}</div>
          </div>
          <div class="bd">
            <div class="bd-item" v-for="(value, key, index) in list" :key="index">
              <!-- <div class="time">{{key}}</div> -->
              <div class="list">
                <ul>
                  <li v-for="list in value" :key="list.id">
                    <span class="txt">{{list.title}}</span>
                    <p class="txt-time">{{list.create_time}}</p>
                    <span class="num" :class="{green:list.pm}"> {{list.pm?'+':'-'}} ${{list.number}}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        <div class="pages-box" v-if="total > 0">
          <el-pagination
            background
            layout="prev, pager, next"
            @current-change="bindPageCur"
            :current-page.sync="currentPage"
            :pageSize="limit"
            :total="total">
          </el-pagination>
        </div>
      </div>
      <div class="empty-box" v-if="total == 0">
        <img src="~/assets/images/noyue.png" alt="">
        <p>{{$t('user.no_bill')}}</p>
      </div>
      <!-- 余额充值 -->
      <CustomDialog
        :title="$t('other.balance_recharge')"
        :visible.sync="dialogVisible"
        max-width="700px"
      >
        <div class="form-box">
          <div class="input-item">
            <el-input v-model="add_number" maxlength="25" :placeholder="$t('other.balance_msg')"></el-input>
          </div>
        </div>
        <div class="payType">
          <div class="title">{{$t('other.other_pay')}}</div>
          <div class="type acea-row row-middle">
            <div class="item acea-row row-center-wrapper " :class="current_pay===2?'on':''" @click="currentPay(2)">
              <img class="icon_img" src="~/assets/images/Mercado-icon.png" alt="">
              <div>
                <div class="name">Mercado Pago {{$t('other.pay')}}</div>
              </div>
              <div class="iconfont icon-xuanzhong4 font-color" v-if="current_pay===2"></div>
            </div>
            <div class="item acea-row row-center-wrapper" :class="current_pay===3?'on':''" @click="currentPay(3)">
              <div class="iconfont icon-paypal"></div>
              <div>
                <div class="name">PayPal {{$t('other.pay')}}</div>
              </div>
              <div class="iconfont icon-xuanzhong4 font-color" v-if="current_pay===3"></div>
            </div>
          </div>
        </div>
        <template #footer>
          <button @click="handleClose" class="custom-btn-secondary">{{$t('user.cancel')}}</button>
          <button @click="bindSubmit" class="custom-btn-primary">{{$t('user.confirm')}}</button>
        </template>
      </CustomDialog>
    </div>
</template>
<script>
import CustomDialog from '@/components/CustomDialog.vue'

    export default {
      name: "balance",
      auth: "guest",
      components: { CustomDialog },
      data(){
        return {
          tabCur:0,
          tabList:[
            {
              title:this.$t('user.bill_list'),
              key:0
            },
            {
              title:this.$t('user.income_list'),
              key:2
            },
            {
              title:this.$t('user.expend_list'),
              key:1
            }
          ],
          list:[],
          page:1,
          limit:10,
          total:0,
          userInfo:{},
          currentPage:1,
          dialogVisible:false,
          add_number:'',
          current_pay:3
        }
      },
      fetch({ store }) {
        store.commit("isHeader", true);
        store.commit("isFooter", true);
      },
      head() {
        return {
          title: this.$t('home.my_balance')+"-"+this.$store.state.titleCon
        }
      },
      beforeMount() {
        this.getList();
        this.getUserInfo();
        this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);
      },
      methods:{
        handleClose(){
          this.dialogVisible = false
          this.add_number = ''
        },
        bindSubmit(){
          if(this.add_number){
            if(this.add_number < 100){
              this.$message.error(this.$t('other.balance_mix'));
              return
            }

            // 立即在用户点击事件中打开窗口（修复iOS拦截问题）
            const rechargeWindow = window.open('', '_blank');
            if (rechargeWindow) {
              // 显示加载提示
              rechargeWindow.document.write('<html><head><title>Loading...</title></head><body style="margin:0;padding:0;display:flex;align-items:center;justify-content:center;height:100vh;font-family:Arial,sans-serif;"><div style="text-align:center;"><div style="border:4px solid #f3f3f3;border-top:4px solid #FF6B35;border-radius:50%;width:40px;height:40px;animation:spin 1s linear infinite;margin:0 auto 20px;"></div><p style="color:#666;font-size:14px;">Processing recharge...</p></div><style>@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}</style></body></html>');
            }

            this.$axios.post(`/api/user/recharge`,{
              type:this.current_pay==3?"paypalQr":"Mercado",
              price:this.add_number,
              recharge_id:0
            }).then(res=>{
              // 更新已打开窗口的URL
              if (rechargeWindow) {
                rechargeWindow.location.href = res.data.config;
              }
              this.handleClose();
            }).catch(err => {
              // 出错时关闭窗口
              if (rechargeWindow) rechargeWindow.close();
              this.$message.error(err.message || this.$t('other.recharge_failed'));
            })
          }else{
            this.$message.error(this.$t('other.balance_msg'));
          }
        },
        currentPay(type){
          this.current_pay = type
        },
        getUserInfo(){
          this.$axios.get("/api/user").then(res=>{
            this.userInfo = res.data;
          })
        },
        bindTab(item){
          this.tabCur= item.key;
          this.page = 1;
          this.currentPage = 1;
          this.getList();
        },
        getList(){
          this.$axios.get(`/api/user/bill`,{
            params:{
              type:this.tabCur,
              page:this.page,
              limit:this.limit
            }
          }).then(res=>{
            let obj = {}
            res.data.list.forEach(el=>{
              if(!obj.hasOwnProperty(el.time)){
                obj[el.time] = []
                obj[el.time].push(el)
              }else{
                obj[el.time].push(el)
              }
            })
            this.total = res.data.count || 0
            this.list = obj
          })
        },
        // 分页点击
        bindPageCur(data){
          this.page = data
          this.getList()
        }
      }
    }
</script>

<style lang="scss" scoped>
  .payType {
    width: 100%;
    height: 387px;
    background-color: #fff;
    margin-top: 17px;
    .title {
      height: 57px;
      // padding: 0 30px;
      border-bottom: 1px dotted #CECECE;
      line-height: 57px;
      font-size: 18px;
    }
    .type {
      padding: 22px 50px 55px 30px;
      .item {
        // width: 210px;
        padding:0 30px;
        height: 86px;
        border: 1px solid #D4D4D4;
        position: relative;
        cursor: pointer;
        .icon_img{
          width: 40px;
          height: 40px;
          display: inline;
          margin-right: 10px;
        }
        & ~ .item {
          margin-left: 20px;
        }
        &.on {
          border-color: #E93323;
        }
        .iconfont {
          color: #09BB07;
          font-size: 29px;
          margin-right: 11px;
          &.icon-yue {
            font-size: 32px;
            color: #FE9C01;
          }
          &.icon-zhifubao {
            font-size: 36px;
            color: #00AAEA;
          }
        }
        .icon-xuanzhong4 {
          position: absolute;
          right: -4px;
          bottom: -6px;
          margin: 0 !important;
        }
        .name {
          font-size: 16px;
          color: #4E4E4E;
        }
        .yue {
          font-size: 14px;
          color: #969696;
          margin-top: 6px;
        }
      }
    }
    .goPay {
      margin: 80px 50px 0 0;
      .bnt,.button {
        width: 240px;
        height: 46px;
        font-size: 16px;
        color: #fff;
        border-radius: 4px;
        text-align: center;
        line-height: 46px;
        cursor: pointer;
      }
      .button{
        outline: none;
        border: none;
        background-color: #E93323 ;
        &:disabled {
          border-color: #fab6b6;
          background-color: #fab6b6;
        }
      }
    }
  }

/* 自定义按钮样式 */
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
}

@media (max-width: 768px) {
  .custom-btn-primary,
  .custom-btn-secondary {
    flex: 1;
    height: 44px;
  }
}

.balance-wrapper{
  .balance-box{
    padding-top: 45px;
    .money-box{
        display: flex;
        align-items: center;
        justify-content: space-between;
        .money-item{
          display: inline-block;
          // margin-right: 190px;
          span{
            color: #969696;
            font-size: 14px;
          }
          p{
            margin-top: 10px;
            color: #282828;
            font-size: 32px;
          }
        }
    }
    .tab-box{
      padding-right: 54px;
      margin-top: 35px;
      .hd{
        padding-bottom: 15px;
        border-bottom: 1px solid #ECECEC;
        .hd-item{
          position: relative;
          float: left;
          padding: 0 10px;
          margin-right: 30px;
          text-align: center;
          font-size: 16px;
          color: #999999;
          cursor: pointer;
          &.on{
            color: #E93323;
            &:after{
              content: ' ';
              position: absolute;
              left: 0;
              bottom: -16px;
              width:100%;
              height: 2px;
              background: #E93323;
            }
          }
        }
      }
      .bd{
        .bd-item{
          margin-top: 20px;
          .time{
            height: 36px;
            line-height: 36px;
            background: #F4F4F4;
            color: #969696;
            font-size: 14px;
            padding: 0 10px;
          }
          .list li{
            position: relative;
            padding: 18px 10px;
            border-bottom: 1px dashed #D0D0D0;
            .txt{
              color: #282828;
              font-size: 16px;
            }
            .txt-time{
              margin-top: 10px;
              color: #969696;
              font-size: 14px;
            }
            .num{
              position: absolute;
              right: 10px;
              top: 50%;
              margin-top: -8px;
              font-size: 16px;
              font-weight: bold;
              color: #E93323;
            }
            .green{
              color: #43B36D;
            }
          }
        }
      }
    }
  }
}
  .pages-box{
    padding-right: 54px;
    margin-top: 30px;
    text-align: right;
  }
</style>
