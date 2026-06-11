'use strict';

import mongoose from 'mongoose';

const { Schema, model, Types } = mongoose;

const DOCUMENT_NAME = 'Shop';
const COLLECTION_NAME = 'Shops';

// Declare the Schema of the Mongo model
const shopSchema = new Schema({
  name: {
    type: String,
    trim: true,
    maxLength: 150,
  },
  email: {
    type: String,
    unique: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  // shop này có 2 trạng thái active, inactive
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'inactive',
  },
  // xác minh cái shop này đã đk thành công hay chưa
  verify: {
    type: Schema.Types.Boolean,
    default: false,
  },
  // shop này có quyền đăng sản phẩm, bán sản phẩm...
  roles: {
    type: Array,
    default: [],
  },
}, {
  timestamps: true,
  collection: COLLECTION_NAME,
});

//export the model
export default model(DOCUMENT_NAME, shopSchema);
