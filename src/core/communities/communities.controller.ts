import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import type { AuthUser } from '../auth/auth-user';
import { CurrentUser } from '../auth/current-user.decorator';
import { Public } from '../auth/public.decorator';
import { ParseObjectIdPipe } from '../common/parse-object-id.pipe';
import { CommunitiesService } from './communities.service';
import { CommunityRoles } from './community-roles.decorator';
import { CommunityRolesGuard } from './community-roles.guard';
import { CreateCommunityDto } from './dto/create-community.dto';
import { UpdateCommunityDto } from './dto/update-community.dto';

@Controller('communities')
export class CommunitiesController {
  constructor(private readonly communitiesService: CommunitiesService) {}

  @Public()
  @Get()
  findAll(@Query('search') search?: string) {
    return this.communitiesService.findAll(search);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.communitiesService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateCommunityDto, @CurrentUser() user: AuthUser) {
    return this.communitiesService.create(dto, user.userId);
  }

  @Post(':id/members')
  join(@Param('id', ParseObjectIdPipe) id: string, @CurrentUser() user: AuthUser) {
    return this.communitiesService.join(id, user.userId);
  }

  @Patch(':id')
  @UseGuards(CommunityRolesGuard)
  @CommunityRoles('admin')
  update(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateCommunityDto) {
    return this.communitiesService.update(id, dto);
  }
}
