"use strict";
import { convertToObjectIdMongodb } from "../../utils/index.js";
import inventory from "../inventory.model.js";


const insertInventory = async ({product_id, shopId, stock, location = "unknown"}) => {
  return await inventory.create({inven_productId: product_id, inven_location: location, inven_stock: stock, inven_shopId: shopId});
}


const reservationInventory = async ({product_id, quantity, cartId}) => {
  const query = {
    inven_productId: convertToObjectIdMongodb(product_id),
    inven_stock: { $gte: quantity }
  };
  const updateSet = {
    $inc: { inven_stock: -quantity },
    $push: { inven_reservations: { quantity, cartId, createdOn: new Date() } }
  };
  const options = { upsert: true, new: true };
  return await inventory.updateOne(query, updateSet, options);
}
export {
  insertInventory,
  reservationInventory
};