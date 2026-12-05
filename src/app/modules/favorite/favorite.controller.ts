import type {NextFunction, Request, Response} from 'express';
import {StatusCodes} from 'http-status-codes';
import {inject, injectable} from 'inversify';
import {isObjectIdOrHexString} from 'mongoose';
import type {Logger} from '../../../shared/libs/index.js';
import {Component} from '../../../shared/types/index.js';
import {BaseController, HttpError, HttpMethod, ValidateObjectIdMiddleware, fillDTO, type Middleware} from '../../rest/index.js';
import type {UserServiceInterface} from '../user/index.js';
import {OfferShortRdo, type OfferServiceInterface} from '../offer/index.js';

const USER_ID_HEADER = 'X-User-Id';

type FavoriteResponse = Response<unknown, {userId?: string}>;

class ValidateFavoriteUserMiddleware implements Middleware {
  constructor(private readonly userService: UserServiceInterface) {}

  public async execute(req: Request, res: FavoriteResponse, next: NextFunction): Promise<void> {
    const userId = req.get(USER_ID_HEADER);

    if (userId === undefined) {
      throw new HttpError(StatusCodes.BAD_REQUEST, `Не передан заголовок ${USER_ID_HEADER}`, 'ValidateFavoriteUserMiddleware');
    }

    if (!isObjectIdOrHexString(userId)) {
      throw new HttpError(StatusCodes.BAD_REQUEST, `«${USER_ID_HEADER}» должен быть корректным ObjectId`, 'ValidateFavoriteUserMiddleware');
    }

    if (!await this.userService.findById(userId)) {
      throw new HttpError(StatusCodes.NOT_FOUND, `Пользователь с id «${userId}» не найден`, 'ValidateFavoriteUserMiddleware');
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
    @inject(Component.OfferService) private readonly offerService: OfferServiceInterface,
  ) {
    super(logger);

    this.logger.info('Регистрация маршрутов FavoriteController...');
    const validateOfferId = new ValidateObjectIdMiddleware('offerId');
    const validateUser = new ValidateFavoriteUserMiddleware(this.userService);
    const validateFavorite = [validateOfferId, validateUser];

    this.addRoute({path: '/', method: HttpMethod.Get, handler: this.index, middlewares: [validateUser]});
    this.addRoute({path: '/:offerId', method: HttpMethod.Put, handler: this.create, middlewares: validateFavorite});
    this.addRoute({path: '/:offerId', method: HttpMethod.Delete, handler: this.delete, middlewares: validateFavorite});
  }

  public async index(_req: Request, res: FavoriteResponse): Promise<void> {
    const offers = await this.userService.findFavorites(this.getUserId(res));

    const favorites = offers.map((offer) => ({...fillDTO(OfferShortRdo, offer), isFavorite: true}));

    this.ok(res, favorites);
  }

  public async create({params}: Request, res: FavoriteResponse): Promise<void> {
    await this.checkOfferExists(params.offerId);

    await this.userService.addToFavorites(this.getUserId(res), params.offerId);
    this.noContent(res);
  }

  public async delete({params}: Request, res: FavoriteResponse): Promise<void> {
    await this.checkOfferExists(params.offerId);

    await this.userService.removeFromFavorites(this.getUserId(res), params.offerId);
    this.noContent(res);
  }

  private getUserId({locals}: FavoriteResponse): string {
    if (locals.userId === undefined) {
      throw new Error('В запросе к избранному отсутствует проверенный идентификатор пользователя');
    }

    return locals.userId;
  }

  private async checkOfferExists(offerId: string): Promise<void> {
    if (!await this.offerService.exists(offerId)) {
      throw new HttpError(StatusCodes.NOT_FOUND, `Предложение с id «${offerId}» не найдено`, 'FavoriteController');
    }
  }
}
