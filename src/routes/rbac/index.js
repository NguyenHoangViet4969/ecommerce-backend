'use strict'

import express from 'express'
const router = express.Router()
import { newResource, newRole, listRoles, listResources } from '../../controllers/rbac.controller.js'
import asyncHandler from '../../helpers/asyncHandler.js'

router.post('/role', asyncHandler(newRole))
router.get('/roles', asyncHandler(listRoles))

router.post('/resource', asyncHandler(newResource))
router.get('/resources', asyncHandler(listResources))



export default router