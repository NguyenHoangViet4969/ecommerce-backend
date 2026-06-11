"use strict";

import cart from "../models/cart.model.js";
import { BadRequestError, NotFoundError } from "../core/error.response.js";
import { getProductById } from "../models/repositories/product.repo.js";
/*
 * Cart service: key features
 * 1 - Add product to cart [user]
 * 2 - Reduce product quantity [user]
 * 3 - Increase product quantity [user]
 * 4 - Get list product in cart [user]
 * 5 - Delete cart [user]
 * 6 - Delete cart item [user]
*/

class CartService {

  /// START REPO CART ///
  static async createUserCart({userId, product}) {
    const query = {cart_userId: userId, cart_state: "active"},
    updateOrInsert = {
      $addToSet: {cart_products: product}
    }, options = {upsert: true, new: true};
    return await cart.findOneAndUpdate(query, updateOrInsert, options);
  }

  static async updateUserCartQuantity({ userId, product }) {
  const { productId, quantity } = product;
  const query = { 
    cart_userId: userId, 
    'cart_products.productId': productId,
    cart_state: "active"
  };
  const updateSet = {
    $inc: { 'cart_products.$.quantity': quantity } 
  };
  const options = { new: true };
  return await cart.findOneAndUpdate(query, updateSet, options);
}

  /// END REPO CART ///

  static async addToCart({userId, product = {} }) {
    // check xem cart co ton tai hay khong
    const userCart = await cart.findOne({cart_userId: userId});
    if(!userCart){
      //create new cart

      return await CartService.createUserCart({userId, product});
    }
    
    // nếu có giỏ hàng rồi nhưng chưa có sản phẩm 
    if(!userCart.cart_products.length){
      userCart.cart_products = [product];
      return await userCart.save();
    }

    // có giỏ hàng rồi và có sản phẩm thì update quantity sản phẩm
    return await CartService.updateUserCartQuantity({userId, product});
  }

  ///// update cart
  /*
    shop_order_ids: [
      {
        shopId,
        item_products: [
          {
            quantity,
            price,
            shopId,
            old_quantity,
            productId,
          }
        ],
        version
      }
    ]  
  */
  static async addToCartV2({userId, shop_order_ids }) {
    const {productId, quantity, old_quantity} = shop_order_ids[0]?.item_products[0];
    //check product
    const foundProduct = await getProductById(productId);
    if(!foundProduct) throw new NotFoundError('Product not found');
    // compare 
    if(foundProduct.product_shop.toString() !== shop_order_ids[0].shopId.toString()){
      throw new NotFoundError('Product do not belong to the shop');
    }
    if(quantity === 0) {
      // delete product in cart
    }
    
    return await CartService.updateUserCartQuantity({
      userId,
      product: {
        productId,
        quantity: quantity - old_quantity
      }
    });
  }

  ///// delete cart
  static async deleteUserCart({userId, productId}) {
    const query = {cart_userId: userId, cart_state: "active"};
    const updateSet = {$pull: {cart_products: {productId}}};

    const deleted = await cart.updateOne(query, updateSet);
    return deleted;
  }
  
  ///// get list product in cart
  static async getListUserCart({userId}) {
    return await cart.findOne({cart_userId: +userId}).lean();
  }
  
}

export default CartService;