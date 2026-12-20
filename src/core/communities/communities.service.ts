import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { throwIfDuplicate } from '../../common/utils/duplicate';
import { Membership } from '../memberships/membership.schema';
import { UsersService } from '../users/users.service';
import { Community } from './community.schema';
import { CreateCommunityDto } from './dto/create-community.dto';

const slugify = (name: string) =>
  name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

@Injectable()
export class CommunitiesService {
  constructor(
    @InjectModel(Community.name) private communityModel: Model<Community>,
    @InjectModel(Membership.name) private membershipModel: Model<Membership>,
    private usersService: UsersService,
  ) {}

  findAll(search?: string) {
    const filter = search ? { $text: { $search: search } } : {};
    return this.communityModel.find(filter).exec();
  }

  async findOne(id: string) {
    const community = await this.communityModel.findById(id);
    if (!community) throw new NotFoundException(`Community ${id} not found`);
    return community;
  }

  async create(dto: CreateCommunityDto) {
    await this.usersService.findOne(dto.userId); // 404 if user doesn't exist

    let community;
    try {
      community = await this.communityModel.create({
        name: dto.name,
        slug: slugify(dto.name),
        description: dto.description,
        type: dto.type,
      });
    } catch (err) {
      throwIfDuplicate(err, `A community called "${dto.name}" already exists`);
      throw err;
    }

    await this.membershipModel.create({
      userId: dto.userId,
      communityId: community._id,
      role: 'admin',
    });
    return community;
  }

  async addMember(communityId: string, userId: string) {
    await this.findOne(communityId);
    await this.usersService.findOne(userId);
    try {
      return await this.membershipModel.create({ userId, communityId, role: 'member' });
    } catch (err) {
      throwIfDuplicate(err, 'User is already a member of this community');
      throw err;
    }
  }
}
