import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { throwIfDuplicate } from '../../common/utils/duplicate';
import { UsersService } from '../users/users.service';
import { CreateCommunityDto } from './dto/create-community.dto';
import { UpdateCommunityDto } from './dto/update-community.dto';
import { Community } from './schemas/community.schema';
import { Membership } from './schemas/membership.schema';

const slugify = (name: string) =>
  name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

@Injectable()
export class CommunitiesService {
  constructor(
    @InjectModel(Community.name) private communityModel: Model<Community>,
    @InjectModel(Membership.name) private membershipModel: Model<Membership>,
    private usersService: UsersService,
  ) {}

  // Match any part of the name, ignoring case, so results appear while typing
  findAll(search?: string) {
    const term = typeof search === 'string' ? search.trim() : '';
    const safe = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.communityModel.find(safe ? { name: { $regex: safe, $options: 'i' } } : {}).exec();
  }

  async findOne(id: string) {
    const community = await this.communityModel.findById(id);
    if (!community) throw new NotFoundException(`Community ${id} not found`);
    return community;
  }

  async create(dto: CreateCommunityDto, userId: string) {
    await this.usersService.findOne(userId);
    let community;
    try {
      community = await this.communityModel.create({
        name: dto.name,
        slug: slugify(dto.name),
        description: dto.description,
        type: dto.type,
        createdBy: userId,
      });
    } catch (err) {
      throwIfDuplicate(err, `A community called "${dto.name}" already exists`);
      throw err;
    }
    await this.membershipModel.create({ user: userId, community: community._id, role: 'admin' });
    return community;
  }

  async update(id: string, dto: UpdateCommunityDto) {
    const update: Partial<Community> = { ...dto };
    if (dto.name) update.slug = slugify(dto.name);
    try {
      const community = await this.communityModel.findByIdAndUpdate(id, update, { new: true });
      if (!community) throw new NotFoundException(`Community ${id} not found`);
      return community;
    } catch (err) {
      throwIfDuplicate(err, 'A community with that name already exists');
      throw err;
    }
  }

  async join(communityId: string, userId: string) {
    await this.findOne(communityId);
    try {
      return await this.membershipModel.create({
        user: userId,
        community: communityId,
        role: 'member',
      });
    } catch (err) {
      throwIfDuplicate(err, 'User is already a member of this community');
      throw err;
    }
  }
}
