import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateCommunityDto {
  @IsOptional() @IsString() @IsNotEmpty() name?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsIn(['estate', 'school', 'cooperative', 'other']) type?: string;
}
