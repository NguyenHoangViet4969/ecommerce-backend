import shopModel from "../models/shop.model.js";
import bcrypt from "bcrypt";
import crypto from "crypto";
import {KeyTokenService} from "./keyToken.service.js";
import {createTokenPair, verifyJWT} from "../auth/authUtils.js";
import { getInfoData } from "../utils/index.js";
import { AuthFailedError, BadRequestError, ForbiddenError } from "../core/error.response.js";

// service /////

import findEmail from "./shop.service.js";

const RoleShop = {
  SHOP: "SHOP",
  ADMIN: "ADMIN",
  WITTER: "WITTER",
  EDITOR: "EDITOR",
};

class AccessService {
  /*
   check this token used?  
  */
  // static handlerRefreshToken = async(refreshToken) => {
  //   // check xem token nay co bi used chua
  //   const foundToken = await KeyTokenService.findByRefreshTokenUsed(refreshToken);
  //   if(foundToken){
  //       // decode xem mày là thằng nào
  //       const {userId, email} = await verifyJWT(refreshToken, foundToken.privateKey);
  //       console.log({userId, email});
  //       // xóa tất cả token trong keyStore
  //       await KeyTokenService.deleteKeyById(userId);
  //       throw new ForbiddenError('Something went wrong! Please login again');
  //   }

  //   // No 
  //   const holderToken = await KeyTokenService.findByRefreshToken(refreshToken);
  //   if(!holderToken) throw new AuthFailedError('Shop not registered 1');

  //   // verify token
  //   const {userId, email} = await verifyJWT(refreshToken, holderToken.privateKey);
  //   console.log('[2]--',{userId, email});
  //   //check userId
  //   const foundShop = await findEmail({ email });
  //   if(!foundShop) throw new AuthFailedError('Shop not registered 2');

  //   // create 1 cap token moi
  //   const tokens = await createTokenPair({userId, email}, holderToken.publicKey, holderToken.privateKey);
  //   // update token
  //   await holderToken.updateOne({
  //       $set: {
  //           refreshToken: tokens.refreshToken
  //       },
  //       $addToSet: {
  //           refreshTokensUsed: refreshToken // đã được sử dụng để lấy token mới rồi
  //       }
  //   })

  //   return {
  //       user: {uêrId, email},
  //       tokens
  //   }
  // }

  static handlerRefreshTokenV2 = async({keyStore, user, refreshToken}) => {
    const {userId, email} = user;
    if(keyStore.refreshTokensUsed.includes(refreshToken)){
        // xóa hết
        await KeyTokenService.deleteKeyById(userId);
        throw new ForbiddenError('Something went wrong! Please login again');
    }

    if(keyStore.refreshToken !== refreshToken) {
        throw new AuthFailedError('Shop not registered 1');
    }
    const foundShop = await findEmail({ email });
    if(!foundShop) throw new AuthFailedError('Shop not registered 2');
    // create 1 cap token moi
    const tokens = await createTokenPair({userId, email}, keyStore.publicKey, keyStore.privateKey);
    // update token
    await keyStore.updateOne({
        $set: {
            refreshToken: tokens.refreshToken
        },
        $addToSet: {
            refreshTokensUsed: refreshToken // đã được sử dụng để lấy token mới rồi
        }
    })

    return {
        user,
        tokens
    }
  }

  static logout = async(keyStore) => {
    const delKey = await KeyTokenService.removeKeyById(keyStore._id);
    console.log({delKey});
    return delKey; 
  }

  /*
  1 - check email in database
  2 - match password
  3 - create access token and refresh token and save to database
  4 - generate tokens
  5 - get data and return login 
  */
  static login = async ({email, password, refreshToken = null}) => {

    //1
    const foundShop = await findEmail({ email });
    if (!foundShop) {
      throw new BadRequestError("Email not found");
    }
    //2
    const isMatch = await bcrypt.compare(password, foundShop.password);
    if (!isMatch) {
      throw new AuthFailedError("Password is incorrect");
    }
    //3
    //create privatekey and publickey
    const privateKey = crypto.randomBytes(64).toString("hex"); 
    const publicKey =crypto.randomBytes(64).toString("hex");

    //4 - generate tokens
    const {_id: userId} = foundShop;
    const tokens = await createTokenPair({userId, email},publicKey,privateKey);

    await KeyTokenService.createKeyToken({
      refreshToken: tokens.refreshToken,
      privateKey,
      publicKey,
      userId
    })

    return {
      shop: getInfoData({ fields: ["_id","name", "email"], object: foundShop }),
      tokens,
    }

  }
  static signUp = async ({ name, email, password }) => {
    // try {      
      // Step 1: Check if email already exists
      const existingShop = await shopModel.findOne({ email: email }).lean();

      if (existingShop) {
        throw new BadRequestError("Email already exists");
      }

      // Step 2: Hash password
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // Step 3: Assign role and create shop
      const newShop = await shopModel.create({
        name,
        email,
        password: hashedPassword,
        roles: [RoleShop.SHOP],
      });

      if (newShop) {
        //created privatekey and publickey
        // const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", {
        //   modulusLength: 4096,
        //   publicKeyEncoding: {
        //     type: "pkcs1", //pkcs8
        //     format: "pem",
        //   },
        //   privateKeyEncoding: {
        //     type: "pkcs1",
        //     format: "pem",
        //   }
        // });

        const privateKey = crypto.randomBytes(64).toString("hex"); 
        const publicKey =crypto.randomBytes(64).toString("hex");

        // console.log({ privateKey, publicKey }); //save collection KeyStore;

        const keyStore = await KeyTokenService.createKeyToken({
          userId: newShop._id,
          publicKey,
          privateKey
        });

        if (!keyStore) {
          return {
            code: "xxx",
            message: "keyStore error",
          };
        }
        //create token pair
        const tokens = await createTokenPair({userId: newShop._id,email},publicKey,privateKey);
        // console.log(`Created Token Success`, tokens);

        return {
          code: 201,
          metadata: {
            shop: getInfoData({ fields: ["_id","name", "email"], object: newShop }),
            tokens,
          },
        };
        // const tokens = await
      }


    // } catch (error) {
    //   return {
    //     code: "xxx",
    //     message: error.message,
    //     status: "error",
    //   };
    // }
  }
}

export default AccessService;
