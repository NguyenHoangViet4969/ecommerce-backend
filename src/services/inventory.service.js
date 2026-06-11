'use strict';

import inventory from "../models/inventory.model.js";
import { getProductById } from "../models/repositories/product.repo.js";
import { BadRequestError } from "../core/error.response.js";

class InventoryService {
  static async addStockToInventory({
    stock,
    productId,
    shopId,
    location = "123, Tran Phu, HCM City",
  }){
    const product = await getProductById(productId);
    if(!product) {
      throw new BadRequestError('The product does not exist!');
    }

    const query = { inven_shopId: shopId, inven_productId: productId };
    const updateSet = {
      $inc: { inven_stock: stock },
      $set: { inven_location: location },
    };
    const options = { upsert: true, new: true };
    return await inventory.findOneAndUpdate(query, updateSet, options);
  }
}

export default InventoryService;