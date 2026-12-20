import { IsMongoId } from 'class-validator';

export class JoinCommunityDto {
  @IsMongoId() userId: string;
}
