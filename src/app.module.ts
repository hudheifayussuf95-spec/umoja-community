import { MongooseModule } from '@nestjs/mongoose';
import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CommunitiesModule } from './core/communities/communities.module';
import { UsersModule } from './core/users/users.module';
import { AuthModule } from './core/auth/auth.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { NotificationsModule } from './core/notifications/notifications.module';
import { enabledModules } from './modules';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [MongooseModule.forRoot(process.env.MONGODB_URI ?? 'mongodb://localhost:27017/umoja-community'), 
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com
    ObserveModule.forRoot({
      appKey: 'YOUR_APP_KEY',
      appSecret: 'YOUR_APP_SECRET',
      serviceId: 'umoja-community',
    }),
    CommunitiesModule,
    UsersModule,
    AuthModule,
    EventEmitterModule.forRoot(),
    NotificationsModule,
    ...enabledModules(),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
