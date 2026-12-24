import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema({ timestamps: true })
export class Notification {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true }) user: Types.ObjectId;
  @Prop({ required: true }) type: string;
  @Prop({ required: true }) message: string;
  @Prop({ default: '' }) link: string;
  @Prop({ default: false }) read: boolean;
}
export const NotificationSchema = SchemaFactory.createForClass(Notification);
