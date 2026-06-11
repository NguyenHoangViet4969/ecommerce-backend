'use strict'

import express from 'express'
import accessRouter from './access/index.js'
import commentRouter from './comment/index.js'
import notificationRouter from './notification/index.js'
import productRouter from './product/index.js'
import discountRouter from './discount/index.js'
import inventoryRouter from './inventory/index.js'
import cartRouter from './cart/index.js'
import checkoutRouter from './checkout/index.js'
import profileRouter from './profile/index.js'
import rbacRouter from './rbac/index.js'
import {apiKey, permission } from '../auth/checkAuth.js'
const router = express.Router()

//check apiKey
router.use(apiKey)
//check permission
router.use(permission('0000'))

router.use('/v1/api/checkout', checkoutRouter)
router.use('/v1/api/rbac', rbacRouter)
router.use('/v1/api/profile', profileRouter)
router.use('/v1/api/discount', discountRouter)
router.use('/v1/api/inventory',inventoryRouter) 
router.use('/v1/api/cart', cartRouter)
router.use('/v1/api/product', productRouter)
router.use('/v1/api/comment', commentRouter)
router.use('/v1/api/notification', notificationRouter)
router.use('/v1/api', accessRouter)

// router.get('', (req, res, next) => {
//   // const strCompress = "Hello world";
//   return res.status(200).json({
//     message: 'Welcome to my API',
//   })
// })

export default router