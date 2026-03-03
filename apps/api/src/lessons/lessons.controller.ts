import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import type { AuthUser } from '../common/types/auth-user.type';
import { CompleteLessonDto } from './dto/complete-lesson.dto';
import { LessonsService } from './lessons.service';

@Controller('lessons')
@UseGuards(JwtAuthGuard)
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Get(':lessonId')
  getLesson(@Param('lessonId') lessonId: string) {
    return this.lessonsService.getLesson(lessonId);
  }

  @Post(':lessonId/start')
  startLesson(
    @CurrentUser() user: AuthUser,
    @Param('lessonId') lessonId: string,
  ) {
    return this.lessonsService.startLesson(user.userId, lessonId);
  }

  @Post(':lessonId/complete')
  completeLesson(
    @CurrentUser() user: AuthUser,
    @Param('lessonId') lessonId: string,
    @Body() dto: CompleteLessonDto,
  ) {
    return this.lessonsService.completeLesson(user.userId, lessonId, dto);
  }
}
