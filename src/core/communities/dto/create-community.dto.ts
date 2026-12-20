import { IsIn, IsMongoId, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateCommunityDto {
  @IsString() @IsNotEmpty() name: string;
  @IsOptional() @IsString() description?: string;
  @IsIn(['estate', 'school', 'cooperative', 'other']) type: string;
  @IsMongoId() createdBy: string; // this week only; replaced by sign-in next week
}
