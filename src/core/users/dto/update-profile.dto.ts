import { IsArray, IsNotEmpty, IsString, ValidateIf } from 'class-validator';

export class UpdateProfileDto {
  @ValidateIf((_, v) => v !== undefined) @IsString() @IsNotEmpty() displayName?: string;
  @ValidateIf((_, v) => v !== undefined) @IsString() bio?: string;
  @ValidateIf((_, v) => v !== undefined) @IsString() location?: string;
  @ValidateIf((_, v) => v !== undefined) @IsArray() @IsString({ each: true }) skills?: string[];
}
