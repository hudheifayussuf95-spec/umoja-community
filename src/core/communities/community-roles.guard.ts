import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { COMMUNITY_ROLES_KEY } from './community-roles.decorator';
import { Community } from './schemas/community.schema';
import { Membership } from './schemas/membership.schema';

@Injectable()
export class CommunityRolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @InjectModel(Community.name) private communityModel: Model<Community>,
    @InjectModel(Membership.name) private membershipModel: Model<Membership>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const roles = this.reflector.getAllAndOverride<string[]>(COMMUNITY_ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!roles?.length) return true;

    const req = context.switchToHttp().getRequest();
    const communityId = req.params.id;
    if (!isValidObjectId(communityId)) {
      throw new BadRequestException(`"${communityId}" is not a valid ObjectId`);
    }
    if (!(await this.communityModel.exists({ _id: communityId }))) {
      throw new NotFoundException(`Community ${communityId} not found`);
    }

    const membership = await this.membershipModel.findOne({
      user: req.user.userId,
      community: communityId,
    });
    if (!membership || !roles.includes(membership.role)) {
      throw new ForbiddenException('You do not have the required role in this community');
    }
    return true;
  }
}
