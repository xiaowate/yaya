import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import type { AuthUser } from '../common/types/auth-user.type';
import { CheckinReviewDto } from './dto/checkin-review.dto';
import { ReviewService } from './review.service';

@Controller('review')
@UseGuards(JwtAuthGuard)
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Post('checkin')
  checkin(@CurrentUser() user: AuthUser, @Body() dto: CheckinReviewDto) {
    return this.reviewService.checkin(user.userId, dto);
  }
}
