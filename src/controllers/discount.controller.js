'use strict';

import DiscountService from '../services/discount.service.js';
import {SuccessResponse} from '../core/success.response.js';

class DiscountController {
  
  createDiscountCode = async (req, res, next) => {
    new SuccessResponse({
      message: 'Success Code Generations',
      metadata: await DiscountService.createDiscountCode({
        ...req.body,
        shopId: req.user.userId
      })
    }).send(res);
  }

  getAllDiscountCodes = async (req, res, next) => {
    new SuccessResponse({
      message: 'Success Code Found',
      metadata: await DiscountService.getAllDiscountCodesByShop({
        ...req.query,
        shopId: req.user.userId
      })
    }).send(res);
  }

  getDiscountAmount = async (req, res, next) => {
    new SuccessResponse({
      message: 'Success Discount Amount',
      metadata: await DiscountService.getDiscountAmount({
        ...req.body,
      })
    }).send(res);
  }

  getAllDiscountCodesWithProducts = async (req, res, next) => {
    new SuccessResponse({
      message: 'Success Discount Codes With Products',
      metadata: await DiscountService.getAllDiscountCodesWithProducts({
        ...req.query
      })
    }).send(res);
  }


}

export default new DiscountController();