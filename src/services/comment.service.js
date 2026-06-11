"use strict";

import { NotFoundError } from "../core/error.response.js";
import Comment from "../models/comment.model.js";
import { convertToObjectIdMongodb } from "../utils/index.js";
import { findProduct } from "../models/repositories/product.repo.js";

/*
  key features: comment service
  + add comment [user,shop]
  + get a list of comments [user, shop]
  + delete comment [user, shop, admin]

*/
class CommentService {

  static async createComment({
    productId,
    userId,
    content,
    parentCommentId = null,
  }) {
      const comment = new Comment({
        comment_productId: productId,
        comment_userId: userId,
        comment_content: content,
        comment_parentId: parentCommentId,
      });

      let rightValue;

      if (parentCommentId) {
        // reply comment
        const parentComment = await Comment.findById(parentCommentId);
        if (!parentComment) {
          throw new NotFoundError("Parent comment not found");
        }
        rightValue = parentComment.comment_right;
        //updateMany comment

        await Comment.updateMany(
          {
            comment_productId: convertToObjectIdMongodb(productId),
            comment_right: { $gte: rightValue },
          },
          { $inc: { comment_right: 2 } }
        );

        await Comment.updateMany(
          {
            comment_productId: convertToObjectIdMongodb(productId),
            comment_left: { $gt: rightValue },
          },
          { $inc: { comment_left: 2 } }
        );

      }else{
        const maxRightValue = await Comment.findOne(
          {
            comment_productId: convertToObjectIdMongodb(productId),
          },
          "comment_right",
          { sort: { comment_right: -1 } }
        );

        if (maxRightValue) {
          rightValue = maxRightValue.comment_right + 1;
        } else {
          rightValue = 1;
        }
      }

      // insert to comment
      comment.comment_left = rightValue;
      comment.comment_right = rightValue + 1;

      await comment.save();
      return comment;
  }

  static async getCommentsByParentId({ 
    productId, 
    parentCommentId = null,
    limit = 50, 
    offset = 0 // skip
    }){
        if(parentCommentId){
          const parent = await Comment.findById(parentCommentId);
          if(!parent){
            throw new NotFoundError("Parent comment not found");
          }
          const comments = await Comment.find({
            comment_productId: convertToObjectIdMongodb(productId),
            comment_left: { $gt: parent.comment_left },
            comment_right: { $lt: parent.comment_right },
          }).select({
            comment_left: 1,
            comment_right: 1,
            comment_content: 1,
            comment_parentId: 1,
          }).sort({
            comment_left: 1
          })

          return comments;
        }

        const comments = await Comment.find({
          comment_productId: convertToObjectIdMongodb(productId),
          comment_parentId: parentCommentId,
        }).select({
          comment_left: 1,
          comment_right: 1,
          comment_content: 1,
          comment_parentId: 1,
        }).sort({
          comment_left: 1
        })

        return comments;
    }

  //delete comment

  static async deleteComment({ commentId, productId }) {
    // check the product exist in db
    const foundProduct = await findProduct({
      product_id: productId,
    });

    if (!foundProduct) {
      throw new NotFoundError('Product not found');
    }

    //1. xác định giá trị left, right của commentId
    const comment = await Comment.findById(commentId);
    if (!comment) {
      throw new NotFoundError('Comment not found');
    }

    const leftValue = comment.comment_left;
    const rightValue = comment.comment_right;
    //2. tính width 
    const width = rightValue - leftValue + 1;

    //3. xóa tất cac commentId con
    await Comment.deleteMany({
      comment_productId: convertToObjectIdMongodb(productId),
      comment_left: { $gte: leftValue, $lte: rightValue },
    });

    //4. cập nhật lại giá trị left, right của các comment còn lại
    await Comment.updateMany(
      {
        comment_productId: convertToObjectIdMongodb(productId),
        comment_right: { $gt: rightValue },
      },
      { $inc: { comment_right: -width } }
    );

    await Comment.updateMany(
      {
        comment_productId: convertToObjectIdMongodb(productId),
        comment_left: { $gt: leftValue },
      },
      { $inc: { comment_left: -width } }
    );
    
    return true;
  }
}

export default CommentService;