import type {Request, Response} from 'express';
import type {ParamsDictionary} from 'express-serve-static-core';
import {StatusCodes} from 'http-status-codes';
import {inject, injectable} from 'inversify';
import type {Logger} from '../../../shared/libs/index.js';
import {Component} from '../../../shared/types/index.js';
import {BaseController, HttpError, HttpMethod, ValidateDtoMiddleware, ValidateObjectIdMiddleware, fillDTO} from '../../rest/index.js';
import type {OfferServiceInterface} from '../offer/index.js';
import type {UserServiceInterface} from '../user/index.js';
import type {CommentServiceInterface} from './comment-service.interface.js';
import {CreateCommentDto} from './dto/create-comment.dto.js';
import {CommentRdo} from './rdo/comment.rdo.js';

type CreateCommentRequest = Request<ParamsDictionary, unknown, CreateCommentDto>;

@injectable()
export class CommentController extends BaseController {
  constructor(
    @inject(Component.Logger) logger: Logger,
    @inject(Component.CommentService) private readonly commentService: CommentServiceInterface,
    @inject(Component.OfferService) private readonly offerService: OfferServiceInterface,
    @inject(Component.UserService) private readonly userService: UserServiceInterface,
  ) {
    super(logger);

    const path = '/offers/:offerId/comments';
    const validateOfferId = new ValidateObjectIdMiddleware('offerId');

    this.addRoute({path, method: HttpMethod.Get, handler: this.index, middlewares: [validateOfferId]});
    this.addRoute({
      path,
      method: HttpMethod.Post,
      handler: this.create,
      middlewares: [validateOfferId, new ValidateDtoMiddleware(CreateCommentDto)],
    });
  }

  public async index({params}: Request, res: Response): Promise<void> {
    await this.checkOfferExists(params.offerId);
    const comments = await this.commentService.findByOfferId(params.offerId);
    this.ok(res, fillDTO(CommentRdo, comments));
  }

  public async create({params, body}: CreateCommentRequest, res: Response): Promise<void> {
    await this.checkOfferExists(params.offerId);

    if (!await this.userService.findById(body.authorId)) {
      throw new HttpError(StatusCodes.NOT_FOUND, `Автор с id «${body.authorId}» не найден`, 'CommentController');
    }

    const comment = await this.commentService.create({...body, offerId: params.offerId});
    this.created(res, fillDTO(CommentRdo, comment));
  }

  private async checkOfferExists(offerId: string): Promise<void> {
    if (!await this.offerService.exists(offerId)) {
      throw new HttpError(StatusCodes.NOT_FOUND, `Предложение с id «${offerId}» не найдено`, 'CommentController');
    }
  }
}
