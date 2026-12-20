import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Community } from './community.model';
import { CreateCommunityDto } from './dto/create-community.dto';

@Injectable()
export class CommunitiesService {
  private communities: Community[] = [];

  findAll(search?: string): Community[] {
    if (!search) return this.communities;
    const term = search.toLowerCase();
    return this.communities.filter((c) => c.name.toLowerCase().includes(term));
  }

  findOne(id: string): Community {
    const community = this.communities.find((c) => c.id === id);
    if (!community) {
      throw new NotFoundException(`Community with id ${id} not found`);
    }
    return community;
  }

  create(dto: CreateCommunityDto): Community {
    const community: Community = {
      id: randomUUID(),
      name: dto.name,
      description: dto.description,
      type: dto.type ?? 'public',
      createdAt: new Date(),
    };
    this.communities.push(community);
    return community;
  }
}
