import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { throwIfDuplicate } from '../../common/utils/duplicate';
import { User } from './user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async create(data: { email: string; displayName: string; passwordHash: string }) {
    try {
      const created = await this.userModel.create(data);
      return await this.findOne(created.id);
    } catch (err) {
      throwIfDuplicate(err, 'A user with that email already exists');
      throw err;
    }
  }

  async findOne(id: string) {
    const user = await this.userModel.findById(id);
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  findByEmailWithSecrets(email: string) {
    return this.userModel
      .findOne({ email: email.toLowerCase().trim() })
      .select('+passwordHash +refreshTokenHash');
  }

  findByIdWithSecrets(id: string) {
    return this.userModel.findById(id).select('+refreshTokenHash');
  }

  setRefreshTokenHash(id: string, hash: string | null) {
    return this.userModel.updateOne({ _id: id }, { $set: { refreshTokenHash: hash } });
  }
}
