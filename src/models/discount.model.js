"use strict";

import mongoose from "mongoose";

const { Schema, model } = mongoose;

const DOCUMENT_NAME = "Discount";
const COLLECTION_NAME = "discounts";

const discountSchema = new Schema(
  {
    discount_name: {type: String,required: true},
    discount_description: {type: String,required: true},
    discount_type: {type: String, default: "fixed_mount"},    //percentage,
    discount_value: {type: Number,required: true},  //10.000  , 10
    discount_code: { type: String,required: true},  //discountCode
    discount_start_date: {type: Date,required: true },   // ngay bat dau
    discount_end_date: {type: Date,required: true},   // ngay ket thuc
    discount_max_uses: {type: Number,required: true}, // so luong discount đuoc su dung
    discount_uses_count: {type: Number, required: true, default: 0}, //  so discount da su dung
    discount_user_used: { type: Array,default: []},  // ai su dung discount
    discount_max_uses_per_user: {type: Number,required: true}, // so luong cho phep toi da duoc su dung moi user
    discount_min_order_value: {   type: Number,required: true},
    discount_shopId: {type: Schema.Types.ObjectId,required: true,ref: "Shop",},
    discount_is_active: {type: Boolean,default: true,},
    discount_applies_to: {type: String,required: true,enum: ["all", "specific"],},
    discount_product_ids: {type: Array,default: []}  // số sản phẩm dc áp dụng
  },
  {
    timestamps: true,
    collection: COLLECTION_NAME,
  }

);

export default model(DOCUMENT_NAME, discountSchema);
