import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Membership {
  @Prop({ type: SchemaTypes.ObjectId, ref: 'User', required: true }) user: Types.ObjectId;
  @Prop({ type: SchemaTypes.ObjectId, ref: 'Community', required: true }) community: Types.ObjectId;
  @Prop({ enum: ['member', 'admin'], default: 'member' }) role: string;
}
export type MembershipDocument = HydratedDocument<Membership>;
export const MembershipSchema = SchemaFactory.createForClass(Membership);
MembershipSchema.index({ user: 1, community: 1 }, { unique: true });
