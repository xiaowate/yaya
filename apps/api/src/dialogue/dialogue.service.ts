import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DataStoreService } from '../database/data-store.service';
import { DIALOGUE_AI_PROVIDER } from '../providers/provider.tokens';
import type { DialogueAiProvider } from '../providers/provider.types';
import { CreateDialogueSessionDto } from './dto/create-dialogue-session.dto';
import { SendDialogueMessageDto } from './dto/send-dialogue-message.dto';

@Injectable()
export class DialogueService {
  private readonly logger = new Logger(DialogueService.name);

  constructor(
    private readonly dataStore: DataStoreService,
    @Inject(DIALOGUE_AI_PROVIDER)
    private readonly dialogueAiProvider: DialogueAiProvider,
  ) {}

  createSession(userId: string, dto: CreateDialogueSessionDto) {
    const lesson = this.dataStore.lessons.find(
      (item) => item.id === dto.lessonId,
    );
    if (!lesson) {
      throw new NotFoundException('课时不存在');
    }

    const now = new Date().toISOString();
    const session = {
      id: randomUUID(),
      userId,
      lessonId: dto.lessonId,
      scenario: dto.scenario ?? lesson.title,
      status: 'active' as const,
      cumulativeScore: 0,
      createdAt: now,
    };

    this.dataStore.dialogueSessions.push(session);

    return {
      sessionId: session.id,
      lessonId: session.lessonId,
      scenario: session.scenario,
      status: session.status,
      createdAt: session.createdAt,
    };
  }

  sendMessage(userId: string, sessionId: string, dto: SendDialogueMessageDto) {
    const session = this.dataStore.dialogueSessions.find(
      (item) => item.id === sessionId && item.userId === userId,
    );

    if (!session) {
      throw new NotFoundException('对话会话不存在');
    }

    if (session.status !== 'active') {
      throw new ServiceUnavailableException('会话已结束，请创建新会话');
    }

    const now = new Date().toISOString();

    const userMessage = {
      id: randomUUID(),
      sessionId,
      role: 'user' as const,
      content: dto.content,
      correction: null,
      createdAt: now,
    };
    this.dataStore.dialogueMessages.push(userMessage);

    const aiResultPromise = this.dialogueAiProvider.generate({
      scenario: session.scenario,
      userMessage: dto.content,
    });

    return aiResultPromise
      .catch((error) => {
        this.logger.warn(`AI 对话降级为本地策略: ${(error as Error).message}`);
        return this.getLocalFallbackReply(dto.content, session.scenario);
      })
      .then((aiResult) => {
        const assistantMessage = {
          id: randomUUID(),
          sessionId,
          role: 'assistant' as const,
          content: aiResult.reply,
          correction: aiResult.correction,
          createdAt: new Date().toISOString(),
        };

        this.dataStore.dialogueMessages.push(assistantMessage);

        session.cumulativeScore = Math.min(
          100,
          session.cumulativeScore + (aiResult.correction ? 12 : 18),
        );

        return {
          sessionId,
          userMessage,
          assistantMessage,
          cumulativeScore: session.cumulativeScore,
        };
      });
  }

  private getLocalFallbackReply(content: string, scenario: string) {
    return {
      reply: this.buildAssistantReply(content, scenario),
      correction: this.buildCorrection(content),
    };
  }

  private buildAssistantReply(content: string, scenario: string) {
    const normalized = content.trim();
    if (!normalized) {
      return 'Try one short sentence, for example: I would like a coffee.';
    }

    return `Great try. In ${scenario}, a more natural way is: "${this.polishSentence(normalized)}". Keep going!`;
  }

  private buildCorrection(content: string) {
    const trimmed = content.trim();
    if (!trimmed) {
      return '中文纠错：先说完整主谓结构，例如 "I am ..."。';
    }

    if (trimmed.includes('i ') || trimmed.startsWith('i')) {
      return '中文纠错：英语中的 "I" 需要大写，句首建议补全主语与动词。';
    }

    if (!/[.?!]$/.test(trimmed)) {
      return '中文纠错：句末可以补上标点，让语气更自然。';
    }

    return '中文纠错：表达清晰，下一句可以尝试加入时间或地点信息。';
  }

  private polishSentence(content: string) {
    const sentence = content.replace(/\s+/g, ' ').trim();
    const capitalized = sentence.charAt(0).toUpperCase() + sentence.slice(1);
    return /[.?!]$/.test(capitalized) ? capitalized : `${capitalized}.`;
  }
}
