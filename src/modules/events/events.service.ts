import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { CommunitiesService } from '../../core/communities/communities.service';
import { CreateEventDto } from './dto/create-event.dto';
import { EVENT_ATTENDED, type EventAttended } from './event-attended.event';
import { CommunityEvent } from './event.schema';

@Injectable()
export class EventsService {
  constructor(
    @InjectModel(CommunityEvent.name) private model: Model<CommunityEvent>,
    private communities: CommunitiesService,
    private events: EventEmitter2,
  ) {}

  findAll(communityId?: string) {
    if (communityId !== undefined && communityId !== '') {
      if (!isValidObjectId(communityId)) {
        throw new BadRequestException(`"${communityId}" is not a valid ObjectId`);
      }
      return this.model.find({ community: communityId }).sort({ startsAt: 1 }).exec();
    }
    return this.model.find().sort({ startsAt: 1 }).exec();
  }

  async findOne(id: string) {
    const event = await this.model.findById(id);
    if (!event) throw new NotFoundException(`Event ${id} not found`);
    return event;
  }

  async create(dto: CreateEventDto, userId: string) {
    const startsAt = new Date(dto.startsAt);
    if (Number.isNaN(startsAt.getTime()) || startsAt.getTime() <= Date.now()) {
      throw new BadRequestException('Event start time must be in the future');
    }

    const { communityId, ...data } = dto;
    await this.communities.findOne(communityId);
    if (!(await this.communities.isMember(communityId, userId))) {
      throw new ForbiddenException('Join the community before adding an event');
    }

    return this.model.create({
      ...data,
      startsAt,
      maxAttendees: dto.maxAttendees ?? null,
      community: communityId,
      createdBy: userId,
    });
  }

  async attend(id: string, userId: string) {
    const existing = await this.findOne(id);
    if (existing.attendees.some((a) => String(a) === userId)) {
      return existing; // idempotent: already attending
    }

    // Atomic capacity guard prevents overbooking under concurrent requests
    const updated = await this.model.findOneAndUpdate(
      {
        _id: id,
        $or: [
          { maxAttendees: null },
          { maxAttendees: { $exists: false } },
          { $expr: { $lt: [{ $size: '$attendees' }, '$maxAttendees'] } },
        ],
      },
      { $addToSet: { attendees: userId } },
      { new: true },
    );

    if (!updated) {
      throw new ConflictException('Event has reached maximum capacity');
    }

    const payload: EventAttended = {
      eventId: String(updated._id),
      eventTitle: updated.title,
      attendeeId: userId,
      organizerId: String(updated.createdBy),
    };
    this.events.emit(EVENT_ATTENDED, payload);
    return updated;
  }

  async cancelAttendance(id: string, userId: string) {
    const event = await this.model.findByIdAndUpdate(
      id,
      { $pull: { attendees: userId } },
      { new: true },
    );
    if (!event) throw new NotFoundException(`Event ${id} not found`);
    return event;
  }

  async remove(id: string, userId: string) {
    const event = await this.findOne(id);
    if (String(event.createdBy) !== userId) {
      throw new ForbiddenException('Only the event creator can delete this event');
    }
    await this.model.deleteOne({ _id: id });
    return { deleted: true, id };
  }
}
