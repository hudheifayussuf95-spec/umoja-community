import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { createHash, randomUUID } from 'crypto';
import { UsersService } from '../users/users.service';
import { ACCESS_SECRET, REFRESH_SECRET } from './auth.constants';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

@Injectable()
export class AuthService {
  constructor(
    private users: UsersService,
    private jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.users.create({
      email: dto.email,
      displayName: dto.displayName,
      passwordHash,
    });
    const tokens = await this.issueTokens(user.id, user.role);
    return { user, ...tokens };
  }

  async login(dto: LoginDto) {
    const found = await this.users.findByEmailWithSecrets(dto.email);
    const ok = found?.passwordHash ? await bcrypt.compare(dto.password, found.passwordHash) : false;
    if (!found || !ok) throw new UnauthorizedException('Invalid email or password');

    const tokens = await this.issueTokens(found.id, found.role);
    return { user: await this.users.findOne(found.id), ...tokens };
  }

  async refresh(token?: string) {
    if (!token) throw new UnauthorizedException('Missing refresh token');

    let payload: { sub: string };
    try {
      payload = await this.jwt.verifyAsync<{ sub: string }>(token, { secret: REFRESH_SECRET });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const found = await this.users.findByIdWithSecrets(payload.sub);
    if (!found || !found.refreshTokenHash || found.refreshTokenHash !== sha256(token)) {
      // an old (already rotated) token was reused: kill the session
      if (found) await this.users.setRefreshTokenHash(found.id, null);
      throw new UnauthorizedException('Refresh token is no longer valid');
    }

    const tokens = await this.issueTokens(found.id, found.role);
    return { user: await this.users.findOne(found.id), ...tokens };
  }

  async logout(token?: string) {
    if (!token) return;
    try {
      const payload = await this.jwt.verifyAsync<{ sub: string }>(token, { secret: REFRESH_SECRET });
      await this.users.setRefreshTokenHash(payload.sub, null);
    } catch {
      // token already invalid: nothing to revoke
    }
  }

  private async issueTokens(userId: string, role: string) {
    const accessToken = await this.jwt.signAsync(
      { sub: userId, role },
      { secret: ACCESS_SECRET, expiresIn: '15m' },
    );
    const refreshToken = await this.jwt.signAsync(
      { sub: userId, jti: randomUUID() }, // jti makes every refresh token unique
      { secret: REFRESH_SECRET, expiresIn: '7d' },
    );
    await this.users.setRefreshTokenHash(userId, sha256(refreshToken));
    return { accessToken, refreshToken };
  }
}
