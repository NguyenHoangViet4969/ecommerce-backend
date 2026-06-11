'use strict';

import mongoose from "mongoose";

const { Schema, model } = mongoose;

const DOCUMENT_NAME = "Order";
const COLLECTION_NAME = "Orders";

const OrderSchema = new Schema({
  order_userId: { type: Number, required: true },
  order_checkout: { type: Object, default: {} },
  /*
      order_checkout = {
          totalPrice,
          totalApplyDiscount,
          feeShip
      }
  */
  order_shipping: { type: Object, default: {} },
  /*
        street,
        city,
        state,
        country
  */
  order_payment: { type: Object, default: {} },
  order_products: { type: Array, required: true },
  order_trackingNumber: { type: String, default: '#0000118052022' },
  order_status: { type: String, enum: ['pending', 'confirmed', 'shipped', 'cancelled', 'delivered'], default: 'pending' }

  
},{
  collection: COLLECTION_NAME,
  timestamps: true,
})

//Export the model
export default model(DOCUMENT_NAME, OrderSchema);