<template>
  <div class="min-h-screen bg-gray-50 py-6 px-4 sm:px-6 lg:px-8">
    <div class="max-w-7xl mx-auto mb-6">
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sm:p-8 lg:p-10">
        <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 mb-8 text-center">{{$t('inquiry.inquiry')}}</h1>

        <el-form
          :model="ruleForm"
          :rules="rules"
          ref="ruleForm"
          label-position="top"
          class="space-y-6">

          <!-- Product Info Section -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-6">
            <el-form-item :label="$t('inquiry.protuct_name')" prop="name">
              <el-input v-model="ruleForm.name" :placeholder="$t('inquiry.input_protuct_name')" class="w-full"></el-input>
            </el-form-item>

            <el-form-item :label="$t('inquiry.classify')" prop="region">
              <el-select v-model="ruleForm.region" clearable filterable class="w-full" placeholder="">
                <el-option v-for="(item, index) in categoryList" :key="index" :label="item.category_name"
                  :value="item.merchant_category_id"></el-option>
              </el-select>
            </el-form-item>
          </div>

          <!-- Quantity & Price Section -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-6">
            <el-form-item :label="$t('inquiry.number')" prop="number">
              <el-input v-model="ruleForm.number" type='number' :placeholder="$t('inquiry.input_num')" class="w-full">
                <el-select v-model="ruleForm.unit" slot="append" :placeholder="$t('inquiry.select_unit')" style="width:120px;">
                  <el-option
                    v-for="item in unitList"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"></el-option>
                </el-select>
              </el-input>
            </el-form-item>

            <el-form-item :label="$t('inquiry.max_price')" prop="price">
              <el-input
                v-model="ruleForm.price"
                type='number'
                :placeholder="$t('inquiry.protuct_max')"
                class="w-full">
                <template slot="append">$</template>
              </el-input>
            </el-form-item>
          </div>

          <!-- Description Section -->
          <el-form-item :label="$t('inquiry.input_product')" prop="desc">
            <el-input
              type="textarea"
              v-model="ruleForm.desc"
              :maxlength="300"
              :autosize="{ minRows: 6}"
              show-word-limit
              :placeholder="$t('inquiry.input_detail')"
              class="w-full"></el-input>
          </el-form-item>

          <!-- Upload & Date Section -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-6">
            <el-form-item :label="$t('inquiry.protuct_picture')">
              <el-upload
                multiple
                :action="upLoadUrl"
                :headers="myHeaders"
                :show-file-list="true"
                :limit="3"
                list-type="picture-card"
                :on-success="handleSuccess"
                :on-preview="handlePictureCardPreview"
                :on-remove="handleRemove"
                class="w-full upload-center">
                <div class="flex flex-col items-center justify-center text-blue-600 text-sm h-full">
                  <i class="el-icon-upload text-2xl mb-1"></i>
                  <span>{{$t('inquiry.upload_img')}}</span>
                </div>
              </el-upload>
            </el-form-item>

            <el-form-item :label="$t('inquiry.closing_date')" prop="date">
              <el-date-picker
                type="date"
                :placeholder="$t('inquiry.select_date')"
                v-model="ruleForm.date"
                value-format="yyyy-MM-dd"
                class="w-full"></el-date-picker>
            </el-form-item>
          </div>

          <!-- Contact Info Section -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-6">
            <el-form-item :label="$t('inquiry.name')" prop="username">
              <el-input v-model="ruleForm.username" :placeholder="$t('inquiry.input_name')" class="w-full"></el-input>
            </el-form-item>

            <el-form-item :label="$t('inquiry.email')" prop="email">
              <el-input v-model="ruleForm.email" :placeholder="$t('inquiry.input_email')" class="w-full"></el-input>
            </el-form-item>
          </div>

          <!-- Action Buttons -->
          <div class="pt-6 flex justify-center gap-3">
            <button type="button" @click="onSubmit('ruleForm')" class="btn-primary" :disabled="submitting">
              <span v-if="!submitting">{{$t('inquiry.submit')}}</span>
              <span v-else>{{$t('inquiry.submitting') || 'Enviando...'}}</span>
            </button>
            <button type="button" @click="resetForm('ruleForm')" class="btn-secondary" :disabled="submitting">{{$t('inquiry.reset')}}</button>
          </div>
        </el-form>
      </div>
    </div>

    <CustomDialog
      :visible.sync="show_img"
      width="90%"
      max-width="672px"
      :show-header="false">
      <div class="flex items-center justify-center">
        <img :src="img_url" class="w-full h-auto">
      </div>
    </CustomDialog>
  </div>
</template>

<script>
import CustomDialog from '@/components/CustomDialog.vue'
export default {
    name: "inquiry",
    auth: "guest",
    components:{
      CustomDialog
    },
    data(){
      return{
        ws:null,
        timer:null,
        submitting: false,
        upLoadUrl: process.env.BASE_URL + "/api/upload/image/file",
        myHeaders: {},
        fileList:[],
        img_url:'',
        show_img:false,
        categoryList:[],
        unitList:[],
        ruleForm: {
          name: '',
          region: '',
          regionValue:[],
          number:'',
          unit:'',
          price:'',
          desc: '',
          date: '',  // 初始为空，在 mounted 中设置
          username:'',
          email:'',
        },
        rules:{
          name: [
            { required: true, message: this.$t('inquiry.input_protuct_name'), trigger: 'blur' }
          ],
          region: [
            { required: true, message: this.$t('inquiry.protuct_class'), trigger: 'change' }
          ],
          number: [
            { required: true, message: this.$t('inquiry.input_num'), trigger: 'blur' }
          ],
          price: [
            { required: true, message: this.$t('inquiry.protuct_max'), trigger: 'blur' }
          ],
          desc: [
            { required: true, message: this.$t('inquiry.input_detail_title'), trigger: 'blur' },
            { min: 5, max:300, message: this.$t('inquiry.input_detail_min'), trigger: 'blur' }
          ],
          // date:[
          //   { type: 'date', required: true, message: this.$t('inquiry.input_date'), trigger: 'change' }
          // ],
          username: [
            { required: true, message: this.$t('inquiry.input_name'), trigger: 'blur' }
          ],
          email: [
            { required: true, message: this.$t('inquiry.input_email'), trigger: 'blur' }
          ],
        }
      }
    },
    watch:{
        // history(){
        //   this.$nextTick(function() {

        //   })
        // }
    },
    fetch({ store}) {
      store.commit('isHeader', true);
      store.commit('isFooter', true);
    },
    head() {
      return {
        title: this.$t('inquiry.inquiry')+"-"+this.$store.state.titleCon
      }
    },
    beforeMount() {
      this.getCategoryList();
      this.getUnit();
      this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);
    },
    onLoad(option) {

    },
    mounted(){
      // 只在客户端设置日期，避免 SSR hydration mismatch
      const date_time = new Date();
      const cur_date = date_time.getFullYear()+"-"+(date_time.getMonth() + 1)+"-"+date_time.getDate()
      this.ruleForm.date = cur_date;
    },
    beforeDestroy() {
      window.onscroll = null;
    },
    onUnload() {},
    methods:{
      getCategoryList(){
          this.$axios.get("/api/store/product/category/list").then(res=>{
            this.categoryList = res.data;
          })
      },
      getUnit(){
          this.$axios.get("/api/common/units").then(res=>{
            this.unitList = res.data;
            this.ruleForm.unit = res.data[0].id
          })
      },
      handleChange(e){
        console.log(e)
        this.ruleForm.regionValue = e
      },
      onSubmit(formName) {
        var that = this
        this.$refs[formName].validate((valid) => {
          if (valid) {
            if (that.submitting) return; // 防止重复提交
            that.submitting = true;

            console.log(that.ruleForm)
            var data = {
              name:that.ruleForm.name,
              c_id:that.ruleForm.region,
              number:that.ruleForm.number,
              price:that.ruleForm.price,
              description:that.ruleForm.desc,
              link_name:that.ruleForm.username,
              email:that.ruleForm.email,
              deadline:that.ruleForm.date,
              images:that.fileList,
            }
            console.log(data);
            that.$axios.post("/api/user/inquiry/create",data).then(res=>{
              that.$message.success("Success");
              that.$router.push({
                path: `/inquiry/list`,
              });
            }).catch(err=>{
              that.submitting = false;
              that.$message.error(err);
            })
          } else {
            console.log('error submit!!');
            return false;
          }
        });
      },
      resetForm(formName) {
        this.$refs[formName].resetFields();
      },
      handleClose(){
        this.show_img = false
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
      }
    }
  }
</script>

<style scoped>
.upload-center >>> .el-upload--picture-card {
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-primary,
.btn-secondary {
  min-width: 140px;
  padding: 12px 48px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid transparent;
}

.btn-primary {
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

.btn-secondary {
  background: white;
  color: #606266;
  border-color: #DCDFE6;
}

.btn-secondary:hover:not(:disabled) {
  color: #409EFF;
  border-color: #c6e2ff;
  background: #ecf5ff;
}

.btn-secondary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
