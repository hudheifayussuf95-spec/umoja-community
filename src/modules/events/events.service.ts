import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CommunitiesService } from '../../core/communities/communities.service';
import { CreateEventDto } from './dto/create-event.dto';
import { CommunityEvent } from './event.schema';

@Injectable()
export class EventsService {
  constructor(
    @InjectModel(CommunityEvent.name) private model: Model<CommunityEvent>,
    private communities: CommunitiesService,
  ) {}

  findAll() {
    return this.model.find().sort({ startsAt: 1 }).exec();
  }

  async findOne(id: string) {
    const event = await this.model.findById(id);
    if (!event) throw new NotFoundException(`Event ${id} not found`);
    return event;
  }

  async create(dto: CreateEventDto, userId: string) {
    const { communityId, ...data } = dto;
    await this.communities.findOne(communityId);
    if (!(await this.communities.isMember(communityId, userId))) {
      throw new ForbiddenException('Join the community before adding an event');
    }
    return this.model.create({ ...data, community: communityId, createdBy: userId });
  }

  async attend(id: string, userId: string) {
    const event = await this.model.findByIdAndUpdate(
      id,
      { $addToSet: { attendees: userId } }, // adding twice has no effect
      { new: true },
    );
    if (!event) throw new NotFoundException(`Event ${id} not found`);
    return event;
  }
}
