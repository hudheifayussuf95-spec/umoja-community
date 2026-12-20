export class CreateCommunityDto {
  name: string;
  description: string;
  type: 'public' | 'private';
}
