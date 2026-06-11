'use strict';
import ProductService from '../services/product.service.js';
import ProductServiceV2 from '../services/product.service.XXX.js';
import {SuccessResponse} from '../core/success.response.js';
class ProductController {

  createProduct = async (req, res, next) => {
    // new SuccessResponse({
    //   message: 'Create new product success',
    //   metadata: await ProductService.createProduct(req.body.product_type, {
    //     ...req.body,
    //     product_shop: req.user.userId
    //   }
    //   )
    // }).send(res);

    new SuccessResponse({
      message: 'Create new product success',
      metadata: await ProductServiceV2.createProduct(req.body.product_type, {
        ...req.body,
        product_shop: req.user.userId
      }
      )
    }).send(res);
  }

  //update Product
  updateProduct = async (req, res, next) => {
  new SuccessResponse({
    message: 'Update Product success!',
    metadata: await ProductServiceV2.updateProduct(
      req.body.product_type,
      req.params.productId,
      {
        ...req.body,
        product_shop: req.user.userId
      }
    )
  }).send(res)
}



  publishProductByShop = async (req, res, next) => {
    new SuccessResponse({
      message: 'Publish product success',
      metadata: await ProductServiceV2.publishProductByShop({
        product_shop: req.user.userId,
        product_id: req.params.id
      })
    }).send(res);
  }

  unPublishProductByShop = async (req, res, next) => {
    new SuccessResponse({
      message: 'Unpublish product success',
      metadata: await ProductServiceV2.unPublishProductByShop({
        product_shop: req.user.userId,
        product_id: req.params.id
      })
    }).send(res);
  }


  // QUERY //
  /**
   * @des Get list drafts for shop
   * @param {Number} limit
   * @param {Number} skip
   * @returns {JSON}
   */
  getAllDraftsForShop = async (req, res, next) => {
    new SuccessResponse({
      message: 'Get list drafts for shop success',
      metadata: await ProductServiceV2.findAllDraftsForShop({
        product_shop: req.user.userId,
      })
    }).send(res);
  }


  getAllPublishForShop = async (req, res, next) => {
    new SuccessResponse({
      message: 'Get list publish for shop success',
      metadata: await ProductServiceV2.findAllPublishForShop({
        product_shop: req.user.userId,
      })
    }).send(res);
  }


  getListSearchProducts = async (req, res, next) => {
    new SuccessResponse({
      message: ' Get list search products success',
      metadata: await ProductServiceV2.getListSearchProduct(req.params)
    }).send(res);
  }


  findAllProducts = async (req, res, next) => {
    new SuccessResponse({
      message: ' Get list findAllProducts success',
      metadata: await ProductServiceV2.findAllProducts(req.query)
    }).send(res);
  }

  findProduct = async (req, res, next) => {
    new SuccessResponse({
      message: ' Get findProduct success',
      metadata: await ProductServiceV2.findProduct({
        product_id: req.params.id
      })
    }).send(res);
  }

  //END QUERY ///
}

export default new ProductController();