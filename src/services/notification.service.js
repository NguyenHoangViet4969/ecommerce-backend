'use strict';

import Notification from "../models/notification.model.js";
const pushNotiToSystem = async ({
  type = 'SHOP-001',
  receiverId = 1,
  senderId = 1,
  options = {}
}) => {
  let noti_content

  if(type === 'SHOP-001'){
    noti_content = `@@@ vừa mới thêm một sản phẩm: @@@@`;
  } else if(type === 'PROMOTION-001'){
    noti_content = `@@@ vừa mới thêm  một voucher: @@@@`;
  }

  const newNotification = await Notification.create({
    noti_type: type,
    noti_receiverId: receiverId,
    noti_senderId: senderId,
    noti_content,
    noti_options: options
  });
  return newNotification;
}


const listNotiByUser = async ({
  userId = 1,
  type = "ALL",
  isRead = 0
}) => {
  const match = { noti_receiverId: userId };
  if (type !== "ALL") {
    match.noti_type = type;
  }

  return await Notification.aggregate([
    { $match: match },
    {
      $project: {
        noti_type: 1,
        noti_senderId: 1,
        noti_receiverId: 1,
        noti_content: {
          $concat: [
            {
              $substr: ["$noti_options.shop_name", 0, -1]
            },
          ' vừa mới thêm một sản phẩm mới:', // language 
            {
             $substr: ["$noti_options.product_name", 0, -1]
            }
          ]
        },
        noti_options: 1,
        createdAt: 1
      }
    }
  ])
}
export {
  pushNotiToSystem,
  listNotiByUser
}