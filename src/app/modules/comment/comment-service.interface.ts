import {DocumentType} from '@typegoose/typegoose';
import {CommentEntity} from './comment.entity.js';
import type {CreateCommentData} from './dto/create-comment.dto.js';

export interface CommentServiceInterface {
  create(dto: CreateCommentData): Promise<DocumentType<CommentEntity>>;
  findByOfferId(offerId: string): Promise<DocumentType<CommentEntity>[]>;
  deleteByOfferId(offerId: string): Promise<number>;
}
