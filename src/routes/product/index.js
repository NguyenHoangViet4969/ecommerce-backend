'use strict'

import express from 'express'
const router = express.Router()
import productController from '../../controllers/product.controller.js'
import asyncHandler  from '../../helpers/asyncHandler.js'
import { authenticationV2 } from '../../auth/authUtils.js'

router.get('/search/:keySearch', asyncHandler(productController.getListSearchProducts));
router.get('', asyncHandler(productController.findAllProducts));
router.get('/:product_id', asyncHandler(productController.findProduct));


//Authentication ///
router.use(authenticationV2);

/////////////////////
router.post('',asyncHandler(productController.createProduct));
router.patch('/:productId',asyncHandler(productController.updateProduct));
router.post('/publish/:id',asyncHandler(productController.publishProductByShop));
router.post('/unpublish/:id',asyncHandler(productController.unPublishProductByShop));

// QUERY ///
router.get('/drafts/all', asyncHandler(productController.getAllDraftsForShop));
router.get('/published/all', asyncHandler(productController.getAllPublishForShop));

//END QUERY ///
export default router