import {
  Inject,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'node:crypto';
import { DataStoreService } from '../database/data-store.service';
import { WECHAT_AUTH_PROVIDER } from '../providers/provider.tokens';
import type { WechatAuthProvider } from '../providers/provider.types';

@Injectable()
export class AuthService {
  constructor(
    private readonly dataStore: DataStoreService,
    private readonly jwtService: JwtService,
    @Inject(WECHAT_AUTH_PROVIDER)
    private readonly wechatAuthProvider: WechatAuthProvider,
  ) {}

  async mobileLogin(code: string) {
    const identity = await this.resolveWechatIdentity(code);
    const user = this.dataStore.getOrCreateUserByWechatIdentity(identity);
    const profile = this.dataStore.userProfiles.get(user.id);

    if (!profile) {
      throw new UnauthorizedException('用户资料不存在');
    }

    const accessToken = await this.jwtService.signAsync({ sub: user.id });
    const refreshToken = randomUUID();
    this.dataStore.refreshTokens.set(refreshToken, user.id);

    return {
      accessToken,
      refreshToken,
      userProfile: {
        userId: user.id,
        nickname: user.nickname,
        avatarUrl: user.avatarUrl,
        learningGoal: profile.learningGoal,
        dailyGoalMinutes: profile.dailyGoalMinutes,
        level: profile.level,
      },
    };
  }

  async refresh(refreshToken: string) {
    const userId = this.dataStore.refreshTokens.get(refreshToken);
    if (!userId) {
      throw new UnauthorizedException('refresh token 无效');
    }

    const user = this.dataStore.users.get(userId);
    if (!user) {
      throw new UnauthorizedException('用户不存在');
    }

    this.dataStore.refreshTokens.delete(refreshToken);
    const nextRefreshToken = randomUUID();
    this.dataStore.refreshTokens.set(nextRefreshToken, userId);

    return {
      accessToken: await this.jwtService.signAsync({ sub: userId }),
      refreshToken: nextRefreshToken,
    };
  }

  private async resolveWechatIdentity(code: string) {
    try {
      return await this.wechatAuthProvider.getIdentity(code);
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }

      throw new ServiceUnavailableException('微信登录服务暂不可用');
    }
  }
}
