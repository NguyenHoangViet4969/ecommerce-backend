'use strict'

import { StatusCodes, ReasonPhrases } from 'http-status-codes';
// import logger from '../loggers/winston.log.js';
import myLogger from '../loggers/mylogger.log.js';
class ErrorResponse extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.name = new.target.name; 
    Error.captureStackTrace?.(this, new.target); 

    // Log the error use winston logger
    // logger.error(`${this.status} - ${this.message}`);
    myLogger.error(this.message, {
      context: '/path',
      requestId: 'UUUAAA',
      message: this.message,
      metadata: {},

    });
    }
}

class BadRequestError extends ErrorResponse {
  constructor(message = ReasonPhrases.BAD_REQUEST) {
    super(StatusCodes.BAD_REQUEST, message);
  }
}

class UnauthorizedError extends ErrorResponse {
  constructor(message = ReasonPhrases.UNAUTHORIZED) {
    super(StatusCodes.UNAUTHORIZED, message);
  }
}

class ForbiddenError extends ErrorResponse {
  constructor(message = ReasonPhrases.FORBIDDEN) {
    super(StatusCodes.FORBIDDEN, message);
  }
}

class NotFoundError extends ErrorResponse {
  constructor(message = ReasonPhrases.NOT_FOUND) {
    super(StatusCodes.NOT_FOUND, message);
  }
}

class ConflictRequestError extends ErrorResponse {
  constructor(message = ReasonPhrases.CONFLICT) {
    super(StatusCodes.CONFLICT, message);
  }
}

class InternalServerError extends ErrorResponse {
  constructor(message = ReasonPhrases.INTERNAL_SERVER_ERROR) {
    super(StatusCodes.INTERNAL_SERVER_ERROR, message);
  }
}

class AuthFailedError extends ErrorResponse {
  constructor(message = ReasonPhrases.UNAUTHORIZED, statusCode = StatusCodes.UNAUTHORIZED) {
    super(statusCode, message);
  }
}

export {
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictRequestError,
  InternalServerError,
  AuthFailedError
};
