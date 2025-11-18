import {
  RequestHandler, Request, Response, NextFunction
} from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import Joi from '@hapi/joi';
import { BadRequest, UnauthorizedRequest } from '../errors';
import { logger } from '../logger';

const getMessageFromJoiError = (error: Joi.ValidationError): string | undefined => {
  if (!error.details && error.message) {
    return error.message;
  }
  return error.details?.length
    ? `PATH: [${error.details[0].path}] ;; MESSAGE: ${error.details[0].message}`
    : undefined;
};

interface HandlerOptions {
  validation?: {
    body?: Joi.ObjectSchema
  },
  skipJwtAuth?: boolean
}

/**
 * This router wrapper catches any error from async/await
 * and throws it to the default Express error handler,
 * instead of crashing the app
 */
export const relogRequestHandler = (
  handler: RequestHandler,
  options?: HandlerOptions,
): RequestHandler => {
  return async (req: Request | any & { user?: string | JwtPayload }, res: Response, next: NextFunction) => {
    logger.log({
      level: 'info',
      message: req.url
    });

    // JWT Auth middleware
    if (!options?.skipJwtAuth) {
      const token = req.headers['authorization'];

      if (token) {
        try {
          const decoded = jwt.verify(
            token.replace('Bearer ', '').replace('Bearer', ''),
            process.env.SECRET!
          );
          req.user = decoded;
        } catch (err) {
          logger.log({
            level: 'info',
            message: 'Token Validation Failed',
          });
          return next(new UnauthorizedRequest());
        }
      } else {
        logger.log({
          level: 'info',
          message: 'Auth token is not supplied'
        });
        return next(new UnauthorizedRequest('Auth token is not supplied'));
      }
    }

    // Body Validation
    if (options?.validation?.body) {
      const { error } = options.validation.body.validate(req.body);
      if (error) {
        return next(new BadRequest(getMessageFromJoiError(error)));
      }
    }

    // Wrap handler to catch async errors
    try {
      await handler(req, res, next);
    } catch (err) {
      if (process.env.NODE_ENV === 'development') {
        logger.log({
          level: 'error',
          message: 'Error in request handler',
          error: err
        });
      }
      next(err);
    }
  };
};
