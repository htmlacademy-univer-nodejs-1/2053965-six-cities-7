import type {Request, Response} from 'express';
import type {ParamsDictionary} from 'express-serve-static-core';
import {StatusCodes} from 'http-status-codes';
import type {DocumentType} from '@typegoose/typegoose';
import {inject, injectable} from 'inversify';
import type {Logger} from '../../../shared/libs/index.js';
import {Component, isCity} from '../../../shared/types/index.js';
import {BaseController, DocumentExistsMiddleware, HttpError, HttpMethod, RequireAuthMiddleware, requireUserId, ValidateDtoMiddleware, ValidateObjectIdMiddleware, fillDTO} from '../../rest/index.js';
import type {UserServiceInterface} from '../user/index.js';
import type {OfferServiceInterface} from './offer-service.interface.js';
import type {OfferEntity} from './offer.entity.js';
import {CreateOfferDto} from './dto/create-offer.dto.js';
import {UpdateOfferDto} from './dto/update-offer.dto.js';
import {OfferRdo} from './rdo/offer.rdo.js';
import {OfferShortRdo} from './rdo/offer-short.rdo.js';

type OfferParams = {offerId: string} | ParamsDictionary;
type CityParams = {city: string} | ParamsDictionary;

type IndexRequest = Request<Record<string, string>, unknown, unknown, {limit?: unknown}>;
type CreateRequest = Request<Record<string, string>, unknown, CreateOfferDto>;
type ShowRequest = Request<OfferParams>;
type UpdateRequest = Request<OfferParams, unknown, UpdateOfferDto>;
type CityRequest = Request<CityParams, unknown, unknown, {isPremium?: string}>;

@injectable()
export class OfferController extends BaseController {
  constructor(
    @inject(Component.Logger) logger: Logger,
    @inject(Component.OfferService) private readonly offerService: OfferServiceInterface,
    @inject(Component.UserService) private readonly userService: UserServiceInterface,
  ) {
    super(logger);

    this.logger.info('Регистрация маршрутов OfferController...');
    const validateOfferId = new ValidateObjectIdMiddleware('offerId');
    const offerExists = new DocumentExistsMiddleware(offerService, 'offerId');

    const requireAuth = new RequireAuthMiddleware();
    const authorExists = new DocumentExistsMiddleware(userService, 'userId', requireUserId);

    this.addRoute({path: '/offers', method: HttpMethod.Get, handler: this.index});
    this.addRoute({
      path: '/offers',
      method: HttpMethod.Post,
      handler: this.create,
      middlewares: [requireAuth, new ValidateDtoMiddleware(CreateOfferDto), authorExists],
    });
    this.addRoute({path: '/offers/:offerId', method: HttpMethod.Get, handler: this.show, middlewares: [validateOfferId, offerExists]});
    this.addRoute({
      path: '/offers/:offerId',
      method: HttpMethod.Put,
      handler: this.update,
      middlewares: [requireAuth, validateOfferId, new ValidateDtoMiddleware(UpdateOfferDto, true)],
    });
    this.addRoute({path: '/offers/:offerId', method: HttpMethod.Delete, handler: this.deleteOffer, middlewares: [requireAuth, validateOfferId]});
    this.addRoute({path: '/cities/:city/offers', method: HttpMethod.Get, handler: this.indexByCity});
  }

  public async index({query, userId}: IndexRequest, res: Response): Promise<void> {
    const limit = this.parseLimit(query.limit);
    const offers = await this.offerService.find(limit);
    this.ok(res, await this.toOfferList(offers, userId));
  }

  public async create(req: CreateRequest, res: Response): Promise<void> {
    const offer = await this.offerService.create({...req.body, authorId: requireUserId(req), postDate: new Date(req.body.postDate)});
    this.created(res, fillDTO(OfferRdo, offer));
  }

  public async show({params, userId}: ShowRequest, res: Response): Promise<void> {
    const offer = await this.offerService.findById(params.offerId);

    if (!offer) {
      throw this.createOfferNotFoundError(params.offerId);
    }

    const isFavorite = userId ? (await this.userService.findFavoriteIds(userId)).has(offer.id) : false;
    res.set('Cache-Control', 'no-store');
    this.ok(res, {...fillDTO(OfferRdo, offer), isFavorite});
  }

  public async update(req: UpdateRequest, res: Response): Promise<void> {
    const offer = await this.offerService.updateById(req.params.offerId, requireUserId(req), req.body);

    if (!offer) {
      throw await this.writeError(req.params.offerId);
    }

    this.ok(res, fillDTO(OfferRdo, offer));
  }

  public async deleteOffer(req: ShowRequest, res: Response): Promise<void> {
    const offer = await this.offerService.deleteById(req.params.offerId, requireUserId(req));

    if (!offer) {
      throw await this.writeError(req.params.offerId);
    }

    this.noContent(res);
  }

  public async indexByCity({params, query, userId}: CityRequest, res: Response): Promise<void> {
    if (!isCity(params.city)) {
      throw new HttpError(StatusCodes.BAD_REQUEST, `Неизвестный город «${params.city}»`, 'OfferController');
    }

    const {isPremium} = query;
    if (isPremium !== undefined && isPremium !== 'true' && isPremium !== 'false') {
      throw new HttpError(StatusCodes.BAD_REQUEST, 'Параметр isPremium должен быть true или false', 'OfferController');
    }

    const offers = isPremium === 'true'
      ? await this.offerService.findPremiumByCity(params.city)
      : await this.offerService.findByCity(params.city);

    this.ok(res, await this.toOfferList(offers, userId));
  }

  private async toOfferList(offers: DocumentType<OfferEntity>[], userId?: string): Promise<OfferShortRdo[]> {
    const favorites = userId && offers.length ? await this.userService.findFavoriteIds(userId) : new Set<string>();
    return offers.map((offer) => ({
      ...fillDTO(OfferShortRdo, offer),
      isFavorite: favorites.has(offer.id),
    }));
  }

  private parseLimit(limit: unknown): number | undefined {
    if (limit === undefined) {
      return undefined;
    }

    const parsedLimit = typeof limit === 'string' && /^\d+$/.test(limit) ? Number(limit) : NaN;

    if (!Number.isSafeInteger(parsedLimit) || parsedLimit < 1) {
      throw new HttpError(StatusCodes.BAD_REQUEST, 'Параметр limit должен быть целым числом больше 0', 'OfferController');
    }

    return parsedLimit;
  }

  private async writeError(offerId: string): Promise<HttpError> {
    if (await this.offerService.exists(offerId)) {
      return new HttpError(StatusCodes.FORBIDDEN, 'Только автор может изменить или удалить предложение', 'OfferController');
    }
    return this.createOfferNotFoundError(offerId);
  }

  private createOfferNotFoundError(offerId: string): HttpError {
    return new HttpError(StatusCodes.NOT_FOUND, `Предложение с id «${offerId}» не найдено`, 'OfferController');
  }
}
