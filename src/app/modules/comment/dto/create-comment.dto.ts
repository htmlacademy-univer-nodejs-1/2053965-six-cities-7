import {Transform} from 'class-transformer';
import {IsMongoId, IsNumber, IsString, Length, Max, Min} from 'class-validator';

export class CreateCommentDto {
  @Transform(({value}) => typeof value === 'string' ? value.trim() : value, {toClassOnly: true})
  @IsString()
  @Length(5, 1024)
  public text!: string;

  @IsNumber()
  @Min(1)
  @Max(5)
  public rating!: number;

  @IsMongoId()
  public authorId!: string;
}

export type CreateCommentData = CreateCommentDto & {offerId: string};
