import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CommunitiesModule } from '../../core/communities/communities.module';
import { CommunityEvent, CommunityEventSchema } from './event.schema';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: CommunityEvent.name, schema: CommunityEventSchema }]),
    CommunitiesModule,
  ],
  controllers: [EventsController],
  providers: [EventsService],
})
export class EventsModule {}
