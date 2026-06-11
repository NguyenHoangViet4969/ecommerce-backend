'use strict';

import { BadRequestError } from "../core/error.response.js";
import { findCartById } from "../models/repositories/cart.repo.js";
import { checkProductByServer } from "../models/repositories/product.repo.js";
import { getDiscountAmount } from "./discount.service.js";
// import { acquireLock, releaseLock } from "./redis.service.js";
import order from "../models/order.model.js";
class CheckoutService {
  // login and without login
  // payload của fe gửi lên
  /*
    {
      cartId,
      userId,
      shop_order_ids: [
        {
          shopId,
          shop_discouns: [],
          item_products: [
            {
              productId,
              quantity,
              price,
            }
          ]
        },
        {
          shopId,
          shop_discounts: [
            {
              "shopId",
              "discountId",
              codeId:
            }
          ],
          item_products: [
            {
              productId,
              quantity,
              price,
            }
          ]
        }
      ]
    }
  */
  static async checkoutReview({cartId, userId, shop_order_ids = []}) {
    //check cartId có tồn tại ko
    const foundCart = await findCartById(cartId);
    if(!foundCart) {
      throw new BadRequestError('Cart does not exist');
    }
    const checkout_order = {
      totalPrice: 0, // tổng tiền hàng
      feeShip: 0,  //phí ship
      totalDiscount: 0, // tổng giảm giá
      totalCheckout: 0, // tổng thanh toán
    };
    const shop_order_ids_new = [];

    // tính tổng tiền bill
    for(let i = 0; i < shop_order_ids.length; i++) {
      const {shopId, shop_discounts = [], item_products = []} = shop_order_ids[i];
      //check product available 
      const checkProductServer = await checkProductByServer(item_products);
      console.log(`checkProductServer::`, checkProductServer);
      if(!checkProductServer[0])  {
        throw new BadRequestError('order wrong!!!');
      }
      //Tổng tiền đơn hàng
      const checkoutPrice = checkProductServer.reduce((accumulator, product) => {
        return accumulator + (product.price * product.quantity);
      }, 0);

      //tổng tiền trước khi xử lý
      checkout_order.totalPrice += checkoutPrice;

      const itemCheckout = {
        shopId,
        shop_discounts,
        priceRaw: checkoutPrice, // tiền hàng trước khi giảm giá
        priceApplyDiscount: checkoutPrice, // tiền hàng sau khi giảm giá
        item_products: checkProductServer,
      };
      // nếu shop_discounts tồn tại > 0, check xem có hợp lệ ko 
      if(shop_discounts.length > 0) {
        //giả sử chỉ có 1 discount
        // get amount discount
        const { totalPrice = 0, discount = 0} = await getDiscountAmount({
          userId,
          shopId,
          codeId: shop_discounts[0].codeId,
          products: checkProductServer
        });

        //tổng cộng discount giảm giá
        checkout_order.totalDiscount += discount;
        //nếu tiền giảm giá > 0 
        if(discount > 0) {
          itemCheckout.priceApplyDiscount = checkoutPrice - discount;
        }
      }

      //tổng thanh toán cuối cùng
      checkout_order.totalCheckout += itemCheckout.priceApplyDiscount;
      shop_order_ids_new.push(itemCheckout);
    }
    return {
      shop_order_ids,
      shop_order_ids_new,
      checkout_order
    };
  }

  // Order

  static async orderByUser({
    shop_order_ids,
    cartId,
    userId,
    user_address = {},
    payment_method = {}
  }){
      const {shop_order_ids_new, checkout_order} = await CheckoutService.checkoutReview({
      cartId,
      userId,
      shop_order_ids
      });

      // check lại 1 lần nữa xem vượt tồn kho hay không?
      const products = shop_order_ids_new.flatMap(order => order.item_products);
      console.log('[1]::', products);
      const acquireProduct = [];
      for (let i = 0; i < products.length; i++) {
        const {productId, quantity} = products[i];
        const keyLock = await acquireLock(productId, quantity, cartId);
        acquireProduct.push(keyLock ? true : false);
        if(keyLock) {
          await releaseLock(keyLock);
        }
      }

      // check nếu có sản phẩm hết hàng trong kho
      if(acquireProduct.includes(false)) {
        throw new BadRequestError('Một số sản phẩm đã được cập nhật, vui lòng kiểm tra lại giỏ hàng...');
      }

      const newOrder = await order.create({
        order_userId: userId,
        order_checkout: checkout_order,
        order_shipping: user_address,
        order_payment: payment_method,
        order_products: shop_order_ids_new,
      });

      // trường hợp: nếu insert order thành công thì remove product trong cart
      if(newOrder) {
        //remove product in my cart

      }
      return newOrder;
  }

  
  /*
   1. Query Orders [Users]
  */
  static async getOrdersByUser() {
    
  } 
  /*
   1. Query Order Using Id [Users]
  */
  static async getOneOrderByUser() {
    
  } 
  /*
   1. Cancel Order [Users]
  */
  static async cancelOrdersByUser() {
    
  } 
  /*
   1. Update Order Status [Shop | Admin]
  */
  static async updateOrderStatusByShop() {
    
  } 
}

export default CheckoutService;