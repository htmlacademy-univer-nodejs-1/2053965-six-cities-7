import {Transform, Type} from 'class-transformer';
import {
  ArrayMaxSize, ArrayMinSize, IsArray, IsBoolean, IsDefined, IsIn, IsInt, IsNumber, IsObject,
  IsString, Length, Matches, Max, Min, ValidateNested,
} from 'class-validator';
import {getAmenities, getCities, getOfferTypes} from '../../../../shared/types/index.js';
import type {Amenity, City, Coordinates, OfferType} from '../../../../shared/types/index.js';

const IMAGE_LINK = /^(?:https?:\/\/[^\s:/?#]+(?::\d+)?(?:[/?#]\S*)?|[^\s:?#]+\.[a-z\d]+(?:[?#]\S*)?)$/i;

class CoordinatesDto implements Coordinates {
  @IsDefined()
  @IsNumber()
  @Min(-90)
  @Max(90)
  public latitude!: number;

  @IsDefined()
  @IsNumber()
  @Min(-180)
  @Max(180)
  public longitude!: number;
}

export class OfferFieldsDto {
  @Transform(({value}) => typeof value === 'string' ? value.trim() : value, {toClassOnly: true})
  @IsString()
  @Length(10, 100)
  public title!: string;

  @Transform(({value}) => typeof value === 'string' ? value.trim() : value, {toClassOnly: true})
  @IsString()
  @Length(20, 1024)
  public description!: string;

  @IsIn(getCities())
  public city!: City;

  @Matches(IMAGE_LINK)
  public previewImage!: string;

  @IsArray()
  @ArrayMinSize(6)
  @ArrayMaxSize(6)
  @Matches(IMAGE_LINK, {each: true})
  public photos!: string[];

  @IsBoolean()
  public isPremium!: boolean;

  @IsIn(getOfferTypes())
  public type!: OfferType;

  @IsInt()
  @Min(1)
  @Max(8)
  public rooms!: number;

  @IsInt()
  @Min(1)
  @Max(10)
  public guests!: number;

  @IsInt()
  @Min(100)
  @Max(100000)
  public price!: number;

  @IsArray()
  @ArrayMinSize(1)
  @IsIn(getAmenities(), {each: true})
  public amenities!: Amenity[];

  @IsObject()
  @ValidateNested()
  @Type(() => CoordinatesDto)
  public coordinates!: Coordinates;
}
