import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { DataStoreService } from './database/data-store.service';
import { DialogueController } from './dialogue/dialogue.controller';
import { DialogueService } from './dialogue/dialogue.service';
import { LessonsController } from './lessons/lessons.controller';
import { LessonsService } from './lessons/lessons.service';
import { ProgressController } from './progress/progress.controller';
import { ProgressService } from './progress/progress.service';
import { ReviewController } from './review/review.controller';
import { ReviewService } from './review/review.service';
import { RoadmapController } from './roadmap/roadmap.controller';
import { RoadmapService } from './roadmap/roadmap.service';
import { SpeechController } from './speech/speech.controller';
import { SpeechService } from './speech/speech.service';
import { UsersController } from './users/users.controller';
import { UsersService } from './users/users.service';
import {
  MockDialogueAiProvider,
  RealDialogueAiProvider,
} from './providers/dialogue-ai.provider';
import {
  DIALOGUE_AI_PROVIDER,
  SPEECH_EVALUATION_PROVIDER,
  WECHAT_AUTH_PROVIDER,
} from './providers/provider.tokens';
import {
  MockSpeechEvaluationProvider,
  RealSpeechEvaluationProvider,
} from './providers/speech-evaluation.provider';
import {
  MockWechatAuthProvider,
  RealWechatAuthProvider,
} from './providers/wechat-auth.provider';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET ?? 'dev_jwt_secret',
      signOptions: { expiresIn: '1h' },
    }),
  ],
  controllers: [
    AuthController,
    UsersController,
    RoadmapController,
    LessonsController,
    SpeechController,
    DialogueController,
    ProgressController,
    ReviewController,
  ],
  providers: [
    DataStoreService,
    MockWechatAuthProvider,
    RealWechatAuthProvider,
    MockSpeechEvaluationProvider,
    RealSpeechEvaluationProvider,
    MockDialogueAiProvider,
    RealDialogueAiProvider,
    {
      provide: WECHAT_AUTH_PROVIDER,
      inject: [ConfigService, MockWechatAuthProvider, RealWechatAuthProvider],
      useFactory: (
        configService: ConfigService,
        mockProvider: MockWechatAuthProvider,
        realProvider: RealWechatAuthProvider,
      ) => {
        const mode = (
          configService.get<string>('WECHAT_PROVIDER_MODE') ?? 'mock'
        ).toLowerCase();
        return mode === 'real' ? realProvider : mockProvider;
      },
    },
    {
      provide: SPEECH_EVALUATION_PROVIDER,
      inject: [
        ConfigService,
        MockSpeechEvaluationProvider,
        RealSpeechEvaluationProvider,
      ],
      useFactory: (
        configService: ConfigService,
        mockProvider: MockSpeechEvaluationProvider,
        realProvider: RealSpeechEvaluationProvider,
      ) => {
        const mode = (
          configService.get<string>('SPEECH_PROVIDER_MODE') ?? 'mock'
        ).toLowerCase();
        return mode === 'real' ? realProvider : mockProvider;
      },
    },
    {
      provide: DIALOGUE_AI_PROVIDER,
      inject: [ConfigService, MockDialogueAiProvider, RealDialogueAiProvider],
      useFactory: (
        configService: ConfigService,
        mockProvider: MockDialogueAiProvider,
        realProvider: RealDialogueAiProvider,
      ) => {
        const mode = (
          configService.get<string>('LLM_PROVIDER_MODE') ?? 'mock'
        ).toLowerCase();
        return mode === 'real' ? realProvider : mockProvider;
      },
    },
    AuthService,
    UsersService,
    RoadmapService,
    LessonsService,
    SpeechService,
    DialogueService,
    ProgressService,
    ReviewService,
  ],
})
export class AppModule {}
