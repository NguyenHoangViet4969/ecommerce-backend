'use strict'

import express from 'express'
const router = express.Router()
import commentController from '../../controllers/comment.controller.js'
import asyncHandler  from '../../helpers/asyncHandler.js'
import { authenticationV2 } from '../../auth/authUtils.js'




//Authentication ///
router.use(authenticationV2);

/////////////////////
router.post('', asyncHandler(commentController.createComment));
router.delete('', asyncHandler(commentController.deleteComment));
router.get('', asyncHandler(commentController.getCommentsByParentId));


export default router