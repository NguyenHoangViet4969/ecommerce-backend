'use strict';
import { AuthFailedError } from '../core/error.response.js';
import { rbac } from './role.middleware.js';
import { roleList } from '../services/rbac.service.js';

/**
 * @param {string} action // read, delete or update
 * @param {*} resource // profile, balance/..
 */
const grantAccess = (action, resource) => {

  return async (req, res, next) => {
    try {
      rbac.setGrants( await roleList({userId: 999}) );
      const rol_name = req.query.role;
      const permission = rbac.can(rol_name)[action](resource);

      if (!permission.granted) {
        throw new AuthFailedError('you dont have enough permissions...')
      }

      next()
    } catch (error) {
      next(error);
    }
  }

}

export default grantAccess;