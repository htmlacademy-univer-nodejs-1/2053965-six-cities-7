import type {NextFunction, Request, Response} from 'express';
import {StatusCodes} from 'http-status-codes';
import {HttpError} from '../errors/http-error.js';
import type {Middleware} from './middleware.interface.js';

export function requireUserId(req: Request): string {
  if (!req.userId) {
    throw new HttpError(StatusCodes.UNAUTHORIZED, 'Требуется авторизация', 'RequireAuthMiddleware');
  }
  return req.userId;
}

export class RequireAuthMiddleware implements Middleware {
  public execute(req: Request, _res: Response, next: NextFunction): void {
    requireUserId(req);
    next();
  }
}
