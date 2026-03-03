import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthenticatedRequest } from '../types/auth-user.type';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const header = request.headers.authorization;

    if (!header || typeof header !== 'string') {
      throw new UnauthorizedException('缺少鉴权 token');
    }

    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedException('鉴权格式错误');
    }

    try {
      const payload = await this.jwtService.verifyAsync<{ sub: string }>(token);
      request.user = { userId: payload.sub };
      return true;
    } catch {
      throw new UnauthorizedException('token 无效或已过期');
    }
  }
}
