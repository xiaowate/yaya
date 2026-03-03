import {
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'node:crypto';
import type { WechatAuthProvider, WechatIdentity } from './provider.types';

interface WechatOauthResponse {
  access_token?: string;
  openid?: string;
  unionid?: string;
  scope?: string;
  errcode?: number;
  errmsg?: string;
}

interface WechatUserInfoResponse {
  openid?: string;
  nickname?: string;
  headimgurl?: string;
  unionid?: string;
  errcode?: number;
  errmsg?: string;
}

@Injectable()
export class MockWechatAuthProvider implements WechatAuthProvider {
  async getIdentity(code: string): Promise<WechatIdentity> {
    const digest = createHash('sha256').update(code).digest('hex').slice(0, 16);

    return {
      openId: `mock_open_${digest}`,
      unionId: null,
      nickname: '英语新手',
      avatarUrl: null,
    };
  }
}

@Injectable()
export class RealWechatAuthProvider implements WechatAuthProvider {
  private readonly logger = new Logger(RealWechatAuthProvider.name);

  constructor(private readonly configService: ConfigService) {}

  async getIdentity(code: string): Promise<WechatIdentity> {
    const appId = this.configService.get<string>('WECHAT_APP_ID');
    const appSecret = this.configService.get<string>('WECHAT_APP_SECRET');
    const oauthUrl =
      this.configService.get<string>('WECHAT_OAUTH_URL') ??
      'https://api.weixin.qq.com/sns/oauth2/access_token';
    const timeoutMs = Number(
      this.configService.get<string>('WECHAT_TIMEOUT_MS') ?? '5000',
    );
    const userInfoUrl =
      this.configService.get<string>('WECHAT_USERINFO_URL') ??
      'https://api.weixin.qq.com/sns/userinfo';
    const fetchUserInfo =
      (this.configService.get<string>('WECHAT_FETCH_USERINFO') ?? 'true') !==
      'false';

    if (!appId || !appSecret) {
      throw new ServiceUnavailableException('微信登录配置缺失');
    }

    const query = new URLSearchParams({
      appid: appId,
      secret: appSecret,
      code,
      grant_type: 'authorization_code',
    });

    try {
      const response = await fetch(`${oauthUrl}?${query.toString()}`, {
        method: 'GET',
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (!response.ok) {
        throw new ServiceUnavailableException(
          `微信登录请求失败: ${response.status}`,
        );
      }

      const payload = (await response.json()) as WechatOauthResponse;
      if (payload.errcode) {
        throw new UnauthorizedException(
          `微信授权失败: ${payload.errmsg ?? payload.errcode}`,
        );
      }

      if (!payload.openid) {
        throw new ServiceUnavailableException('微信返回缺少 openid');
      }

      const identity: WechatIdentity = {
        openId: payload.openid,
        unionId: payload.unionid ?? null,
        nickname: undefined,
        avatarUrl: null,
      };

      if (fetchUserInfo && payload.access_token) {
        const userInfo = await this.fetchUserInfo(
          userInfoUrl,
          payload.access_token,
          payload.openid,
          timeoutMs,
        );
        identity.nickname = userInfo.nickname;
        identity.avatarUrl = userInfo.avatarUrl;
        identity.unionId = userInfo.unionId ?? identity.unionId;
      }

      return identity;
    } catch (error) {
      if (
        error instanceof UnauthorizedException ||
        error instanceof ServiceUnavailableException
      ) {
        throw error;
      }

      this.logger.warn(`微信登录网络异常: ${(error as Error).message}`);
      throw new ServiceUnavailableException('微信登录服务暂不可用');
    }
  }

  private async fetchUserInfo(
    userInfoUrl: string,
    accessToken: string,
    openId: string,
    timeoutMs: number,
  ) {
    const query = new URLSearchParams({
      access_token: accessToken,
      openid: openId,
      lang: 'zh_CN',
    });

    const response = await fetch(`${userInfoUrl}?${query.toString()}`, {
      method: 'GET',
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      this.logger.warn(`微信用户信息请求失败: ${response.status}`);
      return {
        nickname: undefined,
        avatarUrl: null,
        unionId: null,
      };
    }

    const payload = (await response.json()) as WechatUserInfoResponse;
    if (payload.errcode) {
      this.logger.warn(
        `微信用户信息返回错误: ${payload.errmsg ?? payload.errcode}`,
      );
      return {
        nickname: undefined,
        avatarUrl: null,
        unionId: null,
      };
    }

    return {
      nickname: payload.nickname,
      avatarUrl: payload.headimgurl ?? null,
      unionId: payload.unionid ?? null,
    };
  }
}
