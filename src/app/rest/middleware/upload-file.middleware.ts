import type {NextFunction, Request, RequestHandler, Response} from 'express';
import {StatusCodes} from 'http-status-codes';
import {extension} from 'mime-types';
import multer from 'multer';
import {nanoid} from 'nanoid';
import {HttpError} from '../errors/http-error.js';
import type {Middleware} from './middleware.interface.js';

export class UploadFileMiddleware implements Middleware {
  private readonly upload: RequestHandler;

  constructor(private readonly fieldName: string, directory: string) {
    const storage = multer.diskStorage({
      destination: directory,
      filename: (_req, file, callback) => {
        callback(null, `${nanoid()}.${extension(file.mimetype)}`);
      },
    });

    this.upload = multer({
      storage,
      fileFilter: (_req, file, callback) => {
        if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png') {
          return callback(null, true);
        }

        callback(new HttpError(StatusCodes.UNSUPPORTED_MEDIA_TYPE, 'Допустимые форматы файла: JPEG и PNG'));
      },
    }).single(fieldName);
  }

  public execute(req: Request, res: Response, next: NextFunction): void {
    this.upload(req, res, (error?: unknown) => {
      if (error instanceof multer.MulterError) {
        return next(new HttpError(StatusCodes.BAD_REQUEST, error.message));
      }

      if (!error && !req.file) {
        return next(new HttpError(StatusCodes.BAD_REQUEST, `Требуется файл в поле «${this.fieldName}»`));
      }

      next(error);
    });
  }
}
