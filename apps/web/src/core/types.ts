export interface Community {
  _id: string;
  name: string;
  slug: string;
  description: string;
  type: 'estate' | 'school' | 'cooperative' | 'other';
  createdAt: string;
}
