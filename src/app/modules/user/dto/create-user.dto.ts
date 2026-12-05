import {Transform} from 'class-transformer';
import {IsIn, IsString, Length, Matches, ValidateIf} from 'class-validator';
import {getUserTypes, type UserType} from '../../../../shared/types/index.js';
import {LoginUserDto} from './login-user.dto.js';

export class CreateUserDto extends LoginUserDto {
  @Transform(({value}) => typeof value === 'string' ? value.trim() : value, {toClassOnly: true})
  @IsString()
  @Length(1, 15)
  public name!: string;

  @ValidateIf((_dto, value) => value !== undefined)
  @IsString()
  @Matches(/\.(jpg|png)$/)
  public avatar?: string;

  @IsIn(getUserTypes())
  public type!: UserType;
}
