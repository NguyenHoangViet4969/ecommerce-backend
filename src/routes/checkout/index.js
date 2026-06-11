'use strict'

import express from 'express'
const router = express.Router()
import checkoutController from '../../controllers/checkout.controller.js'
import asyncHandler  from '../../helpers/asyncHandler.js'
import { authenticationV2 } from '../../auth/authUtils.js'

router.post('/review', asyncHandler(checkoutController.checkoutReview))


export default router