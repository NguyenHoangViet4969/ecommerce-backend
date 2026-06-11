'use strict'

import express from 'express'
const router = express.Router()
import discountController from '../../controllers/discount.controller.js'
import asyncHandler  from '../../helpers/asyncHandler.js'
import { authenticationV2 } from '../../auth/authUtils.js'

//get amount a discount 
router.post('/amount', asyncHandler(discountController.getDiscountAmount));
router.get('/list_product_code', asyncHandler(discountController.getAllDiscountCodesWithProducts));


//Authentication ///
router.use(authenticationV2);

router.post('', asyncHandler(discountController.createDiscountCode));
router.get('', asyncHandler(discountController.getAllDiscountCodes));

export default router