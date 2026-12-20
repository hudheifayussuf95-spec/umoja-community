import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Membership {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) userId: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Community', required: true }) communityId: Types.ObjectId;
  @Prop({ type: String, enum: ['admin', 'member'], default: 'member' }) role: string;
}
export type MembershipDocument = HydratedDocument<Membership>;
export const MembershipSchema = SchemaFactory.createForClass(Membership);
// a user can only be in a community once
MembershipSchema.index({ userId: 1, communityId: 1 }, { unique: true });
