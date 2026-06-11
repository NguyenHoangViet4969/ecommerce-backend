"use strict";

import { BadRequestError, NotFoundError } from "../core/error.response.js";
import discount from "../models/discount.model.js";
import { findAllProducts } from "../models/repositories/product.repo.js";
import { convertToObjectIdMongodb } from "../utils/index.js";
import {checkDiscountExists, findAllDiscountCodesUnSelect, findAllDiscountCodesSelect} from "../models/repositories/discount.repo.js";
/*
  Discount service
  1 - Generator Discount Code [Shop | Admin]
  2 - Get discount amount [ser]
  3 - Get all discount codes [User | shop]
  4 - Verify discount code [User]
  5 - Delete discount code [Admin | Shop]
  6- Cancel discount code [User]
*/

class DiscountService {
  static async createDiscountCode(payload) {
    const {
      code,
      start_date,
      end_date,
      is_active,
      shopId,
      min_order_value,
      product_ids,
      applies_to,
      name,
      description,
      type,
      value,
      max_value,
      max_uses,
      use_count,
      max_uses_per_user,
    } = payload;

    // kiem tra
    if(new Date() < new Date(start_date) || new Date() > new Date(end_date)) {
      throw new BadRequestError("Discount code has expired");
    } 

    // create index for discount code
    const foundDiscount = await discount
      .findOne({
        discount_code: code,
        discount_shopId: convertToObjectIdMongodb(shopId),
      })
      .lean();

    if (foundDiscount && foundDiscount.discount_is_active) {
      throw new BadRequestError("Discount code already exists");
    }

    const newDiscount = await discount.create({
      discount_name: name,
      discount_description: description,
      discount_type: type,
      discount_value: value,
      discount_code: code,
      discount_start_date: new Date(start_date),
      discount_end_date: new Date(end_date),
      discount_max_value: max_value,
      discount_max_uses: max_uses,
      discount_uses_count: use_count,
      discount_user_used: [],
      discount_max_uses_per_user: max_uses_per_user,
      discount_min_order_value: min_order_value || 0,
      discount_shopId: shopId,
      discount_is_active: is_active,
      discount_applies_to: applies_to,
      discount_product_ids: applies_to === "all" ? [] : product_ids,
    });

    return newDiscount;
  }

  static async updateDiscountCode(id, payload) {
    const updateDiscount = await discount.findOneAndUpdate(
      { _id: id },
      payload,
      { new: true }
    );
    return updateDiscount;
  }

  /* 
    Get all discount codes available with products
  */

  static async getAllDiscountCodesWithProducts({
    code,
    shopId,
    userId,
    limit,
    page,
  }) {
    //create index for discount code
    const foundDiscount = await discount
      .findOne({
        discount_code: code,
        discount_shopId: convertToObjectIdMongodb(shopId),
      })
      .lean();

    if (!foundDiscount || !foundDiscount.discount_is_active) {
      throw new NotFoundError("Discount not exists");
    }

    const { discount_applies_to, discount_product_ids } = foundDiscount;
    let products;

    if (discount_applies_to === "all") {
      //get all products
      products = await findAllProducts({
        filter: {
          product_shop: convertToObjectIdMongodb(shopId),
          isPublished: true,
        },
        limit: +limit,
        page: +page,
        sort: "ctime",
        select: ["product_name"],
      });
    }

    if (discount_applies_to === "specific") {
      //get the products ids
      products = await findAllProducts({
        filter: {
          _id: { $in: discount_product_ids },
          isPublished: true,
        },
        limit: +limit,
        page: +page,
        sort: "ctime",
        select: ["product_name"],
      });
    }

    return products;
  }

  /* 
    Get all discount codes of shop
  
  */

  static async getAllDiscountCodesByShop({
    limit, page,
    shopId
  }) {
      const discounts = await findAllDiscountCodesSelect({
        limit: +limit,
        page: +page,
        filter: {
          discount_shopId: convertToObjectIdMongodb(shopId),
          discount_is_active: true
        },
        select: ['discount_code', 'discount_name'],
        model: discount
      });

      return discounts;
  }

  /* 
    Apply Discount code
    products: [
      {
      roductId,
      shopId,
      quantity,
      name,
      price
      },
      {
      roductId,
      shopId,
      quantity,
      name,
      price
      },
    ]
  
  */

  static async getDiscountAmount({ codeId, userId, shopId, products }) {
    // 1. Check discount code exists
    const foundDiscount = await checkDiscountExists(
      {
        model: discount,
        filter: {
          discount_code: codeId,
          discount_shopId: convertToObjectIdMongodb(shopId),
        }
      });

    if (!foundDiscount) throw new NotFoundError("Discount not exists");

    const { 
      discount_is_active,
      discount_max_uses,
      discount_end_date,
      discount_start_date,
      discount_min_order_value,
      discount_user_used,
      discount_max_uses_per_user,
      discount_type,
      discount_value,
    } = foundDiscount;

    if (!discount_is_active) throw new NotFoundError("Discount expired");
    if(!discount_max_uses) throw new NotFoundError("Discount are out");

    if(new Date() < new Date(discount_start_date) || new Date() > new Date(discount_end_date)) {
      throw new BadRequestError("Discount code has expired");
    }

    // 2. Check xem có xét giá trị tối thiểu đơn hàng hay không 
    let totalOrderValue = 0;

    if(discount_min_order_value > 0 ) {
      //get total order value
      totalOrderValue = products.reduce((acc, product) => {
        return acc + (product.price * product.quantity);
      }, 0);

      if(totalOrderValue < discount_min_order_value) {
        throw new NotFoundError(`Order must be greater than ${discount_min_order_value} to apply this discount code`);
      }
    }

    if(discount_max_uses_per_user > 0) {
      const userUserDiscount = discount_user_used.find(user => user.userId === userId);
      if(userUserDiscount) {
        //...
      }
    }

    // 3. Check xem discount này là fixed_amount hay percentage
    const amount = discount_type === 'fixed_amount' ? discount_value : totalOrderValue * (discount_value / 100);

    return { 
      totalOrderValue,
      discount:amount,
      totalPrice: totalOrderValue - amount
    };
    
  }

  static async deleteDiscountCode({shopId, codeId}) {
    const deleted = await discount.findOneAndDelete({
      discount_code: codeId,
      discount_shopId: convertToObjectIdMongodb(shopId)
    });
    return deleted;
  }

  /* 
    Cancel discount code
    
  */
  static async cancelDiscountCode({userId, codeId, shopId}) {
    const foundDiscount = await checkDiscountExists(
      {
        model: discount,
        filter: {
          discount_code: codeId,
          discount_shopId: convertToObjectIdMongodb(shopId),
        }
      });

    if (!foundDiscount) throw new NotFoundError("Discount not exists");

    const result = await discount.findByIdAndUpdate(foundDiscount._id, {
      $pull: {
        discount_user_used:  userId
      },
      $inc: {
        discount_max_uses: 1,
        discount_uses_count: -1
      }
    });

    return result;
  }
}

export default DiscountService;
export const { getDiscountAmount, createDiscountCode } = DiscountService;