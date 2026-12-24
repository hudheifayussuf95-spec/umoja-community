import { IsDateString, IsMongoId, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateEventDto {
  @IsMongoId() communityId: string;
  @IsString() @IsNotEmpty() title: string;
  @IsDateString() startsAt: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() location?: string;
}
