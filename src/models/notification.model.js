'use strict';

import mongoose from "mongoose";
const { Schema, model } = mongoose;

const DOCUMENT_NAME = "Notification";
const COLLECTION_NAME = "Notifications";

// ORDER-001: order successful
// ORDER-002: order failed
// PROMOTION-001: new promotion 
// SHOP-001: new product by User follow shop

const notificationSchema = new Schema({
  noti_type: { type: String, enum: ['ORDER-001', 'ORDER-002', 'PROMOTION-001', 'SHOP-001'], required: true },
  noti_senderId: { type: Schema.Types.ObjectId, ref: "Shop", required: true },
  noti_receiverId: { type: Number, required: true },
  noti_content: { type: String, required: true },
  noti_options: { type: Object, default: {} },
}, {
  timestamps: true,
  collection: COLLECTION_NAME,
})

export default model(DOCUMENT_NAME, notificationSchema);