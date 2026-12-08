import type {NextFunction, Request, Response} from 'express';
import {unlink} from 'node:fs/promises';
import {StatusCodes} from 'http-status-codes';
import {inject, injectable} from 'inversify';
import {SignJWT} from 'jose';
import type {Logger} from '../../../shared/libs/index.js';
import {Component} from '../../../shared/types/index.js';
import type {Config, RestSchema} from '../../config/index.js';
import {
  BaseController, DocumentExistsMiddleware, HttpError, HttpMethod, RequireAuthMiddleware, UploadFileMiddleware,
  ValidateDtoMiddleware, requireUserId, fillDTO,
} from '../../rest/index.js';
import type {UserServiceInterface} from './user-service.interface.js';
import {CreateUserDto} from './dto/create-user.dto.js';
import {LoginUserDto} from './dto/login-user.dto.js';
import {UserRdo} from './rdo/user.rdo.js';

type CreateUserRequest = Request<Record<string, string>, unknown, CreateUserDto>;
type LoginUserRequest = Request<Record<string, string>, unknown, LoginUserDto>;

@injectable()
export class UserController extends BaseController {
  constructor(
    @inject(Component.Logger) logger: Logger,
    @inject(Component.UserService) private readonly userService: UserServiceInterface,
    @inject(Component.Config) private readonly config: Config<RestSchema>,
  ) {
    super(logger);

    this.logger.info('Регистрация маршрутов UserController...');
    this.addRoute({
      path: '/register',
      method: HttpMethod.Post,
      handler: this.create,
      middlewares: [new ValidateDtoMiddleware(CreateUserDto)],
    });
    this.addRoute({
      path: '/login',
      method: HttpMethod.Post,
      handler: this.login,
      middlewares: [new ValidateDtoMiddleware(LoginUserDto)],
    });
    const requireAuth = new RequireAuthMiddleware();
    this.addRoute({path: '/logout', method: HttpMethod.Post, handler: this.logout, middlewares: [requireAuth]});
    this.addRoute({path: '/status', method: HttpMethod.Get, handler: this.status, middlewares: [requireAuth]});
    const avatarPath = '/avatar';
    this.addRoute({
      path: avatarPath,
      method: HttpMethod.Post,
      handler: this.uploadAvatar,
      middlewares: [
        requireAuth,
        new DocumentExistsMiddleware(this.userService, 'userId', requireUserId),
        new UploadFileMiddleware('avatar', this.config.get('uploadDirectory')),
      ],
    });
    this.router.use(avatarPath, this.removeRejectedAvatar.bind(this));
  }

  private async uploadAvatar(req: Request, res: Response): Promise<void> {
    if (!req.file) {
      throw new HttpError(StatusCodes.BAD_REQUEST, 'Требуется файл аватара');
    }

    if (!await this.userService.updateAvatar(requireUserId(req), `/uploads/${req.file.filename}`)) {
      throw new HttpError(StatusCodes.NOT_FOUND, 'Пользователь не найден');
    }

    this.noContent(res);
  }

  private async removeRejectedAvatar(error: Error, req: Request, _res: Response, next: NextFunction): Promise<void> {
    if (req.file) {
      try {
        await unlink(req.file.path);
      } catch (cleanupError) {
        this.logger.error(`Не удалось удалить отклонённый аватар: ${cleanupError}`);
      }
    }

    next(error);
  }

  public async create({body}: CreateUserRequest, res: Response): Promise<void> {
    const existsUser = await this.userService.findByEmail(body.email);

    if (existsUser) {
      throw new HttpError(
        StatusCodes.CONFLICT,
        `Пользователь с email «${body.email}» уже существует`,
        'UserController',
      );
    }

    const user = await this.userService.create(body, this.config.get('salt'));
    this.created(res, fillDTO(UserRdo, user));
  }

  public async login({body}: LoginUserRequest, res: Response): Promise<void> {
    const user = await this.userService.verifyUser(body.email, body.password, this.config.get('salt'));

    if (!user) {
      throw new HttpError(StatusCodes.UNAUTHORIZED, 'Неверный email или пароль', 'UserController');
    }

    const token = await new SignJWT({})
      .setProtectedHeader({alg: 'HS256', typ: 'JWT'})
      .setSubject(user._id.toString())
      .setIssuedAt()
      .setExpirationTime('1h')
      .sign(Buffer.from(this.config.get('jwtSecret')));

    this.ok(res, {token});
  }

  public async logout(_req: Request, _res: Response): Promise<void> {
    throw new HttpError(StatusCodes.NOT_IMPLEMENTED, 'Выход ещё не реализован', 'UserController');
  }

  public async status(req: Request, res: Response): Promise<void> {
    const user = await this.userService.findById(requireUserId(req));
    if (!user) {
      throw new HttpError(StatusCodes.UNAUTHORIZED, 'Пользователь токена не найден', 'UserController');
    }

    res.set('Cache-Control', 'no-store');
    this.ok(res, fillDTO(UserRdo, user));
  }
}
