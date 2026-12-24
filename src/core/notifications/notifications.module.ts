import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EventAttendedListener } from './event-attended.listener';
import { MembershipJoinedListener } from './membership-joined.listener';
import { Notification, NotificationSchema } from './notification.schema';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: Notification.name, schema: NotificationSchema }])],
  controllers: [NotificationsController],
  providers: [NotificationsService, MembershipJoinedListener, EventAttendedListener],
  exports: [NotificationsService],
})
export class NotificationsModule {}
