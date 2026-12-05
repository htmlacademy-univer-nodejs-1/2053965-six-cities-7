import {instanceToPlain, plainToInstance, type ClassConstructor} from 'class-transformer';
import {validate} from 'class-validator';
import type {NextFunction, Request, Response} from 'express';
import {StatusCodes} from 'http-status-codes';
import {HttpError} from '../errors/http-error.js';
import type {Middleware} from './middleware.interface.js';

export class ValidateDtoMiddleware implements Middleware {
  constructor(
    private readonly dto: ClassConstructor<object>,
    private readonly partial = false,
  ) {}

  public async execute(req: Request, _res: Response, next: NextFunction): Promise<void> {
    const body: unknown = req.body;

    if (!body || typeof body !== 'object' || Array.isArray(body) || !Object.keys(body).length) {
      throw new HttpError(StatusCodes.BAD_REQUEST, 'Ожидается непустой JSON-объект', 'ValidateDtoMiddleware');
    }

    const instance = plainToInstance(this.dto, body);
    if (!Object.keys(instance).length) {
      throw new HttpError(StatusCodes.BAD_REQUEST, 'Ожидается непустой JSON-объект', 'ValidateDtoMiddleware');
    }

    const errors = await validate(instance, {
      whitelist: true,
      forbidNonWhitelisted: true,
      skipUndefinedProperties: this.partial,
    });

    if (errors.length) {
      const fields = errors.map(({property}) => property).join(', ');
      throw new HttpError(StatusCodes.BAD_REQUEST, `Некорректные поля запроса: ${fields}`, 'ValidateDtoMiddleware');
    }

    req.body = instanceToPlain(instance);
    next();
  }
}
