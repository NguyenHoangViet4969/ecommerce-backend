"use strict";

import mongoose from "mongoose";
const { Schema, model } = mongoose;
import slugify from "slugify";
const DOCUMENT_NAME = "Product";
const COLLECTION_NAME = "Products";

const productSchema = new Schema(
  {
    product_name: { type: String, required: true }, // tên sản phẩm
    product_thumb: { type: String, required: true },
    product_description: String,
    product_slug: String, //ten-san-pham
    product_price: { type: Number, required: true },
    product_quantity: { type: Number, required: true },
    product_type: {
      type: String,
      required: true,
      enum: ["Electronics", "Clothing", "Furniture"],
    },
    product_shop: { type: Schema.Types.ObjectId, ref: "Shop" },
    product_attributes: { type: Schema.Types.Mixed, required: true },
    //more
    product_ratingsAverage: {
      type: Number,
      default: 4.5,
      min: [1, "Rating must be above 1.0"],
      max: [5, "Rating must be above 5.0"],
      set: (val) => Math.round(val * 10) / 10, // 4.345666 => 43.45666 => 43 => 4.3
    },
    product_variations: { type: Array, default: []},
    isDraft: { type: Boolean, default: true, index: true, select: false }, // hidden field
    isPublished: { type: Boolean, default: false, index: true, select: false }, // hidden field

  },
  {
    collection: COLLECTION_NAME,
    timestamps: true,
  }
);

//create index for search
productSchema.index({ product_name: "text", product_description: "text" });

// Middleware: runs before .save() and .create(), tự generate slug
productSchema.pre("save", function(next) {
  if(this.isModified("product_name")){
    this.product_slug = slugify(this.product_name, { lower: true });
  }
  next();
});

// Schema con cho clothing
const clothingSchema = new Schema(
  {
    brand: { type: String, required: true },
    size: { type: String, required: true },
    material: { type: String },
    product_shop: { type: Schema.Types.ObjectId, ref: "Shop" },
  },
  {
    collection: "clothes",
    timestamps: true,
  }
);

// Schema con cho electronics
const electronicSchema = new Schema(
  {
    manufacturer: { type: String, required: true },
    model: { type: String },
    color: { type: String },
    product_shop: { type: Schema.Types.ObjectId, ref: "Shop" },
  },
  {
    collection: "electronics",
    timestamps: true,
  }
);

//schema con cho furniture
const furnitureSchema = new Schema(
  {
    brand: { type: String, required: true },
    size: { type: String, required: true },
    material: { type: String, required: true },
    product_shop: { type: Schema.Types.ObjectId, ref: "Shop" },
  },
  {
    collection: "furnitures",
    timestamps: true,
  }
);
// Tạo model
const product = model(DOCUMENT_NAME, productSchema);
const clothing = model("Clothing", clothingSchema);
const electronic = model("Electronic", electronicSchema);
const furniture = model("Furniture", furnitureSchema);

export { product, clothing, electronic, furniture };
