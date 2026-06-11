'use strict'

import JWT from 'jsonwebtoken'
import asyncHandler from '../helpers/asyncHandler.js'
import { AuthFailedError, NotFoundError } from '../core/error.response.js'

//service
import {KeyTokenService} from '../services/keyToken.service.js';
const { findByUserId} = KeyTokenService;

const HEADER = {
  API_KEY: 'x-api-key',
  CLIENT_ID: 'x-client-id',
  AUTHORIZATION: 'authorization',
  REFRESHTOKEN: 'x-rtoken-id'
};


const createTokenPair = async (payload, publicKey, privateKey) => {
  try {
    //access token
    const accessToken = await JWT.sign(payload, publicKey, {
      expiresIn: '2d'
    })
    //refresh token
    const refreshToken = await JWT.sign(payload, privateKey, {
      expiresIn: '7d'
    })

    JWT.verify(accessToken, publicKey, (err, decoded) => {
      if (err) {
        console.log(`error verify::`, err);
      } else {
        console.log(`decoded verify::`, decoded);
      }
    })
    return { accessToken, refreshToken }
  } catch (error) {
    
  }
}



const authentication = asyncHandler( async (req, res, next) => {
  /*
    1 - check userId missing???
    2 - get access token 
    3 - verify access token
    4 - check userId in dbs
    5- check keystore with this userId?
    6 - OK all => return next()
  */

  const userId = req.headers[HEADER.CLIENT_ID];
  if (!userId) throw new AuthFailedError('Invalid Request');

  //2
  const keyStore = await findByUserId(userId);
  if (!keyStore) throw new NotFoundError('Keystore not found');

  //3
  const accessToken = req.headers[HEADER.AUTHORIZATION];
  if (!accessToken) throw new AuthFailedError('Invalid Request: Access Token Missing');

  //4
  try {
    const decodeUser = JWT.verify(accessToken, keyStore.publicKey);
    if ( userId  !== decodeUser.userId ) {
      throw new AuthFailedError('Invalid Request: UserId not match');
    }
    req.keyStore = keyStore;
    return next();
  } catch (error) {
      throw error
  }

})


const authenticationV2 = asyncHandler( async (req, res, next) => {
  /*
    1 - check userId missing???
    2 - get access token 
    3 - verify access token
    4 - check userId in dbs
    5- check keystore with this userId?
    6 - OK all => return next()
  */

  const userId = req.headers[HEADER.CLIENT_ID];
  if (!userId) throw new AuthFailedError('Invalid Request');

  //2
  const keyStore = await findByUserId(userId);
  if (!keyStore) throw new NotFoundError('Keystore not found');

  //3
  if(req.headers[HEADER.REFRESHTOKEN]){
    try {
      const refreshToken = req.headers[HEADER.REFRESHTOKEN];
      const decodeUser = JWT.verify(refreshToken, keyStore.privateKey); 
      if ( userId  !== decodeUser.userId ) {
        throw new AuthFailedError('Invalid Request: UserId not match');
      }
      req.keyStore = keyStore;
      req.user = decodeUser;  
      req.refreshToken = refreshToken;
      return next();
    } catch (error) {
        throw error
    }
  }

  const accessToken = req.headers[HEADER.AUTHORIZATION];
  if (!accessToken) throw new AuthFailedError('Invalid Request: Access Token Missing');

  //4
  try {
    const decodeUser = JWT.verify(accessToken, keyStore.publicKey);
    if ( userId  !== decodeUser.userId ) {
      throw new AuthFailedError('Invalid userId');
    }
    req.keyStore = keyStore;
    req.user = decodeUser; //{ userId, email}
    return next();
  } catch (error) {
      throw error
  }

})


const verifyJWT = async (token, keySecret) => {
  return await JWT.verify(token, keySecret);
}
export { authentication, createTokenPair, verifyJWT, authenticationV2 }