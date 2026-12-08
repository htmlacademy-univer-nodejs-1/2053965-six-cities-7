import type {NextFunction, Request as ExpressRequest, Response} from 'express';
import {StatusCodes} from 'http-status-codes';
import {jwtVerify} from 'jose';
import {isObjectIdOrHexString} from 'mongoose';
import {HttpError} from '../errors/http-error.js';
import type {Middleware} from './middleware.interface.js';

declare module 'express-serve-static-core' {
  interface Request {
    userId?: string;
  }
}

export class VerifyJwtMiddleware implements Middleware {
  constructor(private readonly key: Buffer) {}

  public async execute(req: ExpressRequest, _res: Response, next: NextFunction): Promise<void> {
    const header = req.get('Authorization');
    if (header === undefined) {
      next();
      return;
    }

    const unauthorized = new HttpError(StatusCodes.UNAUTHORIZED, 'Недействительный токен авторизации', 'VerifyJwtMiddleware');
    const match = /^Bearer +([^\s]+)$/i.exec(header);
    if (!match) {
      throw unauthorized;
    }

    const {payload} = await jwtVerify(match[1], this.key, {
      algorithms: ['HS256'],
      requiredClaims: ['sub', 'exp'],
    }).catch(() => {
      throw unauthorized;
    });

    if (typeof payload.sub !== 'string' || !isObjectIdOrHexString(payload.sub)) {
      throw unauthorized;
    }

    req.userId = payload.sub;
    next();
  }
}
