'use strict';

import {listNotiByUser} from '../services/notification.service.js';
import {SuccessResponse} from '../core/success.response.js';

class NotificationController {
  listNotiByUser = async (req, res, next) => {
    new SuccessResponse({
      message: 'Get list Notification success',
      metadata: await listNotiByUser( req.query )
    }).send(res);
  }
}

export default new NotificationController();