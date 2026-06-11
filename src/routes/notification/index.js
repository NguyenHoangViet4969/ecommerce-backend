'use strict'

import express from 'express'
const router = express.Router()
import notificationController from '../../controllers/notification.controller.js'
import asyncHandler  from '../../helpers/asyncHandler.js'
import { authenticationV2 } from '../../auth/authUtils.js'

// Here not login 
//Authentication ///
router.use(authenticationV2);

/////////////////////
router.get('', asyncHandler(notificationController.listNotiByUser));


export default router