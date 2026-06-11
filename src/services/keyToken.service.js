'use strict'
import keyTokenModel from '../models/keyToken.model.js'
import { Types } from 'mongoose';

class KeyTokenService {

  static createKeyToken = async ({ userId, publicKey, privateKey, refreshToken }) => {
    try {
      // Level 0
      // const tokens = await keyTokenModel.create({
      //   user: userId,
      //   publicKey,
      //   privateKey
      // });
  
      // return tokens ? tokens.publicKey : null;

      //level xxx
      const filter = { user: userId }, update = {
        publicKey, privateKey, refreshTokensUsed: [], refreshToken
      }, options = { upsert: true, new: true};

      const tokens = await keyTokenModel.findOneAndUpdate(filter, update, options).lean();

      return tokens ? tokens.publicKey : null;
    } catch (error) {
      return error;
    }
  }

  static findByUserId = async (userId) => {
    return await keyTokenModel.findOne({ user: new Types.ObjectId(userId)});
  }

  static removeKeyById = async (Id) => {
    return await keyTokenModel.deleteOne({ _id: new Types.ObjectId(Id) });
  }

  static findByRefreshTokenUsed = async (refreshToken) => {
    return await keyTokenModel.findOne({ refreshTokensUsed: refreshToken }).lean();
  }

  static findByRefreshToken = async (refreshToken) => {
    return await keyTokenModel.findOne({ refreshToken }).lean();
  }
  
  static deleteKeyById = async (userId) => {
    return await keyTokenModel.deleteMany({ user: new Types.ObjectId(userId) });
  }
}  
export {KeyTokenService} 