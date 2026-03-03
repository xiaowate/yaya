import { Body, Controller, Post } from '@nestjs/common';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { WechatMobileLoginDto } from './dto/wechat-mobile-login.dto';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('wechat/mobile-login')
  mobileLogin(@Body() dto: WechatMobileLoginDto) {
    return this.authService.mobileLogin(dto.code);
  }

  @Post('refresh')
  refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refresh(dto.refreshToken);
  }
}
