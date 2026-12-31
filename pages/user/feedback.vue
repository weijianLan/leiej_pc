<template>
    <div class="address-wrapper">
      <!-- 页面标题 -->
      <div class="user-com-title mb-6 md:mb-8">
        {{$t('user.problem_feedback')}}
      </div>

      <!-- 反馈列表区 -->
      <div class="address-content">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          <!-- 反馈卡片 -->
          <div
            v-for="(item,index) in list"
            :key="item.feedback_id || index"
            class="address-card bg-white rounded-2xl border border-gray-200 overflow-hidden transition-all duration-300 cursor-pointer"
            @click="edit(item)"
          >
            <!-- 卡片内容 -->
            <div class="address-card-content p-4">
              <!-- 顶部：姓名和联系方式 -->
              <div class="flex items-center justify-between mb-3 pb-3 border-b border-gray-100">
                <div class="flex items-center gap-2 flex-1 min-w-0">
                  <i class="el-icon-user text-gray-400 text-base flex-shrink-0"></i>
                  <span class="text-base font-semibold text-gray-800 truncate">
                    {{item.realname}}
                  </span>
                </div>
                <div class="flex items-center gap-1.5 text-sm text-gray-600 flex-shrink-0">
                  <i class="el-icon-phone text-gray-400"></i>
                  <span class="truncate max-w-[120px]">{{item.contact}}</span>
                </div>
              </div>

              <!-- 中部：反馈内容 -->
              <div class="mb-3">
                <div class="flex items-start gap-2">
                  <i class="el-icon-chat-line-square text-gray-400 text-base mt-0.5 flex-shrink-0"></i>
                  <div class="text-sm text-gray-600 leading-relaxed line-clamp-4">
                    {{item.content}}
                  </div>
                </div>
              </div>

              <!-- 底部：时间 -->
              <div class="flex items-center justify-end text-xs text-gray-400 mt-auto pt-2">
                <i class="el-icon-time mr-1"></i>
                <span>{{item.create_time}}</span>
              </div>
            </div>
          </div>

          <!-- 添加新��馈卡片 -->
          <div
            class="address-card addbox bg-white rounded-2xl border-2 border-dashed border-gray-300 overflow-hidden transition-all duration-300 hover:border-primary cursor-pointer"
            @click="addAddress"
          >
            <div class="add-content flex flex-col items-center justify-center h-full min-h-[200px]">
              <i class="el-icon-plus text-4xl md:text-5xl text-gray-300 mb-2"></i>
              <p class="text-xs md:text-sm text-gray-400">{{$t('user.problem_feedback')}}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 分页 -->
      <div class="pages-box mt-8" v-if="total > 0">
        <el-pagination
          background
          layout="prev, pager, next"
          @current-change="bindPageCur"
          :current-page.sync="page"
          :pageSize="limit"
          :total="total">
        </el-pagination>
      </div>
      <!-- 添加/查看反馈弹窗 -->
      <div v-if="dialogVisible" class="feedback-dialog-overlay" @click.self="handleClose">
        <div :class="['feedback-dialog-container', isMobile ? 'mobile' : 'desktop']">
          <!-- 标题栏 -->
          <div class="feedback-dialog-header">
            <span class="feedback-dialog-title">{{ $t('user.problem_feedback') }}</span>
            <i class="el-icon-close" @click="handleClose"></i>
          </div>

          <!-- 表单内容 -->
          <div class="feedback-dialog-body">
            <div class="form-box">
          <!-- 反馈类型选择 -->
          <div class="mb-5">
            <label class="block text-sm font-medium text-gray-700 mb-3">
              {{$t('other.feedback_type')}}
            </label>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div
                v-for="(item, index) of type"
                :key="index"
                @click="!disable ? currentPay(index) : ''"
                class="feedback-type-card p-3 sm:p-4 border rounded-xl transition-all cursor-pointer"
                :class="current_pay===index ? 'border-primary bg-orange-50' : 'border-gray-200 hover:border-gray-300'"
              >
                <div class="flex items-center justify-between">
                  <span class="text-sm font-medium" :class="current_pay===index ? 'text-primary' : 'text-gray-700'">
                    {{item.cate_name}}
                  </span>
                  <i class="el-icon-check text-primary text-lg" v-if="current_pay===index"></i>
                </div>
              </div>
            </div>
          </div>

          <!-- 子类型下拉选择 -->
          <div class="input-item mb-4">
            <el-select
              v-model="formData.type"
              :disabled="disable"
              :placeholder="$t('other.feedback_type')"
              class="w-full"
            >
              <el-option
                v-for="item in type_children"
                :key="item.feedback_category_id"
                :label="item.cate_name"
                :value="item.feedback_category_id">
              </el-option>
            </el-select>
          </div>

          <!-- 反馈内容 -->
          <div class="input-item mb-4">
            <el-input
              type="textarea"
              rows="4"
              :disabled="disable"
              v-model="formData.content"
              :placeholder="$t('other.feedback_content')"
              maxlength="500"
              show-word-limit
            ></el-input>
          </div>

          <!-- 图片上传 -->
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              {{$t('other.Upload_pictures')}}
            </label>
            <el-upload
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
              :on-remove="handleRemove"
            >
              <div class="upload-trigger flex flex-col items-center justify-center">
                <i class="el-icon-upload text-2xl text-gray-400 mb-1"></i>
                <span class="text-xs text-gray-500">{{$t('other.Upload_pictures')}}</span>
              </div>
            </el-upload>
          </div>

          <!-- 姓名和联系方式 -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-0">
            <div class="input-item mb-0">
              <el-input
                v-model="formData.realname"
                :disabled="disable"
                :placeholder="$t('user.name')"
              ></el-input>
            </div>
            <div class="input-item mb-0">
              <el-input
                v-model="formData.contact"
                :disabled="disable"
                @focus="showCountry=false"
                :placeholder="$t('other.phone_email')"
              ></el-input>
            </div>
          </div>
            </div>
          </div>

          <!-- 底部按钮 -->
          <div class="feedback-dialog-footer">
            <button type="button" @click="handleClose" class="custom-btn-secondary">
              {{$t('user.cancel')}}
            </button>
            <button
              v-if="!disable"
              type="button"
              @click="bindSubmit"
              class="custom-btn-primary"
            >
              {{$t('user.confirm')}}
            </button>
          </div>
        </div>
      </div>

      <!-- 图片预览弹窗 -->
      <el-dialog
        title=""
        :visible.sync="show_img"
        width="70%"
        custom-class="image-preview-dialog"
        :before-close="handleCloseImg"
      >
        <div class="big_img flex items-center justify-center">
          <img :src="img_url" class="max-w-full max-h-[70vh] object-contain">
        </div>
      </el-dialog>
    </div>
</template>
<script>
import {Message, MessageBox} from 'element-ui';
export default {
      name: "feedback",
      auth: "guest",
      data(){
        return{
          disable: false,
          isMobile: false,
          upLoadUrl: process.env.BASE_URL + "/api/upload/image/file",
          fileList:[],
          img_url:'',
          show_img:false,
          list:[],
          page:1,
          limit:10,
          total:10,
          isShowSelect:false,
          dialogVisible:false,
          stepStop: false,
          editId:0,
          formData:{
            type: '',
            realname:'',
            contact:'',
            content:'',
          },
          selectedIndex: -1,
          selectedArr: [],
          showCountry:false,
          current_pay: 0,
          type: [],
          type_children: []
        }
      },
  computed:{
    activeId(){
      return this.selectedIndex == -1 ? 0 : this.selectedArr[this.selectedIndex].id
    },
  },
      fetch({ store }) {
        store.commit("isHeader", true);
        store.commit("isFooter", true);
      },
      head() {
        return {
          title: this.$t('user.problem_feedback')+"-"+this.$store.state.titleCon
        }
      },
      beforeMount(){
        this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);
      },
      mounted() {
        this.getList()
        this.checkIsMobile()
        window.addEventListener('resize', this.checkIsMobile)

        this.$axios.get(`/api/common/feedback_type`).then(res=>{
            this.type = res.data
            this.type_children = res.data[0]?.children || []
        })
      },
      beforeDestroy() {
        window.removeEventListener('resize', this.checkIsMobile)
      },
      watch: {
        dialogVisible(val) {
          if (val && this.isMobile) {
            this.$nextTick(() => {
              document.body.style.overflow = 'hidden'
            })
          } else {
            document.body.style.overflow = ''
          }
        }
      },
      methods:{
        checkIsMobile() {
          this.isMobile = window.innerWidth <= 768
        },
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
        currentPay(type){
            this.formData.type = ''
            this.current_pay = type
            this.type_children = this.type[type].children
        },
        bindPageCur(data){
          this.page = data
          this.getList()
        },
        getList(){
          this.$axios.get(`/api/user/feedback/list?page=${this.page}&limit=10`).then(res=>{
            this.list = res.data.list
          })
        },
        addAddress(){
          this.disable = false
          this.editId = 0
          this.dialogVisible = true
        },
        handleClose(){
          this.formReset()
          this.dialogVisible = false
          this.isShowSelect = false
        },
        bindSubmit(){
          if(!this.formData.type){
            return Message.error(this.$t('other.feedback_type_input'))
          }
          if(!this.formData.content){
            return Message.error(this.$t('other.feedback_content_input'))
          }
          if(this.formData.content.length < 10){
            return Message.error(this.$t('other.feedback_content_msg'))
          }
          if(this.fileList.length === 0){
            return Message.error(this.$t('other.Upload_pictures'))
          }
          if(!this.formData.realname){
            return Message.error(this.$t('user.name_msg'))
          }
          if(!this.formData.contact){
            return Message.error(this.$t('other.phone_email_input'))
          }
          // if(!/^([a-zA-Z0-9]+[_|\_|\.]?)*[a-zA-Z0-9]+@([a-zA-Z0-9]+[_|\_|\.]?)*[a-zA-Z0-9]+\.[a-zA-Z]{2,3}$/.test(this.formData.contact) &&
          //    !/^1(3|4|5|6|7|8|9)\d{9}$/.test(this.formData.contact)){
          //   return Message.error(this.$t('other.phone_email_msg'))
          // }
          this.$axios.post('/api/user/feedback',{
            ...this.formData,
            images: this.fileList
          }).then(res=>{
            this.dialogVisible = false
            this.getList()
            this.formReset()
            return Message.success('Success')
          }).catch(err=>{
            return Message.error(err);
          })
        },
        // 编辑
        edit(item){
          this.disable = true
          let that = this
          this.$axios.get(`/api/user/feedback/detail/${item.feedback_id}`).then(res=>{
            let data = res.data
            this.type.forEach((item, index) => {
                if(item.cate_name == data.category){
                    that.currentPay = index
                }
            })
            this.formData = {
                type: data.type,
                realname: data.realname,
                contact: data.contact,
                content: data.content,
            }
            this.fileList.push({ url: data.images[0] })
            this.dialogVisible = true
          })
        },
        // 表单重置
        formReset(){
          this.formData = {
            type: '',
            realname:'',
            contact:'',
            content:'',
          }
          this.fileList = []
          this.img_url = ''
          this.$refs.upload.clearFiles()
          this.showCountry=false
        }
      }
    }
</script>

<style lang="scss" scoped>
/* ========== 卡片样式 ========== */
.address-card {
  position: relative;
  cursor: pointer;
  transition: all 0.3s ease;
  min-height: 200px;
  display: flex;
  flex-direction: column;

  .address-card-content {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  &:hover {
    box-shadow: 0 0 16px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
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
.line-clamp-4 {
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* ========== 反馈类型卡片 ========== */
.feedback-type-card {
  &:not(.border-primary):hover {
    background-color: #f9fafb;
  }
}

/* ========== 表单输入项 ========== */
.input-item {
  margin-bottom: 16px;
}

/* ========== 自定义反馈弹窗样式 ========== */
.feedback-dialog-overlay {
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

.feedback-dialog-container {
  background: #fff;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  &.desktop {
    width: 90%;
    max-width: 750px;
    max-height: 90vh;
    border-radius: 8px;
  }

  &.mobile {
    width: 100%;
    height: 100%;
  }
}

.feedback-dialog-header {
  flex-shrink: 0;
  padding: 16px 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  align-items: center;
  justify-content: space-between;

  .feedback-dialog-title {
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

.feedback-dialog-body {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
}

.feedback-dialog-footer {
  flex-shrink: 0;
  padding: 16px 20px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: center;
  gap: 12px;
}

@media (max-width: 768px) {
  .feedback-dialog-body {
    padding: 16px;
  }

  .feedback-dialog-footer {
    padding-bottom: calc(16px + env(safe-area-inset-bottom));
  }

  .feedback-dialog-body ::v-deep .el-input__inner,
  .feedback-dialog-body ::v-deep .el-textarea__inner,
  .feedback-dialog-body ::v-deep .el-select .el-input__inner {
    font-size: 16px !important;
  }
}

/* ========== 图片预览弹窗 ========== */
::v-deep .image-preview-dialog {
  @apply mx-4;

  .el-dialog__body {
    padding: 20px;
    background: #f5f5f5;
  }
}

@media (max-width: 768px) {
  ::v-deep .image-preview-dialog {
    width: 95% !important;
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
    flex: 1;
    height: 44px;
    padding: 12px 24px;
  }
}

/* ========== Element UI Select 全局宽度 ========== */
::v-deep .el-select {
  width: 100%;
}

/* ========== 上传组件样式优化 ========== */
::v-deep .el-upload-list--picture-card .el-upload-list__item {
  width: 120px;
  height: 120px;
  border-radius: 8px;
}

::v-deep .el-upload--picture-card {
  width: 120px;
  height: 120px;
  line-height: 120px;
  border-radius: 8px;
  border: 2px dashed #d9d9d9;
  transition: all 0.3s;

  &:hover {
    border-color: #fc780e;
  }
}

.upload-trigger {
  height: 100%;
}

/* ========== 分页样式 ========== */
.pages-box {
  display: flex;
  justify-content: center;

  ::v-deep .el-pagination {
    .el-pager li {
      &.active {
        background-color: #fc780e;
        color: white;
      }

      &:hover:not(.active) {
        color: #fc780e;
      }
    }

    .btn-prev,
    .btn-next {
      &:hover:not(:disabled) {
        color: #fc780e;
      }
    }
  }
}

/* ========== Tailwind 辅助类定义 ========== */
.text-primary {
  color: #fc780e;
}

.border-primary {
  border-color: #fc780e;
}

.bg-orange-50 {
  background-color: #fff7ed;
}

@media (max-width: 768px) {
  .address-card {
    min-height: 180px;
  }
}
</style>
