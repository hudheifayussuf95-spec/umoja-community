import { Controller, Get } from '@nestjs/common';
import { AppService, type HealthStatus } from './app.service';
import { Public } from './core/auth/public.decorator';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Public()
  @Get()
  getRoot(): HealthStatus {
    return this.appService.getHealth();
  }

  @Public()
  @Get('health')
  getHealth(): HealthStatus {
    return this.appService.getHealth();
  }
}
