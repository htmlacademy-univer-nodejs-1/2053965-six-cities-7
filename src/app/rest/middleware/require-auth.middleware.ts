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
  constructor(private readonly requestedUserId?: (req: Request) => unknown) {}

  public execute(req: Request, _res: Response, next: NextFunction): void {
    const userId = requireUserId(req);
    const requestedId = this.requestedUserId?.(req);
    if (typeof requestedId === 'string' && requestedId.toLowerCase() !== userId.toLowerCase()) {
      throw new HttpError(StatusCodes.FORBIDDEN, 'Нельзя действовать от имени другого пользователя', 'RequireAuthMiddleware');
    }
    next();
  }
}
