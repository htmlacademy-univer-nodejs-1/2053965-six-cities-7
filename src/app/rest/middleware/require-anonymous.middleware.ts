import type {NextFunction, Request, Response} from 'express';
import {StatusCodes} from 'http-status-codes';
import {HttpError} from '../errors/http-error.js';
import type {Middleware} from './middleware.interface.js';

export class RequireAnonymousMiddleware implements Middleware {
  public execute(req: Request, _res: Response, next: NextFunction): void {
    if (req.userId) {
      throw new HttpError(StatusCodes.FORBIDDEN, 'Регистрация доступна только анонимным клиентам', 'RequireAnonymousMiddleware');
    }

    next();
  }
}
