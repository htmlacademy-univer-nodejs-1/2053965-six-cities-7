import type {Request, Response} from 'express';
import {inject, injectable} from 'inversify';
import type {Logger} from '../../../shared/libs/index.js';
import {Component} from '../../../shared/types/index.js';
import {BaseController, DocumentExistsMiddleware, HttpMethod, RequireAuthMiddleware, ValidateObjectIdMiddleware, fillDTO, requireUserId} from '../../rest/index.js';
import type {UserServiceInterface} from '../user/index.js';
import {OfferShortRdo, type OfferServiceInterface} from '../offer/index.js';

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
    const requireAuth = new RequireAuthMiddleware();
    const userExists = new DocumentExistsMiddleware(this.userService, 'userId', requireUserId);
    const validateFavorite = [requireAuth, validateOfferId, userExists, offerExists];

    this.addRoute({path: '/', method: HttpMethod.Get, handler: this.index, middlewares: [requireAuth, userExists]});
    this.addRoute({path: '/:offerId', method: HttpMethod.Put, handler: this.create, middlewares: validateFavorite});
    this.addRoute({path: '/:offerId', method: HttpMethod.Delete, handler: this.removeFromFavorites, middlewares: validateFavorite});
  }

  public async index(req: Request, res: Response): Promise<void> {
    const offers = await this.userService.findFavorites(requireUserId(req));

    const favorites = offers.map((offer) => ({...fillDTO(OfferShortRdo, offer), isFavorite: true}));

    this.ok(res, favorites);
  }

  public async create(req: Request, res: Response): Promise<void> {
    await this.userService.addToFavorites(requireUserId(req), req.params.offerId);
    this.noContent(res);
  }

  public async removeFromFavorites(req: Request, res: Response): Promise<void> {
    await this.userService.removeFromFavorites(requireUserId(req), req.params.offerId);
    this.noContent(res);
  }
}
