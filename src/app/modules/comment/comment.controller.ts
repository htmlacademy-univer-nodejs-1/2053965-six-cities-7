import type {Request, Response} from 'express';
import type {ParamsDictionary} from 'express-serve-static-core';
import {inject, injectable} from 'inversify';
import type {Logger} from '../../../shared/libs/index.js';
import {Component} from '../../../shared/types/index.js';
import {BaseController, DocumentExistsMiddleware, HttpMethod, RequireAuthMiddleware, requireUserId, ValidateDtoMiddleware, ValidateObjectIdMiddleware, fillDTO} from '../../rest/index.js';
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
    @inject(Component.OfferService) offerService: OfferServiceInterface,
    @inject(Component.UserService) userService: UserServiceInterface,
  ) {
    super(logger);

    const path = '/offers/:offerId/comments';
    const validateOfferId = new ValidateObjectIdMiddleware('offerId');
    const offerExists = new DocumentExistsMiddleware(offerService, 'offerId');

    const authorExists = new DocumentExistsMiddleware(userService, 'userId', requireUserId);

    this.addRoute({path, method: HttpMethod.Get, handler: this.index, middlewares: [validateOfferId, offerExists]});
    this.addRoute({
      path,
      method: HttpMethod.Post,
      handler: this.create,
      middlewares: [new RequireAuthMiddleware(), validateOfferId, new ValidateDtoMiddleware(CreateCommentDto), offerExists, authorExists],
    });
  }

  public async index({params}: Request, res: Response): Promise<void> {
    const comments = await this.commentService.findByOfferId(params.offerId);
    this.ok(res, fillDTO(CommentRdo, comments));
  }

  public async create(req: CreateCommentRequest, res: Response): Promise<void> {
    const comment = await this.commentService.create({...req.body, authorId: requireUserId(req), offerId: req.params.offerId});
    this.created(res, fillDTO(CommentRdo, comment));
  }
}
