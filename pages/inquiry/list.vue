<template>
  <div class="min-h-screen bg-gray-50 py-6 px-4 sm:px-6 lg:px-8">
    <div class="max-w-7xl mx-auto mb-6">
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6 lg:p-8">
        <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 text-center">{{$t('inquiry.inquiry')}}</h1>

        <!-- List Items -->
        <div v-if="datalist.length" class="space-y-4">
          <div v-for="(item, index) in datalist" :key="index"
               class="border border-gray-200 rounded-lg p-4 transition-shadow hover:shadow-[0_0_15px_rgba(0,0,0,0.1)]">
            <div class="flex flex-col sm:flex-row gap-4">
              <!-- Image -->
              <div class="w-full sm:w-20 h-48 sm:h-20 flex-shrink-0">
                <el-image
                  :src="item.images[0]"
                  :preview-src-list="item.images"
                  class="w-full h-full object-cover rounded"
                />
              </div>

              <!-- Content -->
              <div class="flex-1 space-y-2">
                <div class="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                  <h3 class="font-bold text-gray-900 text-base">{{item.name}}</h3>
                  <span class="text-sm text-gray-600 whitespace-nowrap">{{$t('inquiry.deadline')}}：{{item.deadline}}</span>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-sm text-gray-600">
                  <span>{{$t('inquiry.class')}}：{{item.c_id}}</span>
                  <span>{{$t('inquiry.unit_price')}}：{{item.price}}</span>
                  <span>{{$t('inquiry.number')}}：{{item.number}}</span>
                  <span>{{$t('inquiry.name')}}：{{item.link_name}}</span>
                  <span class="sm:col-span-2 lg:col-span-1">{{$t('inquiry.email')}}：{{item.email}}</span>
                </div>

                <p class="text-sm text-gray-500 line-clamp-2">{{item.description}}</p>

                <div class="flex justify-end gap-2 pt-2">
                  <button type="button" @click="show_reply(item.id)" class="btn-success">{{$t('inquiry.view_reply')}}</button>
                  <button type="button" @click="delete_inquire(item.id)" class="btn-danger" :disabled="deleting[item.id]">
                    <span v-if="!deleting[item.id]">{{$t('inquiry.del')}}</span>
                    <span v-else>{{$t('inquiry.deleting') || 'Eliminando...'}}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div v-if="total > 0" class="flex justify-center mt-8">
          <el-pagination
            background
            layout="prev, pager, next"
            @current-change="bindPageCur"
            :pageSize="limit"
            :total="total">
          </el-pagination>
        </div>

        <!-- Empty State -->
        <div v-if="!datalist.length" class="text-center py-12">
          <div class="w-48 h-32 mx-auto mb-4">
            <img src="../../assets/images/noGoods.png" class="w-full h-full object-contain">
          </div>
          <p class="text-gray-500">{{$t('other.no_content')}}~</p>
        </div>
      </div>
    </div>

    <!-- Reply Dialog -->
    <CustomDialog :title="$t('other.inquiry_1')" width="90%" max-width="896px" :visible.sync="dialogTableVisible">
      <el-table v-if="tableChatData.total > 0" key="isIndex" v-loading="loadingChat" :data="tableChatData.data">
        <el-table-column align="center" :label="$t('other.inquiry_2')" min-width="100">
          <template slot-scope="scope">
            <span>{{ scope.row.mer_name }}</span>
          </template>
        </el-table-column>
        <el-table-column align="center" :label="$t('other.inquiry_3')" min-width="100">
          <template slot-scope="scope">
            <span>{{ scope.row.mer_price }}</span>
          </template>
        </el-table-column>
        <el-table-column align="center" :label="$t('other.inquiry_4')" min-width="100">
          <template slot-scope="scope">
            <span>{{ scope.row.create_time }}</span>
          </template>
        </el-table-column>
      </el-table>
      <div v-else class="text-center py-12">
        <div class="w-48 h-32 mx-auto mb-4">
          <img src="../../assets/images/noGoods.png" class="w-full h-full object-contain">
        </div>
        <p class="text-gray-500">{{$t('other.no_content')}}~</p>
      </div>
      <div class="flex justify-center mt-6">
        <el-pagination
          background
          layout="prev, pager, next"
          @current-change="pageChangeChat"
          :pageSize="tableChatFrom.limit"
          :total="tableChatData.total">
        </el-pagination>
      </div>
    </CustomDialog>
  </div>
</template>

<script>
import {Message, MessageBox} from 'element-ui';
import hotGoods from '@/components/hotGoods';
import categoryList from "@/components/categoryList";
import CustomDialog from '@/components/CustomDialog.vue'
export default {
    name: "news_list",
    auth: false,
    components:{
      categoryList,
      CustomDialog
    },
    data(){
      return{
        datalist:[],
        newslist:[],
        catelist: [],
        latestList: [], //最新资讯
        pullRefreshss: true, // 代表可以进行下拉加载，false代表不能
        page: 1, //代表页面的初始页数
        limit:10,
        banner: '',
        scollY: null,// 离底部距离有多少
        total: 0, //总页数
        title:this.$t('index.pull_more'),
        idx: 0,
        id: "",
        deleting: {}, // 记录每个项目的删除状态
        swiperOption: {
          loop: false,
          speed: 1000,
          observer: true,
          observeParents: true,
          freeMode: true,
          freeModeMomentum: false,
          slidesPerView: "auto"
        },

        loadingChat: false,
        dialogTableVisible: false,
        tableChatFrom: {
          page: 1,
          limit: 8
        },
        tableChatData: {
          data: [],
          total: 0
        },
        inquiryId: 0,
        dialogReplay:false,
        replayAddress:''
      }
    },
    watch:{

    },
    // async asyncData({app,error}){
    //   try{
    //     let [catelist, latestList] = await Promise.all([
    //       app.$axios.get("/api/article/category/lst"),
    //       app.$axios.get("/api/article/list")
    //     ]);
    //     return {
    //       catelist: catelist.data,
    //       latestList: latestList.data.list
    //     }
    //   }catch (e){
    //     error({statusCode: 500, msg: typeof e === 'string' ? e : 'System Busy'});
    //   }
    // },
    fetch({ store}) {
      store.commit('isHeader', true);
      store.commit('isFooter', true);
    },
    head() {
      return {
        title: this.$t('inquiry.inquiry')+"-"+this.$store.state.titleCon
      }
    },
    beforeMount(){
      this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);

    },
    mounted(){
      this.getList();
    },
    beforeDestroy() {
      window.onscroll = null;
    },
    methods:{
      // goDetail: function (item) {
      //   this.$router.push({ path: '/news_detail/'+item.article_id });
      // },
      getList(){
        let _this = this,
        currentPage = {
          page: this.page,
          limit:this.limit,
        };
        _this.$axios.get('/api/user/inquiry/lst', {
          params: currentPage
        }).then(function (res) {
          _this.total = res.data.count;
          _this.datalist = res.data.list;
        }).catch(function (err) {
          _this.$message.error(err);
        })
      },
      // 分页点击
      bindPageCur(data){
        this.page = data
        this.getList()
      },
      show_reply(id){
        this.inquiryId = id

        this.tableChatFrom.page = 1
        this.getListRePlay()
      },
      getListRePlay(){
        let _this = this,
        currentPage = {
          page: _this.tableChatFrom.page,
          limit:_this.tableChatFrom.limit,
        };
        _this.$axios.get('/api/user/inquiry/reply/'+_this.inquiryId, {
          params: currentPage
        }).then(function (res) {
          _this.tableChatData.data = res.data.list
          _this.tableChatData.total = res.data.count
          _this.loadingChat = false
          console.log(_this.tableChatData.data)
          _this.dialogTableVisible = true
        }).catch(function (err) {
          _this.$message.error(err);
          _this.loadingChat = false
        })
      },
      pageChangeChat(page) {
        this.tableChatFrom.page = page
        this.getListRePlay()
      },
      handleSizeChangeChat(val) {
        this.tableChatFrom.limit = val
        this.getListRePlay()
      },
      delete_inquire(id){
        if (this.deleting[id]) return; // 防止重复删除

        MessageBox.confirm(this.$t('other.delete_msg'),this.$t('user.tips'), {
          confirmButtonText: this.$t('goods.determine'),
          cancelButtonText: this.$t('goods.cancel')
        }).then(res=>{
          this.$set(this.deleting, id, true);
          this.$axios.delete('/api/user/inquiry/del/'+id).then(data=>{
            this.page = 1
            this.total = 0
            this.datalist = []
            this.getList()
            this.$delete(this.deleting, id);
            return Message.success('Success')
          }).catch(err=>{
            this.$delete(this.deleting, id);
            return Message.error(err);
          })
        })
      }
    }
  }
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.btn-success,
.btn-danger {
  padding: 8px 20px;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid transparent;
}

.btn-success {
  background: #67C23A;
  color: white;
}

.btn-success:hover:not(:disabled) {
  background: #85ce61;
}

.btn-success:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-danger {
  background: #F56C6C;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #f78989;
}

.btn-danger:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>

<style>
/* 全局样式：修复 Element UI MessageBox 在移动端的居中问题 */
@media (max-width: 640px) {
  .el-message-box {
    width: 90% !important;
    margin: 0 !important;
    position: fixed !important;
    top: 50% !important;
    left: 50% !important;
    transform: translate(-50%, -50%) !important;
  }
}
</style>
