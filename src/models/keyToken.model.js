"use strict";
import mongoose from "mongoose";

const { Schema, model } = mongoose;

const DOCUMENT_NAME = "Key";
const COLLECTION_NAME = "Keys";

const KeyTokenSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Shop",
    },
    privateKey: {
      type: String,
      required: true,
    },
    publicKey: {
      type: String,
      required: true,
    },
    refreshTokensUsed: {
      type: Array, // những refresh token đã được sử dụng
      default: [],
    },
    refreshToken: {
      type: String, // refresh token mới nhất
      requied: true,
    },
  },
  {
    collection: COLLECTION_NAME,
    timestamps: true,
  }
);

//Export the model
export default model(DOCUMENT_NAME, KeyTokenSchema);
