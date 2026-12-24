import { Body, Controller, Delete, Get, Param, Post, Query } from '@nestjs/common';
import type { AuthUser } from '../../core/auth/auth-user';
import { CurrentUser } from '../../core/auth/current-user.decorator';
import { Public } from '../../core/auth/public.decorator';
import { ParseObjectIdPipe } from '../../core/common/parse-object-id.pipe';
import { CreateEventDto } from './dto/create-event.dto';
import { eventsManifest } from './events.manifest';
import { EventsService } from './events.service';

@Controller(eventsManifest.id)
export class EventsController {
  constructor(private readonly events: EventsService) {}

  @Public()
  @Get()
  findAll(@Query('communityId') communityId?: string) {
    return this.events.findAll(communityId);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.events.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateEventDto, @CurrentUser() user: AuthUser) {
    return this.events.create(dto, user.userId);
  }

  @Post(':id/attendees')
  attend(@Param('id', ParseObjectIdPipe) id: string, @CurrentUser() user: AuthUser) {
    return this.events.attend(id, user.userId);
  }

  @Delete(':id/attendees')
  cancelAttendance(@Param('id', ParseObjectIdPipe) id: string, @CurrentUser() user: AuthUser) {
    return this.events.cancelAttendance(id, user.userId);
  }

  @Delete(':id')
  remove(@Param('id', ParseObjectIdPipe) id: string, @CurrentUser() user: AuthUser) {
    return this.events.remove(id, user.userId);
  }
}
