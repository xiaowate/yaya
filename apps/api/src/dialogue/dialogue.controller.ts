import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import type { AuthUser } from '../common/types/auth-user.type';
import { CreateDialogueSessionDto } from './dto/create-dialogue-session.dto';
import { SendDialogueMessageDto } from './dto/send-dialogue-message.dto';
import { DialogueService } from './dialogue.service';

@Controller('dialogue')
@UseGuards(JwtAuthGuard)
export class DialogueController {
  constructor(private readonly dialogueService: DialogueService) {}

  @Post('sessions')
  createSession(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateDialogueSessionDto,
  ) {
    return this.dialogueService.createSession(user.userId, dto);
  }

  @Post('sessions/:id/messages')
  sendMessage(
    @CurrentUser() user: AuthUser,
    @Param('id') sessionId: string,
    @Body() dto: SendDialogueMessageDto,
  ) {
    return this.dialogueService.sendMessage(user.userId, sessionId, dto);
  }
}
