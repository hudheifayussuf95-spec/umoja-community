import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './core/auth/auth.module';
import { CommunitiesModule } from './core/communities/communities.module';
import { NotificationsModule } from './core/notifications/notifications.module';
import { UsersModule } from './core/users/users.module';
import { enabledModules } from './modules';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      useFactory: () => ({
        uri: process.env.MONGODB_URI ?? 'mongodb://localhost:27017/umoja-community',
      }),
    }),
    EventEmitterModule.forRoot(),
    AuthModule,
    UsersModule,
    CommunitiesModule,
    NotificationsModule,
    ...enabledModules(),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
