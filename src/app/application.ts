import cors from 'cors';
import express, {Express} from 'express';
import asyncHandler from 'express-async-handler';
import {inject, injectable} from 'inversify';
import {fileURLToPath} from 'node:url';
import {mkdir} from 'node:fs/promises';
import type {Config, RestSchema} from './config/index.js';
import {getMongoURI, type DatabaseClient} from './database/index.js';
import type {Logger} from '../shared/libs/index.js';
import {Component} from '../shared/types/index.js';
import {VerifyJwtMiddleware, type Controller, type ExceptionFilter} from './rest/index.js';
import {DEFAULT_USER_AVATAR} from './modules/user/index.js';

@injectable()
export class Application {
  private readonly server: Express;

  public constructor(
    @inject(Component.Config) private readonly config: Config<RestSchema>,
    @inject(Component.Logger) private readonly logger: Logger,
    @inject(Component.DatabaseClient) private readonly databaseClient: DatabaseClient,
    @inject(Component.ExceptionFilter) private readonly exceptionFilter: ExceptionFilter,
    @inject(Component.UserController) private readonly userController: Controller,
    @inject(Component.OfferController) private readonly offerController: Controller,
    @inject(Component.CommentController) private readonly commentController: Controller,
    @inject(Component.FavoriteController) private readonly favoriteController: Controller,
  ) {
    this.server = express();
  }

  public async init(): Promise<void> {
    this.logger.info('Инициализация приложения...');

    this.logger.info('Подключение к базе данных...');
    await this.initDb();

    this.logger.info('Регистрация middleware...');
    await this.initMiddleware();

    this.logger.info('Регистрация контроллеров...');
    this.initControllers();

    this.logger.info('Регистрация фильтров исключений...');
    this.initExceptionFilters();

    this.logger.info('Запуск сервера...');
    await this.initServer();

    this.logger.info(`Сервер запущен: http://localhost:${this.config.get('port')}`);
  }

  private async initDb(): Promise<void> {
    const mongoUri = getMongoURI(
      this.config.get('dbUser'),
      this.config.get('dbPassword'),
      this.config.get('dbHost'),
      this.config.get('dbPort'),
      this.config.get('dbName'),
    );

    return this.databaseClient.connect(mongoUri);
  }

  private async initMiddleware(): Promise<void> {
    const uploadDirectory = this.config.get('uploadDirectory');
    await mkdir(uploadDirectory, {recursive: true});
    const verifyJwt = new VerifyJwtMiddleware(Buffer.from(this.config.get('jwtSecret')));
    this.server.use(cors());
    this.server.use(asyncHandler(verifyJwt.execute.bind(verifyJwt)));
    this.server.use('/uploads', express.static(uploadDirectory));
    this.server.use(express.json());
  }

  private initControllers(): void {
    const defaultAvatarPath = fileURLToPath(new URL('../../markup/img/avatar-max.jpg', import.meta.url));
    this.server.get(DEFAULT_USER_AVATAR, (_req, res) => res.sendFile(defaultAvatarPath));
    this.server.use('/users', this.userController.router);
    this.server.use(this.offerController.router);
    this.server.use(this.commentController.router);
    this.server.use('/favorites', this.favoriteController.router);
  }

  private initExceptionFilters(): void {
    this.server.use(this.exceptionFilter.catch.bind(this.exceptionFilter));
  }

  private initServer(): Promise<void> {
    const port = this.config.get('port');

    return new Promise((resolve, reject) => {
      this.server
        .listen(port, resolve)
        .once('error', reject);
    });
  }
}
