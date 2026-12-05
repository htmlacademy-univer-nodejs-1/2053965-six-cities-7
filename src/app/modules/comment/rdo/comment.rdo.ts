import {Expose, Type} from 'class-transformer';
import {UserRdo} from '../../user/index.js';

export class CommentRdo {
  @Expose()
  public id!: string;

  @Expose()
  public text!: string;

  @Expose()
  public rating!: number;

  @Expose({name: 'createdAt', toClassOnly: true})
  public postDate!: Date;

  @Expose()
  @Type(() => UserRdo)
  public author!: UserRdo;
}
