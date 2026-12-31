<template>
  <div class="user-index">
    <!-- 标题区域 -->
    <div class="user-com-title mb-6 md:mb-8">
      {{$t('user.settled_record')}}
    </div>

    <div class="user-content">
      <!-- 入驻记录列表 -->
      <div v-if="recordList.length" class="settled-list space-y-4 md:space-y-5">
        <div
          v-for="(item, index) in recordList"
          :key="index"
          class="settled-card bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
        >
          <!-- 卡片头部 - 标题和状态 -->
          <div class="settled-header bg-gray-50 px-4 md:px-6 py-3 md:py-4 border-b border-gray-200">
            <div class="flex items-center justify-between gap-2">
              <!-- 标题 -->
              <span class="text-sm md:text-base font-medium text-gray-700">
                {{$t('user.apply_msg')}}
              </span>

              <!-- 状态标签 -->
              <div class="flex items-center gap-1.5 md:gap-2">
                <template v-if="item.status == 0">
                  <span class="el-icon-info text-base md:text-lg text-blue-500"></span>
                  <span class="text-xs md:text-sm font-semibold text-blue-500">{{$t('user.reviewed')}}</span>
                </template>
                <template v-else-if="item.status == 1">
                  <span class="el-icon-success text-base md:text-lg text-green-500"></span>
                  <span class="text-xs md:text-sm font-semibold text-green-500">{{$t('user.reviewed_success')}}</span>
                </template>
                <template v-else-if="item.status == 2">
                  <span class="el-icon-error text-base md:text-lg text-red-500"></span>
                  <span class="text-xs md:text-sm font-semibold text-red-500">{{$t('user.reviewed_error')}}</span>
                </template>
              </div>
            </div>
          </div>

          <!-- 卡片内容 - 申请信息 -->
          <div class="settled-content px-4 md:px-6 py-4 md:py-5">
            <div class="space-y-2 md:space-y-3">
              <!-- 店铺名称 -->
              <div class="flex flex-col md:flex-row md:items-center gap-1 md:gap-2">
                <span class="text-xs md:text-sm text-gray-500 whitespace-nowrap">{{$t('user.store_name')}}：</span>
                <span class="text-sm md:text-base text-gray-800 font-medium break-words">
                  {{$i18n.locale=='en-US'?item.mer_name_english:($i18n.locale=='zh-CN'?item.mer_name:item.mer_name_spanish) }}
                </span>
              </div>

              <!-- 申请时间 -->
              <div class="flex flex-col md:flex-row md:items-center gap-1 md:gap-2">
                <span class="text-xs md:text-sm text-gray-500 whitespace-nowrap">{{$t('user.apply_time')}}：</span>
                <span class="text-sm md:text-base text-gray-600">{{item.create_time}}</span>
              </div>

              <!-- 失败原因（仅在审核失败时显示） -->
              <div v-if="item.status == 2" class="mt-3 p-3 bg-red-50 rounded-lg border border-red-200">
                <div class="flex flex-col gap-1">
                  <span class="text-xs md:text-sm text-red-600 font-medium">{{$t('user.reason')}}：</span>
                  <span class="text-sm text-red-700 break-words">{{ item.fail_msg }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 卡片底部 - 操作按钮 -->
          <div class="settled-footer border-t border-gray-200 px-4 md:px-6 py-3 md:py-4 bg-gray-50">
            <div class="flex justify-end gap-2 md:gap-3">
              <!-- 审核中 - 编辑按钮 -->
              <button
                v-if="item.status == 0"
                @click="goInfo(item.mer_intention_id)"
                class="btn-secondary"
              >
                {{$t('user.edit')}}
              </button>

              <!-- 审核通过 - 查看详情按钮 -->
              <button
                v-else-if="item.status == 1"
                @click="goDetail(item.mer_intention_id)"
                class="btn-primary"
              >
                {{$t('user.detail')}}
              </button>

              <!-- 审核失败 - 重新提交按钮 -->
              <button
                v-else-if="item.status == 2"
                @click="goInfo(item.mer_intention_id)"
                class="btn-primary"
              >
                {{$t('user.resubmit')}}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="empty-box flex flex-col items-center justify-center py-12 md:py-20">
        <img src="~assets/images/nosort.png" class="w-32 h-32 md:w-48 md:h-48 mb-4 opacity-50" alt="">
        <p class="text-gray-400 text-sm md:text-base">{{$t('user.no_record')}}</p>
      </div>
    </div>

    <!-- 审核通过详情弹窗 -->
    <CustomDialog
      :visible.sync="isDialog"
      max-width="540px"
      :show-header="false"
    >
      <div class="merchant-details">
        <!-- 成功图标和标题 -->
        <div class="success-top text-center mb-6 md:mb-8">
          <img class="success-img w-32 h-32 md:w-48 md:h-48 mx-auto mb-4" src="~/assets/images/successTop.png" alt="" />
          <div class="success-title text-lg md:text-xl font-bold text-green-500">
            {{$t('user.apply_passed')}}！
          </div>
        </div>

        <!-- 登录信息 -->
        <div v-if="resData.mer_id > 0 && resData.login_url" class="login-info bg-gray-50 rounded-lg p-4 md:p-6 space-y-4">
          <!-- 登录地址 -->
          <div class="info-item">
            <div class="info-label text-xs md:text-sm text-gray-500 mb-1">{{$t('user.login_address')}}：</div>
            <div class="info-content text-sm md:text-base text-gray-800 break-all">{{resData.login_url}}</div>
          </div>

          <!-- 店铺账号 -->
          <div class="info-item">
            <div class="info-label text-xs md:text-sm text-gray-500 mb-1">{{$t('user.store_account')}}：</div>
            <div class="info-content text-sm md:text-base text-gray-800">{{resData.phone}}</div>
          </div>
        </div>

        <!-- 提示信息 -->
        <div v-if="resData.mer_id > 0" class="tip-box mt-4 md:mt-6 text-center">
          <p class="text-xs md:text-sm text-gray-500">
            {{$t('user.pwd_msg')}}
          </p>
        </div>
      </div>
    </CustomDialog>
  </div>
</template>
<script>
import CustomDialog from '@/components/CustomDialog.vue';
export default {
        name: "index",
        auth: "guest",
        components: { CustomDialog },
        data(){
          return {
            recordList: [],
            isDialog: false,
			      resData: {}
          }
        },
      fetch({ store }) {
        store.commit("isHeader", true);
        store.commit("isFooter", true);
      },
      head() {
        return {
          title: this.$t('user.settled_record')+"-"+this.$store.state.titleCon
        }
      },
      beforeMount(){
        this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);
      },
      mounted() {
        this.getRecordList();
      },
      methods:{
        getRecordList(){
            this.$axios.get(`/api/intention/lst`).then(res => {
                this.recordList = res.data.list;
            });
        },
        goDetail(id){
            this.isDialog = true;
            this.$axios.get(`/api/intention/detail/`+id).then(res => {
                this.resData = res.data;
            });
        },
        goInfo(id){
            this.$router.push({
                path: `/merchant_settled`,
                    query:{
                        intention_id: id
                    }
            })
        },
        onCopy(e) {
            this.$message.success("Success");
        },
        onError(e) {
            this.$message.error("Error");
        },
    }
  }
</script>
<style lang="scss" scoped>
/* ========== 页面布局 ========== */
.user-index {
  min-height: 100vh;
  background-color: #fff;
}

/* ========== 卡片列表 ========== */
.settled-list {
  /* 卡片悬浮效果 */
  .settled-card {
    transition: all 0.3s ease;

    &:hover {
      box-shadow: 0 0 16px rgba(0, 0, 0, 0.1);
    }
  }
}

/* ========== 按钮样式 ========== */
.btn-primary {
  @apply px-4 py-2 text-sm md:text-base text-white border-none rounded transition-colors cursor-pointer whitespace-nowrap;
  background-color: #fc780e;
  min-width: 80px;
  height: 36px;
  line-height: 20px;

  &:hover {
    background-color: #e36700;
  }

  &:active {
    background-color: #d45f00;
  }
}

.btn-secondary {
  @apply px-4 py-2 text-sm md:text-base bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded transition-all cursor-pointer whitespace-nowrap;
  min-width: 80px;
  height: 36px;
  line-height: 20px;

  &:hover {
    border-color: #fc780e;
    color: #fc780e;
  }

  &:active {
    background-color: #fff7ed;
  }
}

/* ========== 空状态 ========== */
.empty-box {
  padding: 40px 20px;

  @media (max-width: 768px) {
    padding: 60px 20px;
  }

  img {
    filter: grayscale(20%);
  }
}

/* ========== 弹窗样式 ========== */
::v-deep .detail-dialog {
  @apply mx-4;
  max-width: 540px;
  border-radius: 12px;

  .el-dialog__header {
    padding: 16px 20px;
    border-bottom: 1px solid #f0f0f0;
  }

  .el-dialog__body {
    padding: 20px;
  }

  .el-dialog__close {
    font-size: 20px;
    color: #909399;

    &:hover {
      color: #fc780e;
    }
  }
}

/* 手机端弹窗优化 */
@media (max-width: 640px) {
  ::v-deep .detail-dialog {
    width: 95% !important;
    margin: 0 auto !important;
    max-height: 90vh;
    display: flex;
    flex-direction: column;

    .el-dialog__header {
      padding: 14px 16px;
    }

    .el-dialog__body {
      padding: 16px;
      overflow-y: auto;
      flex: 1;
    }
  }
}

/* PC端弹窗优化 */
@media (min-width: 640px) {
  ::v-deep .detail-dialog {
    @apply mx-auto;
  }
}

/* ========== 弹窗内容样式 ========== */
.merchant-details {
  text-align: center;

  .success-top {
    .success-img {
      object-fit: contain;
    }

    .success-title {
      color: #59B413;
    }
  }

  .login-info {
    text-align: left;

    .info-item {
      .info-label {
        font-weight: 500;
      }

      .info-content {
        word-break: break-word;
      }
    }
  }

  .tip-box {
    p {
      line-height: 1.6;
    }
  }
}

/* ========== 工具类样式 ========== */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.break-words {
  word-break: break-word;
  overflow-wrap: break-word;
}

/* ========== 滚动条优化（移动端隐藏） ========== */
@media (max-width: 768px) {
  ::-webkit-scrollbar {
    display: none;
  }

  * {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
}
</style>
