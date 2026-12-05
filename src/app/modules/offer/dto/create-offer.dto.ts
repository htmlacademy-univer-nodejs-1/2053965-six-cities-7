import {IsDateString, IsMongoId, IsNumber, Matches, Max, Min} from 'class-validator';
import {OfferFieldsDto} from './offer-fields.dto.js';

export class CreateOfferDto extends OfferFieldsDto {
  @IsDateString({strict: true, strictSeparator: true})
  @Matches(/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/)
  public postDate!: string;

  @IsNumber({maxDecimalPlaces: 1})
  @Min(1)
  @Max(5)
  public rating!: number;

  @IsMongoId()
  public authorId!: string;
}

export type CreateOfferData = Omit<CreateOfferDto, 'postDate' | 'rating'> & {postDate: Date; rating?: number};
