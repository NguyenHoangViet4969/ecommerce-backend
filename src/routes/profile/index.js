'use strict';

import { Router } from 'express';
const router = Router();
import ProfileController from '../../controllers/profile.controller.js';
import grantAccess from '../../middlewares/rbac.js';
const {profiles, profile} = ProfileController;

//admin 
router.get('/viewAny', grantAccess('readAny', 'profile'), profiles);
// SHOP
router.get('/viewOwn', grantAccess('readOwn', 'profile'), profile);


export default router
