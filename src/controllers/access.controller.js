'use strict';
import AccessService from '../services/access.service.js';
import {OK, CREATED, SuccessResponse} from '../core/success.response.js';
class AccessController {

  handlerRefreshToken = async (req, res, next) => {
    // new SuccessResponse({
    //   message: 'Get token successfully',
    //   metadata: await AccessService.handlerRefreshToken(req.body.refreshToken)
    // }).send(res);

    //v2 fixed, no need accessToken
    new SuccessResponse({
      message: 'Get token successfully',
      metadata: await AccessService.handlerRefreshTokenV2({
        refreshToken: req.refreshToken,
        user: req.user,
        keyStore: req.keyStore
      })
    }).send(res);
  }

  logout = async (req, res, next) => {
    new SuccessResponse({
      message: 'Logout successfully',
      metadata: await AccessService.logout( req.keyStore )
    }).send(res);
  }  

  login = async (req, res, next) => {
    new SuccessResponse({
      message: 'Login successfully',
      metadata: await AccessService.login(req.body)
    }).send(res);
  }  

  signUp = async (req, res, next) => {
      // console.log(`[P]::signUp::`, req.body);
      /*
        200 OK
        201 CREATED
      */
     new CREATED({
        message: 'Sign up successfully',
        metadata: await AccessService.signUp(req.body)
     }).send(res);
  }
}

export default new AccessController();