<template>
  <div class="chat">
      <div class="wrapper_1200 acea-row broadcast-details">
        <div style="margin-bottom:15px;display: flex;align-items: center;">
          <div style="display: flex;align-items: center;">
            <el-select
              v-if="type==1"
              v-model="mer_id"
              @change="changeStore"
              :placeholder="$t('chat.select')">
              <el-option
                v-for="item in storeList"
                :key="item.merchant.mer_id"
                :label="item.merchant.mer_name"
                :value="item.merchant.mer_id">
              </el-option>
            </el-select>
            <el-button style="margin-left: 15px;" type="warning" @click="refresh">{{$t('chat.refresh_message')}}</el-button>
          </div>
          <!-- <div v-if="type==0">

          </div> -->
        </div>
        <el-row v-if="chatList.length>0" class="chat_box">
          <el-col :span="6">
            <ul v-if="type==0" class="infinite-list" v-infinite-scroll="loadList">
              <li
                v-for="(item,index) in chatList"
                class="infinite-list-item"
                :class="chatList[cur_index].service_log_id==item.service_log_id?'cur_class':''"
                @click="choseChat(index)">
                <img v-if="item.merchant.mer_avatar" :src="item.merchant.mer_avatar" >
                <img v-else src="../../assets/images/f.png" >
                <div class="name">
                  <div>{{item.merchant.mer_name}}</div>
                  <div v-if="item.last.msn_type == 1">{{item.last.msn}}</div>
                  <div v-if="item.last.msn_type == 2">[{{$t('chat.emoticon')}}]</div>
                  <div v-if="item.last.msn_type == 3">[{{$t('chat.picture')}}]</div>
                  <div v-if="item.last.msn_type == 4">[{{$t('chat.goods')}}]</div>
                  <div v-if="item.last.msn_type == 5 || item.last.msn_type == 6">[{{$t('chat.order')}}]</div>
                </div>
              </li>
              <li v-if="chatList.length>10" class="nomore">{{status}}</li>
            </ul>
            <ul v-if="type==1" class="infinite-list" v-infinite-scroll="loadList">
              <li
                v-for="(item,index) in chatList"
                class="infinite-list-item"
                :class="chatList[cur_index].service_log_id==item.service_log_id?'cur_class':''"
                @click="choseChat(index)">
                <img v-if="item.user.avatar" :src="item.user.avatar" >
                <img v-else src="../../assets/images/f.png" >
                <div class="name">
                  <div>{{item.user.nickname}}</div>
                  <div v-if="item.last.msn_type == 1">{{item.last.msn}}</div>
                  <div v-if="item.last.msn_type == 2">[{{$t('chat.emoticon')}}]</div>
                  <div v-if="item.last.msn_type == 3">[{{$t('chat.picture')}}]</div>
                  <div v-if="item.last.msn_type == 4 || item.last.msn_type == 7">[{{$t('chat.goods')}}]</div>
                  <div v-if="item.last.msn_type == 5 || item.last.msn_type == 6">[{{$t('chat.order')}}]</div>
                </div>
              </li>
              <li v-if="chatList.length>10" class="nomore">{{status}}</li>
            </ul>
          </el-col>
          <el-col :span="18">
            <div class="chat_contain chat" ref="chat">
              <div class="broadcast-details_box" v-if="productId && productInfo.product_id">
              	<div class="broadcast_details_img">
              		<img v-if="!presellId" :src="productInfo.image">
              		<img v-else :src="productInfo.product.image">
              	</div>
              	<div class="broadcast_details_picBox">
              		<div class="broadcast_details_tit" v-text="productInfo.store_name"></div>
              		<div class="acea-row row-between">
              			<div class="broadcast_details_pic">
              				${{ productInfo.price}}
                      <span class="broadcast_details_pic_num">${{ productInfo.ot_price }}</span>
              			</div>
              			<div class="broadcast_details_btn" @click="sendProduct">{{$t('chat.send_customer')}}</div>
              		</div>
              	</div>
              </div>
              <div class="nomore" @click="loadHistory" style="font-size: 14px;">{{chat_status}}</div>
              <!-- 客服聊天列表 -->
              <template v-for="(item,index) in history">
                <template v-if="userId != 0 && item.msn_type!=9 ">
                <!-- 左边 -->
                <div class="item acea-row row-top" v-if="item.send_type == 0">
                  <div class="pictrue">
                    <img v-if="item.user.avatar" :src="item.user.avatar" >
                    <img v-else src="../../assets/images/f.png" >
                  </div>
                  <div class="text">
                    <div class="name">{{ item.user.nickname }}</div>

                    <div class="acea-row">
                      <!--退款订单链接-->
                      <navigator v-if="item.msn_type === 6 && item.refundOrder && item.refundOrder.refund_order_id" open-type="redirect">
                        <div class="broadcast-details_num">
                          <span>{{$t('chat.refund_order_num')}}：{{ item.refundOrder.refund_order_sn }}</span>
                        </div>
                        <div class="conter acea-row row-middle">
                          <div class="broadcast-details_order noPad" v-for="(val, inx) in item.refundOrder.refundProduct" :key="item.service_log_id">
                            <div class="broadcast-details_box noPad" v-if="inx == 0">
                              <div class="broadcast_details_img">
                                <img :src="val.product.cart_info.product.image" >
                                <div class="broadcast_details_model">
                                  {{item.refundOrder.refund_num}}{{$t('chat.goods_num')}}
                                </div>
                              </div>
                              <div class="broadcast_details_picBox noPad">
                                <div class="broadcast_details_tit" v-text="val.product.cart_info.product.store_name"></div>
                                <div class="broadcast_details_pic">
                                  ${{ val.product.cart_info.productAttr.price }}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </navigator>
                      <!--订单链接-->
                      <div v-if="item.msn_type === 5 &&  item.orderInfo && item.orderInfo.order_id">
                        <div class="broadcast-details_num acea-row row-middle">
                          <span>{{$t('chat.order_num')}}：{{ item.orderInfo.order_sn }}</span>
                          <!-- #ifdef H5 -->
                          <button class="copy copy-data" :data-clipboard-text="item.orderInfo.order_sn">{{$t('chat.copy')}}</button>
                          <!-- #endif -->
                          <!-- #ifndef H5 -->
                          <button class="copy" @tap.stop="copyText(item.orderInfo.order_sn)">{{$t('chat.copy')}}</button>
                          <!-- #endif -->
                        </div>
                        <navigator :url="'/pages/admin/orderDetail/index?id='+item.orderInfo.order_id+'&mer_id='+item.orderInfo.mer_id" open-type="redirect" class="conter acea-row row-middle">
                          <div class="broadcast-details_order noPad" v-for="(val, inx) in item.orderInfo.orderProduct" :key="val.id">
                            <div class="broadcast-details_box noPad" v-if="inx == 0">
                              <div class="broadcast_details_img">
                                <img :src="val.cart_info.product.image" >
                                <div class="broadcast_details_model">
                                  {{item.orderInfo.total_num}}{{$t('chat.goods_num')}}
                                </div>
                              </div>
                              <div class="broadcast_details_picBox noPad">
                                <div class="broadcast_details_tit" v-text="val.cart_info.product.store_name"></div>
                                <div class="broadcast_details_pic">
                                  ${{ val.cart_info.productAttr.price }}
                                </div>
                              </div>
                            </div>
                          </div>
                        </navigator>
                      </div>

                      <!--商品链接-->
                      <div class="conter acea-row row-middle" v-if="item.msn_type === 4 && item.product">
                        <div class=" noPad">
                          <!-- :url="`/pages/goods_details/index?id=${item.product.product_id}`" -->
                          <div
                            class="acea-row row-column-around noPad"
                            v-if="item.product.product_id"
                            @click="goDetail(item.product)"
                            open-type="redirect">
                            <div class="broadcast_details_img_no">
                              <img :src="item.product.image" >
                            </div>
                            <div class="broadcast_details_picBox_no noPad">
                              <div class="broadcast_details_pic">
                                ${{ item.product.price }}
                              </div>
                              <div class="broadcast_details_tit_no" v-text="item.product.store_name"></div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <!--预售商品链接-->
                      <div class="conter acea-row row-middle" v-if="item.msn_type === 7 && item.presell && item.presell.product">
                        <div class=" noPad">
                          <navigator
                            class="acea-row row-column-around noPad"
                            v-if="item.presell.product_presell_id"
                            :url="`/pages/activity/presell_details/index?id=${item.presell.product_presell_id}`"
                            open-type="redirect">
                            <div class="broadcast_details_img_no">
                              <img :src="item.presell.product.image" >
                            </div>
                            <div class="broadcast_details_picBox_no noPad">
                              <div class="broadcast_details_pic">
                                ${{ item.presell.price }}
                              </div>
                              <div class="broadcast_details_tit_no" v-text="item.presell.store_name"></div>
                            </div>
                          </navigator>
                        </div>
                      </div>
                      <!--拼团商品链接-->
                      <div class="conter acea-row row-middle" v-if="item.msn_type === 8 && item.productGroup && item.productGroup.product">
                        <div class=" noPad">
                          <navigator class="acea-row row-column-around noPad" v-if="item.productGroup.product_group_id" :url="`/pages/activity/combination_details/index?id=${item.productGroup.product_group_id}`" open-type="redirect">
                            <div class="broadcast_details_img_no">
                              <img :src="item.productGroup.product.image" >
                            </div>
                            <div class="broadcast_details_picBox_no noPad">
                              <div class="broadcast_details_pic">
                                ${{ item.productGroup.product.price }}
                              </div>
                              <div class="broadcast_details_tit_no" v-text="item.productGroup.product.store_name"></div>
                            </div>
                          </navigator>
                        </div>
                      </div>
                      <!-- <div class="conter acea-row row-middle" v-if="item.msn_type === 3">
                        <img src="/static/images/signal2.gif" class="signal" style="margin-right: 0.27rem;" />
                      </div> -->

                      <div class="conter acea-row row-middle" v-if="item.msn_type === 3">
                        <img :src="item.msn" @click="clickImg(item.msn)" mode="heightFix" >
                      </div>

                      <div class="conter acea-row row-middle" v-if="item.msn_type === 2">
                        <i class="em" :class="item.msn"></i>
                      </div>

                      <div class="conter acea-row row-middle" v-if="item.msn_type === 1">
                        {{ item.msn }}
                      </div>
                    </div>
                  </div>
                </div>
                <!-- 右边 -->
                <div class="item acea-row row-top row-right" v-else>
                  <div class="text textR">
                    <div class="name">{{ item.service.nickname }}</div>

                    <div class="acea-row ">
                      <!-- 客服是否已读 -->
                      <div v-if="item.type == 0" style="padding: 8px 10px;color: #888;">{{ $t('other.unread') }}</div>
                      <!--退款订单链接-->
                      <navigator v-if="item.msn_type === 6 && item.refundOrder.refund_order_id" open-type="redirect">
                        <div class="broadcast-details_num acea-row row-middle">
                          <span>{{$t('chat.order_num')}}：{{ item.refundOrder.refund_order_sn }}</span>
                          <!-- #ifdef H5 -->
                          <button class="copy copy-data" :data-clipboard-text="item.refundOrder.refund_order_sn">{{$t('chat.copy')}}</button>
                          <!-- #endif -->
                          <!-- #ifndef H5 -->
                          <button class="copy" @tap.stop="copyText(item.refundOrder.refund_order_sn)">{{$t('chat.copy')}}</button>
                          <!-- #endif -->
                        </div>
                        <div class="conter acea-row row-middle">
                          <div class="broadcast-details_order noPad" v-for="(val, inx) in item.refundOrder.refundProduct" :key="val.id">
                            <div class="broadcast-details_box noPad" v-if="inx == 0">
                              <div class="broadcast_details_img">
                                <img :src="val.product.cart_info.product.image" >
                                <div class="broadcast_details_model">
                                  {{item.refundOrder.refund_num}}{{$t('chat.goods_num')}}
                                </div>
                              </div>
                              <div class="broadcast_details_picBox noPad">
                                <div class="broadcast_details_tit" v-text="val.product.cart_info.product.store_name"></div>
                                <div class="broadcast_details_pic">
                                  ${{ val.product.cart_info.productAttr.price }}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </navigator>


                      <!--订单链接-->
                      <div v-if="item.msn_type === 5 && item.orderInfo.order_id">
                        <div class="broadcast-details_num acea-row row-middle">
                          <span>{{$t('chat.order_num')}}：{{ item.orderInfo.order_sn }}</span>
                          <!-- #ifdef H5 -->
                          <button class="copy copy-data" :data-clipboard-text="item.orderInfo.order_sn">{{$t('chat.copy')}}</button>
                          <!-- #endif -->
                          <!-- #ifndef H5 -->
                          <button class="copy" @tap.stop="copyText(item.orderInfo.order_sn)">{{$t('chat.copy')}}</button>
                          <!-- #endif -->
                        </div>
                        <navigator :url="'/pages/admin/orderDetail/index?id='+item.orderInfo.order_id+'&mer_id='+item.orderInfo.mer_id" open-type="redirect" class="conter acea-row row-middle">
                          <div class="broadcast-details_order noPad" v-for="(val, inx) in item.orderInfo.orderProduct" :key="val.id">
                            <div class="broadcast-details_box noPad" v-if="inx == 0">
                              <div class="broadcast_details_img">
                                <img :src="val.cart_info.product.image" >
                                <div class="broadcast_details_model">
                                  {{item.orderInfo.total_num}}{{$t('chat.goods_num')}}
                                </div>
                              </div>
                              <div class="broadcast_details_picBox noPad">
                                <div class="broadcast_details_tit" v-text="val.cart_info.product.store_name"></div>
                                <div class="broadcast_details_pic">
                                  ${{ val.cart_info.productAttr.price }}
                                </div>
                              </div>
                            </div>
                          </div>
                        </navigator>
                      </div>
                      <!--商品链接-->
                      <div class="conter acea-row row-middle" v-if="item.msn_type === 4 && item.product">
                        <div class=" acea-row row-column-around noPad">
                          <!-- :url="`/pages/goods_details/index?id=${item.product.product_id}`" -->
                          <div
                          class="acea-row row-column-around noPad"
                          v-if="item.product.product_id"
                          @click="goDetail(item.product)"
                          open-type="redirect">
                            <div class="broadcast_details_img_no">
                              <img :src="item.product.image" >
                            </div>
                            <div class="broadcast_details_picBox_no noPad">
                              <div class="broadcast_details_pic">
                                ${{ item.product.price }}
                              </div>
                              <div class="broadcast_details_tit_no" v-text="item.product.store_name"></div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <!--预售商品链接-->
                      <div class="conter acea-row row-middle" v-if="item.msn_type === 7 && item.presell && item.presell.product">
                        <div class=" acea-row row-column-around noPad">
                          <navigator class="acea-row row-column-around noPad" v-if="item.presell.product_presell_id" :url="`/pages/activity/presell_details/index?id=${item.presell.product_presell_id}`" open-type="redirect">
                            <div class="broadcast_details_img_no">
                              <img :src="item.presell.product.image">
                            </div>
                            <div class="broadcast_details_picBox_no noPad">
                              <div class="broadcast_details_pic">
                                ${{ item.presell.price }}
                              </div>
                              <div class="broadcast_details_tit_no" v-text="item.presell.store_name"></div>
                            </div>
                          </navigator>
                        </div>
                      </div>
                      <!--拼团商品链接-->
                      <div class="conter acea-row row-middle" v-if="item.msn_type === 8 && item.productGroup && item.productGroup.product">
                        <div class=" acea-row row-column-around noPad">
                          <navigator class="acea-row row-column-around noPad" v-if="item.productGroup.product_group_id" :url="`/pages/activity/combination_details/index?id=${item.productGroup.product_group_id}`" open-type="redirect">
                            <div class="broadcast_details_img_no">
                              <img :src="item.productGroup.product.image">
                            </div>
                            <div class="broadcast_details_picBox_no noPad">
                              <div class="broadcast_details_pic">
                                ${{ item.productGroup.product.price }}
                              </div>
                              <div class="broadcast_details_tit_no" v-text="item.productGroup.product.store_name"></div>
                            </div>
                          </navigator>
                        </div>
                      </div>
                      <div class="conter acea-row row-middle" v-if="item.msn_type === 3">
                        <img :src="item.msn" @click="clickImg(item.msn)" mode="heightFix">
                      </div>

                      <div class="conter acea-row row-middle" v-if="item.msn_type === 2">
                        <i class="em" :class="item.msn"></i>
                      </div>

                      <div class="conter acea-row row-middle" v-if="item.msn_type === 1">
                        {{ item.msn }}
                      </div>
                    </div>
                  </div>
                  <div class="pictrue">
                    <img v-if="item.service.avatar" :src="item.service.avatar">
                    <img v-else src="../../assets/images/f.png" >
                  </div>
                </div>
                </template>
              </template>
              <!-- 客户聊天列表 -->
              <template v-for="(item,j) in history">
                <template v-if="userId==0 && item.msn_type!=9 ">
              	<!-- 左边 -->
              	<div class="item acea-row row-top" v-if="item.send_type == 1">
              		<div class="pictrue">
              			<img v-if="item.service.avatar" :src="item.service.avatar">
                    <img v-else src="../../assets/images/f.png">
              		</div>
              		<div class="text">
              			<div class="name">{{ item.service.nickname }}</div>
              			<div class="acea-row">
              				<!--退款订单链接-->
              				<navigator v-if="item.msn_type === 6 && item.refundOrder.refund_order_id"  open-type="redirect">
              					<div class="broadcast-details_num">
              						<span>{{$t('chat.refund_order_num')}}：{{ item.refundOrder.refund_order_sn }}</span>
              					</div>
              					<div class="conter acea-row row-middle">
              						<!-- :key="item.service_log_id" -->
              						<div class="broadcast-details_order noPad" v-for="(val, inx) in item.refundOrder.refundProduct">
              							<div class="broadcast-details_box noPad" v-if="inx == 0">
              								<div class="broadcast_details_img">
              									<img :src="val.product.cart_info.product.image">
              									<div class="broadcast_details_model">
              										{{item.refundOrder.refund_num}}{{$t('chat.goods_num')}}
              									</div>
              								</div>
              								<div class="broadcast_details_picBox noPad">
              									<div class="broadcast_details_tit" v-text="val.product.cart_info.product.store_name"></div>
              									<div class="broadcast_details_pic">
              										${{ val.product.cart_info.productAttr.price }}
              									</div>
              								</div>
              							</div>
              						</div>
              					</div>
              				</navigator>
              				<!--订单链接-->
              				<div v-if="item.msn_type === 5 && item.orderInfo.order_id">
              					<div class="broadcast-details_num acea-row row-middle">
              						<span>{{$t('chat.order_num')}}：{{ item.orderInfo.order_sn }}</span>
              						<!-- #ifdef H5 -->
              						<button class="copy copy-data" :data-clipboard-text="item.orderInfo.order_sn">{{$t('chat.copy')}}</button>
              						<!-- #endif -->
              						<!-- #ifndef H5 -->
              						<button class="copy" @tap.stop="copyText(item.orderInfo.order_sn)">{{$t('chat.copy')}}</button>
              						<!-- #endif -->
              					</div>
              					<navigator :url="'/pages/order_details/index?order_id='+item.orderInfo.order_id" open-type="redirect" class="conter acea-row row-middle">
              						<!-- :key="item.service_log_id" -->
              						<div class="broadcast-details_order noPad" v-for="(val, inx) in item.orderInfo.orderProduct">
              							<div class="broadcast-details_box noPad" v-if="inx == 0">
              								<div class="broadcast_details_img">
              									<img :src="val.cart_info.product.image">
              									<div class="broadcast_details_model">
              										{{item.orderInfo.total_num}}{{$t('chat.goods_num')}}
              									</div>
              								</div>
              								<div class="broadcast_details_picBox noPad">
              									<div class="broadcast_details_tit" v-text="val.cart_info.product.store_name"></div>
              									<div class="broadcast_details_pic">
              										${{ val.cart_info.productAttr.price }}
              									</div>
              								</div>
              							</div>
              						</div>
              					</navigator>
              				</div>

              				<!--商品链接-->
              				<div class="conter acea-row row-middle" v-if="item.msn_type === 4 && item.product">
              					<div class=" noPad">
              						<navigator class="acea-row row-column-around noPad" v-if="item.product.product_id" :url="`/pages/goods_details/index?id=${item.product.product_id}`" open-type="redirect">
              							<div class="broadcast_details_img_no">
              								<img :src="item.product.image">
              							</div>
              							<div class="broadcast_details_picBox_no noPad">
              								<div class="broadcast_details_pic">
              									${{ item.product.price }}
              								</div>
              								<div class="broadcast_details_tit_no" v-text="item.product.store_name"></div>
              							</div>
              						</navigator>
              					</div>
              				</div>
              				<!--预售商品链接-->
              				<div class="conter acea-row row-middle" v-if="item.msn_type === 7 && item.presell && item.presell.product">
              					<div class=" noPad">
              						<navigator class="acea-row row-column-around noPad" v-if="item.presell.product_presell_id" :url="`/pages/activity/presell_details/index?id=${item.presell.product_presell_id}`" open-type="redirect">
              							<div class="broadcast_details_img_no">
              								<img :src="item.presell.product.image">
              							</div>
              							<div class="broadcast_details_picBox_no noPad">
              								<div class="broadcast_details_pic">
              									${{ item.presell.price }}
              								</div>
              								<div class="broadcast_details_tit_no" v-text="item.presell.store_name"></div>
              							</div>
              						</navigator>
              					</div>
              				</div>
              				<!--拼团商品链接-->
              				<div class="conter acea-row row-middle" v-if="item.msn_type === 8 && item.productGroup && item.productGroup.product">
              					<div class="noPad">
              						<navigator class="acea-row row-column-around noPad" v-if="item.productGroup.product_group_id" :url="`/pages/activity/combination_details/index?id=${item.productGroup.product_group_id}`" open-type="redirect">
              							<div class="broadcast_details_img_no">
              								<img :src="item.productGroup.product.image">
              							</div>
              							<div class="broadcast_details_picBox_no noPad">
              								<div class="broadcast_details_pic">
              									${{ item.productGroup.product.price }}
              								</div>
              								<div class="broadcast_details_tit_no" v-text="item.productGroup.product.store_name"></div>
              							</div>
              						</navigator>
              					</div>
              				</div>

              				<div class="conter acea-row row-middle" v-if="item.msn_type === 3">
              					<img :src="item.msn" @click="clickImg(item.msn)"  mode="heightFix">
              				</div>

              				<div class="conter acea-row row-middle" v-if="item.msn_type === 2">
              					<i class="em" :class="item.msn"></i>
              				</div>

              				<div class="conter acea-row row-middle" v-if="item.msn_type === 1">
              					{{ item.msn }}
              				</div>
              			</div>
              		</div>
              	</div>
              	<!-- 右边 -->
              	<div class="item acea-row row-top row-right" v-else>
              		<div class="text textR">
              			<div class="name">{{ item.user.nickname }}</div>
              			<div class="acea-row ">
              				<!--退款订单链接-->
              				<navigator v-if="item.msn_type === 6 && item.refundOrder.refund_order_id" open-type="redirect">
              					<div class="broadcast-details_num">
              						<span>{{$t('chat.refund_order_num')}}：{{ item.refundOrder.refund_order_sn }}</span>
              					</div>
              					<div class="conter acea-row row-middle">
              						<!-- :key="item.service_log_id" -->
              						<div class="broadcast-details_order noPad" v-for="(val, inx) in item.refundOrder.refundProduct">
              							<div class="broadcast-details_box noPad" v-if="inx == 0">
              								<div class="broadcast_details_img">
              									<img :src="val.product.cart_info.product.image">
              									<div class="broadcast_details_model">
              										{{item.refundOrder.refund_num}}{{$t('chat.goods_num')}}
              									</div>
              								</div>
              								<div class="broadcast_details_picBox noPad">
              									<div class="broadcast_details_tit" v-text="val.product.cart_info.product.store_name"></div>
              									<div class="broadcast_details_pic">
              										${{ val.product.cart_info.productAttr.price }}
              									</div>
              								</div>
              							</div>
              						</div>
              					</div>
              				</navigator>


              				<!--订单链接-->
              				<div v-if="item.msn_type === 5 && item.orderInfo.order_id">
              					<div class="broadcast-details_num acea-row row-middle">
              						<span>{{$t('chat.order_num')}}：{{ item.orderInfo.order_sn }}</span>
              						<!-- #ifdef H5 -->
              						<button class="copy copy-data" :data-clipboard-text="item.orderInfo.order_sn">{{$t('chat.copy')}}</button>
              						<!-- #endif -->
              						<!-- #ifndef H5 -->
              						<button class="copy" @tap.stop="copyText(item.orderInfo.order_sn)">{{$t('chat.copy')}}</button>
              						<!-- #endif -->
              					</div>
              					<navigator :url="'/pages/order_details/index?order_id='+item.orderInfo.order_id" open-type="redirect" class="conter acea-row row-middle">
              						<!-- :key="item.service_log_id" -->
              						<div class="broadcast-details_order noPad" v-for="(val, inx) in item.orderInfo.orderProduct">
              							<div class="broadcast-details_box noPad" v-if="inx == 0">
              								<div class="broadcast_details_img">
              									<img :src="val.cart_info.product.image">
              									<div class="broadcast_details_model">
              										{{item.orderInfo.total_num}}{{$t('chat.goods_num')}}
              									</div>
              								</div>
              								<div class="broadcast_details_picBox noPad">
              									<div class="broadcast_details_tit" v-text="val.cart_info.product.store_name"></div>
              									<div class="broadcast_details_pic">
              										${{ val.cart_info.productAttr.price }}
              									</div>
              								</div>
              							</div>
              						</div>
              					</navigator>
              				</div>

              				<!--商品链接-->
              				<div class="conter acea-row row-middle" v-if="item.msn_type === 4 && item.product">
              					<div class="acea-row row-column-around noPad">
              						<div class="acea-row row-column-around noPad"
                            v-if="item.product.product_id"
                            @click="goDetail(item.product)"
                            open-type="redirect">
              							<div class="broadcast_details_img_no">
              								<img :src="item.product.image">
              							</div>
              							<div class="broadcast_details_picBox_no noPad">
              								<div class="broadcast_details_pic">
              									${{ item.product.price }}
              								</div>
              								<div class="broadcast_details_tit_no" v-text="item.product.store_name"></div>
              							</div>
              						</div>
              					</div>
              				</div>
              				<!--预售商品链接-->
              				<div class="conter acea-row row-middle" v-if="item.msn_type === 7 && item.presell && item.presell.product">
              					<div class="acea-row row-column-around noPad">
              						<navigator class="acea-row row-column-around noPad" v-if="item.presell.product_presell_id" :url="`/pages/activity/presell_details/index?id=${item.presell.product_presell_id}`" open-type="redirect">
              							<div class="broadcast_details_img_no">
              								<img :src="item.presell.product.image">
              							</div>
              							<div class="broadcast_details_picBox_no noPad">
              								<div class="broadcast_details_pic">
              									${{ item.presell.price }}
              								</div>
              								<div class="broadcast_details_tit_no" v-text="item.presell.store_name"></div>
              							</div>
              						</navigator>
              					</div>
              				</div>
              				<!--拼团商品链接-->
              				<div class="conter acea-row row-middle" v-if="item.msn_type === 8 && item.productGroup && item.productGroup.product">
              					<div class=" acea-row row-column-around noPad">
              						<navigator class="acea-row row-column-around noPad" v-if="item.productGroup.product_group_id" :url="`/pages/activity/combination_details/index?id=${item.productGroup.product_group_id}`" open-type="redirect">
              							<div class="broadcast_details_img_no">
              								<img :src="item.productGroup.product.image">
              							</div>
              							<div class="broadcast_details_picBox_no noPad">
              								<div class="broadcast_details_pic">
              									${{ item.productGroup.product.price }}
              								</div>
              								<div class="broadcast_details_tit_no" v-text="item.productGroup.product.store_name"></div>
              							</div>
              						</navigator>
              					</div>
              				</div>
              				<div class="conter acea-row row-middle" v-if="item.msn_type === 3">
              					<img :src="item.msn" @click="clickImg(item.msn)" mode="heightFix" />
              				</div>

              				<div class="conter acea-row row-middle" v-if="item.msn_type === 2">
              					<i class="em" :class="item.msn"></i>
              				</div>

              				<div class="conter acea-row row-middle" v-if="item.msn_type === 1">
              					{{ item.msn }}
              				</div>
              			</div>
              		</div>
              		<div class="pictrue">
              			<img v-if="item.user.avatar" :src=" item.user.avatar">
                    <img v-else src="../../assets/images/f.png">
              		</div>
              	</div>
                </template>
              </template>
            </div>
            <div
              class="footerCon"
              :class="active === true ? 'on' : ''"
              :style="'transform: translate3d(0,' + percent + '%,0);'"
              ref="footerCon">
            		<div class="footer acea-row row-between row-bottom" ref="footer">
            			<!-- <img @click="uploadImg" src="../../assets/images/plus.png"> -->
                  <!-- <el-upload
                    :multiple="false"
                    :action="upLoadUrl"
                    :headers="myHeaders"
                    :show-file-list="false"
                    :limit="1"
                    :on-remove="handleRemove"
                    :on-success="handleSuccess"
                    :on-exceed="handleExceed"
                    :before-upload="beforeUpload">
                    <img style="margin-top: 4px;" src="../../assets/images/plus.png">
                  </el-upload> -->
                  <img src="../../assets/images/face.png" @click="emoticon">
            			<!-- <img v-if="active === true" src="../../assets/images/keyboard.png" @click="emoticon">
                  <img v-else src="../../assets/images/face.png" @click="emoticon"> -->
            			<input
                    type="textarea"
                    :placeholder="$t('chat.input_msg')"
                    class="input"
                    ref="input"
                    @input="bindInput"
                    @keydown.enter.prevent="keyDown"
                    cursor-spacing="20"
                    v-model="textCon">
                  <div class="trans_box">
                    <span @click="fanyi_bool=!fanyi_bool" class="iconfont icon-fanyi"></span>
                    <div v-if="fanyi_bool" class="fanyi_chose">
                      <div @click="changeLang(1)">{{$t('home.lang_zh')}}</div>
                      <div @click="changeLang(2)">{{$t('home.lang_en')}}</div>
                      <div @click="changeLang(3)">{{$t('home.lang_es')}}</div>
                    </div>
                  </div>
            			<div class="send" :class="sendColor === true ? 'font-color-red' : ''" @click="sendTest">
            				{{$t('chat.send')}}
            			</div>
            		</div>
            	<div v-if="active" class="banner slider-banner">
                <el-carousel
                  ref="emoji"
                  height="200px"
                  indicator-position="none"
                  :autoplay="false"
                  arrow="never">
                  <el-carousel-item
                    style="width: 300px;"
                    v-for="(emojiList, index) in emojiGroup"
                    :key="index">
                    <i class="em" :class="emoji" v-for="emoji in emojiList" :key="emoji" @click="addEmoji(emoji)"></i>
                  </el-carousel-item>
                </el-carousel>
                <div class="bottom_row">
                  <img @click="emojiPrev" src="../../assets/images/left.png" >
                  <img @click="emojiNext" src="../../assets/images/right.png" >
                </div>
            		<!-- <swiper class="swiper-wrapper" :autoplay="autoplay" :circular="circular" :interval="interval" :duration="duration"
            		 v-if="emojiGroup.length > 0">
            			<block v-for="(emojiList, index) in emojiGroup" :key="index">
            				<swiper-item>
            					<i class="em" :class="emoji" v-for="emoji in emojiList" :key="emoji" @click="addEmoji(emoji)"></i>
            					<image src="/static/images/del.png" class="emoji-outer" />
            				</swiper-item>
            			</block>
            		</swiper> -->
            	</div>
            </div>
            <!-- <ul class="chat_contain" v-infinite-scroll="load">
              <li v-for="i in history" class="chat-list-item">
                聊天消息{{ i }}
              </li>
            </ul> -->
          </el-col>
        </el-row>
        <div v-else class="noData">{{$t('chat.no_data')}}~</div>
      </div>
      <CustomDialog
        :visible.sync="show_img"
        width="30%"
        :show-header="false">
        <div style="display: flex;align-items: center;justify-content: center;">
          <img :src="img_url" style="width: 100%;height: auto;">
        </div>
      </CustomDialog>
  </div>
</template>

<script>
import Socket from "@/plugins/sockjs";
// import trans from "@/plugins/translate";
import $ from "@/plugins/jquery";
import emojiList from "@/utils/emoji";
const CryptoJS = require("../../plugins/crypto.js")
import {Sensitivewords,Sensitiveemail,Sensitivephone} from "@/plugins/filter";
import { v4 as uuidv4 } from 'uuid';
import CustomDialog from '@/components/CustomDialog.vue'
// import translate from 'google-translate-open-api'
const chunk = function(arr, num) {
		num = num * 1 || 1;
		var ret = [];
		arr.forEach(function(item, i) {
			if (i % num === 0) {
				ret.push([]);
			}
			ret[ret.length - 1].push(item);
		});
		return ret;
	};
export default {
    name: "chat_list",
    auth: "guest",
    components:{
      CustomDialog
    },
    data(){
      return{
        emojiGroup: chunk(emojiList, 20),

        userInfo:{},
        type:0,
        page:1,
        limit:10,
        chatList:[],
        cur_index:0,
        status: 'Loading...',

        storeList:[],

        chat_status: 'Loading...',
        chat_limit:20,
        chat_page:1,
        history:[],
        toUid:'',
        productId:'',
        presellId:'',
        combinationId:'',
        orderId:'',
        mer_id:'',
        refund_order_id:'',
        userId:'',

        active: false,
        percent: 0,
        textCon:'',
        voice:false,
        sendColor:false,

        ws:null,
        timer:null,
        upLoadUrl: process.env.BASE_URL + "/api/upload/image/file",
        myHeaders: {},
        pics:[],
        img_url:'',
        show_img:false,

        productInfo:{},
        storeInfo:{},
        fanyi_bool:false
      }
    },
    watch:{
        history(){
          this.$nextTick(function() {
            let self = this
            var scrollTop = 0
            if(this.$el.querySelector(".chat")){
             let info =  this.$el.querySelector(".chat");
             info.scrollTop = info.scrollHeight
            }
          })
        }
    },
    fetch({ store}) {
      store.commit('isHeader', true);
      store.commit('isFooter', false);
    },
    head() {
      return {
        title: this.$t('chat.chat_customer')+this.$store.state.titleCon
      }
    },
    beforeMount() {
      this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);
    },
    onLoad(option) {
      // let self = this
      // this.toUid = option.uid || 0;
      // this.productId = parseInt(option.productId) || 0;
      // this.presellId = parseInt(option.presellId) || 0;
      // this.combinationId = parseInt(option.combinationId) || 0;
      // this.orderId = option.order_id || ""
      // this.mer_id = option.mer_id || 0
      // this.refund_order_id = option.refund_order_id || 0
      // this.userId = option.userId || 0
    },
    async asyncData({error, app, params, query}) {
      return {
        toUid: query.uid || 0,
        productId: parseInt(query.productId) || 0,
        presellId: parseInt(query.presellId) || 0,
        combinationId: parseInt(query.combinationId) || 0,
        orderId: query.order_id || "",
        mer_id: query.mer_id || 0,
        refund_order_id: query.refund_order_id || 0,
        userId: query.userId || 0
      };
        // return {
        //   // params
        //   storeInfo: goods.data,
        //   productAttr: goods.data.attr,
        //   productValue: goods.data.sku,
        //   goodsList: goods.data.merchant.recommend,
        //   storeDetail: goods.data.merchant,
        //   datatime: Number(query.time),
        //   id: params.id,
        //   mer_id: goods.data.mer_id,
        //   shippingValue: goods.data.temp ? goods.data.temp.name : '',
        //   guaranteeValue: goods.data.guarantee ? goods.data.guarantee.template_name : '',
        //   guarantee: goods.data.guaranteeTemplate ? goods.data.guaranteeTemplate : [],
        //   shipping: goods.data.temp ? goods.data.temp.info : ''
        // };
    },
    mounted(){
      // console.log(this.$translate.trans('哈哈'))
      // this.transFuc('哈喽','es')
      console.log(this.$auth.user)
      if(this.$auth.user){
        this.type = this.$auth.user.service ? 1 : 0
        if(this.type == 1){
        	this.getStoreList();
        }else{
          console.log("999")
          console.log(this.productId)
        	this.getServiceUserList('');
          this.getproductInfo();
          this.getStoreDetail();
        }
      }else{
        this.$store.commit("isLogin", true)
      }

    },
    beforeDestroy() {
      window.onscroll = null;
      if(this.ws){
        this.ws.close();
      }

    },
    onUnload() {
    	if(this.ws){
    	  this.ws.close();
    	}
    },
    methods:{
      keyDown(e) {
        console.log(e)
        if (e.keyCode === 13||e.keyCode === 102) {
          this.sendTest()
        }
      },
      truncate(q){
          var len = q.length;
          if(len<=20) return q;
          return q.substring(0, 10) + len + q.substring(len-10, len);
      },
      async transFuc(value,trans_type){
        console.log(value, trans_type);

        // 有道翻译
        // var that = this
        // var uid = '33a659a010f5e03d'
        // var ukey = 'xAVc3uZ0VnOuzOpurAOHR6ptuYD8Yjgd'
        // var salt = (new Date).getTime();
        // var curtime = Math.round(new Date().getTime()/1000);
        // var query = value;
        // var str1 = uid + this.truncate(query) + salt + curtime + ukey;
        // var sign = CryptoJS.SHA256(str1).toString(CryptoJS.enc.Hex);
        // $.ajax({
        //    url: "https://openapi.youdao.com/api",
        //    type: 'post',
        //    dataType:"jsonp",
        //    data: {
        //      q:query,
        //      from:'auto',
        //      to:trans_type,
        //      appKey:uid,
        //      salt:salt,
        //      sign:sign,
        //      signType:'v3',
        //      curtime:curtime
        //    },
        //    success: function(e){
        //       console.log(e);
        //       that.textCon =  e.translation[0]
        //    }
        // })
        // 必应翻译
        var that = this
        var endpoint = 'https://api.cognitive.microsofttranslator.com/'
        var subscriptionKey  = '035748924a574f28a2285a99394822ba'
        var location = "southcentralus";
        const axios = require('axios').default;
        axios({
            baseURL: endpoint,
            url: '/translate',
            method: 'post',
            headers: {
                'Ocp-Apim-Subscription-Key': subscriptionKey,
                'Ocp-Apim-Subscription-Region': location,
                'Content-type': 'application/json',
                'X-ClientTraceId': uuidv4().toString()
            },
            params: {
                'api-version': '3.0',
                'to':trans_type
            },
            data: [{
                'text': value
            }],
            responseType: 'json'
        }).then(function(response){
          console.log(response)
            // console.log(JSON.stringify(response.data, null, 4));
            that.textCon = response.data[0].translations[0].text
        })
        // 谷歌翻译
          // $.ajax({
          //    url: "http://translate.google.cn/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&q=google",
          //    type: 'get',
          //    dataType:"jsonp",
          //    data: {},
          //    headers: {
          //     'Content-Type': 'application/json;charset=UTF-8'
          //    },
          //    success: function(e){
          //        console.log(e);
          //    }
          // })

       //  var text = 'ok'
       //  var language = 'ko'
       //  console.log("123456")
       //  $.get('http://translate.google.cn/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&q=google')
       // .then((response)=>{
       //  console.log(response) //翻译结果
       // })

        // console.log("89")
        // const trans_data = await translate('ok',{
        //   tld:'com',
        //   to:'ar'
        // })
        // console.log(trans_data)
      },

      changeLang(type){
        console.log(type)
        this.fanyi_bool = false
        // var trans_type = type==1?'zh-CHS':(type==2?'en':'es')//有道翻译
        var trans_type = type==1?'zh-Hans':(type==2?'en':'es')//必应翻译
        this.transFuc(this.textCon,trans_type)
      },
      getproductInfo(){
        var _this = this
        if (!_this.productId && !_this.presellId && !_this.combinationId) return;
        if(_this.presellId || _this.combinationId){
        	if(_this.presellId){
            _this.$axios.get('/api/store/product/presell/detail/' + _this.presellId,{
                params:{}
            }).then(function (res) {
              _this.productInfo = res.data;
            }).catch(function (err) {
              _this.$message.error(err);
            })

        	}else if(_this.combinationId){
            _this.$axios.get('/api/store/product/group/detail/' + _this.combinationId,{
                params:{}
            }).then(function (res) {
              _this.productInfo = res.data;
            }).catch(function (err) {
              _this.$message.error(err);
            })
        	}
        }else{
          _this.$axios.get('/api/store/product/detail/' + _this.productId,{
              params:{}
          }).then(function (res) {
            _this.productInfo = res.data;
          }).catch(function (err) {
            _this.$message.error(err);
          })
        }

      },
      getStoreDetail(){
        var _this = this
        if (!_this.productId) return;
        _this.$axios.get('/api/store/merchant/detail/' + _this.mer_id,{
            params:{}
        }).then(function (res) {
          _this.storeInfo = res.data;
        }).catch(function (err) {
          _this.$message.error(err);
        })
      },
      socket_fuc(){
        var that = this
        this.ws = this.$socketjs.connect()
        // let local = this.$cookies.get('auth.strategy');
        // let token = this.$cookies.get(`auth._token.${local}`);
        // console.log(token.split("Bearer ")[1])
        // this.ws = new WebSocket('ws://47.115.161.33:8324?type=user&token='+token.split("Bearer ")[1])
        this.ws.onopen = function(e){that.timer = setInterval(function() {
            console.log(that.type)
            console.log(that.userId)
            console.log(that.mer_id)
            if(that.type == 1){
              var data = {
              	data: {
              		uid: that.userId,
              		mer_id: that.mer_id
              	},
              	type: 'service_chat_start'
              }
            }else{
              var data = {
              	data: {
              		mer_id: that.mer_id
              	},
              	type: 'chat_start'
              }
            }

            that.send_message(JSON.stringify(data))
          }, 10000);

        }
        this.ws.onmessage = function(e){
          console.log(e)
          var message = JSON.parse(e.data)
          console.log(message);
          if(message.type=="reply"||message.type=="chat"||message.type=="send_chat"){
            that.history.push(message.data);
          }
        }
        this.ws.onclose = function(e){
          clearInterval(that.timer);
        }
        this.ws.onerror = function(e){

        }

        if(this.ws.readyState==1){
          if (that.type == 0){
            var send_data = {
            			data: {
            				mer_id: that.mer_id
            			},
            			type: "chat_start"
            		}
          }else{
            var send_data = {
            			data: {
                    uid: that.userId,
            				mer_id: that.mer_id
            			},
            			type: "service_chat_start"
            		}
          }
          that.send_message(JSON.stringify(send_data))
        }
      },
      send_message(data){
        console.log(JSON.parse(data));
        this.ws.send(data)
      },
      goDetail (item) {
        console.log(item)
        if(item.product_type == 1){
          this.$router.push({ path: '/goods_seckill_detail/'+item.product_id,query: { time: item.stop_time } });
        }else{
          this.$router.push({ path: '/goods_detail/'+item.product_id + '/' + item.store_name.replace(/\s+/g, '-') });
         }
      },
      loadList () {
        if (this.status === this.$t('chat.load_more')) {
          this.getServiceUserList()
        }
      },
      loadHistory () {
        if (this.chat_status === this.$t('chat.click_load_more')) {
          if (this.type == 0) {
          	// 用户
          	this.getHistory();
          	// that.getproductInfo();
          	// that.getOrderInfo();
          	// that.getRefundDetail();
          	// that.getStoreDetail();
          } else {
          	// 客服
          	this.getMerHistory();
          }
        }
      },
      choseChat(index){
        this.cur_index = index
        this.mer_id = this.chatList[index].mer_id
        this.chat_status = 'Loading...';
        this.chat_page = 1;
        this.history = [];
        if(this.ws){
          this.ws.close();
        }
        if(this.type == 1){
          this.userId = this.chatList[index].uid
          this.getMerHistory();
        }else{
          this.getHistory();
        }
      },
      changeStore(e){
        console.log(e)
        this.mer_id = e
        if(this.ws){
          this.ws.close()
        }
        this.chatList = []
        this.history =  []
        this.page = 1
        this.chat_page = 1
        this.chat_status = 'Loading...'
        this.status = 'Loading...'
        this.getServiceUserList()
      },
      refresh(){
        if(this.ws){
          this.ws.close()
        }
        this.chatList = []
        this.history =  []
        this.page = 1
        this.chat_page = 1
        this.chat_status = 'Loading...'
        this.status = 'Loading...'
        this.getServiceUserList()
      },
      getStoreList(){
        var _this = this
        _this.$axios.get('/api/user/services',{
            params:{}
        }).then(function (res) {
          _this.storeList = res.data
          var id = res.data[0]['merchant'] ? res.data[0]['merchant']['mer_id'] : ''
          _this.mer_id = id
          _this.getServiceUserList()
        }).catch(function (err) {
          _this.$message.error(err);
        })
      },
      getServiceUserList(){
        var _this = this
        var url = '/api/service/list'
        if(_this.type == 0){
          url = '/api/service/list'
        }else{
          url = '/api/service/user_list/'+_this.mer_id
        }
        _this.status = 'Loading...'
        _this.$axios.get(url,{
            params:{
              page:this.page,
              limit:this.limit
            }
        }).then(function (res) {
          console.log(res)
          _this.chatList = _this.chatList.concat(res.data.list);
          if(_this.chatList.length==0){
            return
          }
          _this.mer_id = res.data.list[0].mer_id

          if (_this.type == 0) {
            _this.userId = 0
          	// 用户
          	_this.getHistory();
          	// that.getproductInfo();
          	// that.getOrderInfo();
          	// that.getRefundDetail();
          	// that.getStoreDetail();
          } else {
            _this.userId = res.data.list[0].uid
          	// 客服
          	_this.getMerHistory();
          }
          if (res.data.list.length < 10) {
            _this.status = _this.$t('chat.no_more_data');
            return
          }
          _this.status = _this.$t('chat.load_more');
          _this.page = _this.page + 1
        }).catch(function (err) {
          _this.$message.error(err);
        })
      },
      getHistory(){
        var _this = this
        _this.$axios.get('/api/service/history/'+ _this.mer_id,{
            params:{
              page:this.chat_page,
              limit:this.chat_limit
            }
        }).then(function (res) {
          _this.history = res.data.list.concat(_this.history);
          _this.socket_fuc()
          if (res.data.list.length < 20) {
            _this.chat_status = _this.$t('chat.no_more_data');
            return
          }
          _this.chat_status = _this.$t('chat.click_load_more');
          _this.chat_page = _this.chat_page + 1
        }).catch(function (err) {
          _this.$message.error(err);
        })
      },
      getMerHistory(){
        var _this = this
        _this.$axios.get('/api/service/mer_history/'+ _this.mer_id + '/' + _this.userId,{
            params:{
              page:this.chat_page,
              limit:this.chat_limit
            }
        }).then(function (res) {
          _this.history = res.data.list.concat(_this.history);
          _this.socket_fuc()
          if (res.data.list.length < 20) {
            _this.chat_status = _this.$t('chat.no_more_data');
            return
          }
          _this.chat_status = _this.$t('chat.click_load_more');
          _this.chat_page = _this.chat_page + 1
        }).catch(function (err) {
          _this.$message.error(err);
        })
      },
      clickImg(url){
        this.img_url = url
        this.show_img = true
      },
      handleClose(){
        this.show_img = false
      },
      sendTest(){
        if(this.textCon.replace(/\s/g, '')==""){
          return
        }
        this.textCon = Sensitiveemail(this.textCon)
        if(this.textCon=="****"){
          this.$message.error(this.$t('chat.ban_phone'))
          return
        }
        this.sendMsg(this.textCon, 1);
      },
      sendProduct(){
        // this.sendMsg(this.textCon, 1);
        if(this.presellId || this.combinationId){
        	if(this.presellId){
        		this.sendMsg(this.presellId, 7);
        		this.presellId = 0;
        	}else if(this.combinationId){
        		this.sendMsg(this.combinationId, 8);
        		this.combinationId = 0;
        	}
        }else{
        	this.sendMsg(this.productId, 4);
        	this.productId = 0;
        }
      },
      sendMsg(msn, type){
        let self = this;
        if (this.userId == 0) {
        	var data = {
        		data: {
        			msn,
        			msn_type: type,
        			mer_id: self.mer_id
        		},
        		type: "send_chat",
        	}
          console.log(data);
          self.send_message(JSON.stringify(data))
          self.active = false
        } else {
        	var data = {
        		data: {
        			msn,
        			msn_type: type,
        			uid: self.userId,
        			mer_id: self.mer_id
        		},
        		type: "service_chat",
        	}
          console.log(data);
          self.send_message(JSON.stringify(data))
          self.active = false
        }
        self.textCon = ''
      },
      bindInput(e){
        // console.log(this.textCon)
      },
      uploadImg(){

      },
      emoticon(){
        this.active = !this.active;
      },
      addEmoji(name) {
        console.log(name)
      	this.sendMsg(name, 2);
      },
      emojiPrev(){
        this.$refs.emoji.prev()
      },
      emojiNext(){
        this.$refs.emoji.next()
      },
      handleExceed() {
        this.$message.warning(this.$t('chat.max_unload_picture'));
      },
      handleSuccess(response) {
        if (response.status === 200) {
          console.log(response.data.path)
          // this.pics.push(response.data.path);
          this.sendMsg(response.data.path, 3)
        } else if (response.status === 400) {
          this.$message.error(response.msg);
        }
      },
      beforeUpload(file) {
        const isImage = file.type === "image/jpeg" || file.type === "image/png";
        if (!isImage) {
          this.$message.error(this.$t('chat.only_picture'));
        }
        return isImage;
      },
      handleRemove(file, fileList) {
        this.pics = [];
        fileList.forEach(item => {
          this.pics.push(item.response.data.url);
        });
      },
    }
  }
</script>

<style scoped lang="scss">
  .chat_box{
    width: 100%;
    min-height: 500px;
  }
  .noData{
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 500px;
  }
  .trans_box{
    margin: 0 0px 0 15px;
    position: relative;
    .fanyi_chose{
      position: absolute;
      top: -110px;
      width: 100px;
      left: -36px;
      background-color:#4C4C4C;
      // overflow: hidden;
      border-radius: 5px;
      padding: 5px 10px;
      // box-shadow: 0 0 11px 2px #ebebeb;
      div{
        cursor: default;
        padding: 5px 0;
        color: #FFFFFF;
        background-color: transparent;
      }
    }
    .fanyi_chose:after{
      display:block;
      content:'';
      border-width:10px 10px 10px 10px;
      border-style:solid;
      border-color:#4C4C4C transparent transparent transparent;

      /* 定位 */
      position:absolute;
      left:40%;
      top:100%;
    }
  }
  .iconfont{
    font-size: 25px;
    color: #505050;
  }
  .infinite-list{
    height: 500px;
    overflow: auto;
    .infinite-list-item{
      display: flex;
      align-items: center;
      justify-content: flex-start;
      padding: 10px 15px;
      img{
        width: 45px;
        height: 45px;
        border-radius: 50%;
        margin-right: 15px;
      }
    }
    .cur_class{
      background-color:#f2f2f2;
    }
  }
  .chat_contain{
    height: 500px;
    overflow: auto;
    background-color:#f2f2f2;
    .item{
      padding: 15px 20px;
      // img{
      //   width: 50px;
      //   height: 50px;
      //   border-radius: 50%;
      //   margin-right: 15px;
      // }
    }
  }
  .nomore{
    width: 100%;
    text-align: center;
    padding: 10px 15px;
    cursor: default;
  }

  /* Temporarily disable emoji-awesome sprite imports to avoid bundling the 1.59 MiB sheet. */
  /* @import url("@/plugins/emoji-awesome/css/apple.min.css"); */
  /* @import url("@/plugins/emoji-awesome/css/base.css"); */

  .broadcast_num {
  	padding: 0 5px !important;
  }
  .noPad {
  	padding: 0 !important;
  	margin-bottom: 0 !important;
  	height: auto !important;
  }
  .wrapper_1200{
    width: 1200px;
    margin: 0 auto;
  }
  .broadcast-details_num {
  	width: 100%;
  	height: 410px;
  	line-height:40px;
  	color: #000000;
  	font-size: 13px;
  	display: flex;
  	justify-content: space-between;
  	background: #fff;
  	border-bottom: 1px dashed rgba(0, 0, 0, 0.2);
  	padding: 0 12px;
  	.line1{
  		max-width: 100px;
  	}
  }

  .broadcast-details_order {
  	padding: 8px;
  }
  .copy {
  	font-size: 10px;
  	color: #E93323;
  	margin-left: 12px;
  	font-size: 11px;
  	opacity: .5;
  }
  .broadcast-details_box {
  	padding: 12px;
  	display: flex;
  	background: #fff;
  	border-radius: 6px;
  	margin-bottom: 12px;
    width: 500px;
    margin: 10px auto;
  }

  .broadcast_details_model {
  	width: 100%;
  	height: 21px;
  	background: rgba(0, 0, 0, 0.5);
  	border-radius: 0px 0px 8px 8px;
  	position: absolute;
  	z-index: 2;
  	bottom: 0;
  	font-size: 12px;
  	color: #fff;
  	text-align: center;
  	line-height: 21px;
  }

  .broadcast_details_img {
  	width: 70px;
  	height: 70px;
  	border-radius: 8px;
  	overflow: hidden;
  	position: relative;
  }
  .broadcast_details_img img{
  	width: 70px;
  	height: 70px;
  }
  .broadcast_details_img_no {
  	width: 228px;
  	height: 228px;
  	border-radius: 8px 8px 0px 0px;
  	overflow: hidden;
  	margin-bottom: 5px;
  }

  .broadcast_details_picBox_no {
  	width: 100%;
  }

  .broadcast_details_img_no img, .broadcast_details_img_no img{
  	width: 100%;
  	height: 100%;
  }

  .broadcast_details_tit {
  	font-size: 14px;
  	color: #333333;
  	height: 42px;
  	font-weight: 800;
  	overflow: hidden;
  	text-overflow: ellipsis;
  	display: -webkit-box;
  	-webkit-line-clamp: 2;
  	-webkit-box-orient: vertical;
  	text-align: left !important;
  }

  .broadcast_details_tit_no {
  	font-size: 14px;
  	color: #333333;
  	font-weight: 800;
  	text-align: left;
  	margin-top: 3px;
  }

  .broadcast_details_picBox {
  	width: 75%;
  	margin-left:12px;
  }

  .broadcast_details_pic {
  	font-size:18px;
  	color: #e93323;
  	text-align: left;
  }

  .broadcast_details_pic_num {
  	text-decoration: line-through;
  	font-size: 14px;
  	color: rgba(0, 0, 0, 0.5);
  	margin-left: 0.1rem;
  }

  .broadcast_details_btn {
  	width: 65px;
  	height: 25px;
  	background: #e83323;
  	opacity: 1;
  	border-radius: 62px;
  	color: #fff;
  	font-size: 12px;
  	text-align: center;
  	line-height: 25px;
    cursor: default;
  }

  .broadcast-details .chat {
  	padding: 1px 12px 0 12px;
  	margin-bottom: 2px;
  }

  .broadcast-details .chat .item {
  	margin-top: 16px;
  }

  .broadcast-details .chat .item .pictrue {
  	width: 40px;
  	height: 40px;
  	margin-top:5px;
  }

  .broadcast-details .chat .item .pictrue img {
  	width: 100%;
  	height: 100%;
  	border-radius: 50%;
  }

  .broadcast-details .chat .item .text {
  	margin-left: 10px;
  }

  .broadcast-details .chat .item .text.textR {
  	text-align: right;
  	margin: 0 10px 0 0;
  }

  .broadcast-details .chat .item .text .name {
  	font-size: 12px;
  	color: #999;
  }

  .broadcast-details .chat .item .text .name .return {
  	color: #509efb;
  	margin-left: 8px;
  }

  .broadcast-details .chat .item .text.textR .name .return {
  	margin: 0 0.17rem 0 0;
  }

  .broadcast-details .chat .item .text .conter {
  	background-color: #fff;
  	border-radius: 4px;
  	padding: 8px 10px;
  	font-size: 15px;
  	color: #333;
  	position: relative;
  	max-width: 300px;
  	margin-top: 1px;
  	word-break: break-all;
  	.em{
  		margin: 0;
  	}
  }

  .broadcast-details .chat .item .text .spot {
  	width: 8px;
  	height: 8px;
  	background-color: #c00000;
  	border-radius: 50%;
  	margin-left:10px;
  }

  .broadcast-details .chat .item .text .conter:before {
  	position: absolute;
  	content: "";
  	width: 0;
  	height: 0;
  	border-bottom:5px solid transparent;
  	border-right: 7px solid #fff;
  	border-top: 5px solid transparent;
  	left: -7px;
  	top: 12px;
  }

  .broadcast-details .chat .item .text.textR .conter:before {
  	left: unset;
  	right: -7px;
  	transform: rotateY(180deg);
  }

  .broadcast-details .chat .item .text .conter img {
  	/* #ifdef H5 */
  	width: 100%;
  	/* #endif */
  	display: block;
  }

  .broadcast-details .chat .item .text .conter .signal {
  	width: 24px;
  	height: 24px;
  }

  .broadcast-details .chat .item .text .conter .signal.signalR {
  	transform: rotate(180deg);
  	-ms-transform: rotate(180deg);
  	-webkit-transform: rotate(180deg);
  }

  .broadcast-details .footerCon {

  	height: 85px;
  	width: 100%;
  	transition: all 0.005s cubic-bezier(0.25, 0.5, 0.5, 0.9);
  	background-color: #fff;
  }
  .bottom_row{
    display: flex;
    align-items: center;
    justify-content: center;
    padding-bottom: 15px;
  }
  .bottom_row img{
    width: 25px;
    height: 25px;
  }
  .bottom_row img:nth-of-type(1){
    margin-right: 30px;
  }
  .broadcast-details .footerCon.on {
  	position: relative;
  	// top: -150px;
  	transform: translate3d(0, 0, 0) !important;
  }
.broadcast-details .footerCon .banner {
  position: absolute;
  top: -260px;
  right: 180px;
  width:325px;
  background-color: #fff;
}
  .broadcast-details .footerCon .banner .swiper-slide {
  	flex-wrap: wrap;
  	-webkit-flex-wrap: wrap;
  	background-color: #fff;
  	padding-bottom: 25px;
  	border-top: 1px solid #f5f5f5;
  }

  .broadcast-details .footerCon .banner .swiper-slide .emoji-outer,
  .swiper-slide .em {
  	display: block;
  	width: 25px;
  	height: 25px;
  	margin: 20px 0 0 25px;
  }

  .broadcast-details .footerCon .banner .swiper-container-horizontal>.swiper-pagination-bullets {
  	bottom: 5px;
  }

  .broadcast-details .footerCon .slider-banner .swiper-pagination-bullet-active {
  	background-color: #999;
  }

  .broadcast-details .recording {
  	width: 150px;
  	height: 150px;
  	position: fixed;
  	top: 40%;
  	left: 50%;
  	margin-left: -75px;
  }

  .broadcast-details .recording img {
  	width: 100%;
  	height: 100%;
  }

  .broadcast-details .footer {
  	width: 100%;
  	background-color: #fff;
  	padding: 8px 13px;
    justify-content: flex-end;
    align-items: center;
    margin-top: 10px;
  }

  .broadcast-details .footer img {
  	width: 30px;
  	height: 30px;
    margin-right: 15px;
  	display: block;
  }

  .broadcast-details .footer .input,
  .broadcast-details .footer .voice {
  	width: 350px;
  	border-radius: 5px;
  	// background-color: #e5e5e5;
    padding: 8px 15px;
    border: 1px solid #939393;
  	/* padding: 8px 15px; */
  	// height: 30px;
  	// padding-left: 10px;
  }

  .input {}

  .broadcast-details .footer .input {
  	// max-height: 75px;
  	// overflow-y: auto;
  	// overflow-x: hidden;
  }

  .broadcast-details .footer .send {
  	width: 35px;
  	text-align: center;
  	height: 30px;
    margin-left:15px ;
  	line-height: 30px;
  	font-weight: bold;
    cursor: default;
    // align-self: flex-end;
  }

  .em {
  	display: inline-block;
  	width: 25px;
  	height: 25px;
  	margin: 20px 0 0 25px;
  }

  .emoji-outer {
  	position: absolute;
  	right: 35px;
  	/* bottom: 6px; */
  	width: 25px;
  	height: 25px;
  	margin: 20px 0 0 25px;
  }

  .broadcast-details {
  	display: flex;
  	flex-direction: column;
  	overflow: hidden;
  	.hd-wrapper {
  		flex: 1;
  		display: flex;
  		flex-direction: column;
  		overflow: hidden;

  		&.on {
  			padding-bottom: 150px;
  		}
  	}
  }

  .store-wrapper {
  	display: flex;
  	align-items: center;
  	justify-content: space-between;
  	padding: 8px 10px;
  	background-color: #fff;

  	img {
  		width: 30px;
  		height: 30px;
  		margin-right: 5px;
  	}

  	.left {
  		display: flex;
  		align-items: center;
  	}

  	.link {
  		width: 40px;
  		height: 20px;
  		line-height: 19px;
  		border: 1px solid #0099FF;
  		border-radius: 20px;
  		font-size: 12px;
  		color: #0099FF;
  		text-align: center;
  	}
  }
</style>
