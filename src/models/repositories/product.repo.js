"use strict";
import { product } from "../product.model.js";
import { Types } from "mongoose";
import { getSelectData, unGetSelectData } from "../../utils/index.js";
import { convertToObjectIdMongodb } from "../../utils/index.js";

const findAllDraftsForShop = async ({ query, limit = 50, skip = 0 }) => {
  return await queryProduct({ query, limit, skip });
};

const searchProductByUser = async ({ keySearch }) => {
  const regexSearch = new RegExp(keySearch);
  const results = await product
    .find(
      { isPublished: true, $text: { $search: regexSearch } },
      { score: { $meta: "textScore" } }
    )
    .sort({ score: { $meta: "textScore" } })
    .lean();
  return results;
};

const findAllPublishForShop = async ({ query, limit = 50, skip = 0 }) => {
  return await queryProduct({ query, limit, skip });
};

const publishProductByShop = async ({ product_shop, product_id }) => {
  const foundShop = await product.findOne({
    product_shop: new Types.ObjectId(product_shop),
    _id: new Types.ObjectId(product_id),  
  });
  if (!foundShop) return null;

  const { modifiedCount } = await product.updateOne(
    { _id: foundShop._id },
    { $set: { isDraft: false, isPublished: true } }
  );

  return modifiedCount;
};

const unPublishProductByShop = async ({ product_shop, product_id }) => {
  const foundShop = await product.findOne({
    product_shop: new Types.ObjectId(product_shop),
    _id: new Types.ObjectId(product_id),
  });
  if (!foundShop) return null;
  const { modifiedCount } = await product.updateOne(
    { _id: foundShop._id },
    { $set: { isDraft: true, isPublished: false } }
  );
  return modifiedCount;
};

const findAllProducts = async({limit, sort, page, filter, select})=>{
  const skip = (page - 1) * limit;
  const sortBy = sort === 'ctime' ? {_id: -1 } : { _id: 1};
  const products = await product
    .find(filter)
    .sort(sortBy)
    .skip(skip)
    .limit(limit)
    .select(getSelectData(select))
    .lean()
  return products;
}

const findProduct = async ({product_id, unSelect}) => {
  return await product.findById(product_id).select(unGetSelectData(unSelect));
}

const updateProductById = async({productId, bodyUpdate,model, isNew = true})=>{
  return await model.findByIdAndUpdate(
    productId,
    bodyUpdate,
    {new: isNew}
  );
}

const queryProduct = async ({ query, limit, skip }) => {
  return await product
    .find(query)
    .populate("product_shop", "name email -_id")
    .sort({ updatedAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean()
    .exec();
};

const getProductById = async (productId) => {
  return await product.findOne({_id: convertToObjectIdMongodb(productId)}).lean();
}

const checkProductByServer = async (products) => {
  return await Promise.all(products.map(async (product) => {
    const foundProduct = await getProductById(product.productId);
    if (foundProduct) {
      return {
        price: foundProduct.product_price,
        quantity: product.quantity,
        productId: product.productId,
      };
    }
  }));
} 

export {
  findAllDraftsForShop,
  publishProductByShop,
  findAllPublishForShop,
  unPublishProductByShop,
  searchProductByUser,
  findAllProducts,
  findProduct,
  updateProductById,
  getProductById,
  checkProductByServer
};
