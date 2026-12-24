import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsMongoId, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateEventDto {
  @IsMongoId() communityId: string;
  @IsString() @IsNotEmpty() title: string;
  @IsDateString() startsAt: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) maxAttendees?: number;
}
