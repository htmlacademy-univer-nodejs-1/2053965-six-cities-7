import {DocumentType } from '@typegoose/typegoose';
import {UserEntity} from './user.entity.js';
import {CreateUserDto} from './dto/create-user.dto.js';
import type {OfferEntity} from '../offer/index.js';

export interface UserServiceInterface {
  create(dto: CreateUserDto, salt: string): Promise<DocumentType<UserEntity>>;
  findByEmail(email: string): Promise<DocumentType<UserEntity> | null>;
  exists(id: string): Promise<boolean>;
  updateAvatar(id: string, avatar: string): Promise<boolean>;
  findById(id: string): Promise<DocumentType<UserEntity> | null>;
  findOrCreate(dto: CreateUserDto, salt: string): Promise<DocumentType<UserEntity>>;
  authenticate(email: string, password: string, salt: string): Promise<DocumentType<UserEntity> | null>;
  findFavorites(userId: string): Promise<DocumentType<OfferEntity>[]>;
  findFavoriteIds(userId: string): Promise<Set<string>>;
  addToFavorites(userId: string, offerId: string): Promise<DocumentType<UserEntity> | null>;
  removeFromFavorites(userId: string, offerId: string): Promise<DocumentType<UserEntity> | null>;
}
