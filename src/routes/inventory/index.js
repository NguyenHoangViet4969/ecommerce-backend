'use strict'

import express from 'express'
const router = express.Router()
import inventoryController from '../../controllers/inventory.controller.js'
import asyncHandler  from '../../helpers/asyncHandler.js'
import { authenticationV2 } from '../../auth/authUtils.js'

router.use(authenticationV2)

router.post('', asyncHandler(inventoryController.addStockToInventory))

export default router