import type {NextFunction, Request, Response} from 'express';
import {StatusCodes} from 'http-status-codes';
import {isObjectIdOrHexString} from 'mongoose';
import {HttpError} from '../errors/http-error.js';
import type {Middleware} from './middleware.interface.js';

export class ValidateObjectIdMiddleware implements Middleware {
  constructor(private readonly paramName: string) {}

  public execute({params}: Request, _res: Response, next: NextFunction): void {
    if (isObjectIdOrHexString(params[this.paramName])) {
      return next();
    }

    throw new HttpError(
      StatusCodes.BAD_REQUEST,
      `${this.paramName} является некорректным ObjectId`,
      'ValidateObjectIdMiddleware',
    );
  }
}
