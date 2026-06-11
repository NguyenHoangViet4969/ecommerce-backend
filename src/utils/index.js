'use strict'

import pick from 'lodash/pick.js'; 
import { Types } from 'mongoose';

const convertToObjectIdMongodb = (id) => {
  return new Types.ObjectId(id);
}

const getInfoData = ({ fields = [], object = {} }) => {
  return pick(object, fields);
};

//['product_name', 'product_price', 'product_thumb'] => {product_name: 1, product_price: 1, product_thumb: 1}
const getSelectData = (select = []) => {
  return Object.fromEntries(select.map((el) => [el, 1]));
}

//['isDraft', 'isPublished'] => {isDraft: 0, isPublished: 0}
const unGetSelectData = (unSelect = []) => {
  return Object.fromEntries(unSelect.map((el) => [el, 0]));
}


const removeUndefinedObject = obj => {
  Object.keys(obj).forEach ( k => {
    if(obj[k] === null) {
      delete obj[k];
    }
  })
  return obj;
}

/*
  const a = {
    c: {
      d: 1,
      e: 2
    }
  }
  db.colection.updateOne({
    `c.d` : 1,
    `c.e` : 2
  })
*/ 

const updateNestedObjectParser = (obj) => {
  console.log(`[1]::`, obj);
  
  const final ={};
  Object.keys(obj).forEach( k => {
    console.log(`[3]::`, k);
    if( typeof obj[k] === 'object' && !Array.isArray(obj[k]) ){ 
      const response = updateNestedObjectParser(obj[k]);
      Object.keys(response).forEach( key => {
        console.log(`[4]::`, key);
        final[`${k}.${key}`] = response[key];
      })
    }
    else {
      final[k] = obj[k];
    }
  })
  console.log(`[2]::`, final);
  
  return final;
}



export { 
  getInfoData, 
  getSelectData, 
  unGetSelectData, 
  removeUndefinedObject, 
  updateNestedObjectParser,
  convertToObjectIdMongodb 
};
