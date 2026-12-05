import {Expose, Transform} from 'class-transformer';
import type {UserType} from '../../../../shared/types/index.js';

export const DEFAULT_USER_AVATAR = '/static/avatars/default.jpg';

export class UserRdo {
  @Expose()
  public id!: string;

  @Expose()
  public name!: string;

  @Expose()
  public email!: string;

  @Expose()
  @Transform(({value}) => value || DEFAULT_USER_AVATAR, {toClassOnly: true})
  public avatar = DEFAULT_USER_AVATAR;

  @Expose()
  public type!: UserType;
}
