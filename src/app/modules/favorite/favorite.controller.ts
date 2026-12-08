import type {NextFunction, Request, Response} from 'express';
import {StatusCodes} from 'http-status-codes';
import {inject, injectable} from 'inversify';
import {isObjectIdOrHexString} from 'mongoose';
import type {Logger} from '../../../shared/libs/index.js';
import {Component} from '../../../shared/types/index.js';
import {BaseController, DocumentExistsMiddleware, HttpError, HttpMethod, RequireAuthMiddleware, ValidateObjectIdMiddleware, fillDTO, type Middleware} from '../../rest/index.js';
import type {UserServiceInterface} from '../user/index.js';
import {OfferShortRdo, type OfferServiceInterface} from '../offer/index.js';

const USER_ID_HEADER = 'X-User-Id';

type FavoriteResponse = Response<unknown, {userId?: string}>;

class ValidateFavoriteUserMiddleware implements Middleware {
  public execute(req: Request, res: FavoriteResponse, next: NextFunction): void {
    const userId = req.get(USER_ID_HEADER);

    if (userId === undefined) {
      throw new HttpError(StatusCodes.BAD_REQUEST, `Не передан заголовок ${USER_ID_HEADER}`, 'ValidateFavoriteUserMiddleware');
    }

    if (!isObjectIdOrHexString(userId)) {
      throw new HttpError(StatusCodes.BAD_REQUEST, `«${USER_ID_HEADER}» должен быть корректным ObjectId`, 'ValidateFavoriteUserMiddleware');
    }

    res.locals.userId = userId;
    next();
  }
}

@injectable()
export class FavoriteController extends BaseController {
  constructor(
    @inject(Component.Logger) logger: Logger,
    @inject(Component.UserService) private readonly userService: UserServiceInterface,
    @inject(Component.OfferService) offerService: OfferServiceInterface,
  ) {
    super(logger);

    this.logger.info('Регистрация маршрутов FavoriteController...');
    const validateOfferId = new ValidateObjectIdMiddleware('offerId');
    const offerExists = new DocumentExistsMiddleware(offerService, 'offerId');
    const requireAuth = new RequireAuthMiddleware((req) => req.get(USER_ID_HEADER));
    const validateUser = new ValidateFavoriteUserMiddleware();
    const userExists = new DocumentExistsMiddleware(this.userService, USER_ID_HEADER, 'headers');
    const validateFavorite = [requireAuth, validateOfferId, validateUser, userExists, offerExists];

    this.addRoute({path: '/', method: HttpMethod.Get, handler: this.index, middlewares: [requireAuth, validateUser, userExists]});
    this.addRoute({path: '/:offerId', method: HttpMethod.Put, handler: this.create, middlewares: validateFavorite});
    this.addRoute({path: '/:offerId', method: HttpMethod.Delete, handler: this.delete, middlewares: validateFavorite});
  }

  public async index(_req: Request, res: FavoriteResponse): Promise<void> {
    const offers = await this.userService.findFavorites(this.getUserId(res));

    const favorites = offers.map((offer) => ({...fillDTO(OfferShortRdo, offer), isFavorite: true}));

    this.ok(res, favorites);
  }

  public async create({params}: Request, res: FavoriteResponse): Promise<void> {
    await this.userService.addToFavorites(this.getUserId(res), params.offerId);
    this.noContent(res);
  }

  public async delete({params}: Request, res: FavoriteResponse): Promise<void> {
    await this.userService.removeFromFavorites(this.getUserId(res), params.offerId);
    this.noContent(res);
  }

  private getUserId({locals}: FavoriteResponse): string {
    if (locals.userId === undefined) {
      throw new Error('В запросе к избранному отсутствует проверенный идентификатор пользователя');
    }

    return locals.userId;
  }
}
