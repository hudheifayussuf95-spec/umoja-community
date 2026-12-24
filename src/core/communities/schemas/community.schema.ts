import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Community {
  @Prop({ required: true, trim: true }) name: string;
  @Prop({ required: true, unique: true, lowercase: true }) slug: string;
  @Prop({ default: '' }) description: string;
  @Prop({ required: true, enum: ['estate', 'school', 'cooperative', 'other'] }) type: string;
  @Prop({ type: SchemaTypes.ObjectId, ref: 'User', required: true }) createdBy: Types.ObjectId;
}
export type CommunityDocument = HydratedDocument<Community>;
export const CommunitySchema = SchemaFactory.createForClass(Community);
CommunitySchema.index({ name: 'text', description: 'text' });
