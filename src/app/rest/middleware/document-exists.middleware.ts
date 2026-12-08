import type {NextFunction, Request, Response} from 'express';
import {StatusCodes} from 'http-status-codes';
import {HttpError} from '../errors/http-error.js';
import type {Middleware} from './middleware.interface.js';

export interface DocumentExistsService {
  exists(id: string): Promise<boolean>;
}

export class DocumentExistsMiddleware implements Middleware {
  constructor(
    private readonly service: DocumentExistsService,
    private readonly paramName: string,
    private readonly getId: (req: Request) => string = (req) => req.params[paramName],
  ) {}

  public async execute(req: Request, _res: Response, next: NextFunction): Promise<void> {
    const id = this.getId(req);
    if (!id || !await this.service.exists(id)) {
      throw new HttpError(StatusCodes.NOT_FOUND, `Документ с ${this.paramName}=${id} не найден`, 'DocumentExistsMiddleware');
    }

    next();
  }
}
