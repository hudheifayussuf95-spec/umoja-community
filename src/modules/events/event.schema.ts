import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';

// Named CommunityEvent because "Event" already exists in JavaScript
@Schema({ timestamps: true })
export class CommunityEvent {
  @Prop({ type: SchemaTypes.ObjectId, ref: 'Community', required: true })
  community: Types.ObjectId;
  @Prop({ required: true, trim: true }) title: string;
  @Prop({ default: '' }) description: string;
  @Prop({ default: '' }) location: string;
  @Prop({ required: true }) startsAt: Date;
  @Prop({ type: Number, default: null }) maxAttendees: number | null;
  @Prop({ type: SchemaTypes.ObjectId, ref: 'User', required: true }) createdBy: Types.ObjectId;
  @Prop({ type: [{ type: SchemaTypes.ObjectId, ref: 'User' }], default: [] })
  attendees: Types.ObjectId[];
}
export type CommunityEventDocument = HydratedDocument<CommunityEvent>;
export const CommunityEventSchema = SchemaFactory.createForClass(CommunityEvent);
