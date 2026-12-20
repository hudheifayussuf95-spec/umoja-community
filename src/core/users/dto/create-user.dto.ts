import { Type } from 'class-transformer';
import { IsArray, IsEmail, IsNotEmpty, IsOptional, IsString, ValidateNested } from 'class-validator';

export class ProfileDto {
  @IsOptional() @IsString() bio?: string;
  @IsOptional() @IsString() location?: string;
}

export class CreateUserDto {
  @IsString() @IsNotEmpty() name: string;
  @IsEmail() email: string;

  @IsOptional() @ValidateNested() @Type(() => ProfileDto)
  profile?: ProfileDto;

  @IsOptional() @IsArray() @IsString({ each: true })
  skills?: string[];
}
