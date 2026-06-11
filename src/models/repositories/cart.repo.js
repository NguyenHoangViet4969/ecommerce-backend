'use strict';

import { convertToObjectIdMongodb } from "../../utils/index.js";
import cart from "../cart.model.js";

const findCartById = async (cartId) => {
  return await cart.findOne({ _id: convertToObjectIdMongodb(cartId), cart_state: "active" }).lean();
}

export  { findCartById }