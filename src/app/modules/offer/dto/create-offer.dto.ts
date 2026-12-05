import {IsMongoId} from 'class-validator';
import {OfferFieldsDto} from './offer-fields.dto.js';

export class CreateOfferDto extends OfferFieldsDto {
  public postDate!: Date;

  @IsMongoId()
  public authorId!: string;
}
