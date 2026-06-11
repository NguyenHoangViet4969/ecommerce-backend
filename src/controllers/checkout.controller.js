'use strict';

import CheckoutService from "../services/checkout.service.js";
import { SuccessResponse } from "../core/success.response.js";

class CheckoutController {
  
  checkoutReview = async (req, res) => {
    new SuccessResponse({
      message: "Checkout Review Success",
      metadata: await CheckoutService.checkoutReview( req.body ),
    }).send(res);
  };
}

export default new CheckoutController();