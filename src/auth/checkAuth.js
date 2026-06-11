'use strict';

import { findById } from '../services/apiKey.service.js';

const HEADER = {
  API_KEY: 'x-api-key',
  AUTHORIZATION: 'authorization'
};

const apiKey = async (req, res, next) => {
  try {
    const key = req.headers[HEADER.API_KEY]?.toString();

    if (!key) {
      return res.status(403).json({
        message: 'Forbidden Error: API Key Missing',
      });
    }

    // Check apiKey in database
    const objKey = await findById(key);

    if (!objKey) {
      return res.status(403).json({
        message: 'Forbidden Error: Invalid API Key',
      });
    }

    // ✅ Gán key hợp lệ vào request
    req.objKey = objKey;
    return next();

  } catch (error) {
    console.error('API Key Middleware Error:', error);
    return res.status(500).json({
      message: 'Internal Server Error',
    });
  }
};

const permission = (permission) => {
  return (req, res, next) => {
    if(!req.objKey.permissions){
      return res.status(403).json({
        message: 'Permission denied',
      });
    }
    console.log('permissions::', req.objKey.permissions);
    const validPermissions = req.objKey.permissions.includes(permission)
    if(!validPermissions){
      return res.status(403).json({
        message: 'Permission denied',
      });
    }
    
    return next();
  };
};



export { apiKey, permission }
