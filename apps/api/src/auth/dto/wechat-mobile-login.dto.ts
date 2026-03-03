import { IsString, MinLength } from 'class-validator';

export class WechatMobileLoginDto {
  @IsString()
  @MinLength(3)
  code!: string;
}
